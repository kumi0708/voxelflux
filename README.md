# VoxelFlux

**[▶ 動くサンプルを見る](https://kumi0708.github.io/voxelflux/)**

`IMG_8416.MOV` を 96 × 54 個の動くボクセルとして表示する WebGL シーンです。前後の位置を分けて、スクリーン、スクリーン内の動く人物、手前のノート PC を斜めから見られるようにしました。ドラッグで回転、ホイールで拡大、ボタンで再生と奥行きを切り替えられます。

深度マップは [Depth Anything V2 Small](https://huggingface.co/depth-anything/Depth-Anything-V2-Small-hf) で動画の一フレームから推定し、動画内の動きと手作業の領域指定を組み合わせています。スクリーンの映像は実際には平面なので、人物が前へ出る表現は演出です。単眼動画から正確な3D形状を復元したものではありません。

## ローカルで見る

```sh
python3 -m http.server 8080
```

`http://localhost:8080/` を開いてください。元の海岸デモは `coastal-original.html` と `data/` に残しています。ブラウザ向け動画は `assets/scene.mp4`、Three.js は `vendor/` にあります（MIT ライセンス）。
