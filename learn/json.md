# JSON 从一段文字到程序里的对象，中间经过了什么

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/02-requests/README.md)　·　[独立练习](../practice/02-requests/README.md#try-w0206)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[对象、数组、循环、解构、map 与展开](basics/js-data.md)　·　[从本机地址到 HTTP 请求与 JSON 响应](basics/network.md)

**需要时回看**　[JavaScript](javascript.md)

浏览器用 JavaScript，后端用 Python。浏览器内存里的对象没有办法让另一台机器直接拿来引用。双方可以约定一种都认识的文字格式，先把数据写成这段文字，传过去，再由接收者读回来。JSON 就是这样的数据交换格式。

## 先用眼睛读，沿着一条路径取值

```json
{
  "items": [
    {"id": "01", "title": "Web & CSS", "stock": 0},
    {"id": "02", "title": "Go", "stock": 3}
  ],
  "next": null,
  "hasMore": false
}
```

花括号里面是对象，按名字找值。方括号里面是数组，按位置找值。items 是一整个数组，第一项是一个对象，该对象的 stock 是数字 0。`next` 明确放了一个空值 null。`hasMore` 是布尔值 false。它们各自表示售罄、没有下一页标记、已经到底。

JSON 值有对象、数组、字符串、数字、布尔值和 null 六类。合法的外层也可以是一个单独的数或字符串。上例额外规定了 items 字段，是图书接口的具体要求。

## 对照程序里的三个时刻

把下面代码贴到浏览器控制台。第一行最外面的单引号是 JavaScript 书写字符串的方式，发出去的 JSON 文本不包含这两个单引号。

```js
const raw = '{"items":[{"id":"01","stock":0}],"next":null}';
console.log(typeof raw, raw.items);
const data = JSON.parse(raw);
console.log(data.items[0].id, data.items[0].stock);
data.items[0].stock += 1;
console.log(raw);
console.log(JSON.stringify(data));
```

第一行输出 string 和 undefined。raw 仍是文字，里面出现了 items 字样，并不等于它有名为 items 的属性。`JSON.parse` 解析后，程序才能沿着对象和数组取值。把库存加一后，原始 raw 保持不变。`JSON.stringify` 把改过的对象重新写成一段 JSON，里面的库存变成 1。

把程序里的数据转换为方便传输或保存的表示叫**序列化**，从表示恢复出数据叫**反序列化**。一次网络查询常常是后端先序列化，浏览器再解析。`await response.json()` 已经包含读取正文与解析，不需要再对结果调用一次 JSON.parse。

## 给三种错误安排三个检查位置

1. 文本 `{"id": "01",}` 末尾多了逗号，语法不合法。对象的键名必须用双引号，也不能把 JavaScript 函数或 undefined 当作 JSON 值写进去。
2. 文本 `{"items":null}` 语法合法，但本接口希望 items 是数组。解析后仍要检查 `Array.isArray(data.items)`。
3. 文本 `{"items":[{"stock":-3}]}` 可以解析，字段也可以是数字，但题目规定库存不能小于零。业务规则还要单独检查。

还有一种容易损坏的值是超长编号。JavaScript 常用数字类型只能精确表达一定范围内的整数。编号不参与算术，前导零也有意义，把它约定为字符串会省去许多麻烦。

## 自己判断一段输出

某人用 `book.stock || '未知'` 生成库存提示。三条记录分别是 `{"stock":0}`、`{"stock":null}` 和 `{}`。希望第一条显示 0，后两条显示未知，该怎么写？

<details>
<summary>查看值和字段是否存在的区别</summary>

`||` 会把数字 0 也当作要采用备用值的情况。`book.stock ?? '未知'` 只在 null 或 undefined 时采用右边的值。若接口需要区分「明确标为空」与「根本没返回字段」，再用 `Object.hasOwn(book, 'stock')` 判断是否存在。这样三种输入就能分别处理。

</details>

[JSON 数据交换标准](https://www.rfc-editor.org/rfc/rfc8259.html)　·　[JavaScript 解析 JSON](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse)

## 换个情况，自己判断

收到 JSON 文本 {"stock":0,"note":null}，用 JavaScript 解析。想区分“没传 note”和“明确传空”，应检查什么？

- **A**　Object.hasOwn(data, "note")
- **B**　if (data.note) { ... } 是否进入分支
- **C**　Object.hasOwn(data, "stock")

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 这里属性存在，只是值为 null。按名字检查成员是否存在才能区分缺失与明确给空。

**如果你选了 B**　null 和缺失后读到的 undefined 在这种真值判断下都不成立。

**如果你选了 C**　库存是另一个字段，不能告诉你 note 有没有发来。

</details>

---

**继续动手**　[让搜索页处理慢请求、空结果和历史记录](../practice/02-requests/README.md)　·　[独立完成一道变式](../practice/02-requests/README.md#try-w0206)

**原始资料**　[RFC 8259 §6](https://www.rfc-editor.org/rfc/rfc8259.html#section-6)

[← jQuery](jquery.md)　·　[专题目录](README.md)　·　[XML →](xml.md)
