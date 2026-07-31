# Python 语言基础

## 📑 本页题目导航

| # | 题目 | 难度 |
| --- | --- | --- |
| 1 | [深拷贝和浅拷贝的区别是什么？](#q1) | 必考 |
| 2 | [Python 中可变对象与不可变对象有哪些？函数参数传递是值传递还是引用传递？](#q2) | 必考 |
| 3 | [`is` 和 `==` 的区别？为什么 `256 is 256` 为 True 而大整数可能为 False？](#q3) | 基础 |
| 4 | [Python 的 LEGB 作用域规则是什么？`global` 和 `nonlocal` 有什么区别？](#q4) | 进阶 |
| 5 | [list 和 tuple 的区别？dict 的底层实现原理是什么？](#q5) | 进阶 |
| 6 | [`*args` 和 `**kwargs` 是什么？函数参数的完整顺序是怎样的？](#q6) | 基础 |
| 7 | [Python 的垃圾回收机制是怎样的？](#q7) | 进阶 |

## 深拷贝和浅拷贝的区别是什么？ <Badge type="tip" text="必考" /> {#q1}

::: details 参考答案
- **浅拷贝（`copy.copy()`）**：创建新对象，但内部元素仍是对原对象中元素的**引用**；
- **深拷贝（`copy.deepcopy()`）**：递归复制所有层级，新旧对象完全独立。

```python
import copy

a = [1, [2, 3]]
b = copy.copy(a)      # 浅拷贝
c = copy.deepcopy(a)  # 深拷贝

a[1].append(4)
print(b)  # [1, [2, 3, 4]] —— 内层列表被共享，跟着变了
print(c)  # [1, [2, 3]]    —— 完全独立
```

**常见追问**：
- *切片 `a[:]`、`list(a)`、`dict.copy()` 是深还是浅？* → 都是浅拷贝；
- *赋值 `b = a` 是拷贝吗？* → 不是，只是新增一个指向同一对象的引用；
- *深拷贝如何处理循环引用？* → `deepcopy` 内部用 memo 字典记录已拷贝对象，避免无限递归。
:::

## Python 中可变对象与不可变对象有哪些？函数参数传递是值传递还是引用传递？ <Badge type="tip" text="必考" /> {#q2}

::: details 参考答案
**分类**：
- **不可变**：`int`、`float`、`str`、`tuple`、`frozenset`、`bool`、`None`；
- **可变**：`list`、`dict`、`set`、自定义类实例（默认）。

**参数传递机制**：Python 是**对象引用传递（pass by object reference / call by sharing）**，既不是纯值传递也不是纯引用传递：

- 传入的是对象引用的副本；
- 函数内**重新赋值**参数不影响外部（引用副本指向了新对象）；
- 函数内**原地修改**可变对象会影响外部（引用指向同一对象）。

```python
def func(lst, num):
    lst.append(4)   # 原地修改：影响外部
    num += 1        # 重新赋值：不影响外部

my_list, my_num = [1, 2, 3], 10
func(my_list, my_num)
print(my_list)  # [1, 2, 3, 4]
print(my_num)   # 10
```

**经典陷阱——可变默认参数**：

```python
def bad(item, result=[]):   # 默认值在函数定义时只创建一次！
    result.append(item)
    return result

bad(1)  # [1]
bad(2)  # [1, 2]  ← 惊喜！

def good(item, result=None):  # 正确写法
    if result is None:
        result = []
    result.append(item)
    return result
```
:::

## `is` 和 `==` 的区别？为什么 `256 is 256` 为 True 而大整数可能为 False？ <Badge type="tip" text="基础" /> {#q3}

::: details 参考答案
- **`==`**：比较**值**是否相等，调用 `__eq__` 方法；
- **`is`**：比较**身份**（内存地址）是否相同，等价于 `id(a) == id(b)`。

**小整数缓存机制**：CPython 启动时预先缓存 `[-5, 256]` 范围内的整数对象，该范围内的整数永远复用同一对象：

```python
a, b = 256, 256
a is b   # True（缓存对象）

x = 1000
y = 1000
x is y   # 交互式环境下通常为 False（各自新建对象）
         # 但在同一代码块/模块中可能为 True（编译期常量折叠合并）
```

字符串也有类似的**驻留（interning）机制**（符合标识符规则的短字符串会被驻留）。

**结论**：判断值用 `==`；`is` 只应该用于与单例比较，如 `x is None`、`x is True`。
:::

## Python 的 LEGB 作用域规则是什么？`global` 和 `nonlocal` 有什么区别？ <Badge type="warning" text="进阶" /> {#q4}

::: details 参考答案
**LEGB** 是名字查找的顺序：

1. **L（Local）**：当前函数内部；
2. **E（Enclosing）**：外层嵌套函数的作用域（闭包）；
3. **G（Global）**：模块级全局作用域；
4. **B（Built-in)**：内置命名空间（`len`、`print` 等）。

**`global` vs `nonlocal`**：

```python
count = 0

def outer():
    total = 0

    def use_global():
        global count      # 声明使用模块级变量
        count += 1

    def use_nonlocal():
        nonlocal total    # 声明使用外层函数变量
        total += 1

    use_global(); use_nonlocal()
```

**经典陷阱**：函数内只要出现对某名字的赋值，该名字整个函数内都被视为局部变量：

```python
x = 10
def f():
    print(x)   # UnboundLocalError！因为下一行的赋值让 x 成为局部变量
    x = 20
```
:::

## list 和 tuple 的区别？dict 的底层实现原理是什么？ <Badge type="warning" text="进阶" /> {#q5}

::: details 参考答案
**list vs tuple**：

| 维度 | list | tuple |
| --- | --- | --- |
| 可变性 | 可变 | 不可变 |
| 性能 | 稍慢，预留增长空间 | 更快、更省内存 |
| 可哈希 | 否 | 元素全部可哈希时可作 dict 键 |
| 典型用途 | 同质元素集合 | 异构记录（如坐标、数据库行） |

**dict 底层实现（CPython 3.6+）**：
- 基于**开放寻址法的哈希表**；
- 采用"紧凑布局"：一个稀疏的索引数组 + 一个密集的条目数组（存 hash、key、value），因此 **3.7 起 dict 保证保持插入顺序**（成为语言规范）；
- 哈希冲突用**探测序列（perturb 扰动）**寻找下一个槽位；
- 装载因子超过 2/3 时扩容（通常翻倍以上），所有条目重新哈希。

**常见追问**：
- *dict 键的要求？* → 可哈希（实现 `__hash__` 与 `__eq__`，且生命周期内哈希值不变）；
- *平均/最坏时间复杂度？* → 查找、插入、删除平均 O(1)，最坏 O(n)（大量冲突）；
- *set 的实现？* → 同样是哈希表，只存 key 不存 value。
:::

## `*args` 和 `**kwargs` 是什么？函数参数的完整顺序是怎样的？ <Badge type="tip" text="基础" /> {#q6}

::: details 参考答案
- **`*args`**：接收多余的**位置参数**，打包为 tuple；
- **`**kwargs`**：接收多余的**关键字参数**，打包为 dict。

**参数定义的完整顺序**：

```python
def func(pos_only, /, normal, *args, kw_only, **kwargs):
    ...
#        位置专用  /  普通   *args  关键字专用  **kwargs
```

- `/` 之前：仅限位置传参（Python 3.8+）；
- `*args` 或单独的 `*` 之后：仅限关键字传参。

**调用侧的解包**：

```python
def add(a, b, c):
    return a + b + c

nums = [1, 2, 3]
add(*nums)              # 序列解包为位置参数
add(**{'a': 1, 'b': 2, 'c': 3})  # 字典解包为关键字参数
```

**常见追问**：*装饰器为什么普遍使用 `(*args, **kwargs)`？* → 为了透明转发任意签名的被装饰函数的所有参数。
:::

## Python 的垃圾回收机制是怎样的？ <Badge type="warning" text="进阶" /> {#q7}

::: details 参考答案
CPython 采用 **引用计数为主 + 分代垃圾回收为辅** 的策略：

**1. 引用计数（主要机制）**
- 每个对象头部维护 `ob_refcnt`，引用 +1、解除 -1，归零时**立即回收**；
- 优点：实时性好，回收时机确定；
- 缺点：无法处理**循环引用**，且维护计数有性能开销。

```python
import sys
a = []
sys.getrefcount(a)  # 2（a 本身 + getrefcount 的临时参数引用）
```

**2. 分代回收（补充机制，解决循环引用）**
- 只追踪**容器对象**（list、dict、类实例等可能形成循环的对象）；
- 三代结构（0/1/2 代）：新对象在 0 代，经历一次回收仍存活则晋升下一代；越老的代回收频率越低（基于"对象越老越可能长期存活"的假设）；
- 通过**标记-清除**算法检测循环：遍历容器对象，尝试打破循环引用组的可达性判断，回收不可达的循环。

**常见追问**：
- *`__del__` 与循环引用？* → 3.4 之前带 `__del__` 的循环引用对象无法回收；3.4+（PEP 442）已能处理；
- *如何手动干预？* → `gc.collect()` 强制回收、`gc.disable()` 关闭分代回收（引用计数仍工作）；
- *如何避免循环引用？* → `weakref` 弱引用（不增加引用计数），常用于缓存与父子节点互引场景。
:::
