# Draws the khan-atlas silk. Run: uv run --with numpy --with scipy --with pillow ideas/silk.py
import os
import numpy as np
from scipy.ndimage import gaussian_filter1d as blur
from PIL import Image
rng = np.random.default_rng(11)
W, H = 2184, 480                                  # threads run left to right
y, x = np.mgrid[0:H, 0:W].astype(float)
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)]) / 255
walk = blur(rng.standard_normal(H), 9); walk /= walk.std()
bundle = np.repeat(rng.standard_normal(H // 4 + 1), 4)[:H]
x = x + (9 * walk + 9 * bundle + 5 * rng.standard_normal(H))[:, None]     # each thread slips a little
img = np.ones((H, W, 3)) * rgb("1E2F8F")
def almond(cx0, cy, a, b, rings, P):
    u = (x - cx0 + P / 2) % P - P / 2
    d = np.abs(u) / a + (np.abs(y - cy) / b) ** 1.7
    for lim, c in rings: img[d < lim] = rgb(c)
P = 364
almond(0, H * .5, 172, 205, [(1, "FFF6E3"), (.86, "D3123F"), (.60, "FFC21A"), (.44, "12183F"), (.27, "FFF6E3"), (.15, "D3123F")], P)
for cy in (0, H):
    almond(P / 2, cy, 150, 190, [(1, "FFF6E3"), (.84, "0B8F7A"), (.52, "FFC21A"), (.33, "D3123F")], P)
img = blur(img, 5, axis=1)                         # dye bleeds along the thread
sheen = 1 + .05 * np.sin(x / 210 + y / 90) + .045 * rng.standard_normal(H)[:, None]
img *= sheen[..., None]
end = W - 34 - 26 * np.repeat(rng.random(H // 8 + 1), 8)[:H]             # loose threads at the cut end
gap = (np.arange(H) % 8 < 5)
fade = np.where(gap, end, W - 78)
alpha = np.clip((fade[:, None] - np.arange(W)[None]) / 3, 0, 1)
out = np.dstack([np.clip(img, 0, 1), alpha])
out = out.reshape(H // 2, 2, W // 2, 2, 4).mean((1, 3))
Image.fromarray((out * 255).astype("uint8"), "RGBA").save(os.path.join(os.path.dirname(os.path.abspath(__file__)), "silk.webp"), quality=90)
