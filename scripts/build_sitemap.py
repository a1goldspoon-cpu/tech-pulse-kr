#!/usr/bin/env python3
"""data/articles.json 을 읽어 sitemap.xml 을 다시 만든다.

사용:
    python3 scripts/build_sitemap.py
"""
import json
import urllib.parse
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "articles.json"
OUT = ROOT / "sitemap.xml"


def main() -> None:
    data = json.loads(DATA.read_text(encoding="utf-8"))
    meta = data["meta"]
    base = meta["siteUrl"].rstrip("/") + "/"
    updated = (meta.get("updatedAt") or date.today().isoformat())[:10]
    articles = data.get("articles", [])

    urls = [
        {"loc": base, "lastmod": updated, "changefreq": "daily", "priority": "1.0"},
        {"loc": base + "about.html", "lastmod": updated, "changefreq": "monthly", "priority": "0.5"},
        {"loc": base + "privacy.html", "lastmod": updated, "changefreq": "yearly", "priority": "0.3"},
    ]
    for a in articles:
        urls.append({
            "loc": base + "article.html?id=" + urllib.parse.quote(a["id"]),
            "lastmod": a.get("date") or updated,
            "changefreq": "weekly",
            "priority": "0.8",
        })

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for u in urls:
        lines += [
            "  <url>",
            f"    <loc>{u['loc'].replace('&', '&amp;')}</loc>",
            f"    <lastmod>{u['lastmod']}</lastmod>",
            f"    <changefreq>{u['changefreq']}</changefreq>",
            f"    <priority>{u['priority']}</priority>",
            "  </url>",
        ]
    lines.append("</urlset>")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"wrote {OUT} ({len(urls)} urls)")


if __name__ == "__main__":
    main()
