# 02　让搜索页处理慢请求、空结果和历史记录

[← 上一章](../01-shelf/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-02)　·　[下一章 →](../03-offline/README.md)

**验收目标**　实现一个不整页刷新的查询页，能解释请求中的字节如何变成列表，并保证迟到的旧响应不会覆盖新结果。

**实测**　Python 3.13 的临时 HTTP 服务与 Chrome，包含 JSON、XML、乱序响应、失败和刷新

<details>
<summary>本章文件 · 3 份</summary>

- [app.js](app.js)
- [index.html](index.html)
- [server.py](server.py)

</details>

下载本章三个文件，在本章目录打开终端。运行 `python server.py`，浏览器访问 `http://127.0.0.1:8312/`。完成后用 Ctrl+C 停止。`server.py` 只提供固定示例文件和虚构数据，不要当作生产服务器。

## 从一条请求区分 C/S 和 B/S

<a id="learn-w0101"></a><a id="learn-w0102"></a><a id="learn-w0201"></a>

**先读懂这一步**　[C/S 架构](../../learn/client-server.md)　·　[B/S 架构](../../learn/browser-server.md)　·　[前后端分离](../../learn/front-back.md)

<details>
<summary>先修回顾与原始资料 · C/S 架构 / B/S 架构 / 前后端分离</summary>

**C/S 架构（Client/Server）**　客户端发起操作，服务器接收请求、执行业务并返回结果。这两个角色描述一次通信中的分工，同一程序在不同通信中可扮演不同角色。

