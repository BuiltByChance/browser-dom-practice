# 浏览器与交互页面实战笔记

只用浏览器先做一张借书页。点按钮让数量从 0 变成 1，再追踪屏幕、变量和服务器里的值为什么会不同。

**第一次学**　[从保存文件、运行命令开始](learn/basics/README.md)　·　[看懂术语和符号](learn/basics/symbols.md)　·　[逐步看](learn/walk.md)　·　[第 1 篇　C/S 架构里，点一下“借书”，究竟谁改了库存](learn/client-server.md)　·　[全部 18 篇讲解](learn/README.md)

**短路线**　[做一个能计数的按钮](learn/README.md)　先做出按钮，再让按钮每点一次就改变数字。刷新以后，能解释为什么数字会回去。

**不用先装开发工具**　[打开九个独立网页和逐题讲解](learn/first/README.md)　·　[下载带交互检查的手册](https://github.com/BuiltByChance/browser-dom-practice/raw/refs/heads/main/workshop.html)。保存手册后用浏览器打开，点「入门 → 动手改代码」。

你在做一个图书馆的随身书架。先在浏览器里做好筛选与收藏，再让服务器返回数据，最后处理真实页面常见的三件事——请求迟到、跨源权限和突然断网。

**准备**　桌面版现代浏览器、Python 3.10+。原生版可直接双击打开。只有 jQuery 对照实验需要先用 npm 下载依赖。各章的演示地址只监听本机，终端可用 Ctrl+C 停止。

[下载源码与笔记 ZIP](https://github.com/BuiltByChance/browser-dom-practice/archive/refs/heads/main.zip)　·　[首次运行指南](https://github.com/BuiltByChance/web-protocols-review/blob/main/GETTING_STARTED.md)　·　[按词查找](practice/index.md)　·　[闭卷自测](practice/quiz.md)　·　[离线阅读](https://github.com/BuiltByChance/browser-dom-practice/raw/refs/heads/main/workshop.html)　·　[18 个专题总目录](https://github.com/BuiltByChance/web-protocols-review/blob/main/WORKSHOPS.md)

**3 章 · 18 个条目 · 18 道分项练习与对应解法 · 1 道改错挑战 · 1 项综合验收**

## 按技术从头看

先看讲解中的例子，做篇末情境题，对照三种说法的理由。再合上答案自己改一个条件，到配套实作对照源码。

**01　从空文件写出一页可操作的书架**

[HTML](learn/html.md)　·　[CSS](learn/css.md)　·　[JavaScript](learn/javascript.md)　·　[DOM](learn/dom.md)　·　[jQuery](learn/jquery.md)

**02　让搜索页处理慢请求、空结果和历史记录**

[C/S 架构](learn/client-server.md)　·　[B/S 架构](learn/browser-server.md)　·　[JSON](learn/json.md)　·　[XML](learn/xml.md)　·　[前后端分离](learn/front-back.md)　·　[同步](learn/synchronous.md)　·　[异步](learn/asynchronous.md)　·　[Ajax](learn/ajax.md)　·　[SPA](learn/spa.md)

**03　同时排查页面策略、跨源读取和离线缓存**

[前端安全](learn/browser-security.md)　·　[CSP](learn/csp.md)　·　[CORS](learn/cors.md)　·　[渐进式 Web 应用](learn/pwa.md)

## 第一次动手

从仓库下载 ZIP 并解压。准备 现代浏览器，进入 [practice/01-shelf](practice/01-shelf/README.md)。

打开 index.html，搜索 web，收藏第二本并清空筛选。

**通过条件**　四条书目重新出现，收藏仍属于同一本书。

## 改错挑战

**[筛选后，收藏怎么跑到了另一本书上](practice/challenge/README.md)**　让选择跟随书号，处理重排、空列表和再次点击，保证书名按纯文本显示。

在 `practice/challenge` 中先运行检查，观察失败再改代码。初始版本故意保留问题。Chrome 离线运行。已验证初始实现触发失败，参考实现通过同一套 7 项检查。

## 做一套可搜索、收藏、离线重开的书目页

各章以对应的章节文件夹为工作目录。先预测结果，再运行示例。完成章末的改写任务后，用下方综合练习检验自己能否脱离原代码。

| 章节 | 完成时能验证什么 | 验证范围 |
| --- | --- | --- |
| [01　从空文件写出一页可操作的书架](practice/01-shelf/README.md) | 在 360 像素和桌面宽度筛选图书，重绘后仍保留收藏，键盘和鼠标操作得到相同结果。 | 实测 |
| [02　让搜索页处理慢请求、空结果和历史记录](practice/02-requests/README.md) | 实现一个不整页刷新的查询页，能解释请求中的字节如何变成列表，并保证迟到的旧响应不会覆盖新结果。 | 实测 |
| [03　同时排查页面策略、跨源读取和离线缓存](practice/03-offline/README.md) | 让书目页断网可读，同时在查不到实时余量时显示未知，能从控制台和服务日志区分 CSP 与 CORS。 | 实测 |

## 独立验收

把第一章的收藏功能移到第二章搜索页。要求在 JSON 与 XML 来回切换时能识别同一本书，刷新后保留收藏，服务失败时不能把收藏清空。

1. 搜索 Web，用 JSON 收藏编号 01。切到 XML 后它仍应标为已选。
2. 搜索 Go。可见列表只剩一本，全局收藏计数仍为一。再搜索 error，状态栏须报告 503。
3. 刷新并回到搜索 Web。编号 01 仍被选中。手动移除该收藏并再次刷新，计数回到零。

<details>
<summary>核对实现路线</summary>

读取 `JSON.parse(localStorage.getItem('shelf.ids') || '[]')` 后校验数组及其成员类型，出错时用空数组并显示提示。用 Set 保存字符串编号，不以书名或列表下标作主键。解析两种格式后走同一渲染函数，事件委托只绑定在稳定的列表上。每次收藏改变后写入 `localStorage.setItem('shelf.ids', JSON.stringify([...favorites]))`，捕获存储不可用的异常。网络失败只更新查询状态。不要把会话凭据写入这个集合。旧页面若打开在其他来源，浏览器不会跨来源共享本地存储。

</details>

可继续阅读 [Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API/Using_the_Web_Storage_API)。

## 怎样核对

每章开头注明实际验证的环境和边界。章内可展开概念回顾和原始资料。示例使用练习数据，真实系统还需根据版本、权限、容量与部署环境核对。

**离线复习**　解压后打开 `workshop.html`，点「入门 → 动手改代码」试运行简单的网页。可以在代码旁查语法、选择情境题答案并查看理由、在本机记录进度。首次装依赖和查阅外部资料可能需要网络。

## 接着练

[02　HTTP、REST 与身份验证](https://github.com/BuiltByChance/web-protocols-review)　·　[04　前端构建与质量保障](https://github.com/BuiltByChance/frontend-engineering-review)

[跨专题总目录](https://github.com/BuiltByChance/web-protocols-review/blob/main/WORKSHOPS.md)　·　[双窗口综合项目](https://github.com/BuiltByChance/web-protocols-review/blob/main/practice/project/README.md)
