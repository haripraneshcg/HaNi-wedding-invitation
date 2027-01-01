"""Convert a green-screen video clip into hero animation frames.

  python3 tools/key_clip.py groom walk clip.mp4 --start 1.0 --end 2.1   (one full walk cycle: two steps)
  python3 tools/key_clip.py bride welcome clip.mp4                      (stop, turn, greet)
Needs ffmpeg, numpy and opencv-python.
"""
import argparse, pathlib, subprocess, tempfile
import cv2, numpy as np
from frames_lib import person_only, write_action

a = argparse.ArgumentParser()
a.add_argument('who', choices=['groom', 'bride']); a.add_argument('action', choices=['walk', 'welcome'])
a.add_argument('video'); a.add_argument('--start', type=float); a.add_argument('--end', type=float)
a.add_argument('--fps', type=float, default=0, help='default: 24 for walk, 12 for welcome')
o = a.parse_args()

with tempfile.TemporaryDirectory() as tmp:
    cmd = ['ffmpeg', '-v', 'error']
    if o.start is not None: cmd += ['-ss', str(o.start)]
    if o.end is not None: cmd += ['-to', str(o.end)]
    fps = o.fps or (24 if o.action == 'walk' else 12)
    subprocess.run(cmd + ['-i', str(pathlib.Path(o.video).resolve()), '-vf', f'fps={fps}', f'{tmp}/%04d.png'], check=True)
    frames = []
    for p in sorted(pathlib.Path(tmp).glob('*.png')):
        bgr = cv2.imread(str(p)).astype(np.float32)
        b, g, r = cv2.split(bgr)
        spill = g - np.maximum(r, b)
        alpha = 1 - np.clip((spill - 18) / 60, 0, 1)
        g = np.minimum(g, np.maximum(r, b))             # remove green fringe
        rgba = np.dstack([b, g, r, alpha * 255]).astype(np.uint8)
        frames.append(person_only(rgba))
write_action(o.who, o.action, frames)
