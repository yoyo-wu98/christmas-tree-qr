# 雪夜圣诞树 🎄

[打开互动圣诞树](https://yoyo-wu98.github.io/christmas-tree-qr/) · [看 18 秒演示](https://yoyo-wu98.github.io/christmas-tree-qr/preview.mp4) · [查看俯视二维码](docs/qr.png)

从树前看，三摞礼盒散落在雪地里。轻点圣诞树，镜头升到正上方，礼盒刚好对齐二维码的三个定位角。拿手机扫一扫，就能读到藏在树里的祝福。

<p align="center">
  <img src="assets/tree-classic.png" alt="红金圣诞树与夜色松林" width="24%">
  <img src="assets/tree-ice.png" alt="冰晶圣诞树与极光" width="24%">
  <img src="assets/tree-rose.png" alt="玫瑰圣诞树与暮霞" width="24%">
  <img src="assets/tree-violet.png" alt="星紫圣诞树与月湾" width="24%">
</p>

## 做一棵自己的树

1. 在页面下方输入祝福语或完整网址。默认祝福是「圣诞快乐，平安喜乐！」。
2. 点左上角的魔法棒打开 **装扮**。四种树和四幅背景可以自由搭配，还能开关星光摇曳，选择关闭、小雪、中雪或大雪。
3. 左右拖动环绕树身，上下拖动调整视角。轻点树或按 **俯视扫码** 直达正上方，再点一次返回。
4. 选 **保存圣诞树**，得到包含祝福、装扮和天气的独立 HTML 文件，离线也能打开。选 **保存二维码**，得到可直接分享的俯视 PNG。

输入内容只在浏览器里处理，会写入你保存的文件。最多支持 800 个 UTF-8 字节。短网址或短句更容易在小屏幕上扫描，分享前可以先试扫一次。

## 从松枝到二维码

网页用 `qrcode` 生成明暗矩阵，按格子布置固定的松枝、积雪、挂饰和礼盒。Three.js 的正交相机沿弧线升高，直到每个格子都对齐。转场全程只移动相机，树和礼盒的空间位置保持不变。更换树款或提交新的扫码内容时才会重新布置这棵树。

星光和雪花绘制在树后的独立画布上，飘雪不会盖住二维码。系统开启「减少动态效果」时，默认关闭自动环绕、星光摇曳和飘雪。3D 画面需要 WebGL 2，不支持的设备仍可以生成并保存平面二维码。

## 本地运行

用浏览器打开 [docs/index.html](docs/index.html) 的本地副本即可。要修改源码，请使用 Node.js 18 或更高版本。

```sh
npm ci
npm run build
npm test
```

- `src/main.js` 负责三维建模、相机运动和文件导出。
- `src/settings.js`、`src/controls.js` 和 `src/weather.js` 管理装扮、背景和天气。
- `src/greeting.txt` 存放默认祝福。
- `scripts/build.mjs` 将资源、依赖与第三方许可声明打包进 `docs/index.html`。GitHub Pages 从 `main` 分支的 `docs/` 发布。

灵感来自[这段圣诞树视角短片](https://youtube.com/shorts/pNy8FRZjokQ)。
