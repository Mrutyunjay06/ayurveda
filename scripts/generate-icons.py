#!/usr/bin/env python3
"""
Deterministic, zero-dependency PNG icon generator for Ayurveda PWA.

Renders the flat mortar-pestle + leaf icon directly from
assets/icons/icon.svg (the single source of truth) and the promo asset
from assets/promo/icon-3d.svg. The previous leaf-on-paper emblem is gone:
this script contains no copy of it and cannot restore it — edit the SVGs
and re-run `npm run icons` instead.

Pure Python stdlib: a small SVG subset renderer (rect/path/ellipse,
linear+radial gradients, nested translate/scale transforms, stroke
ribbons, feDropShadow/feGaussianBlur approximations) with supersampling,
emitting opaque square RGB PNGs (devices apply their own masking).
The maskable icon keeps the background filling the whole canvas and
scales the artwork to 85% about the centre.
"""
import math
import os
import re
import struct
import xml.etree.ElementTree as ET
import zlib

ROOT = os.path.join(os.path.dirname(__file__), '..')
FLAT_SVG = os.path.join(ROOT, 'assets', 'icons', 'icon.svg')
PROMO_SVG = os.path.join(ROOT, 'assets', 'promo', 'icon-3d.svg')
MASKABLE_ARTWORK_SCALE = 0.85


# ---------------------------------------------------------------- colours
def parse_color(value):
    value = value.strip()
    if value.startswith('#'):
        h = value[1:]
        if len(h) == 3:
            h = ''.join(c * 2 for c in h)
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    raise ValueError(f'unsupported colour: {value!r}')


# ---------------------------------------------------------------- geometry
def apply(mat, x, y):
    a, b, c, d, e, f = mat
    return (a * x + c * y + e, b * x + d * y + f)


def compose(m1, m2):
    """m1 after m2."""
    a1, b1, c1, d1, e1, f1 = m1
    a2, b2, c2, d2, e2, f2 = m2
    return (
        a1 * a2 + c1 * b2,
        b1 * a2 + d1 * b2,
        a1 * c2 + c1 * d2,
        b1 * c2 + d1 * d2,
        a1 * e2 + c1 * f2 + e1,
        b1 * e2 + d1 * f2 + f1,
    )


def parse_transform(text):
    mat = (1.0, 0.0, 0.0, 1.0, 0.0, 0.0)
    for name, args in re.findall(r'(translate|scale)\(([^)]*)\)', text or ''):
        nums = [float(v) for v in re.split(r'[\s,]+', args.strip()) if v]
        if name == 'translate':
            step = (1.0, 0.0, 0.0, 1.0, nums[0], nums[1] if len(nums) > 1 else 0.0)
        else:
            step = (nums[0], 0.0, 0.0, nums[1] if len(nums) > 1 else nums[0], 0.0, 0.0)
        mat = compose(mat, step)
    return mat


def flatten_path(d):
    """Return list of subpaths, each a list of (x, y) points (cubics flattened)."""
    tokens = re.findall(r'[MLHVCZmlhvcz]|-?\d*\.?\d+(?:e[-+]?\d+)?', d)
    subpaths, current, pos, i, cmd = [], [], (0.0, 0.0), 0, None

    def num():
        nonlocal i
        v = float(tokens[i])
        i += 1
        return v

    while i < len(tokens):
        if re.fullmatch(r'[MLHVCZmlhvcz]', tokens[i]):
            cmd = tokens[i]
            i += 1
            if cmd in 'Zz':
                if current:
                    subpaths.append(current)
                    current = []
                continue
        if cmd in 'Mm':
            x, y = num(), num()
            if cmd == 'm':
                x, y = pos[0] + x, pos[1] + y
            if current:
                subpaths.append(current)
            current = [(x, y)]
            pos = (x, y)
            cmd = 'L' if cmd == 'M' else 'l'
        elif cmd in 'Ll':
            x, y = num(), num()
            if cmd == 'l':
                x, y = pos[0] + x, pos[1] + y
            current.append((x, y))
            pos = (x, y)
        elif cmd in 'Hh':
            x = num()
            if cmd == 'h':
                x += pos[0]
            current.append((x, pos[1]))
            pos = (x, pos[1])
        elif cmd in 'Vv':
            y = num()
            if cmd == 'v':
                y += pos[1]
            current.append((pos[0], y))
            pos = (pos[0], y)
        elif cmd in 'Cc':
            pts = [(num(), num()) for _ in range(3)]
            if cmd == 'c':
                pts = [(pos[0] + x, pos[1] + y) for x, y in pts]
            (x1, y1), (x2, y2), (x3, y3) = pts
            x0, y0 = pos
            steps = 48
            for s in range(1, steps + 1):
                t = s / steps
                u = 1 - t
                current.append((
                    u ** 3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * x3,
                    u ** 3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * y3,
                ))
            pos = (x3, y3)
        else:
            raise ValueError(f'unsupported path command {cmd!r} in {d!r}')
    if current:
        subpaths.append(current)
    return subpaths


