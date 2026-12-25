#!/usr/bin/env python3
"""
Deterministic, zero-dependency PNG icon generator for Ayurveda PWA.
Uses pure Python stdlib (zlib/struct) with 2x2 supersampling and smooth SDF shapes
to emit opaque iOS-safe icons matching assets/icons/icon.svg.
"""
import math
import os
import struct
import zlib

BG = (0xFA, 0xF8, 0xF5, 255)      # #FAF8F5 warm paper
RING = (0xE5, 0xDF, 0xD5, 255)    # hairline ring
ACCENT = (0xE8, 0x6A, 0x33, 255)  # #E86A33 tangerine-coral


def blend(dst, src, alpha):
    a = max(0.0, min(1.0, alpha))
    return (
        dst[0] * (1.0 - a) + src[0] * a,
        dst[1] * (1.0 - a) + src[1] * a,
        dst[2] * (1.0 - a) + src[2] * a,
        255.0,
    )


def dist_segment(px, py, ax, ay, bx, by):
    vx, vy = bx - ax, by - ay
    wx, wy = px - ax, py - ay
    denom = vx * vx + vy * vy
    t = 0.0 if denom == 0 else max(0.0, min(1.0, (wx * vx + wy * vy) / denom))
    cx, cy = ax + t * vx, ay + t * vy
    return math.hypot(px - cx, py - cy)


def in_leaf(nx, ny):
    """Point in normalized coords [-1, 1] relative to scaled emblem."""
    # Shift vertically so leaf spans roughly y=-0.52 (tip) to y=+0.45 (base)
    if ny < -0.52 or ny > 0.45:
        return False
    # Normalized progress from tip (0) to base (1)
    t = (ny - (-0.52)) / (0.45 - (-0.52))
    # Graceful teardrop/lotus-petal width profile
    half_w = 0.33 * (math.sin(t * math.pi) ** 0.78) * (0.85 + 0.35 * t)
    if t > 0.68:
        # Rounded base arc
        u = (t - 0.68) / 0.32
        half_w *= math.sqrt(max(0.0, 1.0 - u * u * 0.92))
    return abs(nx) <= half_w


def sample_pixel(x, y, size, scale=1.0):
    # Normalized coords [-1, 1]
    nx = (x / size - 0.5) * 2.0 / scale
    ny = (y / size - 0.5) * 2.0 / scale

    c = (float(BG[0]), float(BG[1]), float(BG[2]), 255.0)

    # Outer calm hairline ring
    r = math.hypot(nx, ny)
    ring_d = abs(r - 0.74)
    if ring_d < 0.020:
        c = blend(c, RING, max(0.0, 1.0 - max(0.0, ring_d - 0.011) / 0.009))

    # Leaf body
    if in_leaf(nx, ny):
        c = blend(c, ACCENT, 1.0)

    # Central crisp manuscript stem / vein in warm paper
    stem_d = dist_segment(nx, ny, 0.0, -0.32, 0.0, 0.47)
    if stem_d < 0.032:
        c = blend(c, BG, max(0.0, 1.0 - max(0.0, stem_d - 0.024) / 0.008))

    # Symmetrical side veins
    veins = [
        (0.0, 0.03, -0.17, -0.11),
        (0.0, 0.03,  0.17, -0.11),
        (0.0, 0.21, -0.15,  0.09),
        (0.0, 0.21,  0.15,  0.09),
    ]
    for ax, ay, bx, by in veins:
        vd = dist_segment(nx, ny, ax, ay, bx, by)
        if vd < 0.024:
            c = blend(c, BG, max(0.0, 1.0 - max(0.0, vd - 0.017) / 0.007) * 0.92)

    return c


def write_png(path, size, scale=1.0):
    raw = bytearray()
    offsets = ((0.25, 0.25), (0.75, 0.25), (0.25, 0.75), (0.75, 0.75))
    for y in range(size):
        raw.append(0)  # PNG filter type None
        for x in range(size):
            r = g = b = 0.0
            for ox, oy in offsets:
                sr, sg, sb, _ = sample_pixel(x + ox, y + oy, size, scale=scale)
                r += sr
                g += sg
                b += sb
            raw.append(int(round(r * 0.25)))
            raw.append(int(round(g * 0.25)))
            raw.append(int(round(b * 0.25)))

    def chunk(tag, data):
        return (
            struct.pack('>I', len(data))
            + tag
            + data
            + struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    ihdr = struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)  # 8-bit RGB (opaque, iOS-safe)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(bytes(raw), 9)) + chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(png)


def main():
    out_dir = os.path.join(os.path.dirname(__file__), '..', 'assets', 'icons')
    os.makedirs(out_dir, exist_ok=True)
    specs = [
        ('favicon-32.png', 32, 1.05),
        ('apple-touch-icon.png', 180, 0.92),
        ('icon-192.png', 192, 0.94),
        ('icon-512.png', 512, 0.96),
        ('icon-512-maskable.png', 512, 0.74),
    ]
    for name, sz, sc in specs:
        target = os.path.join(out_dir, name)
        write_png(target, sz, scale=sc)
        print(f'Generated {name} ({sz}x{sz}, scale={sc})')


if __name__ == '__main__':
    main()
