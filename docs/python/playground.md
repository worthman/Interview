# Python 在线演示 Playground 🧪

在浏览器中直接编辑并运行 Python 代码，实时验证面试题中的知识点。代码通过公共沙箱 [Compiler Explorer](https://godbolt.org/) 远程执行，无需本地环境。

::: tip 使用说明
- 点击 **▶ 运行** 提交代码到在线沙箱执行（首次约 1~3 秒）
- 支持标准库，不支持 `pip install` 第三方包
- 公共沙箱有限流，运行过快会提示稍后重试
:::

<script setup>
const demoBasics = `
# 可变默认参数陷阱（高频考点）
def bad(item, box=[]):
    box.append(item)
    return box

def good(item, box=None):
    if box is None:
        box = []
    box.append(item)
    return box

print("bad:", bad(1), bad(2))    # 默认列表被共享！
print("good:", good(1), good(2))
`

const demoDecorator = `
# 装饰器：统计函数执行耗时
import time
import functools

def timeit(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        cost = (time.perf_counter() - start) * 1000
        print(f"{func.__name__} 耗时 {cost:.3f} ms")
        return result
    return wrapper

@timeit
def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

print("fib(30) =", fib(30))
print("函数名保留:", fib.__name__)
`

const demoGenerator = `
# 生成器：惰性求值，内存友好
def read_in_chunks(data, size=3):
    """模拟分块读取大文件"""
    for i in range(0, len(data), size):
        yield data[i:i + size]

chunks = read_in_chunks("abcdefghij")
print(type(chunks))          # <class 'generator'>
print(next(chunks))          # 手动取一块
for c in chunks:             # 继续消费剩余部分
    print(c)

# 生成器表达式 vs 列表推导式
import sys
gen = (x * x for x in range(1000))
lst = [x * x for x in range(1000)]
print("生成器占用:", sys.getsizeof(gen), "字节")
print("列表占用:", sys.getsizeof(lst), "字节")
`

const demoGIL = `
# GIL 演示：多线程对 CPU 密集型任务几乎无加速
import time
import threading

def count(n):
    while n > 0:
        n -= 1

N = 5_000_000

# 单线程
start = time.perf_counter()
count(N)
count(N)
t1 = time.perf_counter() - start

# 双线程（受 GIL 限制）
start = time.perf_counter()
a = threading.Thread(target=count, args=(N,))
b = threading.Thread(target=count, args=(N,))
a.start(); b.start()
a.join(); b.join()
t2 = time.perf_counter() - start

print(f"单线程串行: {t1:.2f}s")
print(f"双线程并发: {t2:.2f}s  <- 并没有快多少")
`
</script>

## 1. 可变默认参数陷阱

对应考点：[Python 基础 · 函数默认参数](./basics)

<CodePlayground lang="python" :code="demoBasics" title="默认参数只在函数定义时求值一次" />

## 2. 装饰器实战

对应考点：[Python 进阶 · 装饰器](./advanced)

<CodePlayground lang="python" :code="demoDecorator" title="functools.wraps 保留元信息" />

## 3. 生成器与惰性求值

对应考点：[Python 进阶 · 生成器与迭代器](./advanced)

<CodePlayground lang="python" :code="demoGenerator" title="yield 分块处理 + 内存对比" />

## 4. GIL 效果实测

对应考点：[Python 并发 · GIL](./concurrency)

<CodePlayground lang="python" :code="demoGIL" title="CPU 密集型任务多线程无加速" />
