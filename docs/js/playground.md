# JavaScript 在线演示 Playground 🧪

在浏览器中直接编辑并运行 JavaScript 代码，实时验证面试题中的知识点。代码通过公共沙箱 [Compiler Explorer](https://godbolt.org/) 远程执行（V8 引擎），无需本地环境。

::: tip 使用说明
- 点击 **▶ 运行** 提交代码到在线沙箱执行（首次约 1~3 秒）
- 运行环境为 V8 引擎（d8），支持 ES 新特性、`console.log`、`Promise`、`setTimeout`，不支持 DOM 与 Node.js API（如 `require`、`fs`）
- 公共沙箱有限流，运行过快会提示稍后重试
:::

<script setup>
const demoEventLoop = `
// 事件循环：同步 → 微任务 → 宏任务（高频笔试题）
console.log('1: script start');

setTimeout(() => console.log('5: setTimeout(宏任务)'), 0);

Promise.resolve()
  .then(() => console.log('3: promise.then(微任务)'))
  .then(() => console.log('4: 链式 then(微任务)'));

console.log('2: script end');
// 猜猜输出顺序，再点运行验证！
`

const demoClosure = `
// 闭包与 var/let 循环陷阱（必考）
console.log('--- var: 共享同一个 i ---');
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log('var:', i), 0);   // 3 3 3
}

console.log('--- let: 每轮新建绑定 ---');
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log('let:', j), 0);   // 0 1 2
}

// 闭包实现私有计数器
function counter() {
  let count = 0;
  return () => ++count;
}
const next = counter();
console.log('counter:', next(), next(), next()); // 1 2 3
`

const demoCoercion = `
// == 隐式转换 与 NaN（坑题合集）
console.log("0 == ''       :", 0 == '');        // true
console.log("0 == '0'      :", 0 == '0');       // true
console.log("'' == '0'     :", '' == '0');      // false
console.log("null == 0     :", null == 0);      // false
console.log("[] == 0       :", [] == 0);        // true
console.log("[] == ![]     :", [] == ![]);      // true

console.log('NaN === NaN   :', NaN === NaN);    // false
console.log('Object.is     :', Object.is(NaN, NaN)); // true
console.log('0.1+0.2===0.3 :', 0.1 + 0.2 === 0.3);   // false
console.log('EPSILON 比较  :', Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON);
`

const demoPromiseAll = `
// 手写 Promise.all + async/await（必考手写题）
function promiseAll(promises) {
  return new Promise((resolve, reject) => {
    const results = [];
    let count = 0;
    const list = Array.from(promises);
    if (list.length === 0) return resolve([]);
    list.forEach((p, i) => {
      Promise.resolve(p).then(value => {
        results[i] = value;              // 按下标存放，保证顺序
        if (++count === list.length) resolve(results);
      }, reject);                        // 任一失败直接 reject
    });
  });
}

const delay = (ms, value) =>
  new Promise(resolve => setTimeout(() => resolve(value), ms));

(async () => {
  const results = await promiseAll([
    delay(30, 'A(30ms)'),
    delay(10, 'B(10ms)'),
    'C(非Promise)'
  ]);
  console.log('全部成功:', results); // 顺序与传入一致，与完成先后无关

  try {
    await promiseAll([delay(10, 'ok'), Promise.reject(new Error('boom'))]);
  } catch (err) {
    console.log('捕获失败:', err.message);
  }
})();
`
</script>

## 1. 事件循环执行顺序

对应考点：[JS 异步 · 事件循环](./async)

<CodePlayground lang="javascript" :code="demoEventLoop" title="同步 → 微任务 → 宏任务" />

## 2. 闭包与循环陷阱

对应考点：[JS 进阶 · 闭包](./advanced)

<CodePlayground lang="javascript" :code="demoClosure" title="var 共享变量 vs let 块级绑定" />

## 3. 隐式转换坑题合集

对应考点：[JS 基础 · == 与 ===](./basics)

<CodePlayground lang="javascript" :code="demoCoercion" title="== 转换规则 + NaN + 浮点精度" />

## 4. 手写 Promise.all

对应考点：[JS 异步 · Promise](./async)

<CodePlayground lang="javascript" :code="demoPromiseAll" title="计数归集 + 顺序保证 + 失败短路" />
