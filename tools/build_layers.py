"""Cut assets/temples/hero-gopuram.webp into depth layers for the hero. Run from the repo root."""
import cv2, numpy as np
src = cv2.imread('assets/temples/hero-gopuram.webp'); H, W = src.shape[:2]
poly = lambda m, pts, v: cv2.fillPoly(m, [np.array(pts, np.int32)], int(v))

# --- sky vs. everything else (GrabCut, seeded by a hand-traced skyline) ---
skyline = [(0,0),(150,0),(165,340),(215,345),(300,395),(380,436),(470,432),(540,448),(597,452),
           (603,430),(641,330),(640,274),(662,272),(668,294),(716,294),(722,250),(731,250),(737,294),(792,294),
           (798,272),(818,272),(816,330),(843,350),(849,420),(856,416),(910,406),(960,397),(1040,383),(1110,390),
           (1180,382),(1238,372),(1268,200),(1290,0),(1440,0),(1440,810),(0,810)]
solid = np.zeros((H,W), np.uint8); poly(solid, skyline, 1)
k = np.ones((7,7), np.uint8)
mask = np.where(cv2.dilate(solid,k)==0, cv2.GC_BGD, cv2.GC_PR_BGD).astype(np.uint8)
mask[solid==1] = cv2.GC_PR_FGD; mask[cv2.erode(solid,k)==1] = cv2.GC_FGD
cv2.grabCut(src, mask, None, np.zeros((1,65)), np.zeros((1,65)), 6, cv2.GC_INIT_WITH_MASK)
land = np.isin(mask, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.uint8)

# the row of small gold finials is too fine for GrabCut: key it by colour against the sky
box = src[264:298, 660:798].astype(int)
sat = cv2.cvtColor(src[264:298, 660:798], cv2.COLOR_BGR2HSV)
land[264:298, 660:798] |= ((sat[...,1] > 95) | (sat[...,2] < 185)).astype(np.uint8)

# --- foreground frame: pillars, garlands, canopy, hanging and front lamps ---
rough = np.zeros((H,W), np.uint8)
poly(rough, [(0,0),(690,0),(640,90),(540,150),(420,130),(330,190),(285,290),(250,325),(195,330),(192,590),(240,690),(295,710),(295,810),(0,810)], 1)
poly(rough, [(930,0),(1440,0),(1440,810),(1155,810),(1155,705),(1215,690),(1235,620),(1235,350),(1140,340),(1140,190),(1090,185),(1020,90),(940,45)], 1)
sky = 1 - land
# inside the sky, keep only what differs from the sky: leaves, chains, garlands
hsv = cv2.cvtColor(src, cv2.COLOR_BGR2HSV)
smooth = cv2.medianBlur(src, 31)
detail = ((np.abs(src.astype(int)-smooth.astype(int)).sum(2) > 55) | (hsv[...,2] < 120)).astype(np.uint8)
detail = cv2.morphologyEx(detail, cv2.MORPH_CLOSE, np.ones((5,5),np.uint8))
front = rough.copy()
top = np.zeros((H,W),np.uint8); top[:360] = 1; top[:, :165] = 0; top[:, 1290:] = 0
front[(top==1) & (detail==0)] = 0
land_all = np.maximum(land, front)

def soft(m): return cv2.GaussianBlur((m*255).astype(np.uint8), (3,3), 0)
def rgba(img, m): return np.dstack([img, soft(m)])

# sky plate: paint out the baked-in sun and fill behind the land
hole = cv2.dilate(np.maximum(land_all, detail*rough), np.ones((9,9),np.uint8))
cv2.circle(hole, (965,378), 52, 1, -1)
small = cv2.resize(src, (360,203)); hm = cv2.resize(hole, (360,203), interpolation=cv2.INTER_NEAREST)
plate = cv2.resize(cv2.inpaint(small, hm*255, 9, cv2.INPAINT_TELEA), (W,H), interpolation=cv2.INTER_CUBIC)
a = cv2.GaussianBlur(hole.astype(np.float32), (21,21), 0)[...,None]
plate = (src*(1-a) + cv2.GaussianBlur(plate,(31,31),0)*a).astype(np.uint8)

# temple layer: fill underneath the foreground so parallax never shows a double edge
grow = cv2.dilate(front, np.ones((11,11),np.uint8))
under = cv2.inpaint(src, (grow & land)*255, 7, cv2.INPAINT_TELEA)
mid = land.copy(); mid[(front==1) & (np.arange(H)[:,None] < 330)] = 0

out = 'assets/hero/'
q = [cv2.IMWRITE_WEBP_QUALITY, 86]
cv2.imwrite(out+'sky.webp', plate, q)
cv2.imwrite(out+'temple.webp', rgba(under, mid), q)
fr = rgba(src, front)
cv2.imwrite(out+'front-left.webp', fr[:, :720], q)
cv2.imwrite(out+'front-right.webp', fr[:, 720:], q)

# soft, horizontally tileable cloud strip
rng = np.random.default_rng(7); n = np.zeros((256,1024), np.float32)
for cells, amp in ((4,1),(8,.55),(16,.3),(32,.16),(64,.08)):
    g = rng.random((max(2,cells//2), cells)).astype(np.float32)
    g = np.hstack([g[:,-2:], g, g[:,:2]])
    big = cv2.resize(g, ((cells+4)*(1024//cells), 256), interpolation=cv2.INTER_CUBIC)
    n += amp * big[:, 2*(1024//cells):2*(1024//cells)+1024]
n = (n-n.min())/(n.max()-n.min())
alpha = np.clip((n-.48)*2.6, 0, 1) * np.sin(np.linspace(0,np.pi,256))[:,None]
col = np.zeros((256,1024,3), np.uint8); col[:] = (205,228,255)
cv2.imwrite(out+'clouds.webp', np.dstack([col, (alpha*210).astype(np.uint8)]), q)

# previews for checking the cut
chk = src.copy(); chk[land==0] = (255,0,255); cv2.imwrite('/home/claude/review/land.jpg', chk)
chk = src.copy(); chk[front==0] = (255,0,255); cv2.imwrite('/home/claude/review/front.jpg', chk)
