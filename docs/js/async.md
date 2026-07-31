# JavaScript 异步编程

## 📑 本页题目导航

| # | 题目 | 难度 |
| --- | --- | --- |
| 1 | [什么是事件循环（Event Loop）？宏任务与微任务的执行顺序？](#q1) | 必考 |
| 2 | [Promise 有哪些状态与核心方法？如何手写 Promise.all？](#q2) | 必考 |
| 3 | [async/await 的原理是什么？相比 Promise 链的优势？](#q3) | 高频 |
| 4 | [setTimeout 的延迟准确吗？为什么？](#q4) | 基础 |
| 5 | [浏览器和 Node.js 的事件循环有什么区别？](#q5) | 进阶 |
| 6 | [Promise 常用方法有哪些？all、race、allSettled、any 的区别？](#q6) | 基础 |

## 什么是事件循环（Event Loop）？宏任务与微任务的执行顺序？ <Badge type="tip" text="必考" /> {#q1}

::: details 参考答案
JavaScript 是单线程语言，通过**事件循环**实现异步：同步代码在调用栈执行，异步任务完成后回调进入任务队列，栈空时事件循环取出队列任务执行。

**任务分两类**：
- **宏任务（macrotask）**：`script` 整体代码、`setTimeout`/`setInterval`、I/O、UI 渲染、`setImmediate`（Node）；
- **微任务（microtask）**：`Promise.then/catch/finally`、`queueMicrotask`、`MutationObserver`、`process.nextTick`（Node，优先级最高）。

**执行规则**：每执行完**一个宏任务**，就把**微任务队列全部清空**，然后（浏览器可能渲染）再取下一个宏任务。

**经典笔试题**：

```js
console.log('1');                          // 同步
setTimeout(() => console.log('2'));        // 宏任务
Promise.resolve().then(() => console.log('3')); // 微任务
console.log('4');                          // 同步
// 输出：1 4 3 2
```

**常见追问**：*`await` 后面的代码何时执行？* → 等价于 `Promise.then`，进入微任务队列；`await` 右侧表达式本身是同步执行的。
:::

## Promise 有哪些状态与核心方法？如何手写 Promise.all？ <Badge type="tip" text="必考" /> {#q2}

::: details 参考答案
**三种状态**：`pending` → `fulfilled` / `rejected`，状态一旦改变**不可逆**。

**静态方法对比**：

| 方法 | 行为 | 失败策略 |
| --- | --- | --- |
| `Promise.all` | 全部成功才成功，结果按顺序 | 一个失败立即失败 |
| `Promise.allSettled` | 等待全部落定 | 永不失败，返回状态数组 |
| `Promise.race` | 第一个落定的结果 | 第一个落定若失败则失败 |
| `Promise.any` | 第一个成功的结果 | 全部失败才失败（AggregateError） |

**手写 `Promise.all`**（面试标准版）：

```js
function promiseAll(promises) {
  return new Promise((resolve, reject) => {
    const results = [];
    let count = 0;
    const list = Array.from(promises);
    if (list.length === 0) return resolve([]);
    list.forEach((p, i) => {
      Promise.resolve(p).then(value => {   // 兼容非 Promise 值
        results[i] = value;                // 按下标存放，保证顺序
        if (++count === list.length) resolve(results);
      }, reject);                          // 任一失败直接 reject
    });
  });
}
```

**常见追问**：*`then` 的链式调用原理？* → `then` 返回**新的 Promise**，回调的返回值（或抛错）决定新 Promise 的状态；返回 Promise 时会展开（thenable 解析）。
:::

## async/await 的原理是什么？相比 Promise 链的优势？ <Badge type="tip" text="高频" /> {#q3}

::: details 参考答案
`async/await` 是 **Generator + Promise 的语法糖**：
- `async` 函数**总是返回 Promise**，`return x` 等价于 `resolve(x)`，抛错等价于 `reject`；
- `await` 会暂停函数体执行（不阻塞主线程），把后续代码注册为微任务，等待 Promise 落定后恢复。

**优势**：
1. 以同步的书写方式表达异步流程，消除回调嵌套；
2. 可用 `try/catch` 统一捕获异步错误；
3. 便于条件分支、循环中的异步控制。

**经典陷阱——串行 vs 并行**：

```js
// ❌ 串行：耗时 = a + b
const a = await fetchA();
const b = await fetchB();

// ✅ 并行：耗时 = max(a, b)
const [ra, rb] = await Promise.all([fetchA(), fetchB()]);
```

**常见追问**：
- *forEach 里能用 await 吗？* → 语法不报错但**不会等待**（forEach 不感知回调返回的 Promise），应使用 `for...of` 或 `Promise.all(arr.map(...))`；
- *如何实现并发数控制？* → 维护执行池，每个任务完成后从队列补位（手写 `pLimit` 是高级岗常见追问）。
:::

## setTimeout 的延迟准确吗？为什么？ <Badge type="tip" text="基础" /> {#q4}

::: details 参考答案
**不准确**，`setTimeout(fn, delay)` 的 `delay` 只是**最小延迟**，实际执行时机受多个因素影响：

1. **事件循环机制**：回调必须等当前宏任务与所有微任务执行完；若主线程被长任务阻塞，回调只能推迟；
2. **最小延迟限制**：浏览器对嵌套超过 5 层的定时器强制 ≥ 4ms；
3. **后台节流**：非激活标签页中定时器可能被节流到 ≥ 1000ms；
4. **`delay = 0` 也不是立即执行**：只是"尽快"，仍要排队。

```js
const start = Date.now();
setTimeout(() => console.log(Date.now() - start), 100); // 实际 >= 100
while (Date.now() - start < 200) {} // 阻塞 200ms → 输出约 200
```

**常见追问**：*需要精确计时怎么办？* → 用 `requestAnimationFrame`（跟随渲染帧）、Web Worker（不受主线程阻塞）或基于 `performance.now()` 的时间补偿。
:::

## 浏览器和 Node.js 的事件循环有什么区别？ <Badge type="warning" text="进阶" /> {#q5}

::: details 参考答案
两者都是"宏任务 + 微任务"模型，但实现机制和执行细节有明显差异：

| 维度 | 浏览器 | Node.js |
| --- | --- | --- |
| 实现基础 | HTML 规范，各宿主自行实现 | 基于 **libuv** 库 |
| 队列结构 | 宏任务队列（+ 微任务队列） | 分为**多个阶段**，每阶段有独立宏任务队列 |
| 执行节奏 | 每执行完**一个**宏任务就清空所有微任务 | 微任务在**阶段切换间隙**执行（早期版本是同阶段队列批量执完才处理微任务） |
| 特有微任务 | 无 | `process.nextTick`，优先级**高于**其他微任务（如 Promise 回调） |
| 特有宏任务 | 定时器、DOM 事件、AJAX | `setImmediate`、I/O 回调 |

**Node.js 事件循环六个阶段**：

```text
timers（setTimeout/setInterval）
  → pending callbacks（上轮延迟的 I/O 回调）
  → idle, prepare（内部使用）
  → poll（I/O 轮询，大部分回调在这执行）
  → check（setImmediate）
  → close callbacks（关闭事件）
```

```js
// 经典面试题：Node 中的执行顺序
setTimeout(() => console.log('timeout'), 0);
setImmediate(() => console.log('immediate'));
process.nextTick(() => console.log('nextTick'));
Promise.resolve().then(() => console.log('promise'));
// nextTick → promise → timeout/immediate（主模块中两者顺序不确定，I/O 回调内 immediate 必先）
```

**面试加分点**：指出 Node 11+ 已向浏览器行为对齐——每执行完一个定时器宏任务就清空微任务，而不再批量执行同阶段队列，但阶段化架构和 nextTick 优先级的差异依然存在。
:::

## Promise 常用方法有哪些？all、race、allSettled、any 的区别？ <Badge type="tip" text="基础" /> {#q6}

::: details 参考答案
**实例方法**：`then`（处理成功）、`catch`（捕获异常）、`finally`（无论成败都执行）；**静态方法**：`resolve`、`reject`、`all`、`race`、`allSettled`、`any`。

**四个组合方法对比**：

| 方法 | 成功条件 | 失败条件 | 结果形态 |
| --- | --- | --- | --- |
| `Promise.all` | 全部成功 | **任一失败立即整体失败** | 成功值数组（保持顺序） |
| `Promise.race` | 第一个完成的成功 | 第一个完成的失败 | 最先改变状态者的结果（无论成败） |
| `Promise.allSettled` | **永不失败** | — | `{status, value/reason}` 数组 |
| `Promise.any` | 任一成功即成功 | **全部失败**才失败（`AggregateError`） | 第一个成功的值 |

```js
const ok = Promise.resolve(1);
const fail = Promise.reject(new Error('boom'));

Promise.all([ok, fail]).catch(e => e.message);        // 'boom'：一个失败就整体失败
Promise.race([ok, fail]).then(v => v);                // 1：谁快要谁
Promise.allSettled([ok, fail]).then(rs => rs);
// [{status:'fulfilled', value:1}, {status:'rejected', reason:Error}]
Promise.any([fail, ok]).then(v => v);                 // 1：只要有一个成功
```

**选型建议**：
- 多个接口**缺一不可**（如页面初始化必需数据）→ `all`；
- 多个接口**允许部分失败**、需要汇总成败明细 → `allSettled`；
- **超时控制** → `race([fetchData(), timeout(5000)])`；
- **多源容灾**（任一 CDN/镜像返回即可） → `any`。

**常见追问**：*`all` 某个 Promise 失败后，其他 Promise 会停止吗？* → 不会，Promise 不可取消，其他请求仍在执行，只是结果被忽略；需要真正取消要配合 `AbortController`。
:::

