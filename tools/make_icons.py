#!/usr/bin/env python3
"""홈 화면 아이콘(192/512/maskable/apple-touch)을 체리 마스코트 + 체크 배지로 만듭니다.

아이콘은 iOS가 투명 픽셀을 검게 칠하기 때문에 배경을 꼭 채웁니다.
    python3 tools/make_icons.py
"""
import pathlib

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[1]
ICONS = ROOT / 'icons'
SRC = ICONS / 'mascot-cherry.png'

TOP = (255, 250, 252)
BOTTOM = (255, 210, 226)


def background(size: int) -> Image.Image:
    g = np.linspace(0, 1, size)[:, None]
    top = np.array(TOP, dtype=np.float32)
    bot = np.array(BOTTOM, dtype=np.float32)
    grad = top[None, None, :] + (bot - top)[None, None, :] * g[:, :, None]
    img = Image.fromarray(np.repeat(grad, size, axis=1).astype(np.uint8), 'RGB').convert('RGBA')

    glow = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(glow)
    r = int(size * 0.40)
    d.ellipse((size // 2 - r, int(size * 0.40) - r, size // 2 + r, int(size * 0.40) + r), fill=120)
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.08))
    white = Image.new('RGBA', (size, size), (255, 255, 255, 255))
    return Image.composite(white, img, glow)


def badge(size: int, cx: float, cy: float, r: float) -> Image.Image:
    """분홍 체크 배지 한 장을 그립니다 (RGBA, 아이콘 크기)."""
    layer = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    x, y = cx * size, cy * size
    rr = r * size
    # 그림자
    d.ellipse((x - rr, y - rr + rr * 0.12, x + rr, y + rr + rr * 0.14),
              fill=(120, 60, 82, 55))
    # 테두리 + 몸통
    d.ellipse((x - rr, y - rr, x + rr, y + rr), fill=(74, 59, 64, 255))
    inner = rr * 0.86
    d.ellipse((x - inner, y - inner, x + inner, y + inner), fill=(255, 176, 200, 255))
    # 위쪽 하이라이트
    hi = inner * 0.72
    d.ellipse((x - hi, y - hi - inner * 0.12, x + hi, y + hi - inner * 0.12),
              fill=(255, 198, 216, 120))
    # 체크
    w = max(2, int(rr * 0.26))
    d.line([(x - rr * 0.42, y + rr * 0.02), (x - rr * 0.10, y + rr * 0.36),
            (x + rr * 0.46, y - rr * 0.30)],
           fill=(255, 253, 248, 255), width=w, joint='curve')
    return layer


def icon(size: int, scale: float, badge_scale: float = 1.0) -> Image.Image:
    base = background(size)
    art = Image.open(SRC).convert('RGBA')
    side = max(1, int(round(size * scale)))
    art = art.resize((side, side), Image.LANCZOS)
    base.alpha_composite(art, (int((size - side) / 2), int(size * 0.47 - side * 0.5)))
    if badge_scale > 0:
        base.alpha_composite(badge(size, 0.775, 0.775, 0.175 * badge_scale))
    return base.convert('RGB')


def main() -> None:
    for name, size, scale, bscale in [
        ('icon-192.png', 192, 0.78, 1.0),
        ('icon-512.png', 512, 0.78, 1.0),
        ('apple-touch-icon.png', 180, 0.76, 1.0),
        ('maskable-512.png', 512, 0.62, 0.82),
    ]:
        img = icon(size, scale, bscale)
        img.save(ICONS / name, optimize=True)
        print('wrote', name, img.size)


if __name__ == '__main__':
    main()
