#!/usr/bin/env python3
"""og-image.png (1200x630) 생성 — Pretendard 폰트가 있으면 사용한다."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "og-image.png"

FONT_CANDIDATES = [
    "/workspace/money-making/track-q-shopping-shorts/fonts/Pretendard-Black.otf",
    "/workspace/money-making/track-q-shopping-shorts/fonts/Pretendard-Bold.otf",
    "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.ttf",
]


def font(size: int, bold: bool = True) -> ImageFont.FreeTypeFont:
    for p in FONT_CANDIDATES:
        if Path(p).exists():
            if not bold and "NotoSansCJKkr" not in p:
                continue
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def lerp(c1, c2, t):
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


def main() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), "#0b1220")
    px = img.load()
    # 대각선 그라데이션 (남색 → 보라 → 청록)
    c0, c1, c2 = (11, 18, 32), (38, 32, 110), (11, 90, 130)
    for y in range(H):
        for x in range(W):
            t = (x / W) * 0.65 + (y / H) * 0.35
            if t < 0.55:
                px[x, y] = lerp(c0, c1, t / 0.55)
            else:
                px[x, y] = lerp(c1, c2, (t - 0.55) / 0.45)

    d = ImageDraw.Draw(img, "RGBA")
    # 점 패턴
    for y in range(0, H, 26):
        for x in range(0, W, 26):
            d.ellipse([x, y, x + 2, y + 2], fill=(255, 255, 255, 26))
    # 상단 로고 마크
    d.rounded_rectangle([64, 56, 116, 108], radius=16, fill=(79, 96, 246, 255))
    d.line([(72, 84), (84, 84), (90, 68), (100, 98), (106, 84), (112, 84)], fill=(255, 255, 255, 255), width=5, joint="curve")
    d.text((132, 58), "테크펄스", font=font(38), fill=(255, 255, 255, 255))
    d.text((288, 72), "TECH PULSE KR", font=font(20), fill=(190, 210, 255, 235))

    # 헤드라인
    d.text((64, 172), "해외 IT·AI 소식을", font=font(70), fill=(255, 255, 255, 255))
    d.text((64, 262), "한국어로, 핵심만 빠르게", font=font(70), fill=(147, 220, 255, 255))
    d.text((66, 372), "핵심 요약 + 왜 중요한가 + 원문 출처 · 매일 업데이트되는 무료 큐레이션 매거진",
           font=font(27, bold=False), fill=(215, 226, 246, 240))

    # 카테고리 칩
    chips = ["AI/LLM", "빅테크/서비스", "개발/오픈소스", "가젯/하드웨어"]
    x = 64
    y = 448
    f_chip = font(22)
    for c in chips:
        w = d.textlength(c, font=f_chip) + 36
        d.rounded_rectangle([x, y, x + w, y + 46], radius=23, fill=(255, 255, 255, 28), outline=(255, 255, 255, 70), width=1)
        d.text((x + 18, y + 9), c, font=f_chip, fill=(235, 242, 255, 245))
        x += w + 12

    # 하단
    d.line([(64, 540), (1136, 540)], fill=(255, 255, 255, 45), width=1)
    d.text((64, 560), "테크펄스 — 해외 IT 뉴스 한국어 큐레이션", font=font(22, bold=False), fill=(190, 205, 230, 235))
    d.text((980, 560), "2026.12.19", font=font(22, bold=False), fill=(190, 205, 230, 235))

    img.save(OUT, "PNG", optimize=True)
    print("wrote", OUT, OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
