# 浏览器与交互页面 · 自测

[回到专题首页](../README.md)　·　[按词找练习](index.md)

先回答，再展开核对。能解释原理后，回到对应小节，改动一个输入或条件，预测并检查结果。

[改错挑战 · 筛选后，收藏怎么跑到了另一本书上](challenge/README.md)

<a id="quiz-01"></a>

## [01　从空文件写出一页可操作的书架](01-shelf/README.md)

**1**　只切换收藏时为什么要写 type？

<details>
<summary>展开核对</summary>

**[HTML（HyperText Markup Language）](01-shelf/README.md#learn-w0103)**　以元素和属性描述内容的结构、语义及浏览器内置行为。选元素时先考虑读者要阅读、跳转还是执行操作。

表单里用 `<button type="button">收藏</button>` 做本地切换，可获得键盘交互且不触发表单提交。

表单内普通按钮省略类型，往往会成为提交按钮。用可点击的 div 还得自己补足焦点与键盘行为。

[用具体任务验证](01-shelf/README.md#try-w0103)

</details>

**2**　同一按钮的颜色为什么不总由最后一条声明决定？

<details>
<summary>展开核对</summary>

**[CSS（Cascading Style Sheets）](01-shelf/README.md#learn-w0104)**　选择器找到目标，层叠规则决定同一属性的胜者，布局算法决定盒子的位置和尺寸。部分属性还会继承。

给 `[aria-pressed="true"]` 设置背景色。改变属性后浏览器重新匹配，按钮即可换色。

后出现的声明只在前面的比较条件打平时胜出。样式异常先看计算值、来源、层和选择器优先级。

[用具体任务验证](01-shelf/README.md#try-w0104)

</details>

**3**　为什么纯计数函数比操作页面的函数更容易跨环境复用？

<details>
<summary>展开核对</summary>

**[JavaScript（JS）](01-shelf/README.md#learn-w0105)**　ECMAScript 定义语言的值、作用域、函数和 Promise 等语义。浏览器提供文档操作、定时器与网络等宿主接口。

先写纯函数 `const next = n => n + 1`，再在点击处理函数里把结果写回页面。前者可独立断言 `next(2) === 3`。

能执行 JavaScript 的宿主未必提供浏览器的 document。纯计算与界面操作分开更便于测试。

[用具体任务验证](01-shelf/README.md#try-w0105)

</details>

**4**　为什么检查元素能看到新文字，查看网页源代码却仍是旧文字？

<details>
<summary>展开核对</summary>

**[DOM（Document Object Model）](01-shelf/README.md#learn-w0106)**　浏览器把文档解析成节点树。程序可以查找节点、更新属性与文本，并借事件传播让祖先节点处理后代的操作。

执行 `button.textContent = '已收藏'` 后，当前节点里的子内容被文本替换，服务器上的模板文件仍保持原样。

写入普通文本优先用 textContent。替换整个父节点可能一起移除原有的子节点及其直接绑定的交互。

[用具体任务验证](01-shelf/README.md#try-w0106)

</details>

**5**　列表中新加的按钮为什么有时不用重新绑定？

<details>
<summary>展开核对</summary>

**[jQuery](01-shelf/README.md#learn-w0107)**　以集合封装 DOM 查询、事件和 Ajax。委托式事件监听把处理器挂在稳定的祖先上，事件冒泡到达时才匹配后代。

用 `$('#books').on('click', 'button', mark)`，之后插入列表的新按钮也能触发 mark，无需逐个注册。

如果整个列表节点被换掉，旧监听器不会迁移。委托还依赖相应事件能传播到监听点。

[用具体任务验证](01-shelf/README.md#try-w0107)

</details>

<a id="quiz-02"></a>

## [02　让搜索页处理慢请求、空结果和历史记录](02-requests/README.md)

**6**　目录服务什么时候也是客户端？

<details>
<summary>展开核对</summary>

**[C/S 架构（Client/Server）](02-requests/README.md#learn-w0101)**　客户端发起操作，服务器接收请求、执行业务并返回结果。这两个角色描述一次通信中的分工，同一程序在不同通信中可扮演不同角色。

读书应用向目录服务查书，目录服务再向数据库查询。后一段中目录服务充当客户端。

客户端可以是原生应用、浏览器或另一个服务。把界面隐藏起来无法替代服务端授权。

[用具体任务验证](02-requests/README.md#try-w0101)

</details>

**7**　为什么访问一次书目页会看到多条网络记录？

<details>
<summary>展开核对</summary>

**[B/S 架构（Browser/Server）](02-requests/README.md#learn-w0102)**　用浏览器作为通用客户端，服务器提供页面、脚本或数据。它属于广义 C/S，页面可以由服务器生成，也可以在浏览器里组装。

读者访问书目页，浏览器先请求 HTML，再按页面引用获取 CSS、脚本与封面，多个请求共同组成一次访问。

网页也会缓存旧文件。发布新界面时仍须考虑缓存失效、脚本兼容和旧客户端。

[用具体任务验证](02-requests/README.md#try-w0102)

</details>

**8**　两个团队并行开发前，为什么连空结果的结构也要约定？

<details>
<summary>展开核对</summary>

**[前后端分离](02-requests/README.md#learn-w0201)**　页面与业务服务通过接口契约协作，可以各自开发和部署。双方要明确字段类型、错误约定、版本兼容和权限边界。

前端先用固定的 `{"items":[]}` 展示空页面，后端稍后提供同形状的响应，最后用真实请求做契约检查。

拆分仓库不保证接口兼容。把 items 从数组换成对象会破坏仍在运行的旧页面。

[用具体任务验证](02-requests/README.md#try-w0201)

</details>

**9**　为什么书号和大整数标识常约定成字符串？

<details>
<summary>展开核对</summary>

**[JSON（JavaScript Object Notation）](02-requests/README.md#learn-w0206)**　文本格式支持对象、数组、字符串、数字、布尔和 null。对象成员名用双引号，接收者解析完还需校验字段和业务含义。

书号 `"0012"` 用字符串可以保留前导零。若以数字 12 返回，解析成功也不能自动还原原来的编码。

超大整数还可能超出接收端的精确表示范围。标准 JSON 没有日期类型，也没有 undefined。缺少某字段与显式传 null 应由接口分别定义含义。

[用具体任务验证](02-requests/README.md#try-w0206)

</details>

**10**　为什么一个良构的 XML 文件仍可能被业务系统拒收？

<details>
<summary>展开核对</summary>

**[XML（eXtensible Markup Language）](02-requests/README.md#learn-w0207)**　以带名称的元素、属性与文本表达层次结构，允许文本与子元素交错出现。文档须满足良构约束，还可以接受额外模式校验。

在 `<book id="7">A &amp; B</book>` 中，id 是属性，解析出的文本是 A & B。一个根元素内可嵌套多条记录。

标签大小写须匹配。良构只能保证基本语法，无法保证每本书都带业务必需的书号。

[用具体任务验证](02-requests/README.md#try-w0207)

</details>

**11**　网络请求已经结束，为什么输入框还可能短暂失去响应？

<details>
<summary>展开核对</summary>

**[同步（Synchronous）](02-requests/README.md#learn-w0203)**　当前调用返回或抛错后，调用者才执行后续语句。主线程上连续运行的大量同步工作会挤占绘制和处理输入的机会。

在浏览器主线程执行大型 `JSON.parse(text)` 时，下一句要等解析完成。下载已经结束也可能感到卡顿。

将同步计算放进 async 函数，不会自动把计算移到后台线程。可考虑减少数据、分块或使用 Worker。

[用具体任务验证](02-requests/README.md#try-w0203)

</details>

**12**　为什么打印顺序是 A、C、B？

<details>
<summary>展开核对</summary>

**[异步（Asynchronous）](02-requests/README.md#learn-w0204)**　启动操作后，通过回调、事件或 Promise 接收完成结果。await 暂停所在异步函数的后续执行，其他任务仍有运行机会。

先打印 A，再用 `Promise.resolve().then(() => log('B'))` 排队，随后直接打印 C，同一轮同步代码结束后才输出 B。

多个请求的完成顺序不由发起顺序保证。搜索建议可用递增序号忽略过时响应。

[用具体任务验证](02-requests/README.md#try-w0204)

</details>

**13**　为何只给 fetch 加 catch 可能遗漏 404？

<details>
<summary>展开核对</summary>

**[Ajax（Asynchronous JavaScript and XML）](02-requests/README.md#learn-w0205)**　页面用脚本发出请求并局部更新内容。历史上常用 XMLHttpRequest，现代代码也常用 Fetch，响应可为 JSON、文本或其他格式。

执行 `const r = await fetch('/books')` 后先检查 `r.ok`，成功再读 `await r.json()`，最后只重绘列表。

HTTP 404 仍可能得到正常兑现的 Response。网络异常、HTTP 错误和解析错误需要分开处理。

[用具体任务验证](02-requests/README.md#try-w0205)

</details>

**14**　同一路径为何站内点击成功，粘贴到新标签页却可能失败？

<details>
<summary>展开核对</summary>

**[SPA（Single Page Application）](02-requests/README.md#learn-w0202)**　先加载一个文档，随后由脚本切换视图、管理历史记录并按需取数。应用内导航通常无需替换整份文档。

从书目点到 `/books/7` 时脚本绘制详情。按刷新键则由服务器直接接收这个路径的文档请求。

开发时能点开、部署后刷新报 404，要核对服务器路由或回退配置，并避免把 API 错误也回退成 HTML。

[用具体任务验证](02-requests/README.md#try-w0202)

</details>

<a id="quiz-03"></a>

## [03　同时排查页面策略、跨源读取和离线缓存](03-offline/README.md)

**15**　同一台服务器运行的两个不同端口，浏览器会把它们视作同源吗？

<details>
<summary>展开核对</summary>

**[前端安全（Browser Security）](03-offline/README.md#learn-f0708)**　浏览器用源隔离不同站点的脚本和数据。常见 HTTP 地址的源由协议、主机名和端口共同决定，路径不影响同源判断。

`https://shop.example/a` 与同站的 `/b` 同源，改为 `https://api.example` 或改用另一个端口便跨源。

浏览器限制脚本读取跨源数据，服务端仍要独立验证身份和权限。隐藏一个页面控件也无法代替授权。

[用具体任务验证](03-offline/README.md#try-f0708)

</details>

**16**　API 的跨源响应头正确，为什么请求仍可能在发出前就被页面策略拦下？

<details>
<summary>展开核对</summary>

**[CSP（Content Security Policy，内容安全策略）](03-offline/README.md#learn-f0709)**　CSP 由网站向浏览器声明页面允许使用的资源与执行方式。不同指令可以分别约束脚本、图片和由脚本发起的连接。

页面设置 `connect-src 'self'` 后，脚本尝试连接另一个源的 API 会受到限制，控制台通常会指出违反的指令。

即使 API 允许跨源读取，页面自己的连接策略仍可能阻止请求。排查时先看文档响应中的策略。

[用具体任务验证](03-offline/README.md#try-f0709)

</details>

**17**　一次跨源请求报错后，为什么不能一概认为服务端没有收到请求？

<details>
<summary>展开核对</summary>

**[CORS（Cross-Origin Resource Sharing，跨源资源共享）](03-offline/README.md#learn-f0710)**　CORS 让服务器通过响应头告知浏览器哪些源能读取响应。某些跨源请求会先发送 `OPTIONS` 预检，确认方法和请求头是否获准。

前端向另一个源提交 JSON，预检未获准时实际提交可能不会发出。符合简单请求条件的请求则可能已到达服务器。

脚本读不到响应，不能据此断定服务端未执行操作。重试有副作用的操作前先核对服务端结果。

[用具体任务验证](03-offline/README.md#try-f0710)

</details>

**18**　应用已经能添加到主屏幕，为什么断网后仍打不开最近查看的页面？

<details>
<summary>展开核对</summary>

**[渐进式 Web 应用（PWA，Progressive Web Apps）](03-offline/README.md#learn-f0912)**　PWA 在网页基础上逐步加入应用能力。Web 应用清单描述名称、图标和启动方式，Service Worker 可管理请求并配合缓存支持离线体验。

在线访问帮助页时缓存静态内容，再断网访问测试能否读到它。未缓存的页面应给出明确的离线提示。

安装能力因浏览器而异。提供清单并不自动带来离线数据，还要设计缓存失效、内容更新与隐私边界。

[用具体任务验证](03-offline/README.md#try-f0912)

</details>
