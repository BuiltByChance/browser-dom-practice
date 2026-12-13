# JavaScript 怎样从一句需求写到可以调用的函数

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/01-shelf/README.md)　·　[独立练习](../practice/01-shelf/README.md#try-w0105)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[赋值、字符串、真假、条件与逐行跟踪](basics/thinking.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)

[对应的网页动手题与原始文件](first/README.md#trial-w0105)

目标很小。有三本书，用户输入 `web`，页面应该显示标题里含有 Web 的两本，大小写不影响结果。先暂时放下网页。如果连「三本进去，两本出来」都说不清，按钮和输入框只会让问题更难找。

JavaScript 是让计算机按规则处理数据、响应事件的编程语言。可以在浏览器里运行，也能在 Node.js 等环境中运行。下面先用浏览器开发者工具的 Console 做实验。逐段执行，后面的代码会使用前面的名字。重做整篇时刷新空白练习页，避免重复声明同名变量。

## 第一步，确定值是什么类型

```js
const title = 'Web 入门';
const price = 30;
let count = 1;
count = count + 1;
console.log(title, price * count, count >= 2);
```

应看到 `Web 入门`、数字 `60` 和 `true`。引号包起来的是字符串，30 是数字，比较的结果是布尔值，只有 true 和 false 两种。

- `const title = ...` 为一个值取名字，之后不允许让这个名字指向别的值。
- `let count = 1` 表示这个名字之后可以重新赋值。`count = count + 1` 先算右边，用旧值 1 得到 2，再把 2 放回 count。
- `console.log(...)` 让运行环境显示括号中各表达式算出的结果。句末的分号在这里分隔语句。

试着预测 `'30' + 2` 与 `30 + 2`。前者得到字符串 `'302'`，后者才是数字 32。表单输入的 value 通常是字符串。处理数量时先确定空白是否合法，再做数字转换和边界检查。`Number('')` 会得到 0，单纯转换可能把漏填误当成有效输入。

## 第二步，给一本书的各个值起名字

```js
const first = { id: '01', title: 'Web 入门', price: 30 };
console.log(first.title);
console.log(first['price']);
```

花括号包住的是一个对象。对象把相关值组织成属性，属性由名字和值组成。`first.title` 和 `first['title']` 都能读书名。假如变量 `field` 里存着字符串 `'price'`，`first[field]` 会先读出 field 的值，再找 price 属性。`first.field` 则会去找名为 field 的属性。

书号用字符串，是因为 `'01'` 和 `'1'` 可能指不同书。价格例子暂用整数元，处理分币时可改用整数分。

```js
const books = [
  first,
  { id: '02', title: 'Go 笔记', price: 25 },
  { id: '03', title: '浏览器与 WEB', price: 45 }
];
console.log(books.length, books[0].title, books[2].id);
```

方括号这次构造了数组，也就是有顺序的值的集合。第一个位置编号为 0，所以输出依次是 3、Web 入门、03。`books[3]` 越过最后一项，会得到 undefined。继续读取 `books[3].title` 会报错，因为 undefined 上找不到属性。

## 第三步，只回答一本书是否命中

```js
function matches(book, raw) {
  const keyword = raw.trim().toLowerCase();
  const text = book.title.toLowerCase();
  return text.includes(keyword);
}

console.log(matches(books[0], ' WEB '));
console.log(matches(books[1], ' WEB '));
```

函数是一段可反复调用的计算。定义时写的 book、raw 是形参，调用时传入的对象和字符串是实参。执行第一行调用时，book 暂时指向第一本，raw 暂时是两边带空格的 WEB。

`trim()` 返回去除两端空白的新字符串，`toLowerCase()` 再返回小写版本。这里连续使用点号，是因为上一步的返回值仍是字符串，可以继续调用它的方法。得到的 keyword 是 `'web'`。书名变成 `'web 入门'`。`includes` 询问后者是否包含前者，`return` 把答案交回调用处，并结束这次函数执行。

结果是 true、false。把 return 换成 console.log 试试。它会打印判断结果，但调用者拿到的是 undefined。能在控制台看到一个值，和能把这个值交给下一步使用，是两件事。试完记得恢复原函数。

## 第四步，从判断一本书到遍历全部

```js
function search(items, raw) {
  const found = [];
  for (const book of items) {
    if (matches(book, raw)) {
      found.push(book);
    }
  }
  return found;
}

const result = search(books, ' Web ');
console.log(result.map(book => book.id));
```

从空数组开始。`for ... of` 每轮把下一本暂时叫作 book。`if` 只在条件成立时执行里面的语句。`push` 把新成员追加到数组末尾。

| 第几轮 | 当前书号 | 判断结果 | found 中的书号 |
| --- | --- | --- | --- |
| 1 | 01 | true | 01 |
| 2 | 02 | false | 01 |
| 3 | 03 | true | 01、03 |

`const found` 的名字始终指向同一个数组，所以可以向其中追加元素。写成 `found = []` 则要把这个名字改指另一个数组，const 不允许。

现在才来看成品里更短的一行。

```js
const filtered = books.filter(book => matches(book, ' Web '));
const names = filtered.map(book => book.title);
console.log(names);
```

`book => matches(book, ' Web ')` 是一个函数，箭头前是参数，后面这个表达式的值就是返回值。把函数当作参数交给另一个函数，由后者安排何时调用，常称它为回调。`filter` 依次调用它，根据真假决定哪些元素进入新数组。`map` 则为每个元素产生一个新值，所以最后得到两个标题。两者都不会仅仅因为生成了新数组就复制每个书对象。

## 第五步，把函数接到页面

新建 `search.html`。下面是独立版本，不依赖前面的控制台环境。先预测第一次打开时为什么有三行，清空输入时又为什么自动显示全部。

```html
<!doctype html>
<meta charset="utf-8">
<label>书名 <input id="query"></label>
<pre id="out"></pre>
<script>
  const books = [
    {id:'01', title:'Web 入门'},
    {id:'02', title:'Go 笔记'},
    {id:'03', title:'浏览器与 WEB'}
  ];
  const input = document.querySelector('#query');
  const output = document.querySelector('#out');
  function show() {
    const q = input.value.trim().toLowerCase();
    const rows = books.filter(b => b.title.toLowerCase().includes(q));
    output.textContent = rows.map(b => b.title).join('\n') || '没有找到';
  }
  input.addEventListener('input', show);
  show();
</script>
```

浏览器执行最后两行时，第一行把 show 函数登记给将来的输入事件，第二行马上调用一次。空字符串是每个字符串都包含的子串，所以 q 为空时筛选会保留全部。`join('\n')` 把数组中的书名用换行符连起来。没有一行时得到空字符串，`||` 右侧的提示才会被采用。

输入 `Z`，看见「没有找到」。再清空，三行都会恢复，因为每次从 books 重新筛。若每次都用上一轮结果继续过滤，第一次空结果之后就再也找不到书了。

## 独立变式，名字匹配且价格不超过 40

用前面的三本带价格的书写一个函数，找出同时满足两个条件的标题。先手算搜索 Web 的输出，再写代码。测试空关键词、价格正好等于上限和没有结果三种情况。

<details>
<summary>参考实现和容易漏掉的边界</summary>

```js
function withinBudget(items, raw, maxPrice) {
  return items
    .filter(b => matches(b, raw) && b.price <= maxPrice)
    .map(b => b.title);
}
console.log(withinBudget(books, 'WEB', 40));
console.log(withinBudget(books, '', 25));
console.log(withinBudget(books, 'Go', 20));
```

第一项是只含 Web 入门的数组，第二项只含 Go 笔记，第三项是空数组。`&&` 要求两项判断都为真。价格写成小于会漏掉恰好 25 元的书。函数把结果交还调用者，显示「没有找到」的职责仍留给页面。

</details>

深入阅读 [语法与类型](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types)、[函数](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions) 和 [filter](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter)。

## 换个情况，自己判断

浏览器从文本框读到 "2"。执行 const n = input.value + 1，再判断 n === 3，结果是什么？

- **A**　n 是数字 3，比较为真
- **B**　n 是文字 "3"，比较为假
- **C**　n 是文字 "21"，比较为假

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 左边是字符串，这里的加号做拼接。严格比较也不会把字符串改成数字。

**如果你选了 A**　只有先显式转成合适的数字，再做这道加法，才是你想算的数量。

**如果你选了 B**　加号在这里直接把 1 拼到 2 后面，没先做算术。

</details>

---

**继续动手**　[从空文件写出一页可操作的书架](../practice/01-shelf/README.md)　·　[独立完成一道变式](../practice/01-shelf/README.md#try-w0105)

**原始资料**　[ECMAScript](https://tc39.es/ecma262/)　·　[DOM 标准](https://dom.spec.whatwg.org/)

[← CSS](css.md)　·　[专题目录](README.md)　·　[DOM →](dom.md)