def rounded_rect_points(x, y, w, h, rx):
    if rx <= 0:
        return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
    rx = min(rx, w / 2, h / 2)
    pts = []
    for cx, cy, start in ((x + w - rx, y + rx, -90), (x + w - rx, y + h - rx, 0),
                          (x + rx, y + h - rx, 90), (x + rx, y + rx, 180)):
        for s in range(13):
            ang = math.radians(start + s * 7.5)
            pts.append((cx + rx * math.cos(ang), cy + rx * math.sin(ang)))
    return pts


def ellipse_points(cx, cy, rx, ry):
    return [(cx + rx * math.cos(math.radians(s * 3)),
             cy + ry * math.sin(math.radians(s * 3))) for s in range(120)]


# ---------------------------------------------------------------- SVG model
class Gradient:
    def __init__(self, el):
        self.kind = el.tag.rsplit('}', 1)[-1]
        self.attrs = el.attrib
        self.stops = []
        for stop in el:
            if stop.tag.rsplit('}', 1)[-1] != 'stop':
                continue
            self.stops.append((
                float(stop.get('offset', 0)),
                parse_color(stop.get('stop-color', '#000')),
                float(stop.get('stop-opacity', 1)),
            ))
        self.stops.sort()

    def color_at(self, t):
        t = max(0.0, min(1.0, t))
        stops = self.stops
        if t <= stops[0][0]:
            return stops[0][1], stops[0][2]
        if t >= stops[-1][0]:
            return stops[-1][1], stops[-1][2]
        for (o1, c1, a1), (o2, c2, a2) in zip(stops, stops[1:]):
            if o1 <= t <= o2:
                f = 0.0 if o2 == o1 else (t - o1) / (o2 - o1)
                return tuple(c1[k] + (c2[k] - c1[k]) * f for k in range(3)), a1 + (a2 - a1) * f
        return stops[-1][1], stops[-1][2]


class Shape:
    def __init__(self, polygons, fill, stroke=None, stroke_width=0.0,
                 opacity=1.0, filter_id=None, is_background=False):
        self.polygons = polygons          # list of point lists, SVG coords
        self.fill = fill                  # colour tuple | ('url', id) | None
        self.stroke = stroke
        self.stroke_width = stroke_width
        self.opacity = opacity
        self.filter_id = filter_id
        self.is_background = is_background


