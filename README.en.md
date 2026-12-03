# VoxelFlux

[日本語 README](README.md) · **[Open the live demo](https://kumi0708.github.io/voxelflux/)**

VoxelFlux is a web app that converts videos and still images into orbitable voxel scenes. The public sample uses the first 15 seconds of `IMG_8036.MOV`. Estimated depth separates people, floor, and walls while voxel colors and positions change with the video.

## Convert your own video or image

1. Click **“＋ ボクセルに変換”** and choose a video or still image.
2. For video, choose the start and end points. A long source video is allowed, but the **selected segment is limited to 60 seconds**. An image produces one frame.
3. Click **“変換してプレビュー”**. Progress appears in the panel. Close it after conversion to orbit the 3D preview.
4. Save the result with **“ボクセルデータを保存 (.vxl)”**. Use **“保存した .vxl を開く”** to reopen a saved file in the page.
5. Click **“サンプルに戻す”** to return to the public sample.

Conversion runs in your browser; the selected video or image is not uploaded to a server. The depth model is downloaded on first use. Processing time depends on segment length and device performance. Your browser must be able to decode the video. If it cannot, try MP4 (H.264).

## Controls

| Control | Action |
| --- | --- |
| Drag / swipe | Orbit the scene |
| Mouse wheel | Zoom in or out |
| Play / pause | Control video playback; disabled for still images |
| Depth ON / OFF | Switch between estimated depth and a flat view |
| Reset view | Restore the initial angle and distance |

Open the page in a browser with WebGL support.

## How it works and limitations

- The sample renders a 96 × 54 voxel grid. Colors come from the video; front-to-back positions use relative depth estimated every 0.1 seconds with [Depth Anything V2 Small](https://huggingface.co/depth-anything/Depth-Anything-V2-Small-hf).
- Uploaded video segments are converted at **5 fps**. A still image produces one estimated depth frame. The browser downloads the model when needed and runs inference on the device.
- Depth is a **relative estimate, not a measured distance**. A single camera cannot recover hidden surfaces or exact 3D geometry, so gaps may be visible from oblique angles.
- Input images retain their aspect ratio within the 96 × 54 canvas; unused space is filled with a dark color.

## `.vxl` file format

A saved file contains voxel colors and depth, not the source video. It uses little-endian encoding. A 16-byte header stores `VXL1` (4 bytes), width, height, fps, and frame count (unsigned 16-bit each), and selected duration in seconds (float32). Frames follow in order, with pixels stored row-major from the top left. Each voxel uses four bytes: **R, G, B, depth**. Depth ranges from `0` (far) to `255` (near). Still images use fps `0` and one frame.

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
| `converter.js` | Media loading, segment selection, conversion, and `.vxl` import/export |
| `assets/scene.mp4` | 15-second public sample clip |
| `assets/depth-10fps.bin` | 150 frames of 8-bit depth for the sample |
| `vendor/` | Three.js, browser depth inference bundle, and licenses |
| `coastal-original.html`, `data/` | Original coastal demo from the upstream fork |

The sample's `depth-10fps.bin` is headerless. Each frame contains 96 × 54 bytes in row-major order from the top left.

## Credits

This repository is a fork of [ottershrine/coastal-voxels](https://github.com/ottershrine/coastal-voxels). The original coastal demo remains in the files listed above. Rendering uses [Three.js](https://threejs.org/); its bundled MIT license is in [`vendor/LICENSE`](vendor/LICENSE). In-browser depth estimation uses [Transformers.js](https://huggingface.co/docs/transformers.js/index) and Depth Anything V2 Small. The Apache 2.0 license for Transformers.js is in [`vendor/TRANSFORMERS-LICENSE`](vendor/TRANSFORMERS-LICENSE).
