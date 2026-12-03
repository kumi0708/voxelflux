# VoxelFlux

**[▶ 動くサンプルを見る](https://kumi0708.github.io/voxelflux/)**

`IMG_8036.MOV` の冒頭 15 秒を、96 × 54 個の動くボクセルとして表示する WebGL シーンです。各ボクセルの色は動画、前後の位置は 10 fps の推定深度データから取ります。ドラッグで回転、ホイールで拡大、ボタンで再生と奥行きを切り替えられます。

深度は [Depth Anything V2 Small](https://huggingface.co/depth-anything/Depth-Anything-V2-Small-hf) で単眼動画から推定しました。人物、床、背景の距離感は見えますが、実際の3D形状や隠れた面を復元したものではありません。

## ローカルで見る

```sh
python3 -m http.server 8080
```

`http://localhost:8080/` を開いてください。元の海岸デモは `coastal-original.html` と `data/` に残しています。ブラウザ向け動画は `assets/scene.mp4`、推定深度は `assets/depth-10fps.bin`、Three.js は `vendor/` にあります（MIT ライセンス）。
