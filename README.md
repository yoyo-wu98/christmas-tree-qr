# 雪夜圣诞树 🎄

[国内入口](https://agent-ktud.upma.page/) · [GitHub Pages](https://yoyo-wu98.github.io/christmas-tree-qr/) · [看 18 秒演示](https://yoyo-wu98.github.io/christmas-tree-qr/preview.mp4) · [查看俯视二维码](docs/qr.png)

![上海暮霞与圣诞树](assets/shanghai.png)

从树前看，三摞礼盒散落在雪地里。轻点圣诞树，镜头升到正上方，礼盒刚好对齐二维码的三个定位角。拿手机扫一扫，就能读到藏在树里的祝福。

<p align="center">
  <img src="assets/tree-classic.png" alt="红金圣诞树与夜色松林" width="24%">
  <img src="assets/tree-ice.png" alt="冰晶圣诞树与极光" width="24%">
  <img src="assets/tree-rose.png" alt="玫瑰圣诞树与暮霞" width="24%">
  <img src="assets/tree-violet.png" alt="星紫圣诞树与月湾" width="24%">
</p>

## 做一棵自己的树

1. 在页面下方输入祝福语或完整网址。默认祝福是「圣诞快乐，平安喜乐！」。
2. 点左上角的魔法棒打开 **装扮**。用四款树、四种天空和十六座城市自由搭配。城市剪影也可关闭。星光、动态背景、飘雪可以独立控制。
3. 左右拖动环绕树身，上下拖动调整视角。轻点树或按 **俯视扫码** 直达正上方，再点一次返回。
4. 选 **保存圣诞树**，得到包含祝福、装扮和天气的独立 HTML 文件，离线也能打开。选 **保存二维码**，得到可直接分享的俯视 PNG。

文字或网址在浏览器里生成二维码，内容也会写入你保存的文件。最多支持 800 个 UTF-8 字节。短网址或短句更容易在小屏幕上扫描，分享前可以先试扫一次。

## 扫码看照片或 HTML 贺卡

点底部的 **图片 / HTML**。可以选一张照片、导入 HTML，也能修改内置的动画贺卡。预览满意后，点 **生成圣诞树二维码**。拿另一台手机扫码，直接查看照片或贺卡。

- 照片支持 20 MB 内的 JPG、PNG 或 WebP。上传前会缩小并转成 JPEG。HTML 文件最大 900 KB，支持内嵌样式、CSS 动画和内嵌图片。预览和扫码页都在受限的框架内展示 HTML，禁用脚本、表单、跳转和外部资源。
- **无需上传**。公网版的[示例贺卡](https://agent-ktud.upma.page/g.html#A1)和能压缩进二维码的短 HTML 由浏览器直接生成。扫码只需访问当前站点的 `g.html`。离线文件生成的这类码使用国内站查看页。内容编码在链接的井号后，没有加密，也不会自动过期。持有二维码或完整链接的人都能读取，请勿写入敏感信息。链接较长时建议保存二维码原图试扫。
- **加密上传**。照片和较大的 HTML 需要连接[分享站](https://xmas-tree-yoyo.whr83456800.chatgpt.site/)。按钮会在上传前明确提示。密钥放在链接的井号后。拿到二维码、完整链接或包含该链接的离线网页的人都能查看。7 天后停止提供内容，过期数据在后续读写时清理。连接失败时可另存为离线礼物网页，或改用同一 Wi-Fi 直连。
- 部署时请把 `docs/index.html` 和 `docs/g.html` 放在同一目录。修改示例时请保留 `src/sample.js` 的原始文本供旧版链接解码，并给新模板分配新版本。短 HTML 原文限 16 KiB，压缩后完整链接须在 800 字节内。
- 自部署可以替换 `src/packet.js` 中的服务地址，在 `server/worker.js` 中配置允许的来源。服务端的 `route` 接收请求、R2 存储桶、首页和查看页的 HTML 字符串。每份密文上限为 1 MiB，同时最多保存约 500 份。

### 同一 Wi-Fi 直连

在装有 Node.js 18 或更新版本的电脑上运行 `npm run lan`，也可以在 Mac 上双击 `启动局域网.command`。浏览器打开终端显示的局域网地址，同一网络的手机就能扫码查看。服务只提供两个网页和临时礼物，无需公网。

局域网版使用 HTTP，仅适合可信网络。最多 64 份礼物，保存在本机内存中，关闭服务或 24 小时后失效。电脑需要保持唤醒，手机和电脑之间需允许局域网互访。

## 从松枝到二维码

网页用 `qrcode` 生成明暗矩阵，按格子布置固定的松枝、积雪、挂饰和礼盒。Three.js 的正交相机沿弧线升高，直到每个格子都对齐。转场全程只移动相机，树和礼盒的空间位置保持不变。更换树款或提交新的扫码内容时才会重新布置这棵树。

极光与云雾随时间漂移。雪花分布在树前和树后，俯瞰时会给扫码区留出空间，导出的 PNG 不包含天气效果。系统开启「减少动态效果」时，默认关闭自动环绕、星光摇曳和飘雪。3D 画面需要 WebGL 2，不支持的设备仍可以生成并保存平面二维码。

城市剪影包括上海、北京、广州、深圳、香港、杭州、重庆、武汉、西安、成都、巴黎、伦敦、东京、纽约、悉尼和新加坡。城市剪影在独立画布上分层虚化，远处山脊和楼群更柔和，近处地标保留轮廓。树和二维码不参与虚化。构图参考了[上海日落](https://unsplash.com/photos/_klbOmCI05I)、[香港港湾](https://unsplash.com/photos/dsu9OnZABmg)、[伦敦河岸](https://unsplash.com/photos/WXSmnpNzgPk)和[东京塔与富士山](https://tramping.exblog.jp/9493451/)的摄影作品。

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