def load_svg(path):
    tree = ET.parse(path)
    root = tree.getroot()
    view_box = [float(v) for v in root.get('viewBox', '0 0 512 512').split()]
    gradients, filters, shapes = {}, {}, []

    def tag(el):
        return el.tag.rsplit('}', 1)[-1]

    def paint(value, inherited):
        if value is None:
            return inherited
        if value == 'none':
            return None
        m = re.fullmatch(r'url\(#([^)]+)\)', value.strip())
        return ('url', m.group(1)) if m else parse_color(value)

    def walk(el, mat, fill, opacity):
        name = tag(el)
        if name == 'defs':
            for child in el:
                cname = tag(child)
                if cname in ('linearGradient', 'radialGradient'):
                    gradients[child.get('id')] = Gradient(child)
                elif cname == 'filter':
                    filters[child.get('id')] = [c for c in child]
            return
        mat = compose(mat, parse_transform(el.get('transform', '')))
        fill = paint(el.get('fill'), fill)
        opacity = opacity * float(el.get('opacity', 1))
        filter_id = None
        m = re.fullmatch(r'url\(#([^)]+)\)', (el.get('filter') or '').strip())
        if m:
            filter_id = m.group(1)

        def xform(pts):
            return [apply(mat, x, y) for x, y in pts]

        if name == 'rect':
            x, y = float(el.get('x', 0)), float(el.get('y', 0))
            w, h = float(el.get('width')), float(el.get('height'))
            rx = float(el.get('rx', 0))
            is_bg = (x, y, w, h) == (view_box[0], view_box[1], view_box[2], view_box[3])
            shapes.append(Shape([xform(rounded_rect_points(x, y, w, h, rx))],
                                fill, opacity=opacity, filter_id=filter_id,
                                is_background=is_bg))
        elif name == 'ellipse':
            pts = ellipse_points(float(el.get('cx')), float(el.get('cy')),
                                 float(el.get('rx')), float(el.get('ry')))
            shapes.append(Shape([xform(pts)], fill, opacity=opacity,
                                filter_id=filter_id))
        elif name == 'path':
            polys = [xform(pts) for pts in flatten_path(el.get('d'))]
            stroke = paint(el.get('stroke'), None)
            # Stroke width scales with the transform (uniform scales only here).
            scale = math.hypot(mat[0], mat[1])
            shapes.append(Shape(polys, fill, stroke=stroke,
                                stroke_width=float(el.get('stroke-width', 0)) * scale,
                                opacity=opacity, filter_id=filter_id))
        for child in el:
            walk(child, mat, fill, opacity)

    walk(root, (1.0, 0.0, 0.0, 1.0, 0.0, 0.0), (0, 0, 0), 1.0)
    return view_box, gradients, filters, shapes


# ---------------------------------------------------------------- rasteriser
class Canvas:
    def __init__(self, size):
        self.size = size
        self.rows = [bytearray(size * 3) for _ in range(size)]

    def blend_span(self, y, x0, x1, color_fn):
        if y < 0 or y >= self.size:
            return
        x0 = max(0, x0)
        x1 = min(self.size - 1, x1)
        row = self.rows[y]
        for x in range(x0, x1 + 1):
            (r, g, b), a = color_fn(x, y)
            if a >= 1.0:
                row[x * 3:x * 3 + 3] = bytes((int(r), int(g), int(b)))
            elif a > 0:
                i = x * 3
                row[i] = int(row[i] * (1 - a) + r * a)
                row[i + 1] = int(row[i + 1] * (1 - a) + g * a)
                row[i + 2] = int(row[i + 2] * (1 - a) + b * a)


def polygon_spans(points, size):
    """Yield (y, x0, x1) scanline spans for a polygon in pixel coords."""
    ys = [p[1] for p in points]
    y_lo = max(0, int(math.floor(min(ys))))
    y_hi = min(size - 1, int(math.ceil(max(ys))))
    edges = list(zip(points, points[1:] + points[:1]))
    for y in range(y_lo, y_hi + 1):
        cy = y + 0.5
        xs = []
        for (x1, y1), (x2, y2) in edges:
            if (y1 <= cy < y2) or (y2 <= cy < y1):
                xs.append(x1 + (cy - y1) * (x2 - x1) / (y2 - y1))
        xs.sort()
        for i in range(0, len(xs) - 1, 2):
            yield y, int(math.ceil(xs[i] - 0.5)), int(math.floor(xs[i + 1] - 0.5))


def fill_alpha(points, size):
    alpha = bytearray(size * size)
    for y, x0, x1 in polygon_spans(points, size):
        x0, x1 = max(0, x0), min(size - 1, x1)
        if x1 >= x0:
            alpha[y * size + x0:y * size + x1 + 1] = b'\xff' * (x1 - x0 + 1)
    return alpha


