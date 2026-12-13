# 03　同时排查页面策略、跨源读取和离线缓存

[← 上一章](../02-requests/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-03)

**验收目标**　让书目页断网可读，同时在查不到实时余量时显示未知，能从控制台和服务日志区分 CSP 与 CORS。

**实测**　Chrome 双端口回环服务，验证允许读取、两种受限结果和断网刷新。安装入口随平台而异

<details>
<summary>本章文件 · 5 份</summary>

- [app.js](app.js)
- [app.webmanifest](app.webmanifest)
- [index.html](index.html)
- [server.py](server.py)
- [sw.js](sw.js)

</details>

运行 `python server.py`。只打开 `http://127.0.0.1:8313/`，不要用双击文件的方式。本例把页面放在 8313，把库存 API 放在 8314。两个端口代表两个不同的源。完成后在开发者工具 Application → Storage 清除此演示来源的数据，关闭页面并按 Ctrl+C 停止进程。

## 一次只改变一个条件

<a id="learn-f0708"></a><a id="learn-f0709"></a><a id="learn-f0710"></a>

**先读懂这一步**　[前端安全](../../learn/browser-security.md)　·　[CSP](../../learn/csp.md)　·　[CORS](../../learn/cors.md)

<details>
<summary>先修回顾与原始资料 · 前端安全 / CSP / CORS</summary>

**前端安全（Browser Security）**　浏览器用源隔离不同站点的脚本和数据。常见 HTTP 地址的源由协议、主机名和端口共同决定，路径不影响同源判断。

