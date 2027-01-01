"""On Colab's T4, not on the laptop: depth maps and outlines of everything in the photos /content/garni_*.jpg, into /content/vis.zip (about 5 min).
Upload the photos, run this file with the Colab CLI (see render/cloud/t4.py for the commands), unpack into stone_symphony/maps/, then run stone_assets.py."""
import subprocess, sys, glob, os, json, time
t0 = time.time()
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "transformers", "accelerate", "opencv-python-headless"], check=True)
import numpy as np, cv2, torch
from PIL import Image
from transformers import pipeline
os.makedirs("/content/vis", exist_ok=True)
files = sorted(glob.glob("/content/garni_*.jpg")); print(files, torch.cuda.get_device_name(0))
dp = pipeline("depth-estimation", model="depth-anything/Depth-Anything-V2-Large-hf", device=0)
for f in files:
    im = Image.open(f).convert("RGB"); n = os.path.basename(f)[:-4]
    d = dp(im)["predicted_depth"]; d = d.squeeze().float().cpu().numpy() if hasattr(d, "cpu") else np.asarray(d)
    d = (d - d.min()) / (d.max() - d.min()); k = 1920 / max(im.size)
    d = cv2.resize(d, (int(im.size[0] * min(1, k)), int(im.size[1] * min(1, k))), interpolation=cv2.INTER_CUBIC)
    cv2.imwrite(f"/content/vis/{n}_depth.png", (np.clip(d, 0, 1) * 65535).astype(np.uint16)); print("depth", n, d.shape, f"{time.time()-t0:.0f}s", flush=True)
del dp; torch.cuda.empty_cache()
sg = pipeline("mask-generation", model="facebook/sam-vit-huge", device=0)
for n in ("garni_ends", "garni_bands"):
    im = Image.open(f"/content/{n}.jpg").convert("RGB"); W, H = im.size; out = []
    tiles = [(0, 0, W, H)] + [(int(x * W / 4), int(y * H / 4), int((x + 2) * W / 4), int((y + 2) * H / 4)) for x in range(3) for y in range(3)]
    for q, (a, b, c, e) in enumerate(tiles):
        r = sg(im.crop((a, b, c, e)), points_per_batch=24, pred_iou_thresh=0.86, stability_score_thresh=0.9)
        for m, s in zip(r["masks"], r["scores"]):
            m = np.asarray(m).astype(np.uint8); cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
            if not cs: continue
            p = max(cs, key=cv2.contourArea); A = cv2.contourArea(p)
            if A < 1500 or A > 0.06 * W * H: continue
            x, y, w, h = cv2.boundingRect(p)
            if q and (x < 3 or y < 3 or x + w > c - a - 3 or y + h > e - b - 3): continue
            out.append(dict(score=float(s), area=float(A), tile=q, pts=(cv2.approxPolyDP(p, 1.5, True)[:, 0] + [a, b]).tolist()))
        print(n, "tile", q, len(out), f"{time.time()-t0:.0f}s", flush=True)
    json.dump(dict(size=[W, H], masks=out), open(f"/content/vis/{n}_masks.json", "w"))
subprocess.run("cd /content/vis && zip -q /content/vis.zip *", shell=True, check=True); print("VIS DONE", f"{time.time()-t0:.0f}s")
