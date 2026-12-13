# XML 怎样把书号、书名和章节顺序写成一棵树

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/02-requests/README.md)　·　[独立练习](../practice/02-requests/README.md#try-w0207)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

**需要时回看**　[HTML](html.md)　·　[DOM](dom.md)

一本书有书号、标题和多个章节。你希望不同系统交换这份资料，还想保留标题里哪些字需要强调。先读这份 XML。

```xml
<books>
  <book id="01">
    <title>Web &amp; CSS</title>
    <chapter>结构</chapter>
    <chapter>样式</chapter>
  </book>
</books>
```

XML 是可扩展标记语言。这里 books、book 和 chapter 是交换双方选择的名字。解析器认识元素、属性、文字和嵌套结构，却不会凭 book 这个词自动执行借阅操作。业务含义由使用文档的双方约定。

## 先从树顶找到想要的值

```text
books
└─ book  属性 id="01"
   ├─ title      文字 Web & CSS
   ├─ chapter    文字 结构
   └─ chapter    文字 样式
```

id 写在起始标签里，叫属性。chapter 可以在同一个父元素下多次出现，文档保留先后顺序。一个元素如果写两个同名 id 属性，解析就无法形成合规的结构。书名里的 `&amp;` 是对字符 `&` 的表示。解析后的实际文字只有一个 &。

## 在浏览器里把它读出来

```js
const source = '<books><book id="01"><title>Web &amp; CSS</title>' +
  '<chapter>结构</chapter><chapter>样式</chapter></book></books>';
const doc = new DOMParser().parseFromString(source, 'application/xml');
if (doc.querySelector('parsererror')) throw Error('XML 语法有误');
const book = doc.querySelector('book');
console.log(book.getAttribute('id'));
console.log(book.querySelector('title').textContent);
console.log(Array.from(book.querySelectorAll('chapter'), n => n.textContent));
```

字符串分两行写，第一行末尾的加号把两段接成一个字符串。`new DOMParser()` 创建一个解析器对象，点号找到对象上的 parseFromString 方法。圆括号中第一项是原文，第二项说明用 XML 规则读。后面的 if 先看有没有解析错误节点，发现就用 throw 报错并停下。

这里用的选择器与网页 DOM 很像，只是查询起点变成刚刚解析好的 doc。`querySelector` 只拿匹配到的第一项。要读两个章节，就用 `querySelectorAll`，再用 `Array.from` 逐个取文字并组成数组。结果依次是 01、Web & CSS、包含结构与样式的两项数组。

若对整个 book 直接读 textContent，标题和章节中的文字会一起被读出来。第二章的接口采用更简单的 `<book id="01">Web &amp; CSS</book>`，才可以直接读整本书节点的文字。**相同解析器，文档结构不同，取值路径也要相应改变。**

## 改坏一次，再分清哪一层出了问题

把关闭标签 `</title>` 改成 `</Title>`。XML 区分大小写，标签不配对，浏览器以 XML 模式解析时会产生错误文档。再试一份只有 `<books><book/></books>` 的内容。它满足基本语法，却没有接口需要的 id 和标题。

前一种问题叫不满足良构要求。单一根元素、成对嵌套、正确引用属性值都属于这个层次。后一种要靠双方约定的数据规则，或者另外使用模式定义验证。XML 有能力表示混合文字与内嵌标记，适合保留文档结构。只传一组常规字段时，JSON 往往写起来更短。接入已有系统时先看它规定的媒体类型和结构。

## 读者练习

书名改成 `<title>读懂 <em>Web</em> 页面</title>`。界面只要书名的完整纯文本。用 `firstChild.nodeValue` 和 `textContent` 分别得到什么？

<details>
<summary>沿子节点往下读</summary>

firstChild 是第一个文字节点，只含「读懂 」这部分。textContent 会拼接所有后代文字，得到「读懂 Web 页面」。如果还需要保留哪几个字强调，就要保留子节点结构，单取一串纯文本会丢掉这层信息。

</details>

[DOMParser 的 XML 模式](https://developer.mozilla.org/en-US/docs/Web/API/DOMParser/parseFromString)

## 换个情况，自己判断

书名是 A &amp; B。要把它写成普通 XML 元素内的文本，哪种写法能让解析后的标题仍含原来的符号？

- **A**　A &amp; B
- **B**　A %26 B
- **C**　A &amp;amp; B

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 实体引用由 &amp; 开始、分号结束。解析后对应一个普通的与号字符。

**如果你选了 A**　裸的与号会被当作引用的开头，这段普通文本无法按预期解析。

**如果你选了 B**　百分号编码用于另一类上下文，XML 文本解析不会自动把它换回与号。

</details>

---

**继续动手**　[让搜索页处理慢请求、空结果和历史记录](../practice/02-requests/README.md)　·　[独立完成一道变式](../practice/02-requests/README.md#try-w0207)

**原始资料**　[W3C](https://www.w3.org/TR/xml/#sec-well-formed)　·　[MDN](https://developer.mozilla.org/en-US/docs/Web/XML/Guides/XML_introduction)

[← JSON](json.md)　·　[专题目录](README.md)　·　[前后端分离 →](front-back.md)
