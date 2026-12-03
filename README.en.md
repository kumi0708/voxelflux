# VoxelFlux

[日本語 README](README.md) · **[Open the live demo](https://kumi0708.github.io/voxelflux/)**

VoxelFlux turns a phone video into an orbitable voxel scene. The current sample uses the **first 15 seconds** of `IMG_8036.MOV`. Estimated depth separates the people, floor, and walls of a boxing gym while voxel colors and positions change with the video.

## Controls

| Control | Action |
| --- | --- |
| Drag / swipe | Orbit the scene |
| Mouse wheel | Zoom in or out |
| Play / pause | Control playback |
| Depth ON / OFF | Switch between estimated depth and a flat view |
| Reset view | Restore the initial angle and distance |

The demo supports desktop and touch input. Open it in a browser with WebGL support.

## How it works

1. The first 15 seconds of the source video are converted to a browser-friendly MP4.
2. [Depth Anything V2 Small](https://huggingface.co/depth-anything/Depth-Anything-V2-Small-hf) estimates relative depth every 0.1 seconds.
3. The browser displays each video frame as a 96 × 54 grid of colored cubes. Colors come from the video; front-to-back positions come from the depth data.
4. Depth frames are interpolated and rendered with Three.js / WebGL so the camera can orbit the scene.

The depth values are **relative estimates, not measured distances**. A single camera cannot recover hidden surfaces or exact 3D geometry, so gaps may be visible from oblique angles.

## Run locally

No build step is required. Start an HTTP server from the repository root:

```sh
python3 -m http.server 8080
```

Open <http://localhost:8080/>. Opening `index.html` directly as a file may prevent the browser from loading the video or depth data.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | Interface and voxel renderer |
| `assets/scene.mp4` | Browser-friendly 15-second clip |
| `assets/depth-10fps.bin` | 150 frames of 8-bit depth data |
| `preview.jpg` | Repository preview image |
| `vendor/` | Bundled Three.js and its license |
| `coastal-original.html`, `data/` | Original coastal demo from the upstream fork |

The depth file is headerless binary data. Each frame contains 96 × 54 bytes in row-major order from the top left. Values range from `0` (far) to `255` (near) and represent relative depth.

## Current scope

The page plays the prepared sample. **It does not yet offer a video upload and conversion UI.** Using another video requires generating a matching video and depth file.

## Credits

This repository is a fork of [ottershrine/coastal-voxels](https://github.com/ottershrine/coastal-voxels). The original coastal demo remains in the files listed above. Rendering uses [Three.js](https://threejs.org/); the bundled MIT license is in [`vendor/LICENSE`](vendor/LICENSE). Depth estimation uses Depth Anything V2 Small.
