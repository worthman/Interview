# Python 进阶特性

## 📑 本页题目导航

| # | 题目 | 难度 |
| --- | --- | --- |
| 1 | [请手写一个装饰器，并解释其原理](#q1) | 必考手写 |
| 2 | [生成器（Generator）是什么？`yield` 的执行流程是怎样的？](#q2) | 必考 |
| 3 | [什么是上下文管理器？`with` 语句的执行机制是什么？](#q3) | 进阶 |
| 4 | [什么是元类（Metaclass）？有什么实际应用？](#q4) | 高级 |
| 5 | [描述符（Descriptor）是什么？property 的原理是什么？](#q5) | 高级 |
| 6 | [`__new__` 和 `__init__` 的区别？如何实现单例模式？](#q6) | 进阶 |

## 请手写一个装饰器，并解释其原理 <Badge type="danger" text="必考手写" /> {#q1}

::: details 参考答案
**原理**：装饰器本质是一个**接收函数并返回新函数的高阶函数**，`@decorator` 只是 `func = decorator(func)` 的语法糖。其能力来源于：函数是一等对象 + 闭包。

**基础版（带参数透传与元信息保留）**：

```python
import functools
import time

def timer(func):
    @functools.wraps(func)          # 保留原函数的 __name__/__doc__ 等元信息
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        cost = time.perf_counter() - start
        print(f"{func.__name__} 耗时 {cost:.4f}s")
        return result
    return wrapper

@timer
def slow_add(a, b):
    time.sleep(0.1)
    return a + b
```

**带参数的装饰器（三层嵌套）**：

```python
def retry(times=3):                  # 第一层：接收装饰器参数
    def decorator(func):             # 第二层：接收被装饰函数
        @functools.wraps(func)
        def wrapper(*args, **kwargs):  # 第三层：实际执行逻辑
            for i in range(times):
                try:
                    return func(*args, **kwargs)
                except Exception:
                    if i == times - 1:
                        raise
        return wrapper
    return decorator

@retry(times=5)
def flaky_api():
    ...
```

**常见追问**：
- *不加 `@functools.wraps` 会怎样？* → 被装饰函数的 `__name__` 变成 `wrapper`，影响调试、序列化与文档生成；
- *多个装饰器的执行顺序？* → 装饰时**自下而上**应用，调用时**自上而下**执行；
- *类也能做装饰器吗？* → 可以，实现 `__init__`（接收函数）+ `__call__`（执行逻辑）即可。
:::

## 生成器（Generator）是什么？`yield` 的执行流程是怎样的？ <Badge type="danger" text="必考" /> {#q2}

::: details 参考答案
**生成器**是一种**惰性求值的迭代器**：函数体内含有 `yield` 的函数调用后不立即执行，而是返回生成器对象；每次 `next()` 才执行到下一个 `yield` 处暂停，并保留全部局部状态。

```python
def countdown(n):
    print("开始")
    while n > 0:
        yield n        # 暂停点：返回值并冻结现场
        n -= 1
    print("结束")

gen = countdown(3)     # 此时函数体一行都没执行
next(gen)              # 打印"开始"，返回 3，暂停在 yield
next(gen)              # 从暂停点恢复，返回 2
list(gen)              # [1]，随后打印"结束"并抛出 StopIteration
```

**核心价值——省内存**：

```python
# 一次性构建 1000 万元素的列表：占用数百 MB
squares_list = [x * x for x in range(10_000_000)]

# 生成器表达式：占用几十字节，按需计算
squares_gen = (x * x for x in range(10_000_000))
```

**进阶知识点**：
- `send(value)`：向暂停中的生成器传值（`x = yield` 的 x 会接收该值）；
- `yield from iterable`：委托子生成器，自动透传 send/throw/close；
- 生成器是协程的前身——`async/await` 的底层机制正是从生成器演化而来。

**常见追问**：*迭代器和生成器的关系？* → 生成器是迭代器的一种便捷实现；手写迭代器需要实现 `__iter__` 和 `__next__`，生成器自动具备。
:::

## 什么是上下文管理器？`with` 语句的执行机制是什么？ <Badge type="warning" text="进阶" /> {#q3}

::: details 参考答案
**上下文管理器**是实现了 `__enter__` 和 `__exit__` 协议的对象，`with` 语句保证无论代码块是否抛异常，清理逻辑都会执行。

**执行流程**：

```python
with open("data.txt") as f:
    data = f.read()

# 等价于：
mgr = open("data.txt")
f = mgr.__enter__()
try:
    data = f.read()
finally:
    mgr.__exit__(exc_type, exc_value, traceback)  # 异常信息作为参数传入
```

**手写一个上下文管理器（两种方式）**：

```python
# 方式一：类实现
class Timer:
    def __enter__(self):
        self.start = time.perf_counter()
        return self                       # as 后面拿到的就是这个返回值

    def __exit__(self, exc_type, exc_val, exc_tb):
        print(f"耗时 {time.perf_counter() - self.start:.4f}s")
        return False                      # 返回 True 会吞掉异常

# 方式二：contextlib 装饰器（更简洁）
from contextlib import contextmanager

@contextmanager
def timer():
    start = time.perf_counter()
    try:
        yield                             # yield 前 = __enter__，后 = __exit__
    finally:
        print(f"耗时 {time.perf_counter() - start:.4f}s")
```

**常见追问**：*`__exit__` 返回值的含义？* → 返回真值表示"异常已处理"，`with` 外不再抛出；返回假值（默认 None）则异常继续向外传播。
:::

## 什么是元类（Metaclass）？有什么实际应用？ <Badge type="danger" text="高级" /> {#q4}

::: details 参考答案
**元类是"类的类"**：普通对象由类创建，而类本身由元类创建。Python 中默认元类是 `type`。

```python
class Foo: ...
type(Foo)        # <class 'type'> —— Foo 是 type 的实例

# type 的三参数形式可以动态创建类
Bar = type("Bar", (object,), {"x": 1, "hello": lambda self: "hi"})
```

**自定义元类**：继承 `type`，重写 `__new__` / `__init__`，在**类定义时**介入：

```python
class UpperAttrMeta(type):
    def __new__(mcs, name, bases, namespace):
        # 把所有非双下划线属性名转为大写
        upper_ns = {
            (k if k.startswith("__") else k.upper()): v
            for k, v in namespace.items()
        }
        return super().__new__(mcs, name, bases, upper_ns)

class Config(metaclass=UpperAttrMeta):
    timeout = 30

Config.TIMEOUT   # 30
```

**实际应用**：
- **ORM**：Django Model 用元类收集字段定义并生成数据库映射；
- **单例模式**：元类重写 `__call__` 控制实例创建；
- **接口强制**：`abc.ABCMeta` 实现抽象方法检查；
- **自动注册**：插件类定义时自动注册到全局注册表。

**面试加分点**：引用社区名言"如果你不确定是否需要元类，那你一定不需要"——多数场景可用更简单的 `__init_subclass__`（3.6+）或类装饰器替代。
:::

## 描述符（Descriptor）是什么？property 的原理是什么？ <Badge type="danger" text="高级" /> {#q5}

::: details 参考答案
**描述符**是实现了 `__get__` / `__set__` / `__delete__` 任一方法的类，当它作为**类属性**存在时，能拦截对实例属性的访问。

- **数据描述符**：实现了 `__set__` 或 `__delete__`（优先级高于实例 `__dict__`）；
- **非数据描述符**：只实现 `__get__`（优先级低于实例 `__dict__`）。

**属性查找优先级**：数据描述符 → 实例 `__dict__` → 非数据描述符 → 类属性 → `__getattr__`。

**手写一个带校验的描述符**：

```python
class Positive:
    def __set_name__(self, owner, name):   # 3.6+ 自动获知属性名
        self.name = name

    def __get__(self, instance, owner):
        if instance is None:
            return self
        return instance.__dict__[self.name]

    def __set__(self, instance, value):
        if value <= 0:
            raise ValueError(f"{self.name} 必须为正数")
        instance.__dict__[self.name] = value

class Order:
    price = Positive()
    quantity = Positive()
```

**property 就是数据描述符**：`property(fget, fset, fdel)` 内部实现了 `__get__`/`__set__`/`__delete__`，这就是 `@property` 能把方法伪装成属性的原理。

**面试加分点**：指出**函数本身是非数据描述符**（实现了 `__get__`）——这正是"实例调用方法时自动绑定 self"的底层机制：`obj.method` 触发 `function.__get__(obj, cls)` 返回绑定方法。
:::

## `__new__` 和 `__init__` 的区别？如何实现单例模式？ <Badge type="warning" text="进阶" /> {#q6}

::: details 参考答案
| 维度 | `__new__` | `__init__` |
| --- | --- | --- |
| 职责 | **创建**实例（分配内存） | **初始化**实例（填充属性） |
| 类型 | 静态方法（第一参数是 cls） | 实例方法（第一参数是 self） |
| 返回值 | 必须返回实例，否则 `__init__` 不执行 | 必须返回 None |
| 调用顺序 | 先 | 后 |

**单例模式的几种实现**：

```python
# 方式一：重写 __new__
class Singleton:
    _instance = None
    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

# 方式二：装饰器
def singleton(cls):
    instances = {}
    @functools.wraps(cls)
    def get_instance(*args, **kwargs):
        if cls not in instances:
            instances[cls] = cls(*args, **kwargs)
        return instances[cls]
    return get_instance

# 方式三：模块级单例（最 Pythonic）
# Python 模块天然只导入一次，直接在模块里创建实例即可
```

**常见追问**：
- *方式一的缺陷？* → `__init__` 每次仍会被重复执行；多线程下需要加锁（双重检查锁定）；
- *什么场景用 `__new__`？* → 继承不可变类型（如 `int`、`str`）定制创建逻辑、单例、对象池。
:::
