# CSS 怎样决定一张书卡的颜色、宽度和位置

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-shelf/README.md)　·　[独立练习](../practice/01-shelf/README.md#try-w0104)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[保存、修改和重新打开第一个网页](basics/files.md)　·　[标签、样式、DOM 和点击事件](basics/page.md)

[对应的网页动手题与原始文件](first/README.md#trial-w0104)

**需要时回看**　[HTML](html.md)

同一份书目，手机上一列、电脑上两列。希望在书被选中时改变底色。HTML 可以一直保持原来的顺序，外观和排列交给 CSS。CSS 是描述样式的语言。浏览器找出哪些规则适用于一个元素，再据此计算尺寸和位置，最后绘制。

先学会回答三个具体问题。**选中了谁？同一个属性听哪条规则？盒子最后占了多大空间？**

## 第一次只画两张卡

新建 `cards.html`，把下面内容完整保存并打开。可以用浏览器调整窗口宽度。

```html
<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>书卡实验</title>
<style>
  body { font: 16px/1.5 system-ui; color: #17344c; margin: 16px; }
  .shelf { display: grid; gap: 16px; max-width: 640px; margin: auto; }
  .book { background: #eef3f5; padding: 16px; border: 2px solid #bacbd0; }
  .book h2 { margin: 0; font-size: 20px; }
  .book.picked { background: #daefe3; border-color: #117259; }
  .row { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  @media (min-width: 600px) {
    .shelf { grid-template-columns: 1fr 1fr; }
  }
</style>
<main class="shelf">
  <article class="book picked">
    <h2>Web 入门</h2>
    <div class="row"><span>30 元</span><button>已选</button></div>
  </article>
  <article class="book">
    <h2>城市手记</h2>
    <div class="row"><span>20 元</span><button>选择</button></div>
  </article>
</main>
</html>
```

按钮暂时只用于观察布局。把第一个 article 上的 `picked` 移到第二个 article，保存并刷新。绿色边框会跟着转移。浏览器按元素当前拥有的类名重新匹配。

## 选择器是一道匹配问题

```css
.book h2 { font-size: 20px; }
```

花括号前的 `.book h2` 叫选择器。花括号内一项声明由属性名和取值组成，这里指定字号为 20 个 CSS 像素。开头有点的 `.book` 根据 class 选元素，`h2` 根据标签名选元素。中间的空格表示后代关系。

| 选择器 | 用上面的 HTML 能找到几个 | 怎样判断 |
| --- | ---: | --- |
| `.book` | 2 | 两个 article 都有 book 这个类 |
| `.book.picked` | 1 | 同一个元素同时具备两个类 |
| `.book .picked` | 0 | 在 book 内部再找一个带 picked 的后代 |
| `.book > h2` | 2 | 标题必须是直接子元素 |
| `.row button` | 2 | row 内的按钮 |

把 `.book.picked` 改成 `.book .picked`。效果消失时，先检查选择器是否还命中，盲目把绿色换深不会解决问题。

## 同一个属性有两个值时怎么办

第一张卡的背景有两条候选声明。先把 `.book.picked` 整条规则移到 `.book` 前面。背景依然是浅绿。这里两条普通规则来自同一个样式表，处于同一层，作用范围相同。两个类选择器的优先级高于一个。

再在最末尾加一条 `.book.picked { background: #ffd9b3; }`。两个选择器的优先级一样，这次写在后面的背景获胜，边框依然沿用原来那条。**层叠是按属性决定结果的**。遇到不同来源、层或重要性时，先比较那些条件，再轮到选择器优先级。开发者工具的 Styles 面板会划掉被覆盖的声明。

标题没写 color 却有字色。原因是颜色通常会从父级继承。内边距不会这样继承，父卡的 16px 只是在卡边与内容之间留出空间。表单控件还可能有浏览器自己的外观规则。

## 手算一次宽度，理解盒模型

把浏览器内容区调到 800px 宽。以下假设没有占宽的滚动条。

1. body 左右外边距各 16，剩余 768。shelf 最多 640，左右自动外边距平分多出来的空间。
2. 窗口超过 600，媒体查询里的两列规则生效。先扣掉中缝 16，余下 624。`1fr 1fr` 让两列在这个例子里各拿 312。
3. 卡片默认拉伸到自己的网格区域。边框 2 × 2，内边距 16 × 2，所以卡片内真正放文字的宽度为 312 − 4 − 32 = 276。

在元素面板选中卡片，看盒模型图里的内容、padding、border、margin。现在**额外**写 `.book { width: 100%; }`。默认 `content-box` 把这个宽度给内容区。内容先占 312，再加 36，整张卡会伸出所属区域。加上 `box-sizing: border-box` 后，312 包含边框和内边距。或者撤掉这条多余的 width，让网格继续负责拉伸。

如果测到的数字和手算不符，确认正在量外框还是内容区。控制台里的 `document.querySelector('.book').getBoundingClientRect().width` 给出包含边框的可见矩形宽度，在没有变换时可用于核对外框。

## 为什么卡片用 Grid，卡里的价格和按钮用 Flex

卡片们需要共享列线，Grid 先定义轨道，再把卡分到格子中。价格和按钮只是沿一条主轴排队。Flex 在默认横排下用 `justify-content: space-between` 分掉主轴剩余空间，让两项靠向两端。`align-items: center` 负责另一条轴的居中。

把浏览器缩到 390px 时，两列规则不再生效，书卡回到一列。同样的两条数据无需复制第二份 HTML。若一个英文编号很长，元素的最小内容宽度可能撑开列。此时分别检查内容能否换行、网格列的最小值和按钮是否该折到下一行。

## 不看成品改一版

要求屏幕至少 900px 时改为三列，最大容器宽 800px，列间距仍为 16px。先算出容器达到上限时每张卡的外框宽度。再加第三本书，用 Tab 检查三个按钮的焦点顺序。

<details>
<summary>查看一种实现和验算</summary>

把规则追加在已有媒体查询后面，保证两个条件都成立时，新的同优先级声明获胜。

```css
@media (min-width: 900px) {
  .shelf {
    max-width: 800px;
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .book { overflow-wrap: anywhere; }
  .row { flex-wrap: wrap; }
}
```

两道间距合计 32，`(800 - 32) / 3 = 256`。这里用 `minmax(0, 1fr)` 允许轨道向下收缩。按钮按文档中的次序接受焦点。视觉重新排列时，读屏与键盘次序也值得一起检查。

</details>

[CSS 盒模型](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Box_model)　·　[Grid 基础](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Basic_concepts)

## 换个情况，自己判断

普通块的 width 是 100px，左右 padding 各 10px，左右 border 各 1px。box-sizing 仍为 content-box，不算外边距，边框外沿之间宽多少？

- **A**　112px
- **B**　122px
- **C**　100px

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 B。** 100 只量内容。加左右两个 10，再加两条 1 像素的边框，总宽 122。

**如果你选了 A**　上下两边不影响宽度，左右两边都要计入。只加一侧的内边距少了 10。

**如果你选了 C**　把给定宽度当成整个边框盒，读成了常见的 border-box 情况。

</details>

---

**继续动手**　[从空文件写出一页可操作的书架](../practice/01-shelf/README.md)　·　[独立完成一道变式](../practice/01-shelf/README.md#try-w0104)

**原始资料**　[drafts.csswg.org](https://drafts.csswg.org/css-cascade-5/#cascade-sort)　·　[MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Introduction)

[← HTML](html.md)　·　[专题目录](README.md)　·　[JavaScript →](javascript.md)
