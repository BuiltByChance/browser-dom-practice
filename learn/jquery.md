# jQuery 的美元符号返回什么，为什么一行能改三个按钮

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-shelf/README.md)　·　[独立练习](../practice/01-shelf/README.md#try-w0107)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[Node.js、npm、模块和 import](basics/modules.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)

**需要时回看**　[DOM](dom.md)

用原生 DOM 查找一组按钮时，常常要再写一个循环，给每个按钮添加类名或修改文字。jQuery 是一个在浏览器里运行的 JavaScript 库。加载后通常可以使用 `$` 这个函数。向它传入选择器，会得到一个包装了匹配元素的 **jQuery 集合**。集合的方法替你完成很多遍历、事件绑定和操作。

## 先看同一个操作的两种写法

在本仓库 `practice/01-shelf` 的副本运行 `npm install`。在同一文件夹创建 `compare.html`，这样脚本地址才能找到已经安装的 jQuery。

```html
<!doctype html>
<meta charset="utf-8">
<ul id="books">
  <li><button>海</button></li>
  <li><button>山</button></li>
</ul>
<button id="add">再添一本</button>
<output id="msg"></output>
<script src="node_modules/jquery/dist/jquery.min.js"></script>
<script>
  const $buttons = $('#books button');
  $buttons.addClass('book').attr('type', 'button');
  console.log($buttons.length, $buttons[0].textContent);
  $('#books').on('click.shelf', 'button', function () {
    $('#msg').text('选择了' + $(this).text());
  });
  $('#add').on('click', function () {
    const row = $('<li>');
    row.append($('<button>').attr('type', 'button').text('月'));
    $('#books').append(row);
  });
</script>
```

先读第一条 script。src 让浏览器从本地安装目录读到库的程序，第二条 script 才能使用它定义的 `$` 函数。`$('#books button')` 里的空格在选择器里表示从 #books 的后代中找按钮。`function () { ... }` 定义一个没有名字的函数，交给 on 以后等点击时运行。

控制台先输出 2 和「海」。`$buttons` 只是一个变量名，前缀提醒读代码的人这里放着 jQuery 集合。`$buttons[0]` 取出第一个原生按钮对象。下面这段与示例第一处链式修改做的是同样的事。

```js
for (const button of document.querySelectorAll('#books button')) {
  button.classList.add('book');
  button.setAttribute('type', 'button');
}
```

`addClass` 给集合内所有元素加类，返回这个集合，于是可以接着调用 `attr`。写入和读取的返回值可能不同。`$buttons.attr('type')` 会取第一项的 type，而 `$buttons.text()` 会合并集合内各元素的文字。先确认自己拿到的是集合、元素，还是已经读出来的字符串。

## 三种括号里的输入

| 表达式 | 做了什么 |
| --- | --- |
| `$('#books')` | 在当前文档里查已有元素 |
| `$('<li>')` | 创建一个新 li，尚未挂到文档上 |
| `$(this)` | 把当前处理函数中的原生元素包装成集合 |

「添一本」后，试着点新按钮月。消息应更新为「选择了月」。可是此时在控制台查询 `$buttons.length` 仍然是 2，重新执行 `$('#books button').length` 才是 3。旧集合保存的是查询时的成员。示例之所以响应新按钮，靠的是把监听器登记在一直存在的 ul 上。

`.on('click.shelf', 'button', function () {...})` 中的第二个参数给出了事件到达时要匹配的后代。这里的普通函数让 jQuery 能把 this 指向匹配到的按钮。改成箭头函数后，this 由外层决定，这段代码的读法也就变了。

## 接手旧工程，点一次为什么执行两次

假设每次切换列表都把同一份 on 调用再执行一遍。在处理器中写 `console.count('选择')`，点一次却增加两次。`click.shelf` 里的 shelf 是命名空间，方便仅撤掉这部分逻辑。可以在初始化前对相同祖先和相同选择器执行 `$('#books').off('click.shelf', 'button')`，再登记一次。别的模块如果使用了自己的命名空间，就能继续保留。

想想看，若把 on 放到 `$buttons` 上，省去第二个选择器参数，旧按钮与新按钮各会怎样？

<details>
<summary>对照直接绑定和委托</summary>

直接绑定只对登记时集合里的两项生效。后来创建的月没有这份监听器。可以给新按钮单独绑定，也可以继续让稳定的父级处理。回到 `jquery-mode.js`，它先撤下先前的原生监听，再建立 jQuery 委托，避免一次点击把收藏切换两次。

</details>

[读取和设置文本](https://api.jquery.com/text/)　·　[按命名空间解绑](https://api.jquery.com/off/)

## 换个情况，自己判断

用 jQuery 在已有的三个按钮上登记点击动作，再追加第四个按钮。希望新按钮也生效且只登记一次，应把监听放哪里？

- **A**　再次给前三个按钮登记同一个动作
- **B**　只在创建第四个按钮前查询一次所有按钮
- **C**　放在一直存在的列表上，并指定按钮选择器

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 点击会向祖先传播。父级接到事件后可以检查点击路径里有没有符合条件的按钮。

**如果你选了 A**　原来的集合不包含新按钮，重复登记还可能使一次点击执行多次。

**如果你选了 B**　查询得到当时的匹配集合，以后新建的按钮不会自动加入这份结果。

</details>

---

**继续动手**　[从空文件写出一页可操作的书架](../practice/01-shelf/README.md)　·　[独立完成一道变式](../practice/01-shelf/README.md#try-w0107)

**原始资料**　[api.jquery.com](https://api.jquery.com/on/)

[← DOM](dom.md)　·　[专题目录](README.md)　·　[JSON →](json.md)
