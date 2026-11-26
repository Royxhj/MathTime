"""앱 아이콘(PNG) 만들기. 추가 패키지 없이 순수 파이썬으로 그린다.

    python tools/make_icons.py

주황 바탕에 흰색 + − × ÷ 기호를 2×2로 배치한다.
"""
import math
import os
import struct
import zlib

BG = (255, 139, 61)
FG = (255, 255, 255)
OUT = os.path.join(os.path.dirname(__file__), "..", "icons")


def shapes_hit(x, y):
    """0~1 좌표에서 흰 기호 위에 있는지."""
    t = 0.045  # 선 굵기(절반)
    L = 0.12   # 기호 크기(절반)
    centers = [(0.33, 0.33), (0.67, 0.33), (0.33, 0.67), (0.67, 0.67)]
    # +
    cx, cy = centers[0]
    if (abs(x - cx) < L and abs(y - cy) < t) or (abs(y - cy) < L and abs(x - cx) < t):
        return True
    # −
    cx, cy = centers[1]
    if abs(x - cx) < L and abs(y - cy) < t:
        return True
    # ×
    cx, cy = centers[2]
    u, v = (x - cx + y - cy) / math.sqrt(2), (x - cx - (y - cy)) / math.sqrt(2)
    if (abs(u) < L and abs(v) < t) or (abs(v) < L and abs(u) < t):
        return True
    # ÷
    cx, cy = centers[3]
    if abs(x - cx) < L and abs(y - cy) < t:
        return True
    for dy in (-0.085, 0.085):
        if (x - cx) ** 2 + (y - cy - dy) ** 2 < 0.035 ** 2:
            return True
    return False


def in_rounded(x, y, r):
    if r <= 0:
        return True
    cx = min(max(x, r), 1 - r)
    cy = min(max(y, r), 1 - r)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r


def render(size, corner, pad=0.0):
    ss = 3  # 가장자리를 부드럽게
    rows = []
    for py in range(size):
        row = bytearray([0])
        for px in range(size):
            acc = [0, 0, 0, 0]
            for sy in range(ss):
                for sx in range(ss):
                    x = (px + (sx + 0.5) / ss) / size
                    y = (py + (sy + 0.5) / ss) / size
                    if not in_rounded(x, y, corner):
                        continue
                    # 기호는 가운데 (1-2*pad) 영역에
                    gx, gy = (x - pad) / (1 - 2 * pad), (y - pad) / (1 - 2 * pad)
                    c = FG if shapes_hit(gx, gy) else BG
                    acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]; acc[3] += 255
            n = ss * ss
            a = acc[3] // n
            if acc[3]:
                k = acc[3] // 255
                row += bytes([acc[0] // k, acc[1] // k, acc[2] // k, a])
            else:
                row += bytes([0, 0, 0, 0])
        rows.append(bytes(row))
    raw = b"".join(rows)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b""))


def main():
    os.makedirs(OUT, exist_ok=True)
    jobs = [
        ("icon-192.png", 192, 0.2, 0.0),
        ("icon-512.png", 512, 0.2, 0.0),
        ("icon-maskable-512.png", 512, 0.0, 0.12),  # 잘려도 기호가 보이도록 여백
        ("apple-touch-icon.png", 180, 0.0, 0.06),
        ("favicon-32.png", 32, 0.2, -0.08),
    ]
    for name, size, corner, pad in jobs:
        with open(os.path.join(OUT, name), "wb") as fp:
            fp.write(render(size, corner, pad))
        print("made", name)


if __name__ == "__main__":
    main()
