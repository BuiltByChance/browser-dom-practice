# HTML 从一行文字开始，做一个能提交书名的表单

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-shelf/README.md)　·　[独立练习](../practice/01-shelf/README.md#try-w0103)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[保存、修改和重新打开第一个网页](basics/files.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)

[对应的网页动手题与原始文件](first/README.md#trial-w0103)

把下面这段内容放到一个叫 `first.html` 的纯文本文件里，注意文件后缀是 .html。保存后双击打开。

```html
<!doctype html>
<meta charset="utf-8">
<p>清空</p>
<button type="button">清空</button>
```

屏幕上出现两次「清空」。试着按 Tab 键。使用通常的键盘导航设置时，焦点可以落在按钮上，不能直接落在普通段落上。用空格可以触发按钮，眼下我们还没有安排被触发后要做的事情。

**HTML 把内容标记成具有含义的元素。** 文字相同，浏览器知道一处是段落，另一处是可以操作的按钮。视觉样式只是差异之一，键盘行为、表单提交和辅助技术能识别的角色也会变。HTML 全称 HyperText Markup Language。超文本指可以借链接跳到其他文档或当前文档的另一个位置。

## 读懂一个元素的边界

```html
<a href="#result">跳到搜索结果</a>
```

从左向右读。`<a ...>` 是开始标签，a 表明这是一个锚元素。`href` 是属性名，引号里的 `#result` 是属性值。「跳到搜索结果」是用户看见的内容。`</a>` 结束这一个元素。页面里若有 `id="result"` 的目标，就可以跳到那里。

标签可以嵌套。`<p>剩余 <strong>1</strong> 本</p>` 让整句属于一个段落，其中的 1 被标成重要内容。内层先结束，外层再结束。还有一些元素按规范没有子内容，例如 `input` 和 `img`，不用写 `</input>`。

## 从空文件搭一页书目检索

把下段保存为 `books.html`。这一版不需要安装软件，也不要先加 JavaScript。

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>书目检索</title>
  </head>
  <body>
    <main>
      <h1>找一本书</h1>
      <form method="get">
        <label for="term">书名</label>
        <input id="term" name="q" type="search">
        <button type="submit">查询</button>
        <button type="reset">清空</button>
      </form>
      <a href="#result">跳到书目</a>
      <section id="result">
        <h2>全部书目</h2>
        <ul>
          <li>Web 入门</li>
          <li>城市手记</li>
        </ul>
      </section>
    </main>
  </body>
</html>
```

先不试图背标签。依次做四个观察。

**观察一，标签页和正文有不同标题。** `head` 放文档元信息，title 常显示在标签页上。`body` 里的 h1 是正文的主标题。lang 帮助工具选择语言，charset 说明如何把文件中的字节解释成文字。开头的声明让浏览器按标准模式处理。

**观察二，单击「书名」也会把光标送进输入框。** `label` 的 for 与 input 的 id 相等。试把 for 改成别的值，刷新后再单击文字。这个小变化能让你看出两个元素是怎样建立关联的。id 应在当前文档内唯一。把 for 改回来。

**观察三，输入 Web，先按清空，再输入同样的字并按查询。** 清空会把输入恢复到默认值，这里默认是空的。查询会触发表单提交。form 没有写 action，浏览器将把当前文档地址作为目标。用本地 HTTP 服务打开时最容易观察到 `?q=Web`。文件直开时不同浏览器对本地地址的导航处理可能有差异。

**观察四，查询后列表里仍有两本书。** 浏览器已经收集字段并导航，但没有任何程序按照 q 筛选这份写死的列表。要真的筛选，可以让服务端接收 q 后返回新结果，或让浏览器里的 JavaScript 读取输入并替换列表。

## 为什么 input 同时有 id、name 和 type

只改其中一个，其他两个保持不动，最容易看到各自的职责。

| 改动 | 你会看到什么 | 原因 |
| --- | --- | --- |
| `id="term"` 改为 `id="book"`，label 不变 | 点击文字不再聚焦输入框 | 标签仍在找 term |
| `name="q"` 改为 `name="keyword"` | 同样输入 Web，提交时字段变为 keyword | name 参与构造表单数据 |
| 删掉 name，保留 id | 文字仍能聚焦，提交数据却少了这个字段 | 能找到控件和提交这个字段是两件事 |
| 给 input 加 `required` | 留空时，正常点击查询会被浏览器拦住 | 控件声明了浏览器可以检查的约束 |

在本机文件夹运行 `python -m http.server 8310 --bind 127.0.0.1` 后访问 `http://127.0.0.1:8310/books.html`，还能在终端看见浏览器请求的路径。做完按 Ctrl+C。

## 读出层次，才能决定下一步改在哪里

```text
main
├─ h1
├─ form
│  ├─ label
│  ├─ input
│  ├─ button（查询）
│  └─ button（清空）
├─ a
└─ section
   ├─ h2
   └─ ul
      ├─ li
      └─ li
```

这份结构说明列表的父元素是 ul，form 与 section 在同一层。下一步给所有书名统一加间距，可以让 CSS 选中列表项。下一步按关键词重绘结果，只需要替换 ul 里面的行。保留 form，用户正在使用的输入框就能继续存在。

## 独立做一处扩展

给表单增加一个「只显示可借」复选框。要求单击旁边的文字可勾选。勾选后提交时出现 `available=yes`，未勾选时不提交这个字段。先写出 id、name 与 value 的分工。

<details>
<summary>对照一份最小实现</summary>

```html
<input id="only-free" type="checkbox" name="available" value="yes">
<label for="only-free">只显示可借</label>
```

把两行放在 form 内。id 将标签与控件关联，name 决定字段名，value 提供勾选时的值。未勾选的复选框不会自动发送 false。接收端应约定缺少这个字段代表什么。

</details>

继续查 [文档语法](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Basic_HTML_syntax)、[表单元素](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/form) 和 [复选框](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/checkbox)。

## 换个情况，自己判断

输入框写了 id="book"，标签能跟它一起工作。用户填入 Web 并提交普通表单，网址里却没有这个字段。只缺哪项？

- **A**　给输入框加上 name="q"
- **B**　再写一个 placeholder="q"
- **C**　把标签的 for 改成 q

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 参与提交的字段需要名称。浏览器可以把值带成 q=Web，id 仍可用于关联标签。

**如果你选了 B**　占位提示只帮助用户理解要填什么，不能代替字段名。

**如果你选了 C**　for 用来找到 id 相同的控件，既不会设定提交名，还可能破坏原来的关联。

</details>

---

**继续动手**　[从空文件写出一页可操作的书架](../practice/01-shelf/README.md)　·　[独立完成一道变式](../practice/01-shelf/README.md#try-w0103)

**原始资料**　[HTML 标准](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element)

[← B/S 架构](browser-server.md)　·　[专题目录](README.md)　·　[CSS →](css.md)