[MDN](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy)　·　[独立练习](#try-f0708)

**CSP（Content Security Policy，内容安全策略）**　CSP 由网站向浏览器声明页面允许使用的资源与执行方式。不同指令可以分别约束脚本、图片和由脚本发起的连接。

[MDN · 1](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)　·　[MDN · 2](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src)　·　[独立练习](#try-f0709)

**CORS（Cross-Origin Resource Sharing，跨源资源共享）**　CORS 让服务器通过响应头告知浏览器哪些源能读取响应。某些跨源请求会先发送 `OPTIONS` 预检，确认方法和请求头是否获准。

[MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)　·　[独立练习](#try-f0710)

</details>

先用 Network 过滤 Fetch/XHR，打开 Console，同时观察运行 Python 的终端。前端安全需要分开考虑“页面可以加载什么”“脚本能读取哪些跨源响应”“服务器允许谁操作数据”。第三项由服务端独立校验。本例只提供公开的虚构库存。

| 操作 | Python 的 API 日志 | 页面与 Console | 解释 |
| --- | --- | --- | --- |
| 查询实时余量 | GET /ok 200 | 剩余 3 本 | CSP 放行目标，API 也向页面来源开放读取 |
| 缺少跨源许可 | GET /no-header 200 | JS 读取失败，控制台有 CORS 信息 | 浏览器已经发出这次简单 GET，但不把结果交给脚本 |
| 页面策略限制 | 不应新增目标请求 | JS 读取失败，控制台有 connect-src 信息 | localhost 和 127.0.0.1 主机名不同，前者不在页面声明的连接范围内 |

取页面响应中的 `Content-Security-Policy`。`default-src 'self'` 给多种资源指令设置同源回退，脚本改为外部文件。`connect-src` 单独允许库存地址。`object-src 'none'` 禁止插件对象。`frame-ancestors` 管理谁能嵌入当前文档，不能指望 default-src 替代它。真正上线前可用 Report-Only 观察依赖，收集必要来源，避免直接扩大到任意源。

取 API 的响应。只有请求的 Origin 与允许的前端完全相符，API 才返回对应的 `Access-Control-Allow-Origin`。根据来源动态改变响应时用 `Vary: Origin` 提醒共享缓存区分。带非简单请求头或方法时可能先出现 OPTIONS 预检，检查响应中的允许来源、方法和请求头。携带凭据的跨源读取需要精确来源与相应的凭据许可。不要在客户端尝试设置服务器的允许响应头。`no-cors` 得到的不透明响应也无法提供 JSON。

**[server.py](server.py)**

```python
import json
import struct
import threading
import zlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
SITE = 'http://127.0.0.1:8313'
API = 'http://127.0.0.1:8314'
TYPES = {'/':'text/html', '/app.js':'text/javascript', '/sw.js':'text/javascript',
         '/app.webmanifest':'application/manifest+json'}

def icon(size):
    # 纯色书本标记，按需提供两种 PNG 尺寸，示例不用下载素材。
    def block(kind,data):
        return struct.pack('>I',len(data))+kind+data+struct.pack('>I',zlib.crc32(kind+data))
    teal,white = bytes((7,84,82)), bytes((240,250,246))
    plain = teal*size
    book = teal*(size//4)+white*(size//4-2)+teal*4+white*(size//4-2)+teal*(size//4)
    pixels = b''.join(b'\x00'+(book if size//4<=h<3*size//4 else plain) for h in range(size))
    return b'\x89PNG\r\n\x1a\n'+block(b'IHDR',struct.pack('>IIBBBBB',size,size,8,2,0,0,0))+block(b'IDAT',zlib.compress(pixels))+block(b'IEND',b'')

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        path=urlsplit(self.path).path
        headers={}
        if self.server.server_port==8314:
            if path not in ('/ok','/no-header'):return self.send_error(404)
            if path=='/ok' and self.headers.get('Origin')==SITE:
                headers['Access-Control-Allow-Origin']=SITE
            headers['Vary']='Origin'
            data=json.dumps({'left':3}).encode()
            typ='application/json'
        elif path in TYPES:
            data=(ROOT/('index.html' if path=='/' else path[1:])).read_bytes()
            typ=TYPES[path]
            headers['Content-Security-Policy']=(
                "default-src 'self'; connect-src 'self' "+API+"; object-src 'none'; "
                "base-uri 'none'; frame-ancestors 'none'")
        elif path in ('/192.png','/512.png'):
            data=icon(int(path[1:4]))
            typ='image/png'
        else:return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Type',typ)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-cache')
        for k,v in headers.items():self.send_header(k,v)
        self.end_headers()
        self.wfile.write(data)

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',8314), Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    print(SITE,flush=True)
    ThreadingHTTPServer(('127.0.0.1',8313),Handler).serve_forever()
```

## 给页面配置可安装的外观

<a id="learn-f0912"></a>

**先读懂这一步**　[渐进式 Web 应用](../../learn/pwa.md)

<details>
<summary>先修回顾与原始资料 · 渐进式 Web 应用</summary>

**渐进式 Web 应用（PWA，Progressive Web Apps）**　PWA 在网页基础上逐步加入应用能力。Web 应用清单描述名称、图标和启动方式，Service Worker 可管理请求并配合缓存支持离线体验。

[MDN · 1](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)　·　[MDN · 2](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation)　·　[独立练习](#try-f0912)

</details>

应用清单描述从哪里启动、显示名称、窗口模式和图标。页面上的 `link rel="manifest"` 负责发现清单，服务器提供两种尺寸的 PNG。安装到桌面与离线读取是两种能力。浏览器对安装提示还可能有平台和用户行为条件。本练习用离线刷新作为可测目标。

**[index.html](index.html)**

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>随身书架</title>
<link rel="icon" href="/192.png">
<link rel="manifest" href="/app.webmanifest">
<h1>随身书架</h1>
<p>本地书目 · Web 入门、样式与布局</p>
<button id="ok">查询实时余量</button>
<button id="no-header">观察缺少跨源许可</button>
<button id="blocked">观察页面策略限制</button>
<p role="status" id="result">余量未知</p>
<p id="state">正在准备离线页面</p>
<script src="/app.js"></script>
</html>
```
**[app.webmanifest](app.webmanifest)**

```json
{
  "name":"随身书架",
  "short_name":"书架",
  "start_url":"/",
  "display":"standalone",
  "theme_color":"#075452",
  "background_color":"#ffffff",
  "icons":[
    {"src":"/192.png","sizes":"192x192","type":"image/png"},
    {"src":"/512.png","sizes":"512x512","type":"image/png"}
  ]
}
```
**[app.js](app.js)**

```js
const result = document.querySelector('#result');
const state = document.querySelector('#state');
let serial = 0;
for (const b of document.querySelectorAll('button')) {
  b.addEventListener('click', async () => {
    const n = ++serial;
    result.textContent = '查询中';
    const base = b.id === 'blocked' ? 'http://localhost:8314' : 'http://127.0.0.1:8314';
    try {
      const r = await fetch(base + (b.id === 'no-header' ? '/no-header' : '/ok'));
      if (!r.ok) throw Error('status');
      const {left} = await r.json();
      if (n === serial) result.textContent = '剩余 ' + left + ' 本';
    } catch {
      if (n === serial) result.textContent = '无法读取实时余量，不能据此判断库存';
    }
  });
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => { state.textContent = '离线页面已准备'; })
    .catch(() => { state.textContent = '注册失败，请检查来源和脚本'; });
} else state.textContent = '当前环境不支持离线页面';
```

## 控制静态缓存的范围与更新

Service Worker 通常要求 HTTPS，本地回环演练可使用 HTTP。脚本位于根路径，控制范围覆盖首页。首次加载仍可能没有控制器。等页面显示准备完成，联网刷新一次，再在 Application → Service Workers 确认当前页已受控，在 Cache Storage 中核对五个公共资源。

**[sw.js](sw.js)**

```js
const CACHE = 'shelf-public-v1';
const FILES = ['/', '/app.js', '/app.webmanifest','/192.png','/512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(names => Promise.all(names
    .filter(name => name.startsWith('shelf-public-') && name !== CACHE)
    .map(name => caches.delete(name)))));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.search ||
      !FILES.includes(url.pathname)) return;
  event.respondWith(caches.open(CACHE).then(async c => (await c.match(req)) || fetch(req)));
});
```

1. 安装时用 `waitUntil` 等待 addAll。任一文件 404，安装承诺可能失败。观察请求逐个修正，不能只看注册调用是否返回。
2. 激活时清理本应用旧版缓存。保留其他前缀，防止误删同源的无关数据。旧页面仍开着时，新 Worker 可能处于 waiting。
3. 拉取时只匹配公共白名单，命中就直接返回。带查询参数、跨源库存和写请求都回到正常网络路径。这样断网时不会让陈旧余量冒充实时结果。
4. 按 Network → Offline 模拟断网，正常刷新。两本静态书仍在，点查询得到「无法读取实时余量」。恢复联网再点回到 3 本。不要用会绕过 Service Worker 的强制刷新做验收。

## 独立任务

给本地书目增加第三本，并让已访问用户看见更新。另试让接口支持一个新的开发页面来源而不影响现有来源。

<details>
<summary>判断是否做对</summary>

改 index.html 后把 CACHE 改成 `shelf-public-v2` 并保持文件清单正确。联网更新脚本，关闭仍被旧版控制的页面后重开，确认 v2 已激活、v1 已清理，再离线重开。只改 HTML 而沿用缓存优先策略和相同 Worker，旧副本可能一直被复用。允许新前端时用明确的来源集合做成员判断，命中后仅返回请求的那个来源并保留 Vary。新页面自己的 connect-src 仍要允许库存域名。

</details>

参阅 [Service Worker 生命周期与缓存](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers)、[PWA 安装条件](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)、[CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) 和 [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)。

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-f0708"></a>

### 前端安全（Browser Security）

对书名展示、跨源读取和借阅权限分别写一条应该在哪一层执行的检查。

<details>
<summary>核对做法与结果</summary>

不可信标题用文本节点渲染。浏览器按页面策略与资源端跨源响应头决定访问边界。服务端对每次借阅验证身份和资源权限，即使请求不来自这个页面也要执行。

[回看讲解](#learn-f0708)

</details>

<a id="try-f0709"></a>

### CSP（Content Security Policy，内容安全策略）

在练习服务只调整 connect-src，不改 API。比较允许和未允许 8314 端口时的浏览器提示。

<details>
<summary>核对做法与结果</summary>

重载新策略后再请求。未被允许时控制台出现策略违规，服务端不应收到这次被拦的连接。允许后若仍读不到数据，再检查响应头和浏览器跨源限制。

[回看讲解](#learn-f0709)

</details>

<a id="try-f0710"></a>

### CORS（Cross-Origin Resource Sharing，跨源资源共享）

从 8313 页面分别读取 8314 的 /ok 与 /no-header。两次都返回 200 时脚本能读哪一个？

<details>
<summary>核对做法与结果</summary>

核对 Origin 和 Access-Control-Allow-Origin。简单 GET 可到达服务，只有匹配授权的 /ok 响应能交给脚本。若返回值随来源而变，检查 Vary 是否包含 Origin。

[回看讲解](#learn-f0710)

</details>

<a id="try-f0912"></a>

### 渐进式 Web 应用（PWA，Progressive Web Apps）

等页面被 Service Worker 控制后断网，重开已缓存的书目页。再联网修改缓存版本并观察更新。

<details>
<summary>核对做法与结果</summary>

静态页面仍能显示，实时库存应标为未知。确认新 worker 激活后再检查旧缓存清理。首次从未访问的设备没有安装和缓存，不能承诺离线可用。

[回看讲解](#learn-f0912)

</details>

---

[← 上一章](../02-requests/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-03)
