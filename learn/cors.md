# CORS 为什么接口返回 200，页面却读不到数据

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/03-offline/README.md)　·　[独立练习](../practice/03-offline/README.md#try-f0710)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[Promise、then、await 和错误处理](basics/async.md)

**需要时回看**　[前端安全](browser-security.md)　·　[Ajax](ajax.md)

库存服务能回答请求，和某个网页上的 JavaScript 能拿到回答，是两个独立的判断。CORS（跨源资源共享）用一组 HTTP 头，让浏览器知道哪些源的脚本可以跨源读取响应。

## 把两端和一个浏览器分开看

在 `practice/03-offline` 执行 `python server.py`。打开 `http://127.0.0.1:8313/`，点「查询实时余量」。两个端口决定这是跨源请求。打开开发者工具「网络」，选 `ok`，先看请求，再看响应。为了看清判断依据，只摘出相关行。

```http
GET /ok HTTP/1.1
Host: 127.0.0.1:8314
Origin: http://127.0.0.1:8313
```

目标 Host 是提供数据的 8314。Origin 是发起操作的页面来源 8313，浏览器负责添加。把二者写反是很多配置问题的起点。

```http
HTTP/1.0 200 OK
Content-Type: application/json
Access-Control-Allow-Origin: http://127.0.0.1:8313
Vary: Origin

{"left": 3}
```

服务端检查传来的源，符合它的允许列表才返回这条许可。浏览器发现许可值和页面来源匹配，才把可读响应交给 fetch。程序执行 `await r.json()` 得到对象，读取 left，把 3 写进页面。这里 `Vary: Origin` 提醒中间缓存响应会随 Origin 不同而变化，不能随便混用。

## 消失的一行

点「观察缺少跨源许可」。`/no-header` 在服务端也返回 200 和同样的数据，缺少 Access-Control-Allow-Origin。浏览器不把这个响应开放给网页脚本，fetch 以失败结束。JavaScript 里的 catch 只能知道读取失败，详细线索通常在控制台。

在地址栏直接打开接口，是导航。用命令行读接口，客户端也不执行网页的同源读取限制。这两种方式可以验证服务可达，却不能证明书架页面有跨源读取许可。

## 为什么有时看见两个请求

假设以后让页面跨源发送 JSON 更新，方法是 PUT。它超出 CORS 简单请求的范围。没有可复用的预检结果时，浏览器会先发送 OPTIONS 预检。下面是设计示意，书架小服务只实现了 GET。

```http
OPTIONS /books/7 HTTP/1.1
Origin: http://127.0.0.1:8313
Access-Control-Request-Method: PUT
Access-Control-Request-Headers: content-type
```

服务器要在预检响应里允许这个源、方法和相应请求头，预检通过后才发送实际 PUT。实际响应仍要含合适的跨源许可。涉及跨源 Cookie 时，还需考虑 fetch 凭据模式、服务器的凭据许可和 Cookie 自身的发送条件。凭据模式为 include 时不能用通配符 `*` 代替明确的允许源。

本例 GET 没有预检，**服务端可能早已处理请求**。即使脚本无法读取结果，也不能据此推断操作根本没有发生。敏感操作仍由服务端认证和授权，并按需防范跨站请求伪造。

<details>
<summary>排查题　同样是保存失败，网络面板里只有 OPTIONS，和出现了 PUT 但脚本没读到结果，应该分别先查什么？</summary>

只有 OPTIONS，先检查预检的状态、允许源、方法和头。看见 PUT 到达服务端，先核对写入结果与实际响应中的许可，再决定如何恢复。写入可能已成功，直接重复创建操作可能产生额外记录。

</details>

## 换个情况，自己判断

在浏览器中从另一个端口读取书单，开发者工具里能看到 200，脚本却收到跨源读取错误。为什么二者能同时成立？

- **A**　两个地址主机名相同就一定同源
- **B**　收到响应，但跨源读取被限制
- **C**　只要是 200，所有页面脚本都必然能读

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 端口参与来源判断。要核对页面来源和服务返回的跨源许可。

**如果你选了 A**　来源还要比较协议方案与端口。这里端口已经不同。

**如果你选了 C**　200 说明这次 HTTP 响应的状态，不能替代跨源许可。

</details>

---

**继续动手**　[同时排查页面策略、跨源读取和离线缓存](../practice/03-offline/README.md)　·　[独立完成一道变式](../practice/03-offline/README.md#try-f0710)

**原始资料**　[MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS)

[← CSP](csp.md)　·　[专题目录](README.md)　·　[渐进式 Web 应用 →](pwa.md)
