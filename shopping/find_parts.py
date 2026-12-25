#!/usr/bin/env python3
"""Cari komponen Smart Shoe Dryer di Tokopedia lewat r.jina.ai (renderer)."""
import json
import re
import time
import urllib.parse
import urllib.request

OUT = r"C:\Users\Dzaky\Documents\Smart Shoe Dryer\shopping\tokopedia_results.json"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"

QUERIES = [
    ("esp32",   "esp32 devkit v1 30 pin"),
    ("dht22",   "dht22 sensor suhu kelembaban"),
    ("fan",     "fan dc 12v 80mm"),
    ("mosfet",  "mosfet irlz44n"),
    ("adaptor", "adaptor 12v 2a"),
    ("buck",    "lm2596 step down module"),
    ("fuse",    "fuse holder 2a"),
    ("kabel",   "kabel jumper dupont"),
]


def fetch(url, tries=3):
    for n in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=90) as r:
                return r.read().decode("utf-8", "ignore")
        except Exception as e:
            print("  retry", n + 1, type(e).__name__, str(e)[:60])
            time.sleep(5)
    return ""


def parse(md):
    cards = []
    for m in re.finditer(r'\(https://www\.tokopedia\.com/[a-z0-9.\-]+/[a-z0-9\-]{8,}[^)\s]*\)', md):
        i = m.start()
        chunk = md[max(0, i - 800):i]
        chunk = re.sub(r'!\[Image[^\]]*\]\([^)]*\)', ' ', chunk)
        j = chunk.rfind('[')
        card = chunk[j + 1:] if j >= 0 else chunk
        pm = re.search(r'Rp[\d.]+', card)
        if not pm:
            continue
        name = card.split('Rp')[0].strip()[-110:]
        price = pm.group(0)
        tail = card[-70:].replace('\n', ' ').strip()
        sold = re.search(r'([\d.,]+\+?\s*terjual)', tail)
        rating = re.search(r'\b([45]\.\d)\b', tail)
        loc = re.search(r'(Kota|Kab\.|Kec\.)\s*[A-Za-z ]+$', tail)
        url = m.group(0)[1:-1].split('?')[0]
        cards.append({
            "name": name,
            "price": price,
            "price_num": int(price.replace('Rp', '').replace('.', '')),
            "sold": sold.group(1) if sold else "",
            "rating": rating.group(1) if rating else "",
            "tail": tail,
            "url": url,
        })
    # dedupe by url
    seen, out = set(), []
    for c in cards:
        if c["url"] in seen:
            continue
        seen.add(c["url"])
        out.append(c)
    return out


def main():
    result = {}
    for key, q in QUERIES:
        print("== query", key, q)
        url = "https://r.jina.ai/https://www.tokopedia.com/search?q=" + urllib.parse.quote_plus(q)
        md = fetch(url)
        cards = parse(md)
        bandung = [c for c in cards if "bandung" in c["tail"].lower()]
        result[key] = {"query": q, "cards": cards, "bandung": bandung}
        print("   total", len(cards), "bandung", len(bandung))
        time.sleep(3)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)
    print("saved", OUT)


if __name__ == "__main__":
    main()