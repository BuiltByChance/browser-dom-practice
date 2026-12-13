# 同步调用为什么会等，怎样沿代码找到等待的位置

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/02-requests/README.md)　·　[独立练习](../practice/02-requests/README.md#try-w0203)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[赋值、字符串、真假、条件与逐行跟踪](basics/thinking.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)

**需要时回看**　[JavaScript](javascript.md)

输入三件商品，页面要显示合计。你把加法单独写到一个函数里，外层必须拿到返回值才能继续算优惠。调用发生后，当前这段程序要等被调用的函数返回或抛错，才知道下一步怎么走。这就是这里说的同步调用。

## 用四行日志找到返回点

```js
function subtotal(price, n) {
  console.log('B 进入小计');
  const amount = price * n;
  console.log('C 算完了', amount);
  return amount;
}
function checkout() {
  console.log('A 开始');
  const money = subtotal(30, 2);
  console.log('D 扣去优惠', money - 5);
}
checkout();
```

日志依次是 A、B、C 60、D 55。真正值得看的是 `const money = subtotal(30, 2)`。读到等号右边时，money 的赋值尚未完成。引擎要记住等会儿回到哪儿，再进入 subtotal。return 把 60 交回去，接下来 money 才可以用于减法。

程序为这些尚未完成的调用保留信息。最后进入的 subtotal 先退出，外层 checkout 随后才退出。这种后进先出的组织方式叫调用栈。你可以在浏览器 Sources 中，在 `return amount` 这一行打断点，查看 Call Stack 里的两个函数。

## 把一项改成回调，还是同步的吗

```js
console.log('开始');
const totals = [1, 2].map(n => {
  console.log('正在算', n);
  return n * 30;
});
console.log('完成', totals);
```

输出先是开始，然后正在算 1、正在算 2，最后才是完成。传给 map 的函数确实叫回调，但 map 要当场用它计算新数组。能否称为同步，取决于调用时的执行约定，不能仅看有没有传函数。

同步操作也可以很快。主要问题出现在浏览器主线程长时间忙于计算时，其他点击、输入和画面更新就难以及时得到处理。把一段重计算塞进定时器可以改变开始时间，等它开始后仍然会占用执行它的线程。

## 改成报错再推演

在 subtotal 的第一条日志后加上 `throw Error('价格缺失')`，外层没有捕获错误。C 和 D 还会出现吗？如果想显示错误但继续处理下一笔，应该把捕获放在哪里？

<details>
<summary>沿着调用栈看错误去向</summary>

C 不会执行，D 也不会执行。小计没有正常返回，money 没有拿到一个可用的价格。可以在循环内围绕每一笔的结账调用分别写 try/catch，在 catch 中记录失败编号并继续下一笔。若把整个循环包进同一个 try，第一次抛错就可能跳过后面的订单。

</details>

## 换个情况，自己判断

在同一段普通脚本里先调用同步函数算总价，等它返回再打印“完成”。它做了很久。哪件事一定在打印之前发生？

- **A**　这次同步调用已经正常返回
- **B**　浏览器已经把每次中间变化都画出来了
- **C**　所有网络请求都已结束

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 A。** 正常走到下一条语句，表明刚才这次普通函数调用已经交回控制。

**如果你选了 B**　脚本连续运行时，浏览器可能还没有获得绘制中间画面的机会。

**如果你选了 C**　脚本按顺序做这个计算，不能推出其他异步任务的状态。

</details>

---

**继续动手**　[让搜索页处理慢请求、空结果和历史记录](../practice/02-requests/README.md)　·　[独立完成一道变式](../practice/02-requests/README.md#try-w0203)

**原始资料**　[MDN](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Introducing)

[← 前后端分离](front-back.md)　·　[专题目录](README.md)　·　[异步 →](asynchronous.md)
