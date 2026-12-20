/*
 * 山海有约 · 矿大物理08-4班同学地图
 * Network-only Service Worker —— 不使用 Cache Storage，不返回任何本地缓存。
 *
 * GitHub Pages 的响应头固定为 max-age=600，无法在静态仓库里改成 no-store。
 * 这个 Service Worker 接管页面后，会把每次 HTML / CSS / JS / 字体 / 头像请求
 * 都改成带唯一 __fresh 参数、cache: "no-store" 的纯网络请求：
 *   1. 绕过浏览器内存缓存、HTTP 磁盘缓存与 Service Worker Cache；
 *   2. 唯一查询参数也让 CDN 每次都回源取最新版本，不再等待旧 CDN 缓存过期。
 */

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(Promise.all([
    // 清掉以前可能由其他版本留下的缓存（本页面本身不使用 Cache Storage）。
    caches.keys().then(keys => Promise.all(keys.map(key => caches.delete(key)))),
    self.clients.claim(),
  ]));
});

self.addEventListener("message", event => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const source = new URL(request.url);
  if (source.origin !== self.location.origin) return;
  // Service Worker 脚本自身由浏览器按其更新机制检查，不经过这里。
  if (source.pathname.endsWith("/sw.js")) return;

  const fresh = new URL(source.href);
  fresh.searchParams.set("__fresh", Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8));

  event.respondWith((async () => {
    try {
      const response = await fetch(fresh.href, {
        method: "GET",
        cache: "no-store",
        credentials: "same-origin",
        redirect: "follow",
        headers: {
          "Cache-Control": "no-cache, no-store, max-age=0",
          "Pragma": "no-cache",
        },
      });
      // GitHub Pages 原始响应带 max-age=600。即使请求用了 no-store，若把原始
      // 响应头原样交还页面，Chromium 的内存缓存仍可能在第三次刷新时复用 CSS/
      // 脚本/图片。这里重写响应头为真正的 no-store，并去掉压缩长度与校验器，
      // 保证浏览器不把任何子资源放入内存缓存或 HTTP 缓存。
      const headers = new Headers(response.headers);
      for (const key of ["content-encoding", "content-length", "transfer-encoding", "etag", "last-modified", "age", "expires"]) {
        headers.delete(key);
      }
      headers.set("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
      headers.set("Pragma", "no-cache");
      headers.set("Expires", "0");
      headers.set("X-ClassMap-Mode", "network-only");
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    } catch (error) {
      // 纯网络模式不保存离线副本；若真的断网，如实返回网络错误。
      return new Response("网络不可用，请检查连接后重试。", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
      });
    }
  })());
});
