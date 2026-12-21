# 山海有约 · 矿大物理08-4班同窗地图

移动端同窗足迹地图，在线访问（**每次直接向服务器取最新资源，不使用本地缓存**）：

**https://cuantmac.github.io/wuli084-class-map/?v=21-0016a551c151**

> 版本号链接可绕过旧缓存并启用纯网络 Service Worker；之后每次打开、刷新都会重新请求最新 HTML、CSS、JS、字体与头像。

## 当前版本

- **Vol. 05 · 21人 / 19城**：新增 **21 刘英杰 · 重庆**（彩色卡通摆件头像）；攀枝花与成都徽章沿西南下方重新错落，重庆位于成都以东、徐州西南侧，并新增可绕开邻近头像的引导曲线。
- `sw.js` 是 network-only Service Worker：不写 Cache Storage，所有同源请求带唯一 `__fresh` 参数并 `cache: "no-store"`，返回头重写为 `Cache-Control: no-store, no-cache, must-revalidate, max-age=0`。
- 构建版本：`21-0016a551c151`；CSS、JS、数据、SW 均带内容哈希参数，`version.json` 提供版本清单。
- 公开仓库只包含已发布的 21 位同学对应的页面、字体、脚本和 WebP，不含其他同学的归档素材。

本项目仅用于班级同学纪念与内部交流。
