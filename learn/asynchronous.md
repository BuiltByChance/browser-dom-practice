# 异步到底把哪一步留到以后，await 又在等谁

[专题首页](../README.md)　·　[从头学](README.md)　·　[配套实作](../practice/02-requests/README.md)　·　[独立练习](../practice/02-requests/README.md#try-w0204)

**第一次读代码**　[基础课](basics/README.md)　·　[术语和符号](basics/symbols.md)　·　[函数、参数、返回值、箭头与回调](basics/functions.md)　·　[Promise、then、await 和错误处理](basics/async.md)

**需要时回看**　[同步](synchronous.md)

输入书名后发出网络请求，服务器要过一秒才能回答。此时用户还想继续打字。若这一秒都让当前调用占着浏览器主线程，输入就很难及时响应。异步接口允许我们发起工作，**把依赖结果的那部分留到将来执行**。

## 一次输出顺序实验

```js
console.log('A 开始');
setTimeout(() => console.log('D 定时器'), 0);
Promise.resolve(7).then(value => console.log('C 得到', value));
console.log('B 末尾');
```

在浏览器把四行**一次执行**。常见疑问是「0 毫秒是不是马上运行」「已经有 7 为什么还要等」。结果是 A、B、C 7、D。

| 执行阶段 | 现在做的事 | 留在后面的事 |
| --- | --- | --- |
| 当前任务 | 打印 A，登记定时器 | 延迟条件满足后定时器回调才有机会被调度 |
| 仍在当前任务里 | 拿到已经兑现的 Promise，调用 then | 把 then 的回调排进微任务队列 |
| 当前这段代码结束 | 打印 B | 现在才有机会运行排队的回调 |
| 微任务检查 | 打印 C 和 7 | 等下一项任务 |
| 之后的定时器任务 | 打印 D | 本例完成 |

宏观上，浏览器要反复从待办任务里选择合适的一项执行，运行微任务检查点，还要安排绘制和输入。这种组织方式叫事件循环。0 只是让定时器不主动要求一段额外的等待，不保证精确执行时间。

## Promise 代表一份尚待取得的结果

```js
function queryStock(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id === '01') resolve(3);
      else reject(new Error('没有这本书'));
    }, 50);
  });
}

async function showStock(id) {
  console.log('正在查询', id);
  try {
    const n = await queryStock(id);
    console.log('剩余', n);
  } catch (error) {
    console.log('查询失败', error.message);
  }
}

const task = showStock('01');
console.log('输入框还可以继续用');
```

这里用定时器模拟一次耗时查询。promise 一开始处于等待状态。调用 resolve 交出数字 3 后，它变为成功。另一路调用 reject 交出错误，进入失败。已经确定的结果不会因为之后又想改主意就翻转。

先输出「正在查询 01」，再输出「输入框还可以继续用」，最后才是「剩余 3」。沿两侧同时看。

- 在 showStock 内，`await` 把依赖 n 的余下语句暂停到结果可用。失败时，错误在这个位置抛出，所以 catch 可以处理。
- 在 showStock 外，调用者很快拿到了一个 Promise，即这里的 task。调用者继续执行自己的语句。它若也关心完成时刻，可以对 task 使用 then 或 await。

`async` 函数隐含返回 Promise。若想让调用方得到 3，还要在 showStock 成功分支显式写 `return n`。当前它只打印 n，最终成功值是 undefined。另一个细节是，catch 里把错误处理完没有再抛，外层也会看到正常结束。

## 两个请求为什么总时间有时不同

```js
const a = await queryStock('01');
const b = await queryStock('01');
```

上面是 async 函数体内的片段，第二次请求要等第一次完成才发。若两次查询互不依赖，可以改成下面的片段。

```js
const [a, b] = await Promise.all([queryStock('01'), queryStock('01')]);
```

先调用两次 queryStock，再等待两份结果。即使第二次先完成，得到的数组也按输入顺序排列。任一项失败会使整体拒绝，其余工作不会因此自动取消。若后一个请求必须使用前一个返回的书号，就不能这样提前发出。

## 迁移到搜索页

用户先输入 W，再输入 Go。W 的响应更慢。你在每次查询内部都用了 await，为什么旧结果仍可能覆盖新结果？

<details>
<summary>区分一次调用内部的顺序和两次调用之间的顺序</summary>

每次输入都可能开启一份独立的异步函数调用。第二次调用可以先完成。给每份请求取递增编号，只允许最大编号更新当前画面。成功、失败和结束加载三条分支都要核对编号。若使用取消机制，也别忘了区分主动取消和真实网络故障。下一篇 Ajax 会给出实际写法。

</details>

## 换个情况，自己判断

先查 A，再查 B。B 返回更快，A 最后到达。希望界面只展示用户最后一次选择，该依据什么？

- **A**　给两次查询都加同样长度的等待
- **B**　哪个响应最后到就用哪个
- **C**　查询序号是否仍是最新

<details>
<summary>选好了，再看每种说法的理由</summary>

**选 C。** 在写界面前核对它是不是当前请求的结果，就能防止旧答案盖掉新选择。

**如果你选了 A**　一样的等待并不能保证两条请求按发送顺序完成。

**如果你选了 B**　最后到达的是 A，它恰好对应较早的一次操作。

</details>

---

**继续动手**　[让搜索页处理慢请求、空结果和历史记录](../practice/02-requests/README.md)　·　[独立完成一道变式](../practice/02-requests/README.md#try-w0204)

**原始资料**　[MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)

[← 同步](synchronous.md)　·　[专题目录](README.md)　·　[Ajax →](ajax.md)
