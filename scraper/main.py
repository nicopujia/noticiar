import json
from pathlib import Path
from pprint import pprint

import requests
from bs4 import BeautifulSoup
from dotenv import dotenv_values
from google import genai
from google.genai import types

# from supabase import create_client

env = dotenv_values()
GEMINI_MODEL = env["GEMINI_MODEL"]
GEMINI_KEYS = env["GEMINI_KEYS"].split(",")
# SUPABASE_URL = env["SUPABASE_URL"]
# SUPABASE_KEY = env["SUPABASE_KEY"]

# supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# Scrape articles
if Path("articles.json").exists():
    with open("articles.json", "r") as f:
        articles_json = json.loads(f.read())
else:
    articles_json = {}
    article_id = 1
    key_idx = 0
    gemini_requests_count = 1
    for news_site in (
        "clarin",
        "la-nacion",
        "pagina12",
        "infobae",
        "cronista",
    ):
        r = requests.get("https://qpaso.ar/noticias/" + news_site)
        soup = BeautifulSoup(r.text, "lxml")
        articles_json[news_site] = []
        for a in soup.select("h2.leading-tight>a"):
            r = requests.get("https://qpaso.ar" + a.attrs["href"])
            print(r.url)
            if r.status_code != 200:
                continue
            soup = BeautifulSoup(r.text, "lxml")
            desc = soup.find("h2")
            if desc:
                desc = desc.text
            img = soup.find("img", class_="object-contain")
            if img:
                img = img.attrs["src"]
                if news_site == "cronista":
                    img = img[24:]
            content = [li.text for li in soup.select("div.prose ul > li")]
            if not content:
                if gemini_requests_count % 15 == 0:
                    key_idx += 1
                r = genai.Client(api_key=GEMINI_KEYS[key_idx]).models.generate_content(
                    model=GEMINI_MODEL,
                    contents="""Extrae los puntos más importantes del siguiente texto en 5 a 10 bullet points concisos.
Finalmente, responde únicamente con un JSON que tenga el siguiente formato de respuesta: ["<bullet point>", ...]

No incluyas nada más de texto que el JSON.

Texto:
%s"""
                    % "\n".join([p.text for p in soup.select(".prose p")]),
                )
                content = json.loads(r.text[8:-4])
                gemini_requests_count += 1
            article = {
                "id": article_id,
                "url": soup.find("span", string="Ver nota completa").parent.attrs[
                    "href"
                ],
                "title": a.text,
                "description": desc,
                "image": img,
                "content": content,
            }
            articles_json[news_site].append(article)
            article_id += 1
    with open("articles.json", "w") as f:
        f.write(json.dumps(articles_json))


# Merge articles into events
if Path("events.json").exists():
    with open("events.json", "r") as f:
        events_json = json.loads(f.read())
else:
    titles_json = {}
    for news_site, article_list in articles_json.items():
        titles_json[news_site] = []
        for article in article_list:
            titles_json[news_site].append(
                [{"id": article["id"], "title": article["title"]}]
            )
    r = genai.Client(api_key=GEMINI_KEYS[0]).models.generate_content(
        model=GEMINI_MODEL,
        contents="""Eres un periodista profesional de Argentina y se te van a dar datos en formato JSON de las noticias del día de hoy de cada sitio de noticias principal del país.
Tu tarea es analizar cada noticia e identificar los artículos de noticias que hablan sobre el mismo evento sucedido. Esto implica que no puede haber dos eventos tratando sobre un mismo hecho: son todos distintos.Una vez identificados los eventos y teniendo en cuenta los artículos originales, crea, para cada evento:
- un título de no más de 15 palabras
- identifícalos con una categoría de las siguientes:
    - Política
    - Economía
    - Sociedad
    - Ciencia
    - Tecnología
    - Deportes
    - Medioambiente
    - Cultura
    - Internacional
    - Conflictos
    - Salud
    - Seguridad
    - Entretenimiento

Finalmente, responde únicamente con un JSON que tenga el siguiente formato de respuesta:
[
    {
    “id”, <id autoincremental de evento>,
        “title”: "<titulo del evento>”,
        "category":  [“<nombre de la categoría>", …],
        "articles": [<id de articulo relacionado>, …],
    }
]

No incluyas nada más de texto que el JSON.

Datos: %s"""
        % (json.dumps(titles_json)),
    )
    events_json = r.text[8:-4]
    with open("events.json", "w") as f:
        f.write(events_json)
    events_json = json.loads(events_json)


# Generate events content
def get_article_by_id(article_id):
    for news_site, articles in articles_json.items():
        for article in articles:
            if article["id"] == article_id:
                return article
    return None


key_idx = 0
for i, e in enumerate(events_json):
    contents = [
        get_article_by_id(article_id)["content"] for article_id in e["articles"]
    ]
    gemini = genai.Client(api_key=GEMINI_KEYS[key_idx])
    if e["id"] % 15 == 0:
        key_idx += 1
    r = gemini.models.generate_content(
        model=GEMINI_MODEL,
        contents="""Te voy a dar en formato JSON los bullet points extraídos de varios artículos que tratan sobre un mismo hecho. Quiero que los unas en un solo resumen de máximo 3 bullet points.

Finalmente, responde únicamente con un JSON que tenga el siguiente formato de respuesta: ["<bullet point>", ...]

No incluyas nada más de texto que el JSON.

Datos: %s"""
        % json.dumps(contents),
    )
    events_json[i]["contents"] = json.loads(r.text[8:-4])
    events_json[i]["sources"] = [
        get_article_by_id(article_id)["url"] for article_id in e["articles"]
    ]
    events_json[i]["image"] = None
    for article_id in e["articles"]:
        img = article = get_article_by_id(article_id)["image"]
        if img:
            events_json[i]["image"] = img
            break


with open("events.json", "w") as f:
    f.write(json.dumps(events_json))