def box_blur(alpha, size, radius):
    if radius < 1:
        return alpha
    for _ in range(2):  # two box passes ≈ gaussian
        # horizontal
        out = bytearray(size * size)
        for y in range(size):
            row = alpha[y * size:(y + 1) * size]
            prefix = [0]
            for v in row:
                prefix.append(prefix[-1] + v)
            for x in range(size):
                lo, hi = max(0, x - radius), min(size, x + radius + 1)
                out[y * size + x] = (prefix[hi] - prefix[lo]) // (hi - lo)
        # vertical
        alpha = bytearray(size * size)
        for x in range(size):
            prefix = [0]
            for y in range(size):
                prefix.append(prefix[-1] + out[y * size + x])
            for y in range(size):
                lo, hi = max(0, y - radius), min(size, y + radius + 1)
                alpha[y * size + x] = (prefix[hi] - prefix[lo]) // (hi - lo)
    return alpha


def composite_alpha(canvas, alpha, color, opacity):
    size = canvas.size
    r, g, b = color
    for y in range(size):
        row = canvas.rows[y]
        base = y * size
        for x in range(size):
            a = alpha[base + x] / 255.0 * opacity
            if a > 0:
                i = x * 3
                row[i] = int(row[i] * (1 - a) + r * a)
                row[i + 1] = int(row[i + 1] * (1 - a) + g * a)
                row[i + 2] = int(row[i + 2] * (1 - a) + b * a)


def paint_fn(paint, gradients, bbox, opacity):
    """Return fn(x, y) -> ((r,g,b), alpha) in pixel coords."""
    if isinstance(paint, tuple) and paint and paint[0] == 'url':
        grad = gradients[paint[1]]
        bx, by, bw, bh = bbox
        if grad.kind == 'linearGradient':
            x1 = float(grad.attrs.get('x1', 0)); y1 = float(grad.attrs.get('y1', 0))
            x2 = float(grad.attrs.get('x2', 1)); y2 = float(grad.attrs.get('y2', 0))
            dx, dy = x2 - x1, y2 - y1
            denom = dx * dx + dy * dy or 1.0

            def fn(x, y):
                u = (x - bx) / bw if bw else 0
                v = (y - by) / bh if bh else 0
                t = ((u - x1) * dx + (v - y1) * dy) / denom
                color, a = grad.color_at(t)
                return color, a * opacity
        else:
            cx = float(grad.attrs.get('cx', 0.5)); cy = float(grad.attrs.get('cy', 0.5))
            r = float(grad.attrs.get('r', 0.5)) or 0.5

            def fn(x, y):
                u = (x - bx) / bw if bw else 0
                v = (y - by) / bh if bh else 0
                t = math.hypot(u - cx, v - cy) / r
                color, a = grad.color_at(t)
                return color, a * opacity
        return fn
    color = paint
    return lambda x, y: (color, opacity)


