#!/usr/bin/env python3
"""새 기사(JSON) 한 건을 data/articles.json 맨 앞에 추가하고 sitemap 을 갱신한다.

매일 자동 운영(수집 → 재가공 → 게재)에서 기사 데이터를 넣는 표준 입구.

사용:
    python3 scripts/add_article.py new_article.json

new_article.json 형식은 data/articles.json 의 articles[] 원소와 같다.
필수 필드: id, title, subtitle, category, categoryLabel, date, readMinutes,
          lead, summary[], body[{h,p}], insight[], sources[{name,url}],
          tags[], thumb{emoji,from,to}
"""
import json
import re
import sys
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "articles.json"
KST = timezone(timedelta(hours=9))
REQUIRED = ["id", "title", "subtitle", "category", "categoryLabel", "date", "readMinutes", "lead",
            "summary", "body", "insight", "sources", "tags", "thumb"]


def fail(msg: str) -> None:
    raise SystemExit("오류: " + msg)


def main() -> None:
    if len(sys.argv) != 2:
        fail("사용법: python3 scripts/add_article.py new_article.json")
    src = Path(sys.argv[1])
    if not src.exists():
        fail(f"파일을 찾을 수 없습니다: {src}")

    art = json.loads(src.read_text(encoding="utf-8"))
    data = json.loads(DATA.read_text(encoding="utf-8"))
    cat_ids = {c["id"] for c in data["categories"]}

    for k in REQUIRED:
        if k not in art:
            fail(f"필수 필드 누락: {k}")
    if not re.match(r"^[a-z0-9][a-z0-9-]{2,80}$", art["id"]):
        fail("id 는 영문 소문자·숫자·하이픈 슬러그여야 합니다 (예: gemini-helium).")
    if any(a["id"] == art["id"] for a in data["articles"]):
        fail(f"이미 같은 id 기사가 있습니다: {art['id']}")
    if art["category"] not in cat_ids or art["category"] == "all":
        fail(f"알 수 없는 category: {art['category']} (허용: {sorted(cat_ids - {'all'})})")
    if not art["sources"] or not all(s.get("url", "").startswith("http") for s in art["sources"]):
        fail("sources 에 최소 1개 이상의 http(s) 원문 URL 이 필요합니다.")
    if len(art.get("summary", [])) < 2:
        fail("summary 는 핵심 요약 2줄 이상이 필요합니다.")

    art.setdefault("featured", False)
    for a in data["articles"]:
        a["featured"] = False
    art["featured"] = True

    data["articles"].insert(0, art)
    data["meta"]["updatedAt"] = datetime.now(KST).replace(microsecond=0).isoformat()
    DATA.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    import subprocess
    subprocess.run([sys.executable, str(ROOT / "scripts" / "build_sitemap.py")], check=True)
    print(f"추가 완료: {art['id']} (총 {len(data['articles'])}건)")


if __name__ == "__main__":
    main()
