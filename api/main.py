from pprint import pprint
import json
import re
import time
from pathlib import Path
import requests
from bs4 import BeautifulSoup
from dotenv import dotenv_values
from google import genai
from google.genai.errors import ServerError

env = dotenv_values()
GEMINI_MODEL = env["GEMINI_MODEL"]
GEMINI_KEY = env["GEMINI_KEY"]

# Create reusable client
gemini_client = genai.Client(api_key=GEMINI_KEY)


# Helper function to extract JSON from Gemini response
def extract_json(text):
    """Extract JSON from Gemini response, handling various formats."""
    # Try to find JSON array or object in the text
    json_match = re.search(r"(\[.*\]|\{.*\})", text, re.DOTALL)
    if json_match:
        return json.loads(json_match.group(1))
    # If no match, try parsing the whole text
    try:
        return json.loads(text)
    except:
        print(f"Failed to parse JSON from: {text[:200]}")
        raise


# Helper function to call Gemini with retry logic
def gemini_generate_with_retry(model, contents, max_retries=5):
    """Call Gemini API with exponential backoff retry logic."""
    for attempt in range(max_retries):
        try:
            return gemini_client.models.generate_content(model=model, contents=contents)
        except ServerError as e:
            if attempt == max_retries - 1:
                raise
            wait_time = (2**attempt) + (
                time.time() % 1
            )  # Exponential backoff with jitter
            print(
                f"ServerError (attempt {attempt + 1}/{max_retries}): {e}. Retrying in {wait_time:.1f}s..."
            )
            time.sleep(wait_time)
        except Exception as e:
            print(f"Unexpected error: {e}")
            raise


# Scrape articles
# Load existing articles if available
if Path("articles.json").exists():
    with open("articles.json", "r") as f:
        articles_json = json.loads(f.read())
else:
    articles_json = {}

# Calculate starting article_id based on existing articles
article_id = 1
if articles_json:
    article_id = (
        max(
            article["id"] for articles in articles_json.values() for article in articles
        )
        + 1
    )

for news_site in (
    "clarin",
    "la-nacion",
    "pagina12",
    "infobae",
    "cronista",
):
    # Skip if already scraped
    if news_site in articles_json and articles_json[news_site]:
        print(f"Skipping {news_site} (already scraped)")
        continue

    print(f"Starting to scrape {news_site}...")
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
            r = gemini_generate_with_retry(
                model=GEMINI_MODEL,
                contents="""Extrae los puntos más importantes del siguiente texto en 5 a 10 bullet points concisos.
Finalmente, responde únicamente con un JSON que tenga el siguiente formato de respuesta: ["<bullet point>", ...]
No incluyas nada más de texto que el JSON.
Texto:
%s"""
                % "\n".join([p.text for p in soup.select(".prose p")]),
            )
            content = extract_json(r.text)
        article = {
            "id": article_id,
            "url": soup.find("span", string="Ver nota completa").parent.attrs["href"],
            "title": a.text,
            "description": desc,
            "image": img,
            "content": content,
        }
        articles_json[news_site].append(article)
        article_id += 1

    # Save progress after each news site
    print(f"Completed scraping {news_site}, saving progress...")
    with open("articles.json", "w") as f:
        f.write(json.dumps(articles_json, indent=2))

print("All articles scraped and saved.")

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
    r = gemini_generate_with_retry(
        model=GEMINI_MODEL,
        contents="""Eres un periodista profesional de Argentina y se te van a dar datos en formato JSON de las noticias del día de hoy de cada sitio de noticias principal del país.
Tu tarea es analizar cada noticia e identificar los artículos de noticias que hablan sobre el mismo evento sucedido. Esto implica que no puede haber dos eventos tratando sobre un mismo hecho: son todos distintos.
Una vez identificados los eventos y teniendo en cuenta los artículos originales, crea, para cada evento:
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
    "id", <id autoincremental de evento>,
        "title": "<titulo del evento>",
        "category":  ["<nombre de la categoría>", …],
        "articles": [<id de articulo relacionado>, …],
    }
]
No incluyas nada más de texto que el JSON.
Datos: %s"""
        % (json.dumps(titles_json)),
    )
    events_json = extract_json(r.text)
    with open("events.json", "w") as f:
        f.write(json.dumps(events_json, indent=2))
    events_json = events_json


# Generate events content
def get_article_by_id(article_id):
    for news_site, articles in articles_json.items():
        for article in articles:
            if article["id"] == article_id:
                return article
    return None


for i, e in enumerate(events_json):
    print(f"Processing event {i + 1}/{len(events_json)}: {e.get('title', 'Unknown')}")
    contents = [
        get_article_by_id(article_id)["content"] for article_id in e["articles"]
    ]
    r = gemini_generate_with_retry(
        model=GEMINI_MODEL,
        contents="""Te voy a dar en formato JSON los bullet points extraídos de varios artículos que tratan sobre un mismo hecho. Quiero que los unas en un solo resumen de máximo 3 bullet points.
Finalmente, responde únicamente con un JSON que tenga el siguiente formato de respuesta: ["<bullet point>", ...]
No incluyas nada más de texto que el JSON.
Datos: %s"""
        % json.dumps(contents),
    )
    events_json[i]["contents"] = extract_json(r.text)
    events_json[i]["sources"] = [
        get_article_by_id(article_id)["url"] for article_id in e["articles"]
    ]
    events_json[i]["image"] = None
    for article_id in e["articles"]:
        img = article = get_article_by_id(article_id)["image"]
        if img:
            events_json[i]["image"] = img
            break

    # Save progress after every 5 events
    if (i + 1) % 5 == 0:
        print(f"Saving progress after {i + 1} events...")
        with open("events.json", "w") as f:
            f.write(json.dumps(events_json, indent=2))

print("All events processed, saving final results...")
with open("events.json", "w") as f:
    f.write(json.dumps(events_json, indent=2))