[RFC 9110 §3.3](https://www.rfc-editor.org/rfc/rfc9110.html#section-3.3)　·　[独立练习](#try-w0101)

**B/S 架构（Browser/Server）**　用浏览器作为通用客户端，服务器提供页面、脚本或数据。它属于广义 C/S，页面可以由服务器生成，也可以在浏览器里组装。

[MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/How_the_web_works)　·　[独立练习](#try-w0102)

**前后端分离**　页面与业务服务通过接口契约协作，可以各自开发和部署。双方要明确字段类型、错误约定、版本兼容和权限边界。

[Microsoft Learn](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)　·　[独立练习](#try-w0201)

</details>

在另一个终端运行下面的命令。Windows 也可把 `curl` 写成 `curl.exe`。

```sh
curl -i "http://127.0.0.1:8312/api/books?q=Web&format=json"
```

看见 200、JSON 类型和两本书，说明读数据的服务可用。curl 是这一段的客户端。浏览器访问主页时则先拿到 HTML，再下载脚本，脚本才发出同样的 API 请求。浏览器也是客户端，B/S 是 C/S 的一种实现。若命令返回正确而网页空白，去浏览器 Network 对照实际 URL、状态和响应，随后查 Console 中的解析或渲染错误。无需先重写服务器。

把开发任务按契约分开。前端只依赖 GET 路径、q 和 format 两个参数、响应结构及错误语义，后端可以日后把内存数组换成数据库。演示把两者放在同一来源以简化部署，分工不要求两个域名。

**[server.py](server.py)**

```python
"""仅在本机演示 HTTP 交互。Python 3.10+，无外部依赖。"""
import json
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from xml.etree.ElementTree import Element, SubElement, tostring

ROOT = Path(__file__).resolve().parent
BOOKS = [{'id':'01', 'title':'Web & CSS'}, {'id':'02', 'title':'Web API'}, {'id':'03', 'title':'Go'}]

class Handler(BaseHTTPRequestHandler):
    def respond(self, code, kind, raw):
        self.send_response(code)
        self.send_header('Content-Type', kind+'; charset=utf-8')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        parts = urlsplit(self.path)
        if parts.path in ('/', '/search'):
            return self.respond(200,'text/html',(ROOT/'index.html').read_bytes())
        if parts.path == '/app.js':
            return self.respond(200,'text/javascript',(ROOT/'app.js').read_bytes())
        if parts.path != '/api/books':
            return self.respond(404,'text/plain',b'not found')
        fields = parse_qs(parts.query)
        q = fields.get('q',[''])[0]
        if q == 'error':
            return self.respond(503,'application/json',b'{"error":"busy"}')
        if q == 'bad':
            return self.respond(200,'application/json',b'{"items":null}')
        time.sleep(1 if q == 'W' else .06)
        result = [b for b in BOOKS if q.lower() in b['title'].lower()]
        if fields.get('format') == ['xml']:
            tree = Element('books')
            for row in result:
                SubElement(tree, 'book', id=row['id']).text = row['title']
            return self.respond(200,'application/xml',tostring(tree,encoding='utf-8'))
        body = json.dumps({'items':result},ensure_ascii=False).encode()
        self.respond(200,'application/json',body)

if __name__ == '__main__':
    print('http://127.0.0.1:8312/',flush=True)
    ThreadingHTTPServer(('127.0.0.1',8312),Handler).serve_forever()
```

沿 `do_GET` 跟一次执行。`urlsplit` 分离路径与查询，`parse_qs` 处理转义，因为同名参数可以重复，所以值是列表。先筛选后编码，长度按编码后的字节数计算。`ThreadingHTTPServer` 让两个请求能同时等待，单线程串行处理很难演示先发后到。

## 用同一个数据模型接收两种格式

<a id="learn-w0206"></a><a id="learn-w0207"></a>

**先读懂这一步**　[JSON](../../learn/json.md)　·　[XML](../../learn/xml.md)

<details>
<summary>先修回顾与原始资料 · JSON / XML</summary>

**JSON（JavaScript Object Notation）**　文本格式支持对象、数组、字符串、数字、布尔和 null。对象成员名用双引号，接收者解析完还需校验字段和业务含义。

[RFC 8259 §6](https://www.rfc-editor.org/rfc/rfc8259.html#section-6)　·　[独立练习](#try-w0206)

**XML（eXtensible Markup Language）**　以带名称的元素、属性与文本表达层次结构，允许文本与子元素交错出现。文档须满足良构约束，还可以接受额外模式校验。

[W3C](https://www.w3.org/TR/xml/#sec-well-formed)　·　[MDN](https://developer.mozilla.org/en-US/docs/Web/XML/Guides/XML_introduction)　·　[独立练习](#try-w0207)

</details>

将 URL 中的 `format=json` 改为 `format=xml`。比较同一条记录的原始传输内容。

```json
{"items":[{"id":"01","title":"Web & CSS"},{"id":"02","title":"Web API"}]}
```

```xml
<books><book id="01">Web &amp; CSS</book><book id="02">Web API</book></books>
```

JSON 用对象和数组表达关系，编号按字符串保存才能保留前导零。XML 的 id 是属性，书名是文本，序列化器负责转义 &。在控制台试 `new DOMParser().parseFromString('<books><book></books>', 'application/xml').querySelector('parsererror')`，格式错会得到错误节点。程序把两种结果归一成同一种数组后才交给界面。语法解析成功也可能是 `{"items":null}`，仍然要验证字段。

## 同步语句、异步等待与 Ajax

<a id="learn-w0203"></a><a id="learn-w0204"></a><a id="learn-w0205"></a>

**先读懂这一步**　[同步](../../learn/synchronous.md)　·　[异步](../../learn/asynchronous.md)　·　[Ajax](../../learn/ajax.md)

<details>
<summary>先修回顾与原始资料 · 同步 / 异步 / Ajax</summary>

**同步（Synchronous）**　当前调用返回或抛错后，调用者才执行后续语句。主线程上连续运行的大量同步工作会挤占绘制和处理输入的机会。

[MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Introducing)　·　[独立练习](#try-w0203)

**异步（Asynchronous）**　启动操作后，通过回调、事件或 Promise 接收完成结果。await 暂停所在异步函数的后续执行，其他任务仍有运行机会。

[MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)　·　[独立练习](#try-w0204)

**Ajax（Asynchronous JavaScript and XML）**　页面用脚本发出请求并局部更新内容。历史上常用 XMLHttpRequest，现代代码也常用 Fetch，响应可为 JSON、文本或其他格式。

[MDN · 1](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)　·　[MDN · 2](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest_API)　·　[独立练习](#try-w0205)

</details>

先预测控制台的打印顺序，再粘贴这段。

```js
console.log('开始');
Promise.resolve().then(() => console.log('微任务'));
setTimeout(() => console.log('定时器'), 0);
console.log('结束');
```

当前同步调用栈先输出开始、结束。浏览器在进入下一任务之前处理已排队的微任务，因此接下来是微任务、定时器。函数调用本身可能立即返回 Promise，`await` 后面的计算等结果可用才恢复。在主线程上同步解析特别大的正文仍会卡住页面。

**[index.html](index.html)**

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>书目查询</title>
<style>body{font:18px/1.7 system-ui;margin:4vh auto;max-width:40em;padding:0 1rem}input,select,button{font:inherit;margin:.25rem;max-width:90%}</style>
<h1>书目查询</h1>
<form id="form" action="/search">
  <label>关键词 <input name="q"></label>
  <label>格式 <select name="format"><option value="json">JSON</option><option value="xml">XML</option></select></label>
  <button>查询</button>
</form>
<button id="race">模拟 W 较慢、Go 较快</button>
<p role="status" id="msg"></p>
<ol id="out"></ol>
<script src="/app.js"></script>
</html>
```
**[app.js](app.js)**

```js
const form = document.querySelector('#form');
const msg = document.querySelector('#msg');
const out = document.querySelector('#out');
let latest = 0;

async function decode(response, format) {
  if (!response.ok) throw Error('HTTP ' + response.status);
  let rows;
  if (format === 'xml') {
    const xml = new DOMParser().parseFromString(await response.text(), 'application/xml');
    if (xml.querySelector('parsererror') || xml.documentElement.localName !== 'books')
      throw Error('XML 格式有误');
    rows = Array.from(xml.querySelectorAll('books > book'),
      b => ({id:b.getAttribute('id'),title:b.textContent}));
  } else {
    const obj = await response.json();
    rows = obj.items;
  }
  if (!Array.isArray(rows) || !rows.every(b => b && typeof b.id === 'string' && typeof b.title === 'string'))
    throw Error('字段不符合约定');
  return rows;
}
async function load(q, format) {
  const ticket = ++latest;
  msg.textContent = '读取中';
  out.replaceChildren();
  try {
    const query = new URLSearchParams({q, format});
    const response = await fetch('/api/books?' + query);
    const rows = await decode(response, format);
    if (ticket !== latest) return;
    for (const row of rows) {
      const li = document.createElement('li');
      li.textContent = row.id + ' · ' + row.title;
      out.append(li);
    }
    msg.textContent = '找到 ' + rows.length + ' 本';
  } catch (error) {
    if (ticket === latest) msg.textContent = '查询失败 · ' + error.message;
  }
}
function readLocation() {
  const p = new URLSearchParams(location.search);
  form.elements.q.value = p.get('q') || '';
  form.elements.format.value = p.get('format') === 'xml' ? 'xml' : 'json';
  load(form.elements.q.value, form.elements.format.value);
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const p = new URLSearchParams(new FormData(form));
  history.pushState(null, '', '/search?' + p);
  readLocation();
});
document.querySelector('#race').addEventListener('click', () => {
  form.elements.format.value = 'json';
  form.elements.q.value = 'W';
  form.requestSubmit();
  form.elements.q.value = 'Go';
  form.requestSubmit();
});
window.addEventListener('popstate', readLocation);
readLocation();
```

Ajax 这里用 Fetch 完成。表单数据交给 URLSearchParams 编码，避免书名里的 `&` 被拆成另一个参数。观察 `load` 的两个等待点。拿到响应状态不代表已经拿完正文。读取正文通常只能做一次。网络失败会进入 catch，503 需要自己检查 ok。把表单提交 `error` 和 `bad` 对照一下。

点「模拟 W 较慢、Go 较快」。W 等待约一秒，Go 等待约 60 毫秒。两次同步发起的调用各自保存局部序号，后发请求把共享序号推进一次。Go 先返回，被允许写界面。W 返回后序号过期，立刻退出。错误分支也必须检查序号，否则迟到的失败会把成功结果改成失败。只在发出时清空列表还不足以解决这个问题。

## 让 SPA 能前进、后退、刷新

<a id="learn-w0202"></a>

**先读懂这一步**　[SPA](../../learn/spa.md)

<details>
<summary>先修回顾与原始资料 · SPA</summary>

**SPA（Single Page Application）**　先加载一个文档，随后由脚本切换视图、管理历史记录并按需取数。应用内导航通常无需替换整份文档。

[MDN · 1](https://developer.mozilla.org/en-US/docs/Glossary/SPA)　·　[MDN · 2](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API)　·　[独立练习](#try-w0202)

</details>

把查询条件当作 URL 的一部分。`pushState` 新增历史条目但不主动触发 popstate，所以提交后要自己调用 readLocation。后退和前进由 popstate 恢复表单并重新查询。首次加载同样读地址栏，这样复制链接到新标签页也能恢复视图。

选择 XML、输入 Web 并查询，刷新。在 Network 中会重新出现文档请求 `/search?...`，服务端须把该路径还给 index.html。把 API 路径拼错则要返回真实的 404，不能把所有未知路径都替换成首页。

| 操作 | 应看到的证据 |
| --- | --- |
| 直接打开首页 | 3 本，脚本后出现一次数据请求 |
| 搜索 `&` | 1 本书，地址栏包含 `%26` |
| 搜索不存在的书名 | 0 本，无错误 |
| 模拟乱序后等待两秒 | 只有 03 · Go |
| 输入 error / bad | 分别报告 HTTP 503 和字段不符合约定 |
| 后退到上一次成功查询 | 查询框、格式、列表都与此前一致 |

## 独立任务

让用户点「取消查询」后立即看到「已取消」，慢响应不能再修改列表。然后实现同一查询不重复新增浏览历史。

<details>
<summary>核对设计</summary>

最小实现给取消按钮绑定 `() => { latest++; out.replaceChildren(); msg.textContent = '已取消'; }`。它丢弃结果却不节约网络。进一步用 AbortController，开始查询时创建控制器并把 signal 传给 fetch，取消时先推进序号再 abort。提交前比较目标路径和 `location.pathname + location.search`，相等时只重新读取数据。验收时在 W 的等待期取消，两秒后仍为已取消。连续提交相同条件后按一次后退应回到上一个不同的条件。

</details>

参考 [Python HTTP 服务](https://docs.python.org/3/library/http.server.html)、[DOMParser](https://developer.mozilla.org/en-US/docs/Web/API/DOMParser/parseFromString)、[使用 Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)、[History API](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API)。

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-w0101"></a>

### C/S 架构（Client/Server）

用终端和网页分别访问同一条查询接口，画出调用方向。假如查询服务还读远程数据库，第二段的客户端是谁？

<details>
<summary>核对做法与结果</summary>

检查两次请求的路径和响应字段。第一段的两个调用者都是客户端，查询服务响应它们。第二段由查询服务发起连接并提交查询，此时它充当客户端。

[回看讲解](#learn-w0101)

</details>

<a id="try-w0102"></a>

### B/S 架构（Browser/Server）

在浏览器网络面板打开保留日志，先刷新页面，再只提交一次查询。

<details>
<summary>核对做法与结果</summary>

首次通常能找到文档、脚本及数据请求。随后提交查询应只更新数据和地址，原文档保持。若又出现新的 Document 请求，检查表单提交处理和导航跳转。

[回看讲解](#learn-w0102)

</details>

<a id="try-w0201"></a>

### 前后端分离

给服务端响应添一个可选的年份，再让页面只在有年份时显示它。分两次交付。

<details>
<summary>核对做法与结果</summary>

先让旧客户端能忽略新增字段，再用新客户端读取有、无年份两种样本。两次都能显示标题且无 undefined。字段类型、可选性和失败格式都要纳入契约。

[回看讲解](#learn-w0201)

</details>

<a id="try-w0206"></a>

### JSON（JavaScript Object Notation）

喂给 decode 两个有效 JSON 样本，分别让 items 为空数组和含数字型 id 的记录。

<details>
<summary>核对做法与结果</summary>

空数组显示零本，数字型 id 触发字段校验。再试缺少闭合括号的正文，错误应发生在 JSON 解析阶段。语法通过和业务结构通过是两次独立检查。

[回看讲解](#learn-w0206)

</details>

<a id="try-w0207"></a>

### XML（eXtensible Markup Language）

让 XML 标题包含 & 和尖括号，再构造一个结束标签不配对的样本。

<details>
<summary>核对做法与结果</summary>

生成 XML 时用序列化器转义，读回使用 textContent，应恢复原字符。畸形输入进入 parsererror 分支。若 XML 合法而根元素不对，也应报告格式问题。

[回看讲解](#learn-w0207)

</details>

<a id="try-w0203"></a>

### 同步（Synchronous）

在调用 load 前后和函数内第一个 await 之前各写一条日志。画出同步执行的先后次序。

<details>
<summary>核对做法与结果</summary>

调用前先打印，load 会立即运行到第一个等待点并设置读取中，调用后紧接着打印。把响应正文解析完成的日志也加上，它在本轮同步调用结束之后才出现。

[回看讲解](#learn-w0203)

</details>

<a id="try-w0204"></a>

### 异步（Asynchronous）

连续查 W 和 Go，让 W 很晚才失败。最后屏幕能否保留 Go？

<details>
<summary>核对做法与结果</summary>

每次查询发新编号，成功和 catch 两条路径都只接受当前编号。让旧查询分别成功和失败，界面最后都由 Go 决定。取消网络请求可以另做优化。

[回看讲解](#learn-w0204)

</details>

<a id="try-w0205"></a>

### Ajax（Asynchronous JavaScript and XML）

让接口分别返回正常的空结果、503 和无法解析的正文，给界面写三种反馈。

<details>
<summary>核对做法与结果</summary>

先检查 response.ok，再解析响应并校验结构。空数组是正常状态，503 有 HTTP 响应，解析失败有正文但不能当作书目。网络中断再单独处理。

[回看讲解](#learn-w0205)

</details>

<a id="try-w0202"></a>

### SPA（Single Page Application）

依次搜索 Web 与 Go，再后退、前进、复制地址到新标签页并刷新。

<details>
<summary>核对做法与结果</summary>

地址、输入框、格式和结果始终对应。提交时 pushState，历史导航在 popstate 里按地址重建状态，不再追加一条历史。深层地址刷新需要服务器返回应用入口。

[回看讲解](#learn-w0202)

</details>

---

[← 上一章](../01-shelf/README.md)　·　[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-02)　·　[下一章 →](../03-offline/README.md)
