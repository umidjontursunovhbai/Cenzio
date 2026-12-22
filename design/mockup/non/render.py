# Renders the non (Tashkent flatbread) for the widgets. One image per share of money left.
# Run: uv run --with numpy --with scipy --with pillow non/render.py 100 55 15 0
import sys, os
import numpy as np
from scipy.ndimage import gaussian_filter as blur
from PIL import Image

N, OUT = 1280, 640
rng = np.random.default_rng(7)
y, x = np.mgrid[-1:1:N * 1j, -1:1:N * 1j] * 1.04
r, a = np.hypot(x, y), np.arctan2(y, x)
px = N / 2.08

def noise(s):
    n = blur(rng.standard_normal((N, N)), s * px, mode="wrap")
    return n / n.std()

def smooth(lo, hi, v):
    t = np.clip((v - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)

def mix(c1, c2, t):
    return c1 + (c2 - c1) * t[..., None]

rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255
big, mid, fine, grain = noise(.16), noise(.05), noise(.014), noise(.004)

# ---- shape: a puffy rim around a thin stamped middle
edge = .955 + .010 * np.sin(3 * a + 1) + .007 * np.sin(5 * a) + .004 * mid
rr = r / edge
t = np.clip((rr - .755) / .245, -1.35, 1)
rim = np.sqrt(np.clip(1 - np.where(t < 0, t / 1.35, t) ** 2, 0, 1)) ** .9
rim = np.where(rr < .62, blur(rim, .035 * px), rim)
h = .26 * rim * (1 + .05 * big) + .045 * (rr < 1)
h += .007 * mid * rim + .0022 * fine

# ---- the chekich stamp: rings of pricks and a flower
pits = np.zeros_like(h)
def prick(cx, cy, s):
    global pits
    pits = np.maximum(pits, np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s * s)))
for rad, n, s, off in [(0, 1, .017, 0), (.075, 8, .011, 0), (.30, 32, .010, 0), (.345, 36, .010, .5), (.415, 22, .013, 0)]:
    for k in range(n):
        q = 2 * np.pi * (k + off) / n
        prick(rad * np.cos(q), rad * np.sin(q), s)
for k in range(8):                                   # eight petals
    q = 2 * np.pi * k / 8
    for u in np.linspace(0, 1, 9):
        for side in (-1, 1):
            d, w = .115 + .145 * u, side * .043 * np.sin(np.pi * u)
            prick(d * np.cos(q) - w * np.sin(q), d * np.sin(q) + w * np.cos(q), .0085)
h -= .030 * pits

# ---- sesame
seeds = np.zeros_like(h)
for _ in range(210):
    q, d = rng.uniform(0, 2 * np.pi), np.sqrt(rng.uniform(.0, .50))
    cx, cy, o = d * np.cos(q), d * np.sin(q), rng.uniform(0, np.pi)
    u, v = (x - cx) * np.cos(o) + (y - cy) * np.sin(o), -(x - cx) * np.sin(o) + (y - cy) * np.cos(o)
    seeds = np.maximum(seeds, np.clip(1 - (u / .0145) ** 2 - (v / .0085) ** 2, 0, 1) ** .5)
h += .012 * seeds

# ---- crust colour: pale in the hollows, deep gold to brown on the crown
bake = np.clip(.16 + .60 * rim ** 1.6 + .10 * big + .07 * mid + .03 * fine, 0, 1)
crust = mix(rgb("F6D596"), rgb("E9A441"), smooth(.05, .45, bake))
crust = mix(crust, rgb("C26A1E"), smooth(.45, .80, bake))
crust = mix(crust, rgb("8C3F12"), smooth(.80, 1.05, bake))
crust = mix(crust, rgb("9A5520"), .80 * pits)
crust = mix(crust, rgb("FFF0CE"), .92 * smooth(.1, .6, seeds))
tear_noise = .020 * mid + .011 * fine

def ray_distance(q):
    dx, dy = np.cos(q), np.sin(q)
    along = np.clip(x * dx + y * dy, 0, None)
    return np.hypot(x - along * dx, y - along * dy)

def render(left):
    H, col, crumb = h.copy(), crust.copy(), np.zeros_like(h)
    alpha = 1 - smooth(.992, 1.0, rr)
    if left < 100:
        gone = 2 * np.pi * (1 - left / 100)          # torn off clockwise from the top
        clock = (a + np.pi / 2) % (2 * np.pi)
        dist = np.minimum(ray_distance(-np.pi / 2), ray_distance(gone - np.pi / 2))
        d = np.where(clock < gone, -dist, dist) + tear_noise
        if left == 0: d = np.full_like(d, -1)
        crumb = 1 - smooth(.050, .068, d + .012 * mid)
        holes = smooth(.5, 1.7, noise_holes)
        soft = mix(rgb("FFF3D6"), rgb("E3BC78"), np.clip(holes * .9 + .12 * fine, 0, 1))
        col = mix(col, soft, crumb)
        H = H * (1 - crumb * (1 - smooth(-.01, .075, d) * .8)) - .014 * holes * crumb
        torn = smooth(-.002, .004, d)
        bits = np.zeros_like(h)
        lr = np.random.default_rng(3)
        for _ in range(9 if left else 22):
            q = lr.uniform(.12, .88) * gone - np.pi / 2
            dd = lr.uniform(.25, .82)
            s = lr.uniform(.008, .021)
            bx, by = dd * np.cos(q), dd * np.sin(q)
            bits = np.maximum(bits, np.clip(1 - ((x - bx) ** 2 + (y - by) ** 2) / s ** 2 + .22 * fine, 0, 1) * (np.hypot(x - bx, y - by) < 2 * s))
        b = smooth(.1, .35, bits) * (1 - torn)
        col = mix(col, rgb("DDA04A"), b)
        H = H * torn + .03 * np.sqrt(bits) * b
        alpha = alpha * np.maximum(torn, b)
    S = blur(H, 1.6)
    gy, gx = np.gradient(S * px)
    nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1)
    nx, ny = -gx * nz, -gy * nz
    L = np.array([-.50, -.62, .60]); L /= np.linalg.norm(L)
    diff = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
    V = L + [0, 0, 1]; V /= np.linalg.norm(V)
    spec = np.clip(nx * V[0] + ny * V[1] + nz * V[2], 0, 1) ** 26
    ao = np.clip(1 - 2.6 * np.clip(blur(H, .045 * px) - H, 0, 1), .55, 1)
    light = .50 + .74 * diff
    light = light + (np.clip(light, .93, 1.08) - light) * .8 * crumb     # soft inside stays bright
    ao = ao + (1 - ao) * .6 * crumb
    img = col * light[..., None] * ao[..., None] ** np.array([.7, 1.0, 1.25])
    img += .17 * spec[..., None] * np.array([1, .93, .78]) * rim[..., None]
    img *= 1 + .018 * grain[..., None]
    out = np.dstack([np.clip(img, 0, 1), np.clip(alpha, 0, 1)])
    out[..., :3] *= out[..., 3:]
    small = out.reshape(OUT, 2, OUT, 2, 4).mean((1, 3))
    small[..., :3] /= np.maximum(small[..., 3:], 1e-4)
    Image.fromarray((np.clip(small, 0, 1) * 255).astype("uint8"), "RGBA").save(
        os.path.join(os.path.dirname(os.path.abspath(__file__)), f"non-{left}.webp"), quality=88)

noise_holes = noise(.009)
for v in sys.argv[1:]:
    render(int(v))
