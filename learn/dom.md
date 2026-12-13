# DOM 为什么能让 JavaScript 改变网页

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-shelf/README.md)　·　[独立练习](../practice/01-shelf/README.md#try-w0106)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

[先猜结果，再一步步核对](walk.md#walk-dom)

[对应的网页动手题与原始文件](first/README.md#trial-w0106)

**需要时回看**　[HTML](html.md)　·　[JavaScript](javascript.md)

保存一份只有标题和数字的网页。想把网页中的 1 改成 2，你可以用编辑器改文件，也可以在网页打开后让一段程序修改数字。这两种动作改的是不同的东西。

**DOM 是浏览器把文档内容表示为一组相互关联的对象后，提供给程序读取和修改它们的接口。** 它的全称是 Document Object Model。先把「对象」理解为可以读取属性、调用方法的一份数据。

## 看见文件、节点与像素之间的区别

```html
<!doctype html>
<meta charset="utf-8">
<h1 id="shelf">借阅 <span>1</span> 本</h1>
<button id="add">增加</button>
<script>
  const number = document.querySelector('#shelf span');
  document.querySelector('#add').addEventListener('click', () => {
    number.textContent = String(Number(number.textContent) + 1);
  });
</script>
```

保存为 `counter.html`，打开后点一次。页面显示 2。查看页面源代码，找到 span 里面的 1。再打开开发者工具 Elements，展开 h1，数字已经是 2。刷新后回到 1。

打开时大概经历了三层转换。

```text
硬盘上的 HTML 文字
     ↓ 浏览器解析
内存中的文档树，可被 JavaScript 修改
     ↓ 结合样式，计算大小、位置并绘制
屏幕上的字和按钮
```

修改了中间层可以影响最下层，文件本身不会跟着重写。刷新时又从原来的输入构造文档。需要刷新后保留，就要另做保存和恢复。

## 顺着对象之间的关系走

在控制台运行下面的代码。`document` 是当前这个页面的文档对象。`querySelector` 接受一个 CSS 选择器，交回第一个匹配的元素，找不到则交回 null。

```js
const head = document.querySelector('#shelf');
console.log(head.children.length);
console.log(head.childNodes.length);
console.log(head.firstElementChild.textContent);
```

按原样保留 h1 内部的文字与空格，前两个答案是 1 和 3。看它的结构就能解释。

```text
h1 元素
├── 文字节点 "借阅 "
├── span 元素
│   └── 文字节点 "1"
└── 文字节点 " 本"
```

children 只取子元素，childNodes 也包括文字等其他节点。`number` 保存的是那个 span 对象的引用。`number.textContent` 读的是字符串。先把它变为数字，加 1，再写回文字。若直接做 `'1' + 1`，结果会是 11。

试试 `head.textContent = '借阅 8 本'`。这个操作会把 h1 原来的孩子全部替换成文字，包括原先的 span。再点「增加」按钮，屏幕不再变化。之前保存的 number 仍指向那个对象，但它已不在当前文档里。控制台查询 `number.isConnected` 可以证实这一点。刷新恢复。

## 动态列表为什么适合把监听器放在父级

下面另存为 `list.html`。点击「添一本」后再点击刚出现的书名。运行脚本时那本书尚不存在，为什么依旧能响应？

```html
<!doctype html>
<meta charset="utf-8">
<button id="new">添一本</button>
<ul id="list"></ul>
<output id="picked">尚未选择</output>
<script>
  const list = document.querySelector('#list');
  let serial = 0;
  document.querySelector('#new').addEventListener('click', () => {
    serial += 1;
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.dataset.id = String(serial);
    const label = document.createElement('span');
    label.textContent = '书目 <' + serial + '>';
    button.append(label);
    li.append(button);
    list.append(li);
  });
  list.addEventListener('click', event => {
    const button = event.target.closest('button[data-id]');
    if (!button || !list.contains(button)) return;
    document.querySelector('#picked').textContent = '选中 ' + button.dataset.id;
  });
</script>
```

第一次读这段程序，先在纸上从 0 开始给 serial 计数。`serial += 1` 是 `serial = serial + 1` 的短写。`String(serial)` 让数字变成文字。`button[data-id]` 是「具有 data-id 这个属性的 button」的选择器。`if (!button || !list.contains(button)) return` 读成「如果没找到按钮，或者按钮不属于当前列表，就立刻结束这次处理」。`!` 取反，`||` 是或者，`return` 在这里不用交回具体值。

`createElement` 先创建不在页面里的元素。`append` 将对象挂到父级下。`dataset.id` 对应 HTML 上的 `data-id` 属性。用 textContent 放书名时，尖括号作为字符显示。

当鼠标点在文字上，点击事件的目标可能是 span。普通 click 事件会沿祖先向上传播，依次经过 button、li 和 ul，这个方向叫冒泡。监听放在 ul，事件到达它时，`event.target` 仍指向最初被点的元素，`event.currentTarget` 是正在处理事件的 ul。`closest` 从目标自己往外找最近的指定按钮。这样后加入的行也能被处理，称为**事件委托**。

## 只改一处，判断谁还在文档中

列表已有两本书。把 `list.replaceChildren()` 写进控制台后，再点「添一本」。新按钮还能被选中吗？若换成 `list.replaceWith(list.cloneNode(false))` 呢？

<details>
<summary>解释两种不同结果</summary>

前者只清除孩子，变量和事件监听仍指向当前的 ul。新加入的是第 3 本，点击有效。后者用一个浅拷贝替换了 ul 本身。旧变量和监听器仍在旧对象上，「添一本」也会把新行加到旧对象里。浏览器正显示的却是另一个空 ul。分别查看 `list.isConnected` 和 `document.querySelector('#list') === list` 就能验证。

</details>

[事件冒泡与委托](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling)　·　[替换子节点](https://developer.mozilla.org/en-US/docs/Web/API/Element/replaceChildren)

## 换个情况，自己判断

脚本先拿到段落节点 old，随后父级用一个新段落替换它。再给 old.textContent 赋值，为什么新段落不变？

- **A**　变量名 old 导致浏览器拒绝修改
- **B**　textContent 只能读不能写
- **C**　old 仍指向已被替换掉的节点

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 两个段落即使有相同 id，仍可以是两个对象。重新查询就能拿到现在页面里的节点。

**如果你选了 A**　变量叫什么由作者决定。关键在它现在指向哪一个对象。

**如果你选了 B**　它也能改节点文字。这一次改到了已经离开文档的旧对象。

</details>

---

**继续动手**　[从空文件写出一页可操作的书架](../practice/01-shelf/README.md)　·　[独立完成一道变式](../practice/01-shelf/README.md#try-w0106)

**原始资料**　[DOM 标准](https://dom.spec.whatwg.org/#dom-node-textcontent)

[← JavaScript](javascript.md)　·　[专题目录](README.md)　·　[jQuery →](jquery.md)
