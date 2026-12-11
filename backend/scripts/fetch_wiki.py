# Claude-generated masterpiece

import json
import re
import time
from urllib.parse import unquote

import requests
from bs4 import BeautifulSoup

API = "https://en.wikipedia.org/w/api.php"
LIST_PAGES = ["List of culinary fruits"]  # add more list pages here

session = requests.Session()
# Wikipedia asks for a descriptive User-Agent; put your contact here
session.headers["User-Agent"] = "FruitScraper/0.1 (hirokisugimura@duck.com)"


def api(**params):
    params.update(format="json", formatversion=2)
    r = session.get(API, params=params, timeout=30)
    r.raise_for_status()
    return r.json()


def fruit_titles(list_page):
    """Article titles linked from the first column of the page's tables."""
    html = api(action="parse", page=list_page, prop="text")["parse"]["text"]
    soup = BeautifulSoup(html, "html.parser")
    titles = []
    for row in soup.select("table.wikitable tr"):
        cell = row.find("td")
        if not cell:
            continue
        for a in cell.find_all("a", href=True):
            href = a["href"]
            if href.startswith("/wiki/") and ":" not in href:
                titles.append(unquote(href[6:].split("#")[0]).replace("_", " "))
                break
    return titles


def first_sentence(text):
    text = " ".join(text.split())
    # don't split after initials ("C. sinensis") or common abbreviations
    parts = re.split(r"(?<!\b[A-Z])(?<!\bsyn)(?<!\bvar)(?<!\bsubsp)(?<!\bspp)\.\s+(?=[A-Z])", text)
    return parts[0].rstrip(".") + "." if parts[0] else ""


def descriptions(titles):
    fruits = {}
    for i in range(0, len(titles), 20):  # API returns at most 20 intros per call
        batch = titles[i:i + 20]
        query = api(action="query", prop="extracts", exintro=1, explaintext=1,
                    exlimit="max", redirects=1, titles="|".join(batch))["query"]
        for page in query["pages"]:
            desc = first_sentence(page.get("extract", ""))
            if desc:
                fruits[page["title"]] = desc
        time.sleep(0.5)  # be polite
    return [{"name": n, "desc": d} for n, d in sorted(fruits.items())]


REQUIRED_LANGS = ["bn"]  # Wikipedia language codes

def filter_by_language(fruits):
    for lang in REQUIRED_LANGS:
        found = set()
        for i in range(0, len(fruits), 50):  # up to 50 titles per call
            titles = "|".join(f["name"] for f in fruits[i:i + 50])
            query = api(action="query", prop="langlinks", lllang=lang,
                        lllimit="max", titles=titles)["query"]
            found.update(p["title"] for p in query["pages"] if p.get("langlinks"))
            time.sleep(0.5)
        fruits = [f for f in fruits if f["name"] in found]
    return fruits

def add_images(fruits):
    for i in range(0, len(fruits), 50):
        batch = fruits[i:i + 50]
        query = api(action="query", prop="pageimages", piprop="thumbnail",
                    pithumbsize=500, pilimit="max",
                    titles="|".join(f["name"] for f in batch))["query"]
        images = {p["title"]: p.get("thumbnail", {}).get("source", "")
                  for p in query["pages"]}
        for f in batch:
            f["imgurl"] = images.get(f["name"], "")
        time.sleep(0.5)
    return fruits

def main():
    titles = list(dict.fromkeys(t for p in LIST_PAGES for t in fruit_titles(p)))
    print(f"Found {len(titles)} titles")
    fruits = filter_by_language(descriptions(titles))
    with open("fruits_2.json", "w", encoding="utf-8") as f:
        fruits = add_images(fruits)
        json.dump(fruits, f, ensure_ascii=False, indent=2)
    print(f"Saved {len(fruits)} fruits to fruits.json")


if __name__ == "__main__":
    main()