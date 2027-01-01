"""Shared helpers: turn RGBA frames of one person into an aligned sprite sequence + manifest entry."""
import json, pathlib
import cv2, numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/characters/film'
STRIDE = {'groom': .78, 'bride': .66}   # distance per walk cycle, in body heights

def person_only(rgba):
    n, lab, st, _ = cv2.connectedComponentsWithStats((rgba[..., 3] > 40).astype(np.uint8))
    if n < 2: raise SystemExit('No person found in a frame - check the background colour.')
    keep = 1 + st[1:, cv2.CC_STAT_AREA].argmax()
    near = cv2.dilate((lab == keep).astype(np.uint8), np.ones((5, 5), np.uint8))
    out = rgba.copy(); out[..., 3] = np.where(near, out[..., 3], 0)
    return out

def write_action(who, action, frames, max_figure=900):
    boxes = []
    for f in frames:
        ys, xs = np.nonzero(f[..., 3] > 40)
        top, bottom = ys.min(), ys.max() + 1
        upper = ys < top + .4 * (bottom - top)          # head and torso do not swing with the legs
        boxes.append((top, bottom, xs.min(), xs.max() + 1, xs[upper].mean()))
    floor = max(b[1] for b in boxes)                    # one floor line keeps the natural bob
    height = floor - min(b[0] for b in boxes) + 4
    half = int(max(max(c - l, r - c) for _, _, l, r, c in boxes)) + 4
    standing = boxes[0][1] - boxes[0][0]
    scale = min(1, max_figure / standing)
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob(f'{who}-{action}-*.webp'): old.unlink()
    names = []
    for i, (f, b) in enumerate(zip(frames, boxes)):
        canvas = np.zeros((height, half * 2, 4), np.uint8)
        dx, dy = int(round(half - b[4])), height - floor
        h, w = f.shape[:2]
        x0, y0 = max(0, dx), max(0, dy); x1, y1 = min(half * 2, dx + w), min(height, dy + h)
        canvas[y0:y1, x0:x1] = f[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
        if scale < 1: canvas = cv2.resize(canvas, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
        name = f'{who}-{action}-{i:03}.webp'
        cv2.imwrite(str(OUT / name), canvas, [cv2.IMWRITE_WEBP_QUALITY, 84])
        names.append(f'assets/characters/film/{name}')
    path = OUT / 'manifest.json'
    data = json.loads(path.read_text()) if path.exists() else {}
    entry = data.setdefault(who, {})
    entry['stride'] = STRIDE[who]
    entry[action] = {'figure': round(standing / height, 4), 'aspect': round(half * 2 / height, 4), 'frames': names}
    path.write_text(json.dumps(data, indent=1))
    print(who, action, len(names), 'frames')
