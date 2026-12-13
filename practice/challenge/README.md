# 改错挑战 · 筛选后，收藏怎么跑到了另一本书上

[专题首页](../../README.md)　·　[技术索引](../index.md)　·　[闭卷自测](../quiz.md)

**目标**　让选择跟随书号，处理重排、空列表和再次点击，保证书名按纯文本显示。

**实测**　Chrome 离线运行。已验证初始实现触发失败，参考实现通过同一套 7 项检查。

## 先复现失败

工作目录 `practice/challenge`。运行环境为 现代浏览器。初始文件特意保留了问题，第一次出现失败属于预期。只改 [work.js](work.js)，保留 [检查程序](check.html) 作为对照。

三条书目里两条同名。收藏第二条，再只看已选书。按钮跳到第一位时变成了未选中。重新显示全部并倒序，结果有时看似正常。请找出能稳定复现故障的操作顺序。

双击打开 `check.html`，先选「运行我的实现」。保留文件中的 `window.work` 名称，保存代码后刷新页面重跑。切到「运行参考实现」可在同一组输入下对照。

## 写下预测后再改

1. `solution(container, books, picked)` 接收一个容器、**当前可见**的书和跨页面状态 `Set`。书号是字符串，`"01"` 与 `"1"` 属于不同书目。重排后哪两个值可能变化，哪个值应保持？
2. 每本书对应一个原生按钮。按钮的 `aria-pressed` 与集合保持一致。连续点击两次应当恢复原状，重绘时不能积累旧按钮。清空可见行不应清掉收藏。
3. 给书名输入 `<b>书目</b>`。要求完整显示字符串，不创建新标签。先画出筛选前后书号、位置、选中状态三列，再调试。

**[work.js](work.js)**

```js
window.work = function paint(container, books, picked) {
  container.replaceChildren();
  books.forEach((book, position) => {
    const key = String(position);
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = book.title;
    item.setAttribute('aria-pressed', String(picked.has(key)));
    item.onclick = () => {
      if (picked.has(key)) picked.delete(key);
      else picked.add(key);
      paint(container, books, picked);
    };
    container.append(item);
  });
};
```

## 对照答案

<details>
<summary>先尝试自己修好，再展开看原因和参考代码</summary>

数组下标只在当前列表有效。把书号作为键，点击和渲染都使用同一种类型。这里事件处理器随按钮一起创建，重绘只替换子节点。输入保留为文本，避免书名被当成页面结构。集合负责保存业务状态，按钮只负责反映当前状态。

**[answer.js](answer.js)**

```js
window.answer = function paint(container, books, picked) {
  const buttons = books.map(({id, title}) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.textContent = title;
    item.setAttribute('aria-pressed', String(picked.has(id)));
    item.onclick = () => {
      if (picked.has(id)) picked.delete(id);
      else picked.add(id);
      paint(container, books, picked);
    };
    return item;
  });
  container.replaceChildren(...buttons);
};
```

</details>

## 再加一条测试

自己添加一条测试，切到只有未收藏书的列表再切回，检查两个选中按钮。再接回第二章的搜索响应，让同一份集合跨 JSON、XML 和请求失败保持稳定。

[替换子节点](https://developer.mozilla.org/en-US/docs/Web/API/Element/replaceChildren)　·　[Set](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Set)

**回到对应章节**　[01-shelf](../01-shelf/README.md)　·　[02-requests](../02-requests/README.md)

---

**全部文件**　[answer.js](answer.js)　·　[check.html](check.html)　·　[work.js](work.js)

[专题首页](../../README.md)　·　[技术索引](../index.md)　·　[闭卷自测](../quiz.md)
