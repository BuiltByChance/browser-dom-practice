# CSP 如何决定一张网页能把请求发到哪里

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/03-offline/README.md)　·　[独立练习](../practice/03-offline/README.md#try-f0709)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[打开终端、进入目录、读命令、停止服务](basics/terminal.md)

**需要时回看**　[前端安全](browser-security.md)　·　[Ajax](ajax.md)

书架页只需要加载自己的脚本和图标，实时库存由另一个端口提供。假如项目里有人把库存地址改错了，能否让浏览器只准页面连接约定好的地址？内容安全策略（Content Security Policy，CSP）让网站给浏览器一份按用途划分的限制。

## 读一条真的响应头

先在配套的 `practice/03-offline` 目录运行 `python server.py`，用浏览器打开 `http://127.0.0.1:8313/`。在开发者工具「网络」里选类型为 document 的首页响应。服务器随页面返回了这行头。

```http
Content-Security-Policy: default-src 'self'; connect-src 'self' http://127.0.0.1:8314; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
```

分号分隔指令。每条指令开头是用途，后面列出符合条件的来源。`'self'` 指向受保护文档自己的源。`'none'` 在这里表示这一项不准任何来源。

| 浏览器准备做什么 | 查哪条规则 | 本例怎么判断 |
| --- | --- | --- |
| 从 `/app.js` 加载外部脚本 | 未单列脚本指令，回退到 `default-src` | 同源，允许 |
| 调用 fetch 查库存 | `connect-src` | 可以访问本源和列出的 8314 地址 |
| 加载嵌入的对象资源 | `object-src` | 拒绝 |
| 用 base 元素重设相对链接的基准地址 | `base-uri` | 拒绝 |
| 在别的页面框架内显示本页 | `frame-ancestors` | 拒绝 |

**有更具体的指令时，直接用它的列表。** 如果只写 `connect-src http://127.0.0.1:8314`，就不会自动把 default-src 里的 self 加回来。也有不回退到 default-src 的指令，如 frame-ancestors。

## 一次只改变一个条件

先点「查询实时余量」。脚本从 `127.0.0.1:8314/ok` 读取数据，页面显示剩余 3 本。再点「观察页面策略限制」。目标写成 `localhost:8314/ok`。两个名字可能指向同一台电脑，策略匹配的主机仍然不同。

第二次连接在当前页面的策略检查处就被拒绝。控制台里有 `connect-src` 和被限制的地址，网络面板可能显示被拦截的记录。这时先对照首页的策略与程序实际拼出的地址。去库存服务器加跨源许可无法让浏览器通过前面的检查。

第三个对照是「观察缺少跨源许可」。这次访问 127.0.0.1，符合连接限制，响应仍无法被脚本读取。下一篇会逐行读这次响应。同一个「无法读取」文案可以来自不同的故障。

## 如果页面确实需要多一个服务

先明确用途。增加封面图和增加统计接口分属不同指令。上线前可以用 `Content-Security-Policy-Report-Only` 让浏览器报告拟议策略的违反情况，结合开发者工具和正常操作路径修正列表。报告模式本身不执行该限制。实际限制要用执行型响应头，同时继续对不受信任的输入做适合其输出位置的处理。

<details>
<summary>迁移题　只给 img-src 增加封面站点，页面里图片能正常显示，fetch 同一张图却失败，先查哪两层？</summary>

图片展示查 img-src，fetch 查 connect-src。先看控制台有没有连接策略提示。如果连接确实发出，再查响应是否允许本页脚本跨源读取。两种操作使用同一地址，也会经过不同的检查。

</details>

## 换个情况，自己判断

团队在浏览器控制台看到 CSP 报告，脚本却仍执行。响应只有 Content-Security-Policy-Report-Only。怎样解释？

- **A**　只要产生报告，资源一定已经被禁止
- **B**　报告证明脚本内容没有错误
- **C**　当前策略用来观察，不执行拦截

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 报告模式可帮助发现哪些资源会不符合策略。要实际执行限制，应在测试后配置生效的策略。

**如果你选了 A**　看到报告说明触发了策略判断，是否真的阻止还要看使用哪种响应头。

**如果你选了 B**　资源加载策略和脚本里面的业务计算是不同问题。

</details>

---

**继续动手**　[同时排查页面策略、跨源读取和离线缓存](../practice/03-offline/README.md)　·　[独立完成一道变式](../practice/03-offline/README.md#try-f0709)

**原始资料**　[MDN · 1](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)　·　[MDN · 2](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/connect-src)

[← 前端安全](browser-security.md)　·　[专题目录](README.md)　·　[CORS →](cors.md)
