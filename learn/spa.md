# SPA 为什么换了地址，还是同一份网页

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/02-requests/README.md)　·　[独立练习](../practice/02-requests/README.md#try-w0202)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)

**需要时回看**　[Ajax](ajax.md)

打开搜索页，输入 Web，再改为 Go。你想按浏览器后退回到 Web，还希望把 Go 的结果链接发给同学。只用 Ajax 改页面内容还不够，因为地址可能一直是首页。单页应用 SPA 需要协调三样东西，**地址、页面当前状态和浏览器历史记录**。

## 一次搜索可以有两种做法

普通多页导航向服务器请求另一个 HTML 文档，浏览器用新文档取代原文档。单页应用的一次站内切换可以沿用已经加载的文档，由脚本读新地址、获取数据、换掉相应内容。整个站点仍然可以包含多个视图，访问数据接口时也照样会发出网络请求。

在 `practice/02-requests` 运行 `python server.py`。访问 `http://127.0.0.1:8312/`。打开 Network 并清空列表，依次提交 Web、Go。先只看文档请求，再看数据请求。常规站内搜索应该有数据请求而没有第二份主文档。直接刷新则会重新请求文档。

## 把地址当成可以重建画面的输入

下面是一段**简化的路由逻辑**。在刚才页面的控制台逐段试验即可。最后刷新页面，恢复原本的示例。

```js
function showAddress() {
  const p = new URLSearchParams(location.search);
  console.log('当前应该搜索', p.get('q') || '全部');
}
function moveToBook(word) {
  const params = new URLSearchParams({q:word});
  history.pushState(null, '', '/search?' + params);
  showAddress();
}
window.addEventListener('popstate', showAddress);
moveToBook('Web');
moveToBook('Go');
```

把新出现的写法逐个代入。`location.search` 是当前地址里从问号开始的查询部分。用 new 创建的 URLSearchParams 对象能按名字找参数，`p.get('q')` 取到关键词。`||` 在左边是假值时改用右边的值，取不到或为空就显示「全部」。`{q:word}` 创建一个字段叫 q 的对象，它的值来自参数 word。pushState 接收的三项依次是附加状态、保留的空字符串参数、希望显示的同源地址。这里不用额外状态，所以第一项写 null。

观察地址栏。上面两次 pushState 只把新的同源地址加入会话历史，没有主动去下载 /search 文档，也没有自动调用你的画面更新函数。正因为如此，示例在它后面显式调用 showAddress。这个简化函数只打印关键词，暂时不会更新搜索列表。原应用的 readLocation 还会填表单并发请求。

用浏览器后退，Go 的上一个历史项是 Web。浏览器激活旧历史项并触发 popstate，监听器根据恢复后的地址重建状态。此时不能再无条件追加一条历史，否则用户很难真正退回去。

| 交互 | 应该写入历史还是只读取 |
| --- | --- |
| 第一次打开同学发来的地址 | 读取 q 和 format，加载结果 |
| 用户提交一个新搜索 | pushState 后主动重建 |
| 将空白查询规范化为默认值，不希望多一次后退 | 可用 replaceState 改写当前项 |
| 用户按前进或后退 | 按新激活的地址读取，避免再次 push |

## 为什么站内点得开，刷新却 404

站内切换时 /search 可能只存在于前端的路由表。直接打开或刷新时，浏览器真的向服务器请求 /search。看本章 server.py，`/` 与 `/search` 都返回应用入口，这样脚本才能再次运行。数据接口和静态资源还要各自处理。若把缺失的脚本和接口也一律送回 HTML，反而会在后来解析 JS 或 JSON 时报错。

## 独立设计一次导航

输入框中每打一字就自动查询，但用户只希望按后退回到上一次正式提交的关键词。哪些内容该暂存在页面内，哪些该写入地址？

<details>
<summary>一种可解释的选择</summary>

把输入中的草稿值放在本页，自动查询只改变预览。按回车或点查询才把正式关键词写入新历史项。前进或后退时从地址还原正式值并让未完成的预览失效。涉及个人信息的字段还要考虑地址可能被记录、复制和分享的事实。

</details>

## 换个情况，自己判断

在单页应用里点链接可以进入 /books/7，刷新该地址时静态服务器却报 404。最应该对比哪两件事？

- **A**　书号和收藏页当前显示的页码
- **B**　前端跳转和服务端直接访问
- **C**　前端按钮的样式和当前选中项

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 应用启动后由前端解释的路径，在刷新时会先发给服务器。需要真实文件或合适的入口回退规则。

**如果你选了 A**　业务数据不会自动替服务器建立能匹配 /books/7 的文档路径。

**如果你选了 C**　服务端已经对文档请求报错，样式还没机会决定应用如何显示。

</details>

---

**继续动手**　[让搜索页处理慢请求、空结果和历史记录](../practice/02-requests/README.md)　·　[独立完成一道变式](../practice/02-requests/README.md#try-w0202)

**原始资料**　[MDN · 1](https://developer.mozilla.org/en-US/docs/Glossary/SPA)　·　[MDN · 2](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API)

[← Ajax](ajax.md)　·　[专题目录](README.md)　·　[前端安全 →](browser-security.md)
