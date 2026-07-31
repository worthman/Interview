# JavaScript 语言基础

## `==` 和 `===` 的区别？隐式转换规则是什么？ <Badge type="tip" text="必考" />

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

## `var`、`let`、`const` 的区别？什么是变量提升与暂时性死区？ <Badge type="tip" text="必考" />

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

## JavaScript 有哪些数据类型？如何精确判断类型？ <Badge type="tip" text="基础" />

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

## 深拷贝和浅拷贝的区别？如何实现深拷贝？ <Badge type="tip" text="必考" />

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

## 箭头函数与普通函数的区别？ <Badge type="tip" text="高频" />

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
