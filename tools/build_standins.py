"""Temporary stand-in figures, cut from the earlier nine-pose frames. Replaced by key_clip.py output."""
import cv2, numpy as np
from frames_lib import ROOT, person_only, write_action

def figures(i):
    im = cv2.imread(str(ROOT / f'assets/animations/hero-couple/frame-{i:02}.webp'), cv2.IMREAD_UNCHANGED)
    n, lab, st, cen = cv2.connectedComponentsWithStats((im[..., 3] > 40).astype(np.uint8))
    two = sorted(1 + np.argsort(st[1:, cv2.CC_STAT_AREA])[-2:], key=lambda k: cen[k][0])
    for k in two:
        part = im.copy(); part[..., 3] = np.where(lab == k, part[..., 3], 0)
        yield person_only(part)

pairs = [list(figures(i)) for i in range(1, 10)]
for idx, who in enumerate(('groom', 'bride')):
    write_action(who, 'walk', [p[idx] for p in pairs[:6]])
    write_action(who, 'welcome', [p[idx] for p in pairs[6:]])