def render(svg_path, size, artwork_scale=1.0):
    view_box, gradients, filters, shapes = load_svg(svg_path)
    ss = 2 if size <= 512 else 1
    px = size * ss
    canvas = Canvas(px)
    vb_x, vb_y, vb_w, vb_h = view_box
    unit = px / vb_w
    centre = px / 2.0

    def to_px(points, scale_artwork):
        out = []
        for x, y in points:
            X = (x - vb_x) * unit
            Y = (y - vb_y) * unit
            if scale_artwork != 1.0:
                X = centre + (X - centre) * scale_artwork
                Y = centre + (Y - centre) * scale_artwork
            out.append((X, Y))
        return out

    for shape in shapes:
        scale_artwork = 1.0 if shape.is_background else artwork_scale
        polys_px = [to_px(pts, scale_artwork) for pts in shape.polygons]
        all_pts = [p for poly in polys_px for p in poly]
        xs = [p[0] for p in all_pts]; ys = [p[1] for p in all_pts]
        bbox = (min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys))

        # Filters first (shadow / blur silhouette under the shape).
        for fel in filters.get(shape.filter_id, []):
            fname = fel.tag.rsplit('}', 1)[-1]
            if fname == 'feDropShadow':
                dx = float(fel.get('dx', 0)) * unit * scale_artwork
                dy = float(fel.get('dy', 0)) * unit * scale_artwork
                radius = max(1, int(float(fel.get('stdDeviation', 0)) * unit))
                color = parse_color(fel.get('flood-color', '#000'))
                opacity = float(fel.get('flood-opacity', 1)) * shape.opacity
                for poly in polys_px:
                    shifted = [(x + dx, y + dy) for x, y in poly]
                    alpha = box_blur(fill_alpha(shifted, px), px, radius)
                    composite_alpha(canvas, alpha, color, opacity)
            elif fname == 'feGaussianBlur':
                radius = max(1, int(float(fel.get('stdDeviation', 0)) * unit))
                if shape.fill is not None and not (isinstance(shape.fill, tuple) and shape.fill[0] == 'url'):
                    for poly in polys_px:
                        alpha = box_blur(fill_alpha(poly, px), px, radius)
                        composite_alpha(canvas, alpha, shape.fill, shape.opacity)
                shape = Shape(shape.polygons, None, shape.stroke,
                              shape.stroke_width, shape.opacity)

        if shape.fill is not None:
            fn = paint_fn(shape.fill, gradients, bbox, shape.opacity)
            for poly in polys_px:
                for y, x0, x1 in polygon_spans(poly, px):
                    canvas.blend_span(y, x0, x1, fn)

        if shape.stroke is not None and shape.stroke_width > 0:
            fn = paint_fn(shape.stroke, gradients, bbox, shape.opacity)
            radius = shape.stroke_width * unit * scale_artwork / 2.0
            for poly in polys_px:
                # Stamp filled circles along the flattened path (round caps/joins).
                stamps = []
                for (x1, y1), (x2, y2) in zip(poly, poly[1:]):
                    dist = math.hypot(x2 - x1, y2 - y1)
                    steps = max(1, int(dist / max(1.0, radius / 2)))
                    for s in range(steps):
                        stamps.append((x1 + (x2 - x1) * s / steps,
                                       y1 + (y2 - y1) * s / steps))
                stamps.append(poly[-1])
                for cx, cy in stamps:
                    circle = [(cx + radius * math.cos(math.radians(a * 15)),
                               cy + radius * math.sin(math.radians(a * 15)))
                              for a in range(24)]
                    for y, x0, x1 in polygon_spans(circle, px):
                        canvas.blend_span(y, x0, x1, fn)

    if ss == 1:
        return canvas.rows
    # Box-downsample supersampled rows.
    rows = []
    for y in range(size):
        row = bytearray(size * 3)
        for x in range(size):
            for ch in range(3):
                total = 0
                for dy in range(ss):
                    src = canvas.rows[y * ss + dy]
                    for dx in range(ss):
                        total += src[(x * ss + dx) * 3 + ch]
                row[x * 3 + ch] = total // (ss * ss)
        rows.append(row)
    return rows


def write_png(path, rows):
    size = len(rows)
    raw = b''.join(b'\x00' + bytes(row) for row in rows)

    def chunk(tag, data):
        return (struct.pack('>I', len(data)) + tag + data
                + struct.pack('>I', zlib.crc32(tag + data) & 0xFFFFFFFF))

    ihdr = struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)  # 8-bit RGB, opaque
    png = (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr)
           + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))
    with open(path, 'wb') as f:
        f.write(png)


def main():
    icons_dir = os.path.join(ROOT, 'assets', 'icons')
    promo_dir = os.path.join(ROOT, 'assets', 'promo')
    os.makedirs(icons_dir, exist_ok=True)
    os.makedirs(promo_dir, exist_ok=True)
    specs = [
        ('favicon-32.png', 32, 1.0),
        ('apple-touch-icon.png', 180, 1.0),
        ('icon-192.png', 192, 1.0),
        ('icon-512.png', 512, 1.0),
        ('icon-512-maskable.png', 512, MASKABLE_ARTWORK_SCALE),
    ]
    for name, sz, artwork_scale in specs:
        write_png(os.path.join(icons_dir, name),
                  render(FLAT_SVG, sz, artwork_scale=artwork_scale))
        print(f'Generated assets/icons/{name} ({sz}x{sz}, artwork_scale={artwork_scale})')
    # Promo only: deliberately NOT in manifest.webmanifest or sw.js precache.
    write_png(os.path.join(promo_dir, 'icon-3d-1024.png'), render(PROMO_SVG, 1024))
    print('Generated assets/promo/icon-3d-1024.png (1024x1024)')


if __name__ == '__main__':
    main()
