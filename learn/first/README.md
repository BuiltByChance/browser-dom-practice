# 九个能独立打开的小网页，从第一行到改对一次错误

[回到专题](../../README.md)　·　[先认识文件和浏览器](../basics/files.md)　·　[下载交互练习手册](https://github.com/BuiltByChance/browser-dom-practice/raw/refs/heads/main/workshop.html)　·　[全系列学习地图](https://github.com/BuiltByChance/web-protocols-review/blob/main/WORKSHOPS.md)

第一题只需要会双击文件。标题已经能改一次，你的任务是让每次点击都留下一个感叹号。先写下第二次点击后应该出现什么，再运行。等这一题改懂了，才往下读。

## 怎样练

1. **在手册里试**　把上面的交互练习手册保存为 `workshop.html`，用桌面浏览器打开，点「入门 → 动手改代码」。点一次「运行」看原来的问题。在亮色位置手输或点选一种写法，再运行一次，手册会显示刚才发生了什么。点「存成网页」可以取出当前这一份程序。
2. **自己改整个文件**　下载[本仓库 ZIP](https://github.com/BuiltByChance/browser-dom-practice/archive/refs/heads/main.zip)，解压后进入 `learn/first`。复制一份 `01-hello.html`，双击副本查看，用记事本打开同一份副本来改。每改一次按 Ctrl+S 保存，再切回浏览器刷新。解答放在 answers 文件夹。
3. **直接在 GitHub 读**　点击起始文件看源码，按表格里的课文补语法。GitHub 的文件页显示文本。要看到运行结果，可以把起始代码复制到一个新的 .html 文件再打开。
4. **第 2 到 4 题**　程序用 `console.log` 打印数。单独打开文件时即使页面空白也很正常。按 F12，点 Console 或「控制台」，刷新页面看输出。手册直接在练习下面显示这些数。

| 顺序 | 先读课文 | 起始文件 | 目标 |
| ---: | --- | --- | --- |
| 1 | [先让一个按钮工作](../basics/files.md) | [01-hello.html](01-hello.html) | [让一次点击留下一个感叹号](#trial-files) |
| 2 | [看懂第一条计算](../basics/thinking.md) | [02-ticket.html](02-ticket.html) | [找出正好 50 元时少掉的折扣](#trial-thinking) |
| 3 | [读懂圆括号和箭头](../basics/functions.md) | [03-return.html](03-return.html) | [控制台出现了 55，为什么顾客还要付 60](#trial-functions) |
| 4 | [从一条记录到一组书](../basics/js-data.md) | [04-shelf.html](04-shelf.html) | [筛出尚未读完的书](#trial-js-data) |
| 5 | [把数据放回页面](../basics/page.md) | [05-limit.html](05-limit.html) | [允许借三本，第三次点击后停下](#trial-page) |
| 6 | [写出输入框和提交按钮](../html.md) | [06-fields.html](06-fields.html) | [让标签能点，提交时也能带上书名](#trial-w0103) |
| 7 | [让书卡的样式能被解释](../css.md) | [07-box.html](07-box.html) | [量一量书卡到底有多宽](#trial-w0104) |
| 8 | [写出查找书名的函数](../javascript.md) | [08-search.html](08-search.html) | [让同一次搜索找到大小写不同的书名](#trial-w0105) |
| 9 | [把事件和结果接起来](../dom.md) | [09-counter.html](09-counter.html) | [第一次加一得到 11，怎样改回 2](#trial-w0106) |

<a id="trial-files"></a>

## 1　让一次点击留下一个感叹号

[这节课](../basics/files.md)　·　[这次要修改的文件](01-hello.html)　·　[参考资料 · 把文字接到末尾](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Addition_assignment)

原版第一次点击显示「我点到了」。再点一次，还是这句话。这不表示第二次点击没有被处理。

**目标**　保留原来的标题，每点一次只在末尾加一个全角感叹号。要在同一次运行里连点两次。

**可以试着改的地方**

- 第 4 行　按钮上显示的文字。本题提供 `已经打开了`、`借这本`、`再点一次`
- 第 5 行　写文字时是替换还是追加。本题提供 `=`、`+=`
- 第 5 行　一对单引号内的文字。本题提供 `我点到了`、`！`、`借到了`、`完成`

<details>
<summary>先看一个提示</summary>

只改第五行。把手放在 textContent 后，看程序要留下旧字还是丢掉旧字。单引号已经写好，框里只填要增加的一个字。

</details>

<details>
<summary>运行后再对照修改和理由</summary>

- 第 4 行　按钮上显示的文字，填 `已经打开了`
- 第 5 行　写文字时是替换还是追加，填 `+=`
- 第 5 行　一对单引号内的文字，填 `！`

单独的 = 会用右边的文字替换旧内容。对字符串用 +=，先取原来的文字，再把右边这段接到后面，最后写回去。第一次得到「我的第一张页面！」，第二次要在这个结果上再加一次。

[阅读改好后的完整源码](answers/01-hello.html)

</details>

**换一个条件再试**　把按钮文字换成「借这本」，点击行为变了吗？存成网页后，把最后的文字改成自己的句子。

<a id="trial-thinking"></a>

## 2　找出正好 50 元时少掉的折扣

[这节课](../basics/thinking.md)　·　[这次要修改的文件](02-ticket.html)　·　[参考资料 · 条件运算符](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/Conditional_operator)

原版运行时在控制台显示 55。把单价改成 25 后，先别动比较符号，检查这里为什么出现 50。

**目标**　改成两张 25 元的票。让正好 50 元也能优惠，控制台应该显示 45。

**可以试着改的地方**

- 第 4 行　每张票的单价。本题提供 `30`、`25`、`15`、`50`
- 第 5 行　买几张票。本题提供 `2`、`1`、`3`
- 第 7 行　比较小计与 50。本题提供 `>`、`>=`、`<`、`<=`

<details>
<summary>先看一个提示</summary>

先把单价改成 25，数量保留 2。观察 50 > 50 为什么不成立，再寻找包含相等情况的运算符。最后用 30 元一张验证小计 60 也能减。

</details>

<details>
<summary>运行后再对照修改和理由</summary>

- 第 4 行　每张票的单价，填 `25`
- 第 5 行　买几张票，填 `2`
- 第 7 行　比较小计与 50，填 `>=`

25 乘 2 得 50。>= 同时接受大于和等于。条件为真，问号后面的第一个值是 50 减 5。若改成 <=，50 这一次也会碰巧正确，但 60 元反而不优惠。

[阅读改好后的完整源码](answers/02-ticket.html)

</details>

**换一个条件再试**　换成 15 元、3 张，预测结果。再换回 30 元、2 张，确认小计高于门槛的情况。

<a id="trial-functions"></a>

## 3　控制台出现了 55，为什么顾客还要付 60

[这节课](../basics/functions.md)　·　[这次要修改的文件](03-return.html)　·　[参考资料 · 返回一个值](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/return)

原版控制台打印两行。上面是单独的 55，下面并排出现 60 和 30。

**目标**　成人两张每张 30 元，儿童两张每张 15 元。修好优惠分支，使程序只输出一行 55 30。

**可以试着改的地方**

- 第 7 行　优惠分支里的整条语句。本题提供 `console.log(amount - 5);`、`return amount - 5;`、`return amount;`
- 第 12 行　购买儿童票的张数。本题提供 `2`、`1`、`4`

<details>
<summary>先看一个提示</summary>

显示一个数后，程序还会执行下一行。哪个词能把刚算出来的数交给外面的 adult，同时结束这一次 fee？

</details>

<details>
<summary>运行后再对照修改和理由</summary>

- 第 7 行　优惠分支里的整条语句，填 `return amount - 5;`
- 第 12 行　购买儿童票的张数，填 `2`

原先第一轮先打印 55，再往下走到 return amount，把 60 交给 adult。改为直接返回 55，调用者才能用它。第二轮的 30 不够 50，跳过优惠分支，仍由末尾的 return 交回。

[阅读改好后的完整源码](answers/03-return.html)

</details>

**换一个条件再试**　把儿童票改为四张，第二轮也满足条件。先猜最终会打印几行、每行几个数字。

<a id="trial-js-data"></a>

## 4　筛出尚未读完的书

[这节课](../basics/js-data.md)　·　[这次要修改的文件](04-shelf.html)　·　[参考资料 · 依次取出数组里的项](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Statements/for...of)

原版输出里会有远山和 20。要找的是还没读过的书，需要把筛选规则反过来。

**目标**　保留两本书的初始记录。把循环改成只收下尚未读完的书，并打印书名和合计价格。目标是小城、30 元。

**可以试着改的地方**

- 第 6 行　远山是否已读。本题提供 `true`、`false`
- 第 11 行　本轮收下这本书的条件。本题提供 `item.read`、`!item.read`、`item.price >= 30`、`true`

<details>
<summary>先看一个提示</summary>

把 item.read 分别换成 false 和 true。你需要的条件恰好是把这两个真假值反过来。按价格筛选可能只在现在这批数据上凑巧通过。

</details>

<details>
<summary>运行后再对照修改和理由</summary>

- 第 6 行　远山是否已读，填 `true`
- 第 11 行　本轮收下这本书的条件，填 `!item.read`

! 表示逻辑取反。遇到小城，!false 成立，数组收下小城，合计变为 30。遇到远山，!true 不成立，跳过。读取状态改变时，同一条规则仍能工作。

[阅读改好后的完整源码](answers/04-shelf.html)

</details>

**换一个条件再试**　把远山的 read 改成 false，其他地方不动。这一次应该出现两本书，合计 50。

<a id="trial-page"></a>

## 5　允许借三本，第三次点击后停下

[这节课](../basics/page.md)　·　[这次要修改的文件](05-limit.html)　·　[参考资料 · 禁用按钮](https://developer.mozilla.org/zh-CN/docs/Web/API/HTMLButtonElement/disabled)

原版点两次就停在 2。不要删除保护按钮的那一行，找出它实际在比较的数。

**目标**　从 0 开始，每次只加 1。恰好显示 3 本时禁用按钮。试点第四次，数字不能再增加。

**可以试着改的地方**

- 第 10 行　每次变化多少。本题提供 `1`、`2`
- 第 12 行　什么时候禁用按钮。本题提供 `>=`、`>`、`===`、`<`
- 第 12 行　限制数量。本题提供 `2`、`3`、`4`

<details>
<summary>先看一个提示</summary>

先把变化量保持为 1。把第三次更新后的 n 替换成 3，比较 3 > 3 和 3 >= 3。disabled 得到 true 时按钮不能再被点。

</details>

<details>
<summary>运行后再对照修改和理由</summary>

- 第 10 行　每次变化多少，填 `1`
- 第 12 行　什么时候禁用按钮，填 `>=`
- 第 12 行　限制数量，填 `3`

每次点击，n 先变为 1、2、3。相应的比较结果依次是 false、false、true。按钮只在第三次之后禁用。用 > 2 或 === 3 对本题的整数序列也能做到，换成不同的步长就可能出现差异。

[阅读改好后的完整源码](answers/05-limit.html)

</details>

**换一个条件再试**　把步长变为 2，分别试 === 3 和 >= 3。前者永远跳过 3，后者可能在 4 停下。要保证绝不超借，需要在更新前先看下一次会不会超出上限。

<a id="trial-w0103"></a>

## 6　让标签能点，提交时也能带上书名

[这节课](../html.md)　·　[这次要修改的文件](06-fields.html)　·　[参考资料 · 给控件添加标签](https://developer.mozilla.org/zh-CN/docs/Web/HTML/Reference/Elements/label)

在浏览器里点「书名」，光标应当进入输入框，原版却没有。自己点进输入框、输入 Web，点查询后看地址栏末尾的 ?title=Web。这里没有接服务器，浏览器只是把数据放在本地文件地址的问号后面。

**目标**　让「书名」能聚焦输入框，并在里面填 Web。点「查询」，检查提交的数据正好是 q=Web。

**可以试着改的地方**

- 第 4 行　标签里 for 指向哪个 id。本题提供 `keyword`、`term`、`book`
- 第 5 行　输入框自己的 id。本题提供 `term`、`keyword`、`book`
- 第 5 行　表单中这个值的名字。本题提供 `title`、`q`、`term`、`keyword`

<details>
<summary>先看一个提示</summary>

先看 for 与 id 是否逐字相同。再看等号左边想交给服务端的名字，它由 name 决定。不要把输入的 Web 写进 name。

</details>

<details>
<summary>运行后再对照修改和理由</summary>

- 第 4 行　标签里 for 指向哪个 id，填 `term`
- 第 5 行　输入框自己的 id，填 `term`
- 第 5 行　表单中这个值的名字，填 `q`

点击 label 时，浏览器按 for 去找具有对应 id 的输入框。构造表单数据时用 name 作为键，用户填的内容作为值。这里 name 与 id 可以不同。

[阅读改好后的完整源码](answers/06-fields.html)

</details>

**换一个条件再试**　把 name 换成 keyword，填写两个单词 Web Book。再次提交，看名称变化和空格的编码。下载的独立文件会按默认行为提交到自身，观察地址栏。

<a id="trial-w0104"></a>

## 7　量一量书卡到底有多宽

[这节课](../css.md)　·　[这次要修改的文件](07-box.html)　·　[参考资料 · 盒模型的宽度](https://developer.mozilla.org/zh-CN/docs/Web/CSS/Reference/Properties/box-sizing)

原版边框外沿宽度为 216 像素。按 F12，打开元素面板，选择 article，在盒模型图里找到两侧各 16 的内边距和两条 2 像素的边框。也可以打开控制台，自己输入 `document.querySelector(".book").getBoundingClientRect().width`。

**目标**　保持声明宽度 180px、内边距 16px 和边框 2px。只改一个关键词，让外框正好是 180px，内容区是 144px。

**可以试着改的地方**

- 第 5 行　width 计算到盒子的哪一层。本题提供 `content-box`、`border-box`
- 第 6 行　声明宽度，单位是 CSS 像素。本题提供 `180`、`160`、`200`
- 第 7 行　每一边的内边距。本题提供 `16`、`8`、`12`、`0`

<details>
<summary>先看一个提示</summary>

content 表示内容，border 表示边框。若 width 只分配给文字所在的内容区，外面还要加两侧各 18 像素。哪个关键词能让外框本身就按 width 计算？

</details>

<details>
<summary>运行后再对照修改和理由</summary>

- 第 5 行　width 计算到盒子的哪一层，填 `border-box`
- 第 6 行　声明宽度，单位是 CSS 像素，填 `180`
- 第 7 行　每一边的内边距，填 `16`

默认 content-box 会得到 180 + 16 × 2 + 2 × 2 = 216。换成 border-box，180 已经包含左右内边距和边框。留给文字的是 180 − 32 − 4 = 144 个 CSS 像素。

[阅读改好后的完整源码](answers/07-box.html)

</details>

**换一个条件再试**　内边距保持 8 像素，分别测两种 box-sizing。哪一个会固定外框，哪一个会固定内容区？

<a id="trial-w0105"></a>

## 8　让同一次搜索找到大小写不同的书名

[这节课](../javascript.md)　·　[这次要修改的文件](08-search.html)　·　[参考资料 · 按条件筛选](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)

原版输入 Web 只看见第一本。直接输入 wEb 则显示没有找到。用这一对结果判断程序到底在哪一步比较了大小写。

**目标**　让程序在输入框收到「 wEb 」时显示两本，输入 Go 时只显示一本，清空时恢复全部。先运行，再在预览里输入带空格的 wEb。

**可以试着改的地方**

- 第 15 行　怎样处理用户的输入。本题提供 `trim()`、`toLowerCase()`、`trim().toLowerCase()`
- 第 16 行　下一轮从哪些书开始。本题提供 `books`、`rows`
- 第 16 行　搜索时取哪一种书名。本题提供 `b.title`、`b.title.toLowerCase()`

<details>
<summary>先看一个提示</summary>

把输入和标题都变成同一种大小写，先对输入去除首尾空格。再想一想，如果第一次筛掉 Go，下一轮从哪个数组开始才能找回它？

</details>

<details>
<summary>运行后再对照修改和理由</summary>

- 第 15 行　怎样处理用户的输入，填 `trim().toLowerCase()`
- 第 16 行　下一轮从哪些书开始，填 `books`
- 第 16 行　搜索时取哪一种书名，填 `b.title.toLowerCase()`

trim() 去除首尾空格，toLowerCase() 让匹配两边使用相同的大小写。filter 逐本判断，map 只取标题，join 用换行符连接它们。原始数组 books 一直没变，所以清空后还能恢复三本。

[阅读改好后的完整源码](answers/08-search.html)

</details>

**换一个条件再试**　把筛选来源改成 rows，自己输入一个找不到的词再清空。为什么恢复不了？重新运行，再看三次手册里的自动检查从第几次开始失败。

<a id="trial-w0106"></a>

## 9　第一次加一得到 11，怎样改回 2

[这节课](../dom.md)　·　[这次要修改的文件](09-counter.html)　·　[参考资料 · 转换成数字](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Number)

原版点第一次后看到 11，再点一次会变成 111。先记录每次点之前的文字，再看加号左边的值。

**目标**　保持初始数字 1、步长 1。修正加法，让连续两次点击后依次看到 2、3。

**可以试着改的地方**

- 第 3 行　标签里最初写的数字。本题提供 `1`、`2`、`9`
- 第 8 行　从页面读数后，先得到什么。本题提供 `number.textContent`、`Number(number.textContent)`、`String(number.textContent)`
- 第 9 行　每次增加的数。本题提供 `1`、`2`、`3`

<details>
<summary>先看一个提示</summary>

textContent 读出的是文字。用加号时有字符串参与，就可能变成拼接。把文字转成数这一步要发生在加法之前，不能放到加完之后。

</details>

<details>
<summary>运行后再对照修改和理由</summary>

- 第 3 行　标签里最初写的数字，填 `1`
- 第 8 行　从页面读数后，先得到什么，填 `Number(number.textContent)`
- 第 9 行　每次增加的数，填 `1`

读取的文字 "1" 先经 Number 得到数字 1，加一得到 2，最后 String 才把它转为可显示的文字。下一轮从刚写好的 "2" 重新读取。给变量取名 number 不会改变它所指的元素及其属性类型。

[阅读改好后的完整源码](answers/09-counter.html)

</details>

**换一个条件再试**　将初始值改为 9，步长改为 2。不转换时第一次会是 92，先转成数时则是 11。用编辑器再亲手改成减法。

## 离开现成代码，做一次短验收

新建一个空文件。先不看前面的答案。写一个加入书单的按钮，旁边显示数量。开始为 0，点两次变成 2，再点第三次也不能超过 2。然后把限制从 2 改为 3，解释你改了哪条规则。

<details>
<summary>没想起来时，从哪一步接着做</summary>

1. 只有空白页面时，先对照第 1 题写出可见的标题与按钮。
2. 按钮有了但不会响应时，找第 5 题的 addEventListener，再看哪几行写在函数内。
3. 每次点都从头算时，检查 n 是否放在回调外。若数字变成 01 和 011，用第 9 题核对文字与数字。
4. 达到上限还能继续点时，核对比较条件和按钮的 disabled 属性。刷新后恢复 0 属于这道题的预期行为。

</details>

接着做[搜索与收藏实作](../../practice/01-shelf/README.md)。找出为什么收藏应跟着书的编号走，不能跟着列表里的第几行走。
