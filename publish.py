#!/usr/bin/env -S uv run -q --script
# /// script
# dependencies = ["pillow"]
# ///
"""Adds one day to the news app: publish.py <day.json>. Publishing the same date again replaces that day.

Each story gets a background picture: the preview image of its "image" link or of the first source that has one."""
import hashlib
import html
import io
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from datetime import date
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
NEWS = PUBLIC / "news.json"
IMAGES = PUBLIC / "images"
MAX_STORIES = 3
MAX_TITLE = 70
MAX_BULLET = 130
MAX_WHO = 30
# One word or name per line. A story that contains any of them is refused, so nothing about the reader reaches the site.
PRIVATE_WORDS = ROOT / "my" / "private-words.txt"


def private(text):
    """Returns the first private word in the text, or None."""
    words = PRIVATE_WORDS.read_text().split("\n") if PRIVATE_WORDS.exists() else []
    return next((word.strip() for word in words if word.strip() and re.search(rf"(?<!\w){re.escape(word.strip())}(?!\w)", text, re.IGNORECASE)), None)


def check(item):
    if not {"title", "bullets", "sources"} <= set(item) <= {"title", "bullets", "sources", "image", "who"}:
        sys.exit(f"Each story needs title, bullets, and sources, plus an optional image and who. Got: {sorted(item)}")
    if not 0 < len(item["title"]) <= MAX_TITLE:
        sys.exit(f"The title must have at most {MAX_TITLE} characters: {item['title']}")
    if "who" in item and not 0 < len(item["who"]) <= MAX_WHO:
        sys.exit(f"Who the person is must have at most {MAX_WHO} characters: {item['who']}")
    if len(item["bullets"]) != 3:
        sys.exit(f"Needs exactly 3 bullets: {item['title']}")
    for bullet in item["bullets"]:
        if not 0 < len(bullet) <= MAX_BULLET:
            sys.exit(f"A bullet must have at most {MAX_BULLET} characters, this one has {len(bullet)}: {bullet}")
    if not item["sources"] or not all(re.match(r"https?://[^/\s]+", url) for url in item["sources"]):
        sys.exit(f"Needs at least one source, all of them web links: {item['title']}")
    if word := private(" ".join([item["title"], item.get("who", ""), *item["bullets"], *item["sources"]])):
        sys.exit(f"my/private-words.txt does not allow \"{word}\". Remove it from: {item['title']}")


def get(url):
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/140 Safari/537.36"})
    with urllib.request.urlopen(request, timeout=15) as response:
        return response.read(15_000_000), response.headers.get_content_type(), response.url


def picture(links):
    """Saves the first usable picture and returns its path on the site, or None."""
    for link in links:
        # GitHub's automatic previews only show the repository name.
        if urllib.parse.urlsplit(link).hostname == "github.com":
            continue
        try:
            body, kind, link = get(link)
            if not kind.startswith("image/"):
                page = body.decode("utf-8", "replace")
                tags = [tag for tag in re.findall(r"<meta\b[^>]*>", page, re.I) if re.search(r"""=["'](og:image|twitter:image)["']""", tag, re.I)]
                if not tags:
                    raise ValueError("the page has no preview picture")
                address = re.search(r"""content=["']([^"']+)""", tags[0], re.I)[1]
                body, _, _ = get(urllib.parse.urljoin(link, html.unescape(address)))
            image = ImageOps.exif_transpose(Image.open(io.BytesIO(body))).convert("RGB")
            # Small pictures are logos and profile photos, which look bad large.
            if image.width < 600:
                raise ValueError("the picture is too small")
            image.thumbnail((1600, 1200))
            IMAGES.mkdir(exist_ok=True)
            name = hashlib.sha256(body).hexdigest()[:16] + ".jpg"
            image.save(IMAGES / name, quality=70)
            return f"/images/{name}"
        except Exception as error:
            print(f"No picture from {link}: {error}", file=sys.stderr)
    return None


def glow(image):
    """Saves the tiny, dark, blurred copy that colors the whole screen. Blurring it here keeps the phone from doing it while the page moves."""
    source = PUBLIC / image.lstrip("/")
    target = source.with_suffix(".glow.png")
    if not target.exists():
        small = Image.open(source)
        small.thumbnail((96, 96))
        small = small.filter(ImageFilter.GaussianBlur(2.2))
        ImageEnhance.Brightness(ImageEnhance.Color(small).enhance(1.8)).enhance(.27).save(target)


if len(sys.argv) != 2:
    sys.exit("Usage: publish.py <day.json>")
day = json.loads(Path(sys.argv[1]).read_text())
date.fromisoformat(day["date"])
if set(day) != {"date", "items"} or not day["items"]:
    sys.exit("A day needs exactly a date and at least one story.")
if len(day["items"]) > MAX_STORIES:
    sys.exit(f"At most {MAX_STORIES} stories a day. Keep only the most critical ones.")
for item in day["items"]:
    check(item)
for item in day["items"]:
    # A story republished from news.json already has its picture here.
    if not (item.get("image") or "").startswith("/images/"):
        item["image"] = picture([link for link in [item.get("image"), *item["sources"]] if link])
    if item["image"]:
        glow(item["image"])

days = json.loads(NEWS.read_text()) if NEWS.exists() else []
days = sorted([old for old in days if old["date"] != day["date"]] + [day], key=lambda d: d["date"], reverse=True)
temporary = NEWS.with_suffix(".tmp")
temporary.write_text(json.dumps(days, ensure_ascii=False, indent=1))
os.replace(temporary, NEWS)
print(f"Published {len(day['items'])} stories for {day['date']}, {sum(bool(i['image']) for i in day['items'])} with a picture.")
