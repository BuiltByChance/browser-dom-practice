# 前端安全从一行书名开始

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/03-offline/README.md)　·　[独立练习](../practice/03-offline/README.md#try-f0708)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)

**需要时回看**　[DOM](dom.md)　·　[Ajax](ajax.md)

有本书的名字就叫「读懂 <按钮>」。作者把英文标签也印在了封面上。编辑录入的字符串是 `读懂 <button>`。在网页上显示时，怎样保证读者看到原样书名？这个问题很小，却需要先分清**资料给谁看，交给哪个解释器处理，最终能影响什么**。

## 同一份输入，浏览器会做两种事

把下面内容保存成 `title.html` 打开。例子只用固定的无害字符串，不需要网络。

```html
<!doctype html>
<meta charset="utf-8">
<p id="a"></p>
<p id="b"></p>
<script>
  const title = '读懂 <button>';
  const a = document.querySelector('#a');
  const b = document.querySelector('#b');
  a.textContent = title;
  b.innerHTML = title;
  console.log(a.childElementCount, b.childElementCount);
</script>
```

1. `a` 需要文字。浏览器把整段内容放进一个文本节点。读者看到完整书名，元素子节点数是 0。
2. `b` 收到一段待解析的 HTML。浏览器看到起始标签就造了一个实际按钮，读者看到「读懂 」和一个空按钮，元素子节点数是 1。
3. 把这行书名复制到第一章书架的搜索框试试。书架里它能显示完整，因为渲染书名时用了文本接口。

如果把外部输入交给能产生可执行内容的解析位置，别人的数据就可能改变你的页面行为。这类问题包括跨站脚本（XSS）。普通标题用文本节点，确实需要富文本时使用维护良好的 HTML 清理器并限制可用元素和属性。在链接地址、样式或脚本位置，解释规则又变了。比如给链接填地址时还应检查解析后的协议、目标来源是否符合业务要求。给标题用过 textContent 不代表其他位置也已验证。

## 同一台电脑上，谁能读谁的数据

打开配套第三个项目。页面地址是 `http://127.0.0.1:8313/`。普通 HTTP 网页的「源」由协议、主机、端口共同决定。

| 目标 | 与页面同源吗 | 原因 |
| --- | --- | --- |
| `http://127.0.0.1:8313/app.js` | 是 | 路径可以不同 |
| `http://127.0.0.1:8314/ok` | 否 | 端口变了 |
| `http://localhost:8313/` | 否 | 主机名写法不同 |
| `https://127.0.0.1:8313/` | 否 | 协议变了 |

浏览器的同源策略限制一个来源的脚本读取另一来源的特定数据。跨源图片有时能显示，脚本却未必可以读取它的像素。接下来用 [CSP](csp.md) 限制页面允许连接的地方，用 [CORS](cors.md) 学习接口怎样允许某个来源的脚本读取结果。把问题说成「浏览器禁止跨源」会漏掉这两个具体动作。

## 谁最后决定是否可以借书

假如儿童账户暂时不能借书，页面可以把「借书」按钮禁用，减少误操作。但客户端代码由使用者控制，也可能是很久前缓存的版本。服务器每次处理借阅都要核对当前身份、借阅资格和库存，再决定是否真的写入。前端负责把拒绝原因讲清。页面不应先展示本无权获取的私密记录，再用 CSS 隐藏它们。

可以给每个界面动作写一条检查线。书名由谁提供？进入的是文字还是标记？接口允许哪些源？服务器按谁的身份查了哪些记录？失败时页面有没有继续显示不该显示的旧值？这条线能直接用于评审代码。

<details>
<summary>迁移题　同学说接口返回的是 JSON，所以可以直接把 title 填入 innerHTML。看漏了哪一步？</summary>

JSON 只决定数据怎样传输和解析。读出 title 以后得到的仍是一串字符，浏览器会按你选择的 DOM 接口重新解释它。可以把第一段程序的 title 改成从 JSON 读出的相同字符串，子元素计数照样是 0 和 1。

</details>

[文本节点的赋值行为](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent)　·　[MDN 对 XSS 与安全输出的说明](https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/XSS)

## 换个情况，自己判断

一条由读者录入的书名刚好含有 &lt;b&gt; 两个尖括号包围的字母。要求封面上的字符原样出现，应用应该怎样设置普通段落？

- **A**　把书名交给 innerHTML 直接解释
- **B**　直接删掉书名里的所有尖括号
- **C**　把书名赋给 textContent

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 书名按纯文字成为节点内容，显示出来的仍有尖括号。

**如果你选了 A**　这会把输入当成标记解析，可能造出额外元素，显示结果和用户写下的字不同。

**如果你选了 B**　删掉字符破坏了书名。应选择正确的输出方式来保留原数据。

</details>

---

**继续动手**　[同时排查页面策略、跨源读取和离线缓存](../practice/03-offline/README.md)　·　[独立完成一道变式](../practice/03-offline/README.md#try-f0708)

**原始资料**　[MDN](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy)

[← SPA](spa.md)　·　[专题目录](README.md)　·　[CSP →](csp.md)
