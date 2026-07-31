# JavaScript 语言基础

## 📑 本页题目导航

| # | 题目 | 难度 |
| --- | --- | --- |
| 1 | [`==` 和 `===` 的区别？隐式转换规则是什么？](#q1) | 必考 |
| 2 | [`var`、`let`、`const` 的区别？什么是变量提升与暂时性死区？](#q2) | 必考 |
| 3 | [JavaScript 有哪些数据类型？如何精确判断类型？](#q3) | 基础 |
| 4 | [深拷贝和浅拷贝的区别？如何实现深拷贝？](#q4) | 必考 |
| 5 | [箭头函数与普通函数的区别？](#q5) | 高频 |
| 6 | [什么是作用域？什么是作用域链？](#q6) | 基础 |
| 7 | [什么是执行上下文和调用栈？](#q7) | 进阶 |
| 8 | [数组常用高阶函数有哪些？map、filter、reduce 的原理和用法？](#q8) | 基础 |
| 9 | [什么是内存泄漏？常见内存泄漏场景有哪些？](#q9) | 进阶 |

## `==` 和 `===` 的区别？隐式转换规则是什么？ <Badge type="tip" text="必考" /> {#q1}

::: details 参考答案
- **`===`（严格相等）**：类型不同直接返回 `false`，不做任何转换；
- **`==`（宽松相等）**：类型不同时按规则**隐式转换**后再比较。

**`==` 的主要转换规则**：
1. `null == undefined` 为 `true`，且它们与其他任何值比较都是 `false`；
2. 数字与字符串比较：字符串转数字；
3. 布尔值参与比较：先把布尔值转数字（`true → 1`，`false → 0`）；
4. 对象与原始值比较：对象先调用 `valueOf()` / `toString()` 转原始值。

```js
0 == ''        // true   '' → 0
0 == '0'       // true   '0' → 0
'' == '0'      // false  都是字符串，直接比较
false == '0'   // true   false → 0, '0' → 0
null == 0      // false  null 只等于 undefined
[] == 0        // true   [] → '' → 0
[] == ![]      // true   ![] → false → 0，[] → 0
```

**常见追问**：
- *`NaN == NaN`？* → `false`，`NaN` 不等于任何值（包括自己），判断用 `Number.isNaN()` 或 `Object.is()`；
- *`Object.is` 与 `===` 的区别？* → `Object.is(NaN, NaN)` 为 `true`，`Object.is(+0, -0)` 为 `false`。
:::

## `var`、`let`、`const` 的区别？什么是变量提升与暂时性死区？ <Badge type="tip" text="必考" /> {#q2}

::: details 参考答案
| 特性 | `var` | `let` | `const` |
| --- | --- | --- | --- |
| 作用域 | 函数级 | 块级 | 块级 |
| 变量提升 | 提升并初始化为 `undefined` | 提升但不初始化（TDZ） | 提升但不初始化（TDZ） |
| 重复声明 | 允许 | 报错 | 报错 |
| 重新赋值 | 允许 | 允许 | 报错 |
| 挂到全局对象 | 是（全局作用域下） | 否 | 否 |

**暂时性死区（TDZ）**：`let`/`const` 声明的变量在声明语句之前不可访问，访问会抛 `ReferenceError`：

```js
console.log(a); // undefined —— var 提升并初始化
var a = 1;

console.log(b); // ReferenceError —— TDZ
let b = 2;
```

**经典陷阱——循环中的闭包**：

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i)); // 3 3 3 —— 共享同一个 i
}
for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log(j)); // 0 1 2 —— 每轮迭代新建绑定
}
```

**常见追问**：*`const` 声明的对象能修改属性吗？* → 能，`const` 只保证引用不变，不冻结对象；需要不可变用 `Object.freeze()`（浅冻结）。
:::

## JavaScript 有哪些数据类型？如何精确判断类型？ <Badge type="tip" text="基础" /> {#q3}

::: details 参考答案
**8 种类型**：
- **原始类型（7 种）**：`number`、`string`、`boolean`、`undefined`、`null`、`symbol`、`bigint`；
- **引用类型（1 种）**：`object`（包含 `Array`、`Function`、`Date`、`RegExp`、`Map`、`Set` 等）。

**类型判断方式对比**：

| 方式 | 适用场景 | 缺陷 |
| --- | --- | --- |
| `typeof` | 原始类型（除 `null`） | `typeof null === 'object'`（历史 bug）；数组/对象都返回 `'object'` |
| `instanceof` | 判断原型链 | 跨 iframe 失效；不能判断原始类型 |
| `Object.prototype.toString.call()` | 精确判断所有类型 | 写法冗长 |
| `Array.isArray()` | 判断数组 | 仅限数组 |

```js
Object.prototype.toString.call(null)   // '[object Null]'
Object.prototype.toString.call([])     // '[object Array]'
Object.prototype.toString.call(/a/)    // '[object RegExp]'
```

**常见追问**：*`0.1 + 0.2 === 0.3`？* → `false`，IEEE 754 双精度浮点误差；比较用 `Math.abs(a - b) < Number.EPSILON`，金额运算用整数分或 `BigInt`。
:::

## 深拷贝和浅拷贝的区别？如何实现深拷贝？ <Badge type="tip" text="必考" /> {#q4}

::: details 参考答案
- **浅拷贝**：只复制第一层，嵌套对象仍共享引用。常见：`Object.assign()`、展开运算符 `{...obj}`、`Array.prototype.slice()`；
- **深拷贝**：递归复制所有层级，完全独立。

**深拷贝方案对比**：

| 方案 | 优点 | 缺陷 |
| --- | --- | --- |
| `JSON.parse(JSON.stringify(obj))` | 简单 | 丢失 `undefined`/函数/`Symbol`，不支持循环引用、`Date` 变字符串 |
| `structuredClone(obj)` | 原生支持循环引用、`Date`/`Map`/`Set` | 不能拷贝函数、DOM 节点 |
| 手写递归 | 可控 | 需处理循环引用 |

**手写深拷贝（面试标准版，WeakMap 解决循环引用）**：

```js
function deepClone(target, map = new WeakMap()) {
  if (target === null || typeof target !== 'object') return target;
  if (target instanceof Date) return new Date(target);
  if (target instanceof RegExp) return new RegExp(target);
  if (map.has(target)) return map.get(target); // 命中缓存，解决循环引用

  const clone = Array.isArray(target) ? [] : {};
  map.set(target, clone);
  for (const key of Reflect.ownKeys(target)) {
    clone[key] = deepClone(target[key], map);
  }
  return clone;
}
```
:::

## 箭头函数与普通函数的区别？ <Badge type="tip" text="高频" /> {#q5}

::: details 参考答案
1. **没有自己的 `this`**：继承定义时所在词法作用域的 `this`，且无法被 `call`/`apply`/`bind` 改变；
2. **不能作构造函数**：没有 `[[Construct]]` 内部方法，`new` 会报错；
3. **没有 `arguments` 对象**：用剩余参数 `...args` 替代；
4. **没有 `prototype` 属性**；
5. **不能用作 Generator**：不能使用 `yield`。

```js
const obj = {
  name: 'hub',
  regular() { return this.name; },     // this → obj
  arrow: () => this?.name              // this → 定义时外层作用域（模块中为 undefined）
};
```

**常见追问**：*什么场景不能用箭头函数？* → 对象方法、原型方法、DOM 事件处理器（需要 `this` 指向元素）、构造函数。
:::

## 什么是作用域？什么是作用域链？ <Badge type="tip" text="基础" /> {#q6}

::: details 参考答案
**作用域**是变量和函数可被访问的范围，决定了代码块中变量的可见性。JavaScript 中主要有三种：

| 类型 | 产生方式 | 示例 |
| --- | --- | --- |
| 全局作用域 | 脚本最外层 | `var a = 1`（顶层） |
| 函数作用域 | 函数体内部 | 函数内 `var`/形参 |
| 块级作用域 | `{}` 配合 `let`/`const`（ES6） | `if`/`for` 块内的 `let` |

**作用域链**：当前作用域找不到变量时，会向上级父作用域一层层查找，直到全局作用域，这条链式查找路径就是作用域链。它保证了变量的有序查找：**内部可以访问外部，外部不能访问内部**。

```js
const a = 'global';
function outer() {
  const b = 'outer';
  function inner() {
    const c = 'inner';
    console.log(a, b, c); // 沿作用域链向上查找，全部可访问
  }
  inner();
  // console.log(c); // ReferenceError：外部访问不到内部
}
```

**一句话总结**：作用域是变量的"地盘"，作用域链是变量的"查找路线"。

**常见追问**：*作用域链是什么时候确定的？* → 函数**定义时**就确定了（词法作用域/静态作用域），与调用位置无关——这也是闭包能记住定义时环境的原因。
:::

## 什么是执行上下文和调用栈？ <Badge type="warning" text="进阶" /> {#q7}

::: details 参考答案
**执行上下文（Execution Context）**是 JS 代码执行时的环境，包含变量/函数声明、作用域链和 `this` 指向等信息，是 JS 引擎管理代码执行的基本机制。共三类：

1. **全局执行上下文**：页面加载后创建，一个程序只有一个，`this` 指向全局对象；
2. **函数执行上下文**：函数每被调用一次就创建一个，执行完销毁；
3. **eval 执行上下文**：`eval()` 执行时创建，实际开发不推荐使用。

**调用栈（Call Stack）**是 JS 用来管理执行上下文的栈结构，遵循**先进后出**：

```text
全局上下文入栈（栈底）
  → 调用 foo()：foo 上下文入栈
    → foo 内调用 bar()：bar 上下文入栈（栈顶，优先执行）
    ← bar 执行完毕出栈
  ← foo 执行完毕出栈
← 页面关闭，全局上下文出栈
```

调用栈解决了函数嵌套、递归的执行顺序问题——引擎永远执行栈顶的上下文，函数返回后自动回到下方上下文继续执行。

**常见追问**：*递归太深会发生什么？* → 栈溢出（`Maximum call stack size exceeded`），可用尾递归优化思路改写为循环，或用 `setTimeout`/分批处理拆解调用深度。
:::

## 数组常用高阶函数有哪些？map、filter、reduce 的原理和用法？ <Badge type="tip" text="基础" /> {#q8}

::: details 参考答案
常用高阶函数：`map`、`filter`、`reduce`、`forEach`、`find`、`findIndex`、`some`、`every`——它们都接收回调函数作为参数。

| 方法 | 作用 | 返回值 | 是否改变原数组 |
| --- | --- | --- | --- |
| `map` | 逐个转换元素 | 等长新数组 | 否 |
| `filter` | 按条件筛选 | 符合条件的新数组 | 否 |
| `reduce` | 累积计算 | 任意类型的累计结果 | 否 |

```js
const nums = [1, 2, 3, 4];

nums.map(n => n * 2);          // [2, 4, 6, 8]：每个元素经回调转换后组成新数组
nums.filter(n => n % 2 === 0); // [2, 4]：回调返回真值的元素才保留
nums.reduce((acc, cur) => acc + cur, 0); // 10：累计值 + 当前值，从初始值 0 开始
```

`reduce` 的回调接收四个参数：**累计值、当前值、索引、原数组**，适用场景极广：求和、去重、计数统计、数组扁平化、实现 `map`/`filter` 等。

```js
// reduce 实现分组计数
const count = ['a', 'b', 'a'].reduce((acc, k) => {
  acc[k] = (acc[k] || 0) + 1;
  return acc;
}, {}); // { a: 2, b: 1 }
```

**常见追问**：*`map` 和 `forEach` 的区别？* → `map` 返回新数组可链式调用，`forEach` 返回 `undefined` 仅做遍历；两者都无法用 `break` 提前终止（需要提前终止用 `some`/`every` 或 `for...of`）。
:::

## 什么是内存泄漏？常见内存泄漏场景有哪些？ <Badge type="warning" text="进阶" /> {#q9}

::: details 参考答案
**内存泄漏**是指已经不再使用的内存没有被正常释放，导致内存占用持续增长，最终造成页面卡顿甚至崩溃。

**常见场景与规避**：

| 场景 | 原因 | 规避方式 |
| --- | --- | --- |
| 意外的全局变量 | 未声明直接赋值、`this` 指向全局 | 严格模式 + `let`/`const` |
| 未清理的定时器 | `setInterval` 回调持续引用外部变量 | 组件销毁时 `clearInterval` |
| 未移除的事件监听 | 监听器引用 DOM 与闭包变量 | `removeEventListener` 或 `AbortController` |
| 闭包过度保留 | 长生命周期函数持有大对象 | 用完置 `null`，缩小闭包捕获范围 |
| 游离 DOM 引用 | JS 变量保留了已移除节点 | 及时解除引用，缓存用 `WeakMap`/`WeakRef` |
| 缓存无限增长 | Map/对象做缓存不淘汰 | LRU 策略、设置上限、`WeakMap` |
| `console.log` 引用 | 控制台持有对象引用无法回收 | 生产环境去除调试打印 |

**排查手段**：Chrome DevTools 的 **Memory 面板**——对比多次 Heap Snapshot 找持续增长的对象；**Performance 面板**录制观察内存曲线是否只涨不降（GC 后不回落即可疑）。

**面试加分点**：区分**内存泄漏**（该回收的没回收，是 bug）与**内存膨胀**（业务本身需要大量内存，是优化问题），并提及 SPA 长页面、大屏项目是泄漏重灾区。
:::

