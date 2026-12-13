# 01　从空文件写出一页可操作的书架

[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-01)　·　[下一章 →](../02-requests/README.md)

**验收目标**　在 360 像素和桌面宽度筛选图书，重绘后仍保留收藏，键盘和鼠标操作得到相同结果。

**实测**　Chrome，原生 DOM 与 jQuery 4.0.0 两个版本

<details>
<summary>本章文件 · 6 份</summary>

- [index.html](index.html)
- [jquery-mode.js](jquery-mode.js)
- [jquery.html](jquery.html)
- [package.json](package.json)
- [shelf.css](shelf.css)
- [shelf.js](shelf.js)

</details>

建议先在空目录自己写，卡住再看本章的成品。原生版本只用浏览器。打开 [index.html](index.html)，搜索 `web`，应只剩两条。点第二条收藏，清空后仍应是《Web & CSS》被选中。换成 JavaScript 再清空，收藏不会跟着列表位置跑。

## 1　HTML 先确定行为

<a id="learn-w0103"></a>

**先读懂这一步**　[HTML](../../learn/html.md)

<details>
<summary>先修回顾与原始资料 · HTML</summary>

**HTML（HyperText Markup Language）**　以元素和属性描述内容的结构、语义及浏览器内置行为。选元素时先考虑读者要阅读、跳转还是执行操作。

