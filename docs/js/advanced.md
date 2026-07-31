# JavaScript 进阶特性

## 什么是闭包？有哪些应用场景与注意点？ <Badge type="tip" text="必考" />

::: details 参考答案
**闭包 = 函数 + 其词法作用域的引用**。内层函数引用了外层函数的变量，即使外层函数已返回，这些变量依然存活。

```js
function counter() {
  let count = 0;             // 被闭包捕获，不会随函数返回销毁
  return () => ++count;
}
const next = counter();
next(); // 1
next(); // 2 —— count 持续存活
```

**应用场景**：
1. **数据私有化**：模块模式，外部只能通过暴露的方法访问内部状态；
2. **函数工厂 / 柯里化**：`const add5 = add(5)`；
3. **防抖、节流**：定时器 id 保存在闭包中；
4. **循环绑定事件**：配合 `let` 或 IIFE 捕获每轮变量。

**注意点**：
- 闭包让变量常驻内存，滥用可能导致**内存泄漏**（如 DOM 引用未释放）；
- 闭包捕获的是**变量本身**而非值的快照（`var` 循环陷阱的根源）。

**常见追问**：*闭包的变量存在栈还是堆？* → 被捕获的变量会被提升到堆上（V8 中存于上下文对象 Context），随闭包生命周期存活。
:::

## 原型与原型链是什么？`new` 的过程发生了什么？ <Badge type="tip" text="必考" />

::: details 参考答案
**三个核心概念**：
- `prototype`：**函数**的属性，指向原型对象，`new` 出来的实例共享它；
- `__proto__`（标准写法 `Object.getPrototypeOf`）：**对象**的内部属性，指向其构造函数的 `prototype`；
- **原型链**：访问对象属性时，找不到就沿 `__proto__` 逐级向上查找，直到 `Object.prototype.__proto__ === null`。

```js
function Person(name) { this.name = name; }
Person.prototype.say = function () { return `I am ${this.name}`; };

const p = new Person('hub');
p.__proto__ === Person.prototype;              // true
Person.prototype.__proto__ === Object.prototype; // true
Object.prototype.__proto__ === null;           // true —— 链的顶端
```

**`new` 的四步过程**（面试可要求手写）：

```js
function myNew(Ctor, ...args) {
  const obj = Object.create(Ctor.prototype);   // 1. 创建对象并链接原型
  const ret = Ctor.apply(obj, args);           // 2. 绑定 this 执行构造函数
  return ret instanceof Object ? ret : obj;    // 3. 构造函数返回对象则用之，否则返回新对象
}
```

**常见追问**：*`instanceof` 的原理？* → 沿左操作数的原型链查找，看是否出现右操作数的 `prototype`。
:::

## this 的指向规则有哪些？call/apply/bind 的区别？ <Badge type="tip" text="必考" />

::: details 参考答案
**this 绑定优先级（从高到低）**：
1. **`new` 绑定**：this 指向新创建的实例;
2. **显式绑定**：`call` / `apply` / `bind` 指定的对象；
3. **隐式绑定**：`obj.fn()` 中指向调用者 `obj`（只看最后一层调用点）；
4. **默认绑定**：独立调用时，非严格模式指向全局对象，严格模式为 `undefined`。

箭头函数**不参与**上述规则，永远继承外层词法作用域的 this。

**call / apply / bind 对比**：

| 方法 | 传参方式 | 执行时机 |
| --- | --- | --- |
| `call(thisArg, a, b)` | 逐个传参 | 立即执行 |
| `apply(thisArg, [a, b])` | 数组传参 | 立即执行 |
| `bind(thisArg, a)` | 逐个传参（可分批） | 返回新函数，延迟执行 |

**经典陷阱——隐式绑定丢失**：

```js
const obj = { name: 'hub', getName() { return this.name; } };
const fn = obj.getName;
fn();               // undefined —— 引用赋值后变成默认绑定
setTimeout(obj.getName); // 同理丢失
```

**常见追问**：*手写 `bind`？* → 返回闭包函数，内部用 `apply` 绑定；注意支持 `new`（`this instanceof` 判断）与参数合并。
:::

## 手写防抖和节流 <Badge type="tip" text="高频" />

::: details 参考答案
- **防抖（debounce）**：事件停止触发 N 毫秒后才执行，重复触发会**重置计时**。适合搜索联想、窗口 resize；
- **节流（throttle）**：N 毫秒内**最多执行一次**。适合滚动监听、按钮防连点。

```js
function debounce(fn, delay) {
  let timer = null;
  return function (...args) {
    clearTimeout(timer);                        // 重新计时
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function throttle(fn, interval) {
  let last = 0;
  return function (...args) {
    const now = Date.now();
    if (now - last >= interval) {               // 时间戳版：首次立即执行
      last = now;
      fn.apply(this, args);
    }
  };
}
```

**常见追问**：
- *防抖如何支持"立即执行第一次"？* → 加 `immediate` 参数，`timer` 为空时先执行再计时；
- *节流的定时器版与时间戳版区别？* → 时间戳版首次立即触发但停止后不再执行；定时器版首次延迟但保证最后一次执行；工业级实现两者结合。
:::

## ES6+ 有哪些高频考察的新特性？ <Badge type="tip" text="高频" />

::: details 参考答案
**必须熟练的**：
- **解构赋值与默认值**：`const { a = 1, b: alias } = obj`；
- **展开/剩余运算符**：浅拷贝、参数收集；
- **模板字符串**：支持表达式与多行；
- **`Map` / `Set`**：`Map` 的键可为任意类型且有序；`Set` 常用于去重；
- **`WeakMap` / `WeakSet`**：键为弱引用，不阻止 GC，适合做私有数据、缓存（深拷贝的 memo）；
- **可选链与空值合并**：`obj?.a?.b ?? 'default'`（`??` 只拦截 `null`/`undefined`，`||` 会误伤 `0`/`''`）；
- **class**：语法糖，本质仍是原型；`#field` 私有字段；
- **模块化**：ESM `import/export` 静态分析、tree-shaking；对比 CommonJS 的运行时加载与值拷贝。

**常见追问**：*ESM 与 CommonJS 的核心区别？* →
1. ESM 编译时静态确定依赖，CJS 运行时动态加载；
2. ESM 导出的是**绑定（引用）**，CJS 是**值的浅拷贝**；
3. ESM 自带严格模式且顶层 `this` 为 `undefined`。
:::
