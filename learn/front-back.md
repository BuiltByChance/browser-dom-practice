# 前后端分离到底把什么分开了

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/02-requests/README.md)　·　[独立练习](../practice/02-requests/README.md#try-w0201)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[B/S 架构](browser-server.md)　·　[HTML](html.md)

你负责做图书搜索页，同学负责从一万本书里找出标题包含 Web 的记录。你们约定「搜索结果放在页面右侧，有两行，每行一个按钮」。第二天手机端要把结果改成卡片。查书程序也要跟着改吗？

答案取决于同学交给你的究竟是什么。

## 先读两种结果

第一种做法中，服务端查完数据后生成了 HTML 片段。

```html
<ul>
  <li>01 · Web &amp; CSS <button>收藏</button></li>
  <li>02 · Web API <button>收藏</button></li>
</ul>
```

这种做法在很多内容网站上简单直接。查库和模板都放在服务端，浏览器收到的东西可以直接显示。如果第二种客户端需要完全不同的控件，就得另画页面，或者从 HTML 中再提取书名。

第二种做法中，双方先约定一份只描述查询结果的数据。

```json
{"items":[{"id":"01","title":"Web & CSS"},{"id":"02","title":"Web API"}]}
```

前端负责把这两条数据排成列表、卡片或语音播报。后端负责如何筛选、哪些记录可见、用户是否有权借阅。与对方交接的边界称为接口，双方必须共同遵守的输入、输出和错误规则称为**契约**。这就是这次分离的关键。

## 约定到什么程度，双方才能分别开工

给第二章的搜索接口写一份最小契约。

| 需要做决定的地方 | 本例的约定 | 若没说清会发生什么 |
| --- | --- | --- |
| 怎样提出问题 | 读取 `/api/books?q=Web&format=json` | 有人用 q，有人读 keyword，结果变成全部书 |
| 一条记录长什么样 | id 和 title 都是字符串 | 把 01 转成数字会丢掉前导零 |
| 正常但没搜到 | 状态 200，items 是空数组 | 把没结果误报成系统故障 |
| 服务暂不可用 | 状态 503，页面提示查询失败 | 用户可能误以为书全部下架 |
| 谁负责最终操作 | 借阅是否成功由服务端写入结果决定 | 两个页面都看到可借就会产生误判 |

前端先用固定数据实现一小段与网络无关的逻辑。在控制台试试。

```js
function bookNames(response) {
  if (!Array.isArray(response.items)) throw Error('缺少 items 数组');
  return response.items.map(book => book.id + ' · ' + book.title);
}
console.log(bookNames({items: [{id:'01', title:'Web API'}]}));
console.log(bookNames({items: []}));
```

现在不用等数据库搭好就能看到一行和空列表。将来把真实接口解码后的对象交给同一个函数。故意传 `{books:[]}`，这个函数将指出字段不符合约定。没有这一步，页面很可能把格式错误伪装成「没有结果」。

## 同一台机器是否也能分离

可以。第二章用一个程序同时提供 HTML、脚本和数据接口。你仍能把查询从内存换成数据库，也能把结果从列表换成卡片。只要交换的契约不变，这两项改动可各自完成。反过来，即便前端和后端分在两台机器，如果每改一个颜色就必须修改后端拼接的标签，它们仍然彼此牵连。

## 换一个需求

现在要显示「该书已被当前用户收藏」。前端能自己添加一个红心。它能自己决定用户换设备后仍应看到哪些红心吗？

<details>
<summary>分清交互设计和共享事实</summary>

颜色、动画、加载提示由前端决定。如果收藏要跨设备同步，后端需要保存当前用户和书号的关联，提供读取与写入接口并校验身份。可在原记录上加是否收藏的布尔字段，也可用独立的个人收藏接口。无论选择哪种，都要约定请求失败时如何恢复显示。仅在浏览器里改变图标只能改变当前画面。

</details>

---

**继续动手**　[让搜索页处理慢请求、空结果和历史记录](../practice/02-requests/README.md)　·　[独立完成一道变式](../practice/02-requests/README.md#try-w0201)

**原始资料**　[Microsoft Learn](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design)

[← XML](xml.md)　·　[专题目录](README.md)　·　[同步 →](synchronous.md)
