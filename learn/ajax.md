# Ajax 怎样让搜索结果变化，输入框却不用重新加载

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/02-requests/README.md)　·　[独立练习](../practice/02-requests/README.md#try-w0205)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[Promise、then、await 和错误处理](basics/async.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[异步](asynchronous.md)　·　[JSON](json.md)　·　[DOM](dom.md)

一个普通 HTML 表单提交时，浏览器可以跳到服务器返回的新页面。你希望的是另一种体验。用户按查询，现有输入框和光标还在，只有结果列表和状态文字改变。Ajax 指的是浏览器脚本在后台交换数据，再更新当前页面部分内容的做法。历史名称中有 XML，今天也常传 JSON。Fetch 是完成网络请求的一种接口。

## 先绕开页面，验证服务器真的能回答

进入 `practice/02-requests`，用 Python 3 运行 `python server.py`，在浏览器访问 `http://127.0.0.1:8312/`。另开一页，访问 `http://127.0.0.1:8312/api/books?q=Web&format=json`。第二页应该只有两条书目组成的数据。能看到数据，证明查询已经工作，接下来专注如何把结果交给页面。

在第一张页面的开发者工具控制台一次执行以下代码。路径用开头的斜线，表示仍访问刚才的站点。

```js
async function findBooks(q) {
  const params = new URLSearchParams({q, format: 'json'});
  const response = await fetch('/api/books?' + params);
  console.log('HTTP 状态', response.status);
  if (!response.ok) throw Error('服务返回 ' + response.status);
  const data = await response.json();
  if (!Array.isArray(data.items)) throw Error('没有书目数组');
  return data.items;
}
findBooks('Web').then(rows => console.table(rows)).catch(console.error);
```

先按 `findBooks('Web')` 代入。q 接到 Web。`{q, format: 'json'}` 中单独一个 q 是 `q: q` 的简写。new 创建一个能把参数写成查询串的对象。与前面的字符串用加号拼起来，地址变成 `/api/books?q=Web&format=json`。

`!response.ok` 读作「成功标记不成立」。`throw Error(...)` 创建错误并中断这条正常路径。`Array.isArray` 检查 items 是否真是数组。验证通过才执行 return。最后一行的 then 接收成功结果，rows 是我们给结果取的名字，console.table 把它显示为表格。catch 把失败交给 console.error 显示。

为什么有两个 await？第一个等待获取响应，状态和响应头已经可以读取。正文可能还在传输。第二个负责读完正文并按 JSON 解析。服务端确实回复 503 时，fetch 也可能正常得到一个 Response，所以要单独判断 response.ok。断网等请求层失败则可能根本拿不到这个对象。

把 q 换成 `'Web & CSS'`。`URLSearchParams` 会处理空格和 & 等特殊字符。若自行拼接 `'?q=Web & CSS'`，& 可能被理解成下一个参数的开始。用 Network 的查询参数视图核对服务器能收到什么。

## 把返回值接回页面

在同一个控制台，接着执行下面代码。它额外创建一个结果区，不会替换原有搜索表单。

```js
const preview = document.createElement('pre');
document.body.append(preview);
let issued = 0;

async function previewBooks(q) {
  const mine = ++issued;
  preview.textContent = '正在查询 ' + q;
  try {
    const rows = await findBooks(q);
    if (mine !== issued) return;
    preview.textContent = rows.map(b => b.title).join('\n') || '没有结果';
  } catch (error) {
    if (mine === issued) preview.textContent = error.message;
  }
}

previewBooks('W');
previewBooks('Go');
```

`++issued` 先把共享编号加一，再交给这次调用自己的 mine。这个服务故意让 W 较慢。两次调用先后取得编号 1 和 2。

| 到达时刻 | 这次调用记住的编号 | 页面目前的最新编号 | 处理 |
| --- | ---: | ---: | --- |
| Go 返回 | 2 | 2 | 写入 Go |
| W 返回 | 1 | 2 | 提前结束，页面保留 Go |

删除成功分支的编号判断再试，旧的两本 Web 书目会在后面出现。试完把判断放回去。注意 catch 也要做同样的事，否则慢到的错误提示也会盖掉正确结果。

## 分清空结果、坏数据和故障

再单读两个容易卡住的符号。`const mine = ++issued` 先把 issued 加一，再把新数值记在这次调用自己的 mine 里。`!==` 表示严格不相等。`rows.map(b => b.title).join('\n')` 先把每项变成书名，再用换行符把书名连成一段文字。拼出的字符串若为空，`||` 后面的默认提示就派上用场。

逐个执行，等上一个得到结果再试下一个。

| 调用 | 可观察结果 | 下一步应查哪里 |
| --- | --- | --- |
| `previewBooks('zzz')` | 没有结果 | 查询有效，调整条件 |
| `previewBooks('bad')` | 没有书目数组 | 状态 200，但 items 是 null，检查双方契约 |
| `previewBooks('error')` | 服务返回 503 | 查看接口状态，决定是否允许重试 |
| 关闭本次服务后再查询 | 请求失败，具体文字由浏览器决定 | 检查服务和网络，无法据此断言没有书 |

## 让表单真正使用这段程序

打开原来的 app.js。先找 submit 监听，再找 `event.preventDefault()` 和 load。前者制止表单默认导航，后者发起查询。服务器只交数据，浏览器自己选择创建哪些 li。表单还可以正常使用回车键提交。

假设把页面改成「输入每个字符都搜索」，500 毫秒内连续打了五个字。编号检查能把请求数从五次减到一次吗？

<details>
<summary>区分控制显示结果与减少请求次数</summary>

不能。编号决定谁能写画面，已经发出的请求仍可能在服务器执行。要减少发送次数，可在每次输入时重新开始一个短定时器，等输入停顿后再发。仍需处理已经发出的旧请求。为避免旧结果在等待期间出现，可以在输入改变时立即让旧编号失效。

</details>

## 换个情况，自己判断

fetch 已经返回响应对象。服务器答复 404，正文恰好也是合法 JSON。哪一步能说明这次 HTTP 读取没有成功？

- **A**　只看 await 有没有抛异常
- **B**　查看 response.ok 或 status
- **C**　只看 response.json() 能不能读完

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 拿到 HTTP 响应与 HTTP 状态成功是两件事。404 对应 ok 为假。

**如果你选了 A**　普通 404 可以正常得到响应对象，单靠 catch 会漏掉这类结果。

**如果你选了 C**　错误说明也可以是结构完全合法的 JSON。

</details>

---

**继续动手**　[让搜索页处理慢请求、空结果和历史记录](../practice/02-requests/README.md)　·　[独立完成一道变式](../practice/02-requests/README.md#try-w0205)

**原始资料**　[MDN · 1](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)　·　[MDN · 2](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest_API)

[← 异步](asynchronous.md)　·　[专题目录](README.md)　·　[SPA →](spa.md)
