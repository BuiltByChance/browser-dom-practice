# 渐进式 Web 应用 PWA 怎样在断网后仍能打开

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/03-offline/README.md)　·　[独立练习](../practice/03-offline/README.md#try-f0912)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[Promise、then、await 和错误处理](basics/async.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)

**需要时回看**　[B/S 架构](browser-server.md)　·　[异步](asynchronous.md)　·　[Ajax](ajax.md)

地铁里信号中断。昨天打开过的书架今天还能显示书名吗？如果它显示「剩余 3 本」，读者能相信这是现在的库存吗？把这两个问题分开，就能自己设计一个有用的离线页面。

渐进式 Web 应用（PWA）仍通过 Web 提供页面。它可以利用浏览器支持的能力获得安装入口、离线访问等体验。不同浏览器、平台和站点提供的能力有差异。我们给书架定两个目标，**能重开已准备好的书目页，查不到实时库存时明确说未知。**

## 第一层，怎样被打开

在 `practice/03-offline` 目录运行 `python server.py`，访问 `http://127.0.0.1:8313/`。首页有这一行。

```html
<link rel="manifest" href="/app.webmanifest">
```

清单是浏览器可以读取的一份 JSON 描述。打开旁边的 app.webmanifest。name 是名称，short_name 用于空间紧张的地方，icons 给出图标，start_url 为 `/` 表示从站点根路径启动，display 为 standalone 表达独立窗口的显示偏好。能否出现安装入口还取决于浏览器和环境。清单里没有书名，也没有保存页面内容的操作。

## 第二层，谁来保存并返回页面

在 app.js 里找到 `navigator.serviceWorker.register('/sw.js')`。这行让浏览器注册一个 Service Worker。它有自己的执行环境，可以处理其控制范围内页面发出的请求，不能像页面脚本一样直接改 DOM。正常部署要求安全上下文，浏览器在本机开发时通常也信任这里使用的回环地址。

第一次正常联网打开时，浏览器先获取页面，页面脚本再注册工作线程。sw.js 安装时有以下核心操作。

```js
const CACHE = 'shelf-public-v1';
const FILES = ['/', '/app.js', '/app.webmanifest', '/192.png', '/512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
});
```

先读最里面的 `c => c.addAll(FILES)`。箭头左侧的 c 接收刚打开的缓存对象，右侧调用它的 addAll 方法，输入是一个由五个路径字符串组成的数组。then 表示前一步成功后再执行这一项。最外层的 event 是浏览器在触发安装时交给程序的事件对象。

- `self` 是这个工作线程的全局对象。install 发生在新版本安装期间。
- `caches.open` 打开一个有名字的缓存空间。`addAll` 一次取得清单中五项公开资源并保存对应的请求和响应。
- `waitUntil` 让安装过程等待这个异步操作。假如某个必要文件无法成功获取，安装可能失败。先查安装错误和缺失的资源。
- 随后的 activate 用来清理这个项目自己管理的旧版本缓存。新工作线程可能要等旧页面不再使用旧版本。页面显示「离线页面已准备」时，再在线刷新一次，确认页面已受控制。

## 第三层，下次请求究竟走哪条路

现在看 sw.js 里的 fetch 监听器。工作线程收到一次请求，先检查方法、来源、查询串和路径。只有符合规则的才调用 `event.respondWith(...)` 接管响应。本例的策略可以手算。

| 请求 | 处理方式 | 断网时的结果 |
| --- | --- | --- |
| 首页 `/` | 在指定缓存里按请求查找，命中就直接返回 | 能重开 |
| `/app.js` | 同上 | 按钮仍有事件监听 |
| `/?page=2` | 有查询串，跳过这套规则 | 这套缓存不提供页面 |
| 来自 8314 的实时库存 | 源不同，交给网络 | 显示无法确认 |

这里的 Cache Storage 由代码明确读写。浏览器一般的 HTTP 缓存另有规则。命中旧文件时，这个项目不会自动去网络比较内容。改变静态文件后，需要考虑同步更新 sw.js 中的版本名、保留旧页面仍需要的文件，以及新版本何时接管。

## 动手证明「页面可用」与「数据新鲜」的区别

1. 在线点「查询实时余量」，记下 3 本。查看开发者工具 Application 下的 Service Workers 和 Cache Storage。展开 `shelf-public-v1`，逐一找出那五项。
2. 在线正常刷新。在控制台查看 `!!navigator.serviceWorker.controller`，应为 true。若为 false，检查地址、注册范围和安装情况。
3. 模拟离线，正常刷新同一个根地址。按原按钮。书目还在，库存查询明确失败。不要用会绕过 Service Worker 的强制重载做这个实验。
4. 恢复联网，再点一次查询。库存应该恢复。清掉站点数据后首次离线访问，则没有之前准备好的文件可用。

## 自己设计一项变化

现在希望读者离线时能看上次查到的库存，但不能误以为刚查过。要改什么？

<details>
<summary>先想界面要表达几种状态</summary>

把上次成功的值和取得时间一起保存。联网成功时显示实时结果，失败但有历史记录时显示「上次记录 3 本，记录于 09:40，当前未知」，从未成功时直接显示未知。借书动作必须回到服务端重新确认。含私人信息的记录要按账户隔离并处理退出后的清理，不能塞进所有人共用的静态资源清单。

</details>

[Service Worker 的安装、激活与请求处理](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers)

## 换个情况，自己判断

书架应用已成功安装到桌面。断网后首页能开，点一本以前从未下载详情的书失败。什么最能解释？

- **A**　缓存了首页，没存那本书的详情
- **B**　安装操作已保存数据库，故只能是浏览器故障
- **C**　安装用的图标尺寸不够，详情无法渲染

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 安装入口、程序外壳和业务数据是不同内容。检查服务工作线程实际能找到哪份响应。

**如果你选了 B**　安装能力本身没有规定要复制所有服务端记录。

**如果你选了 C**　图标影响启动入口的外观，无法提供离线缺少的正文。

</details>

---

**继续动手**　[同时排查页面策略、跨源读取和离线缓存](../practice/03-offline/README.md)　·　[独立完成一道变式](../practice/03-offline/README.md#try-f0912)

**原始资料**　[MDN · 1](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)　·　[MDN · 2](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation)

[← CORS](cors.md)　·　[专题目录](README.md)
