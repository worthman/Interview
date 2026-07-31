# Python 并发编程

## 📑 本页题目导航

| # | 题目 | 难度 |
| --- | --- | --- |
| 1 | [什么是 GIL？它对多线程有什么影响？](#q1) | 必考 |
| 2 | [多线程、多进程、协程分别适用什么场景？](#q2) | 必考 |
| 3 | [asyncio 的事件循环是如何工作的？`async/await` 的原理是什么？](#q3) | 高频 |
| 4 | [线程安全如何保证？请介绍常用的同步原语](#q4) | 进阶 |
| 5 | [multiprocessing 中进程间如何通信？](#q5) | 进阶 |

## 什么是 GIL？它对多线程有什么影响？ <Badge type="danger" text="必考" /> {#q1}

::: details 参考答案
**GIL（Global Interpreter Lock，全局解释器锁）** 是 CPython 解释器的一把互斥锁，保证**同一时刻只有一个线程执行 Python 字节码**。

**存在原因**：CPython 的内存管理（引用计数）不是线程安全的，GIL 用最简单的方式保证了解释器内部状态安全，也让单线程性能更优。

**对多线程的影响**：

| 任务类型 | 多线程效果 | 原因 |
| --- | --- | --- |
| CPU 密集型（计算、图像处理） | ❌ 无法并行，甚至比单线程更慢（锁竞争） | GIL 限制同时只有一个线程运算 |
| I/O 密集型（网络、文件、DB） | ✅ 有效 | 线程阻塞在 I/O 时会**释放 GIL**，其他线程可运行 |

**突破 GIL 的方案**：
1. **multiprocessing 多进程**：每个进程有独立解释器和 GIL，真正并行（代价：进程开销 + IPC 通信成本）；
2. **C 扩展释放 GIL**：NumPy 等库在 C 层计算时主动释放 GIL；
3. **换解释器/新特性**：
   - Python 3.12：per-interpreter GIL（子解释器各自持锁）；
   - Python 3.13+：**free-threading（No-GIL）实验版本**（PEP 703），可通过编译选项关闭 GIL——面试热点，值得主动提及。

**常见追问**：*有了 GIL 还需要线程锁吗？* → 需要！GIL 只保证单条字节码原子性，`count += 1` 是多条字节码，仍会产生竞态条件。
:::

## 多线程、多进程、协程分别适用什么场景？ <Badge type="tip" text="必考" /> {#q2}

::: details 参考答案
| 维度 | 多线程 threading | 多进程 multiprocessing | 协程 asyncio |
| --- | --- | --- | --- |
| 并行能力 | 伪并行（受 GIL 限制） | 真并行（多核） | 单线程内并发 |
| 切换开销 | 中（内核态切换） | 大（进程创建/切换昂贵） | 极小（用户态切换） |
| 内存开销 | 每线程约 8MB 栈 | 每进程独立内存空间 | 每协程 KB 级 |
| 数据共享 | 共享内存（需加锁） | 需 IPC（Queue/Pipe/共享内存） | 单线程天然安全 |
| 适用场景 | I/O 密集 + 并发量中等 | **CPU 密集型** | **I/O 密集 + 高并发**（万级连接） |

**选型口诀**：
- CPU 密集 → 多进程（`ProcessPoolExecutor`）；
- I/O 密集、并发量一般、依赖库是同步的 → 多线程（`ThreadPoolExecutor`）;
- I/O 密集、高并发、生态支持异步（如 aiohttp、asyncpg） → asyncio 协程。

```python
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor

# I/O 密集：线程池
with ThreadPoolExecutor(max_workers=20) as pool:
    results = list(pool.map(download, urls))

# CPU 密集：进程池
with ProcessPoolExecutor() as pool:
    results = list(pool.map(heavy_compute, datasets))
```
:::

## asyncio 的事件循环是如何工作的？`async/await` 的原理是什么？ <Badge type="danger" text="高频" /> {#q3}

::: details 参考答案
**核心模型**：单线程 + 事件循环（Event Loop）+ 协作式调度。

**工作流程**：
1. `async def` 定义的协程函数被调用时返回**协程对象**（不执行）；
2. 协程被包装成 **Task** 提交给事件循环；
3. 事件循环运行一个 Task 直到它遇到 `await` 一个未就绪的操作（如网络 I/O）；
4. 该 Task **主动让出控制权**，事件循环把底层 I/O 注册到选择器（epoll/kqueue/IOCP）；
5. 循环继续调度其他就绪的 Task；I/O 完成后对应 Task 重新入队恢复执行。

```python
import asyncio

async def fetch(name, delay):
    await asyncio.sleep(delay)      # 让出控制权，循环去跑别的任务
    return f"{name} done"

async def main():
    # 并发执行三个协程，总耗时 ≈ 最长的那个，而非三者之和
    results = await asyncio.gather(
        fetch("A", 1), fetch("B", 2), fetch("C", 1.5)
    )
    print(results)

asyncio.run(main())
```

**`await` 的本质**：基于生成器协议的挂起/恢复——`await` 会沿着 awaitable 链向下驱动，遇到未完成的 Future 时挂起当前协程帧，控制权交回事件循环。

**关键陷阱**：
- **在协程中调用阻塞函数**（如 `time.sleep`、`requests.get`）会卡死整个事件循环 → 用 `await asyncio.sleep()`、异步库，或 `loop.run_in_executor()` 把阻塞调用扔进线程池；
- 直接 `fetch()` 不 await → 协程根本不会执行（会收到 RuntimeWarning）；
- `asyncio.gather` vs `asyncio.wait` vs 3.11+ 的 `TaskGroup`（结构化并发、异常处理更安全）。
:::

## 线程安全如何保证？请介绍常用的同步原语 <Badge type="warning" text="进阶" /> {#q4}

::: details 参考答案
**常用同步原语（threading 模块）**：

1. **Lock（互斥锁）**：最基础，同一时刻只允许一个线程进入临界区；
2. **RLock（可重入锁）**：同一线程可多次获取，适合递归/嵌套加锁场景；
3. **Semaphore（信号量）**：限制同时访问资源的线程数（如连接池限流）；
4. **Event（事件）**：一个线程发信号，多个等待线程被唤醒；
5. **Condition（条件变量）**：wait/notify 机制，典型用于生产者-消费者；
6. **Barrier（栅栏）**：等待固定数量的线程都到达后同时放行。

```python
import threading

lock = threading.Lock()
count = 0

def safe_increment():
    global count
    with lock:              # with 语法自动获取/释放，异常安全
        count += 1
```

**更推荐的线程安全实践**：
- **queue.Queue**：内置锁的线程安全队列，生产者-消费者首选，避免手动加锁；
- **不可变数据 + 消息传递**：从设计上规避共享可变状态；
- `concurrent.futures` 高层接口代替裸线程。

**常见追问**：
- *死锁如何产生与避免？* → 四条件（互斥、持有等待、不可剥夺、循环等待）；避免：固定加锁顺序、`lock.acquire(timeout=...)`、用单一粗粒度锁简化；
- *`count += 1` 为什么不安全？* → 它由 LOAD/ADD/STORE 多条字节码组成，线程可能在中间被切换。
:::

## multiprocessing 中进程间如何通信？ <Badge type="warning" text="进阶" /> {#q5}

::: details 参考答案
**常用 IPC 方式**：

1. **Queue**：多生产者/多消费者安全队列（底层为管道 + 锁），最常用；
2. **Pipe**：双端管道，两个进程点对点通信，比 Queue 轻量；
3. **共享内存**：
   - `Value` / `Array`：共享单个值/数组（需配合锁）；
   - `multiprocessing.shared_memory`（3.8+）：跨进程共享大块内存，配合 NumPy 零拷贝，适合大数组场景；
4. **Manager**：代理方式共享 dict/list 等复杂对象（灵活但性能较差，走序列化 + 服务进程）；
5. **Pool / ProcessPoolExecutor**：任务分发模式，返回值自动传回，无需手动 IPC。

```python
from multiprocessing import Process, Queue

def worker(q):
    q.put("来自子进程的结果")

if __name__ == "__main__":       # Windows 下必须有该保护！
    q = Queue()
    p = Process(target=worker, args=(q,))
    p.start()
    print(q.get())
    p.join()
```

**关键注意事项**：
- 传递的对象必须**可 pickle 序列化**（lambda、局部函数、打开的文件句柄不行）；
- Windows/macOS 默认 `spawn` 启动方式（子进程重新 import 主模块），必须用 `if __name__ == "__main__"` 保护入口；Linux 默认 `fork`；
- 大数据传输的序列化开销可能吞掉并行收益 → 用共享内存或减少传输量。
:::