[HTML 标准](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element)　·　[独立练习](#try-w0103)

</details>

文档由元素组成。标签名给出结构和内置行为，属性描述元素的配置，元素之间的嵌套决定谁能包含谁。先把下面文件保存成 `index.html`，暂时不写 CSS 和 JS。双击打开，按 Tab 可以到搜索框、清空按钮。输入文字后按清空，浏览器已经能重置输入值。

**[index.html](index.html)**

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>我的书架</title>
<link rel="stylesheet" href="shelf.css">
<main>
  <h1>我的书架</h1>
  <form id="tools" role="search">
    <label for="q">按书名搜索</label>
    <input id="q" name="q" type="search" maxlength="60" placeholder="例如 Web">
    <button type="reset">清空</button>
  </form>
  <p id="status" role="status"></p>
  <ul id="books"></ul>
</main>
<script src="shelf.js"></script>
</html>
```

- `lang` 让辅助技术选择读音，`meta viewport` 使手机按设备宽度布局。去掉样式仍应看出一个标题、一组搜索控件和一份列表。
- `label[for]` 对应输入框的 `id`，点击标签会把焦点交给输入框。`name` 决定提交时参数叫什么。不要只用 placeholder 充当名字。
- 原生按钮有焦点、键盘触发和默认行为。表单里的清空用 `type="reset"`，只改变本地状态的按钮用 `type="button"`。代码只拦截搜索表单提交，以免按回车刷新整个文档。
- 空列表先保留 `ul` 父节点，稍后只换它的孩子。`role="status"` 让屏幕阅读器有机会报告数量变化。

## 2　CSS 从盒子到自适应布局

<a id="learn-w0104"></a>

**先读懂这一步**　[CSS](../../learn/css.md)

<details>
<summary>先修回顾与原始资料 · CSS</summary>

**CSS（Cascading Style Sheets）**　选择器找到目标，层叠规则决定同一属性的胜者，布局算法决定盒子的位置和尺寸。部分属性还会继承。

[drafts.csswg.org](https://drafts.csswg.org/css-cascade-5/#cascade-sort)　·　[MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Introduction)　·　[独立练习](#try-w0104)

</details>

先写选择器与声明，再用开发者工具的「计算样式」核对结果。块级容器的内边距会占用空间，`border-box` 让指定宽度包含 padding 和 border。这里的 `56rem` 是最大宽度，跟随根字号变化，`margin-inline:auto` 的效果由左右 auto 外边距提供。

**[shelf.css](shelf.css)**

```css
* { box-sizing: border-box }
body { margin:0; color:#153144; background:#f1f5f7; font:1rem/1.7 system-ui,sans-serif }
main { max-width:56rem; margin:3rem auto; padding-inline:1rem }
form,li { display:flex; gap:.75rem; align-items:center; flex-wrap:wrap }
input { flex:1; min-width:6rem }
input,button { font:inherit; padding:.5rem .8rem; border:1px solid #55798b; border-radius:.45rem; background:white }
button { cursor:pointer }
button[aria-pressed="true"] { color:white; background:#006257 }
:focus-visible { outline:3px solid #a45609; outline-offset:3px }
ul { list-style:none; padding:0; display:grid; gap:1rem;
     grid-template-columns:repeat(auto-fit,minmax(min(100%,21rem),1fr)) }
li { border-radius:.7rem; padding:1rem; background:white; justify-content:space-between }
li span { overflow-wrap:anywhere }
```

表单只关心一行的排列与换行，交给 Flex。卡片需要整齐对列，交给 Grid。最关键的是 `minmax(min(100%,21rem),1fr)`。宽屏下希望每列至少 21rem，空余宽度按比例分。容器若比 21rem 更窄，最小值降为容器宽度。设置设备模拟宽度 360 和 960，分别观察一列、两列。用 `document.documentElement.scrollWidth <= innerWidth` 检查是否横向溢出。

把 `aria-pressed` 在元素面板里从 `false` 改为 `true`，按钮会换色。属性选择器只在匹配时生效。若背景被覆盖，先看规则是否命中，再看层叠来源、重要性、优先级及相同优先级时的顺序。保留文字和焦点轮廓，使用者可以不依赖颜色辨认状态。

## 3　JavaScript 保存事实，DOM 显示结果

<a id="learn-w0105"></a><a id="learn-w0106"></a>

**先读懂这一步**　[JavaScript](../../learn/javascript.md)　·　[DOM](../../learn/dom.md)

<details>
<summary>先修回顾与原始资料 · JavaScript / DOM</summary>

**JavaScript（JS）**　ECMAScript 定义语言的值、作用域、函数和 Promise 等语义。浏览器提供文档操作、定时器与网络等宿主接口。

[ECMAScript](https://tc39.es/ecma262/)　·　[DOM 标准](https://dom.spec.whatwg.org/)　·　[独立练习](#try-w0105)

**DOM（Document Object Model）**　浏览器把文档解析成节点树。程序可以查找节点、更新属性与文本，并借事件传播让祖先节点处理后代的操作。

[DOM 标准](https://dom.spec.whatwg.org/#dom-node-textcontent)　·　[独立练习](#try-w0106)

</details>

用数组存书，用 Set 存收藏编号。`const` 禁止重新给变量赋值，仍允许集合内容改变。`filter` 生成新的数组，原书目顺序没变。`b => ...` 是对每本书执行的判断函数。`includes` 判断子串是否存在。将查询与书名都转换为小写，避免 Web 和 web 的差异。

先在控制台试一行 `['Web', 'Go'].filter(s => s.includes('e'))`，再接上完整脚本。注意 HTML 在脚本之前出现，所以查询时节点已经存在。

**[shelf.js](shelf.js)**

```js
const books = [
  { id: 'a', title: 'Web 入门' },
  { id: 'b', title: 'JavaScript' },
  { id: 'c', title: 'Web & CSS' },
  { id: 'd', title: '读懂 <button>' }
];
const favorites = new Set();
const input = document.querySelector('#q');
const list = document.querySelector('#books');
const tools = document.querySelector('#tools');

function updateSummary() {
  document.querySelector('#status').textContent =
    '显示 ' + list.children.length + ' 本，已收藏 ' + favorites.size + ' 本';
}
function paint(button) {
  const marked = favorites.has(button.dataset.id);
  button.setAttribute('aria-pressed', String(marked));
  button.textContent = marked ? '已收藏' : '收藏';
}
function toggle(button) {
  const id = button.dataset.id;
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  paint(button);
  updateSummary();
}
function render() {
  const q = input.value.trim().toLowerCase();
  const visible = books.filter(b => b.title.toLowerCase().includes(q));
  list.replaceChildren();
  for (const b of visible) {
    const li = document.createElement('li');
    const title = document.createElement('span');
    title.textContent = b.title;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.id = b.id;
    button.setAttribute('aria-label', '收藏 ' + b.title);
    paint(button);
    li.append(title, button);
    list.append(li);
  }
  updateSummary();
}
tools.addEventListener('submit', e => e.preventDefault());
tools.addEventListener('reset', () => setTimeout(render, 0));
input.addEventListener('input', render);
function onListClick(event) {
  const button = event.target.closest('button[data-id]');
  if (button && list.contains(button)) toggle(button);
}
list.addEventListener('click', onListClick);
render();
```

按这个顺序读一次用户动作。

1. 输入触发 `input`，`render` 根据当前查询得到可见数组，清空旧子节点，再创建 `li`、标题、按钮。
2. DOM 的 `textContent` 写入文字。书名 `读懂 <button>` 必须原样显示，打开元素面板只能看到一段文本。用字符串拼 HTML 会把书名里的符号误当标签。
3. 点击由按钮冒泡到列表。`closest` 从实际目标向上查找，按钮里多包一个图标也可识别。`dataset.id` 读出的是字符串，所以本例的主键也统一用字符串。
4. `toggle` 修改 Set，`paint` 只改变这一个按钮，保留当前焦点。筛选重绘时根据同一 Set 还原每个按钮。
5. `reset` 事件发生在控件恢复之前。用 `setTimeout(render, 0)` 把读取放到下一任务。在本例里换成微任务后，用鼠标点清空时会读到旧值，输入框已空却还只显示两条。刷新网页时集合会重建，跨刷新需要另做持久化。

## 4　给已有项目换成 jQuery 事件委托

<a id="learn-w0107"></a>

**先读懂这一步**　[jQuery](../../learn/jquery.md)

<details>
<summary>先修回顾与原始资料 · jQuery</summary>

**jQuery**　以集合封装 DOM 查询、事件和 Ajax。委托式事件监听把处理器挂在稳定的祖先上，事件冒泡到达时才匹配后代。

[api.jquery.com](https://api.jquery.com/on/)　·　[独立练习](#try-w0107)

</details>

同目录有 [package.json](package.json)。安装 Node.js 后，在本章目录运行 `npm install --ignore-scripts`，再打开 [jquery.html](jquery.html)。依次加载 jQuery、共用的书架逻辑、下面的适配代码。

**[jquery-mode.js](jquery-mode.js)**

```js
list.removeEventListener('click', onListClick);
function bindFavorites() {
  $('#books')
    .off('click.shelf', 'button[data-id]')
    .on('click.shelf', 'button[data-id]', function () {
      toggle(this);
    });
}
bindFavorites();
```

`$('#books')` 返回包装好的集合，第二个参数指定要匹配的后代。普通函数里的 `this` 指向匹配的按钮，箭头函数会捕获外层 this。用 `.shelf` 标识这一组事件，重复初始化前只移除自己绑定的处理器。调用两次 `bindFavorites()`，再单击一次，应只翻转一次。漏掉原生监听的移除会翻转两次，看起来像没有反应。

## 脱离成品再做一次

给搜索区加一个「仅看收藏」开关。选中后，若取消当前书的收藏，它要立刻从列表消失。验收时先收藏 a 和 c，输入 CSS，再切换开关、取消 c。此时显示 0 本，总收藏 1 本。清空表单后显示 4 本，a 仍在。

<details>
<summary>实现提示与检查点</summary>

在表单里加入 `<label><input type="checkbox" id="only">仅看收藏</label>`。获取 `const only = document.querySelector('#only')`，监听 `only.addEventListener('change', render)`。把筛选条件改为 `b.title.toLowerCase().includes(q) && (!only.checked || favorites.has(b.id))`。在 toggle 修改集合后加 `if (only.checked) { render(); only.focus(); return; }`。这一步处理被删按钮的焦点去向，表单重置会把开关一起清空。若新控件过宽，把原来的 input 布局选择器收窄为 `input[type=search]`。

</details>

进一步查阅 [表单元素](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/form)、[Grid 基础](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Basic_concepts)、[数组筛选](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)、[事件监听](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener) 和 [jQuery 解绑](https://api.jquery.com/off/)。

## 分项练习

先合上示例，完成下列改写或推演，再展开核对。每次保留一份能证明结果的记录，例如测试输出、前后对照或时序图。

<a id="try-w0103"></a>

### HTML（HyperText Markup Language）

再加一个「仅看未收藏」复选框。关掉样式，只用键盘和标签文字能切换吗？

<details>
<summary>核对做法与结果</summary>

给控件唯一的 id，令 label 的 for 指向它。Tab 能到达，空格和点击文字都只切换一次。用原生 reset 后状态回到初始值，不能依赖占位文字辨认字段。

[回看讲解](#learn-w0103)

</details>

<a id="try-w0104"></a>

### CSS（Cascading Style Sheets）

给书目增加一条没有空格的 80 字符长标题，在 320px 和 960px 下测一次。

<details>
<summary>核对做法与结果</summary>

让长词可以断行，如给标题用 `overflow-wrap:anywhere`。检查网格子项的最小宽度。窄屏无横向滚动，宽屏仍可分列，不能用隐藏溢出来掩盖读不到的文字。

[回看讲解](#learn-w0104)

</details>

<a id="try-w0105"></a>

### JavaScript（JS）

加入两本同名但编号不同的书，收藏第二本，再反转数组顺序。

<details>
<summary>核对做法与结果</summary>

用 Set 存稳定编号，列表顺序由数组决定。先读编号再调用 has、add 或 delete。重排后收藏仍跟着原编号，重复取消不会留下重复项。

[回看讲解](#learn-w0105)

</details>

<a id="try-w0106"></a>

### DOM（Document Object Model）

在收藏按钮中嵌一个 span。点按钮边缘和点 span，结果应相同。再加入书名 `A <B> C`。

<details>
<summary>核对做法与结果</summary>

从 event.target 向上找最近的目标按钮并确认其属于列表，使用 dataset 中的编号。书名写入 textContent，在元素面板只看到文本节点，不能多出 b 元素。

[回看讲解](#learn-w0106)

</details>

<a id="try-w0107"></a>

### jQuery

让 bindFavorites 连续初始化三次，再插入一条动态书目。观察第一次点击会触发几次回调。

<details>
<summary>核对做法与结果</summary>

在父列表用委托和命名空间，例如先 off 自己的 .shelf，再 on 对应选择器。用计数器证明只触发一次，同时别清除同一列表上其他功能的监听器。

[回看讲解](#learn-w0107)

</details>

---

[从零学](../../learn/README.md)　·　[专题首页](../../README.md)　·　[按词找练习](../index.md)　·　[本章自测](../quiz.md#quiz-01)　·　[下一章 →](../02-requests/README.md)
