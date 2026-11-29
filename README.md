# 3D Micro-Voxel Coastal Waves — Interactive WebGL2 Demo

**Live Demo:** https://ottershrine.github.io/coastal-voxels/

Turned a 10-second handheld Pixel 9 beach clip into an orbitable, relightable 3D micro-voxel ocean scene using pure Node + ffmpeg + WebGL2 (built with **Gemini Neon**, `$0.00` cloud compute, zero neural nets at runtime).

## Bundle Contents
- `index.html` — Self-contained WebGL2 3D DDA voxel raymarcher (`384×96×320` rock volume, brick accelerator, 3 lighting moods, instanced 3D spray cubes, HDR bloom, desktop + mobile touch orbit).
- `data/meta.json` — Tracked camera pan/tilt, pre-sampled rock seeds, and sky cloud profile.
- `data/waves_loop.bin.gz` — Compressed `96×54×70` seamless crashing-wave loop field (`< 1 MB` total data).

## Run Locally
```bash
cd gamedev/demo-coastal-voxels
python3 -m http.server 8080
# open http://localhost:8080
```

## Instant Static Hosting (Zero Build Step)
- **GitHub Pages:** Copy `demo-coastal-voxels/` to a repo root or `docs/` folder and enable GitHub Pages.
- **Netlify Drop:** Drag the `demo-coastal-voxels/` folder directly onto https://app.netlify.com/drop.
- **Cloudflare Pages:** Deploy `demo-coastal-voxels/` with no build command and output directory `.`.
