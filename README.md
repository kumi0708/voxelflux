# VoxelFlux

**[▶ 動くサンプルを見る](https://kumi0708.github.io/voxelflux/)**

`IMG_8416.MOV` の各フレーム全体を 96 × 54 個の色付きキューブに変換する WebGL シーンです。キューブの奥行きは画素の明るさと輪郭から変化させた視覚表現です。単眼動画から実際の3D形状を復元したものではありません。

```sh
python3 -m http.server 8080
```

`http://localhost:8080/` を開いてください。ドラッグで回転、ホイールで拡大、ボタンで再生と奥行きを切り替えられます。GitHub Pages でも動作します。元の海岸デモは `coastal-original.html` と `data/` に残しています。

ブラウザ向けに変換した動画は `assets/scene.mp4`、同梱の Three.js は `vendor/` にあります（MIT ライセンス）。
