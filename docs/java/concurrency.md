# Java 并发编程

## Java 内存模型（JMM）是什么？volatile 的作用与原理？ <Badge type="danger" text="必考" />

::: details 参考答案
**JMM（Java Memory Model）** 定义了多线程环境下变量的访问规则：每个线程有自己的**工作内存**（对寄存器/CPU 缓存的抽象），共享变量存于**主内存**，线程对变量的操作必须在工作内存中进行——由此产生**可见性、原子性、有序性**三大问题。

**volatile 的两大作用**：
1. **可见性**：写 volatile 变量立即刷回主内存，读时强制从主内存加载，其他线程能立刻看到最新值；
2. **禁止指令重排序**：通过插入**内存屏障（Memory Barrier）**实现。

**volatile 不保证原子性**：`count++`（读-改-写三步）在并发下仍会丢失更新 → 需要 `AtomicInteger` 或加锁。

**经典应用——双重检查锁定单例（DCL）**：

```java
public class Singleton {
    private static volatile Singleton instance;   // volatile 必不可少！

    public static Singleton getInstance() {
        if (instance == null) {                    // 第一次检查（无锁快速路径）
            synchronized (Singleton.class) {
                if (instance == null) {            // 第二次检查
                    instance = new Singleton();
                }
            }
        }
        return instance;
    }
}
```

*为什么必须加 volatile？* → `new Singleton()` 分三步：①分配内存 ②初始化对象 ③引用指向内存。②③可能重排序，另一线程可能拿到**未初始化完成**的对象。volatile 禁止该重排序。

**happens-before 规则**（面试常问）：程序顺序规则、volatile 写先于读、解锁先于加锁、线程 start/join、传递性——它是判断并发可见性的官方依据。
:::

## synchronized 的实现原理？锁升级过程是怎样的？ <Badge type="danger" text="必考" />

::: details 参考答案
**实现原理**：
- 同步代码块：字节码层面的 `monitorenter` / `monitorexit` 指令；
- 同步方法：方法访问标志 `ACC_SYNCHRONIZED`；
- 底层依赖对象头（Mark Word）与重量级锁下的 Monitor（管程，基于操作系统互斥量）。

**锁升级过程（JDK 6 引入的优化，只升不降）**：

```text
无锁 → 偏向锁 → 轻量级锁 → 重量级锁
```

1. **偏向锁**：只有一个线程访问时，Mark Word 记录线程 ID，后续进入无需任何同步操作（注：**JDK 15 起默认禁用并废弃**——维护成本高于收益，值得主动提及）；
2. **轻量级锁**：第二个线程竞争时，线程在栈帧中创建锁记录，**CAS** 尝试把 Mark Word 指向自己的锁记录；竞争不激烈时通过**自旋**等待；
3. **重量级锁**：自旋失败/竞争加剧时膨胀为重量级锁，未抢到锁的线程**阻塞挂起**（涉及用户态/内核态切换，开销大）。

**synchronized vs ReentrantLock**：

| 维度 | synchronized | ReentrantLock |
| --- | --- | --- |
| 实现层 | JVM 内置 | JDK 类库（AQS） |
| 锁获取 | 不可中断、不可超时 | 可中断（lockInterruptibly）、可 tryLock 超时 |
| 公平性 | 非公平 | 可选公平/非公平 |
| 条件队列 | 单一 wait/notify | 多个 Condition 精确唤醒 |
| 释放 | 自动（异常也释放） | 必须 finally 中 unlock |

**选择建议**：优先 synchronized（简单、JVM 持续优化）；需要高级特性（超时、中断、公平锁、多条件）时用 ReentrantLock。
:::

## 线程池的核心参数与工作流程？如何合理配置？ <Badge type="danger" text="必考" />

::: details 参考答案
**ThreadPoolExecutor 七大参数**：

```java
new ThreadPoolExecutor(
    corePoolSize,      // 核心线程数
    maximumPoolSize,   // 最大线程数
    keepAliveTime,     // 非核心线程空闲存活时间
    unit,              // 时间单位
    workQueue,         // 任务队列
    threadFactory,     // 线程工厂（命名线程便于排查）
    handler            // 拒绝策略
);
```

**任务提交流程**（重点，常要求画图）：

```text
提交任务 → 核心线程未满？创建核心线程执行
        → 核心已满 → 队列未满？入队等待
        → 队列已满 → 总线程数 < max？创建非核心线程执行
        → 已达 max → 执行拒绝策略
```

**四种拒绝策略**：`AbortPolicy`（默认，抛异常）、`CallerRunsPolicy`（调用者线程执行，天然反压）、`DiscardPolicy`（静默丢弃）、`DiscardOldestPolicy`（丢最老任务）。

**参数配置经验**：
- CPU 密集型：核心数 ≈ N（CPU 核数）+ 1；
- I/O 密集型：核心数 ≈ N × 2 或按公式 `N × (1 + 等待时间/计算时间)`；
- 队列必须**有界**（如 ArrayBlockingQueue），防止任务堆积 OOM。

**高频追问**：
- *为什么不推荐 Executors 工厂方法？*（阿里规约）→ `newFixedThreadPool`/`newSingleThreadExecutor` 用无界队列可能 OOM；`newCachedThreadPool` 最大线程数为 Integer.MAX_VALUE 可能创建海量线程；
- *核心线程可以被回收吗？* → `allowCoreThreadTimeOut(true)` 即可；
- *虚拟线程时代还需要线程池吗？* → 虚拟线程廉价，不应池化虚拟线程本身，但仍需 Semaphore 等手段限制对下游资源的并发度。
:::

## AQS 是什么？它的核心原理是怎样的？ <Badge type="danger" text="高级" />

::: details 参考答案
**AQS（AbstractQueuedSynchronizer）** 是 JUC 包的同步器基础框架，ReentrantLock、Semaphore、CountDownLatch、ReentrantReadWriteLock 等都基于它构建。

**三大核心组件**：
1. **state（volatile int）**：同步状态——ReentrantLock 中表示重入次数，Semaphore 中表示剩余许可数；
2. **CLH 变体双向队列**：获取锁失败的线程封装为 Node 入队阻塞等待；
3. **模板方法模式**：框架管排队/阻塞/唤醒，子类只需实现 `tryAcquire`/`tryRelease`（独占）或 `tryAcquireShared`/`tryReleaseShared`（共享）定义"状态怎么算获取成功"。

**获取锁流程（独占模式）**：

```text
tryAcquire 尝试获取（CAS 修改 state）
  ├─ 成功 → 直接执行
  └─ 失败 → 封装 Node 加入队尾（CAS）
            → 前驱是 head 则再试一次
            → 仍失败 → LockSupport.park() 挂起
释放时：tryRelease 成功 → unpark 唤醒队首后继节点
```

**公平锁 vs 非公平锁的实现差异**：非公平锁 `lock()` 时先直接 CAS 抢一次（插队）；公平锁先检查队列中是否有前驱等待者（`hasQueuedPredecessors()`）。

**面试加分点**：结合 CountDownLatch 说明共享模式——state 初始化为 count，`countDown()` 递减，减到 0 时唤醒所有等待线程。
:::

## ThreadLocal 的原理是什么？为什么会内存泄漏？ <Badge type="danger" text="高频" />

::: details 参考答案
**原理**：每个 Thread 对象内部持有一个 `ThreadLocalMap`，以 ThreadLocal 实例为 key（弱引用）、业务值为 value。`threadLocal.get()` 实际是：取当前线程的 map → 以自己为 key 查值。数据隔离的本质是**值存在线程自己身上**。

**内存泄漏的根源**：

```text
Thread → ThreadLocalMap → Entry(key: 弱引用→ThreadLocal, value: 强引用)
```

1. ThreadLocal 外部强引用消失后，Entry 的 key（弱引用）被 GC 回收 → key = null；
2. 但 **value 仍被 Entry 强引用**，而 Entry 被线程的 map 引用；
3. 若线程是**线程池中的长命线程**，这条引用链长期存在 → value 无法回收 → 泄漏。

**正确用法**：

```java
private static final ThreadLocal<UserContext> CTX = new ThreadLocal<>();

try {
    CTX.set(userContext);
    business();
} finally {
    CTX.remove();      // 必须！线程池场景不 remove 还会读到上个任务的脏数据
}
```

**高频追问**：
- *为什么 key 用弱引用？* → 若是强引用，即使外部不再使用该 ThreadLocal，Entry 也永远不回收，泄漏更严重；弱引用至少让 key 可回收，且 get/set 时会顺带清理 key 为 null 的过期 Entry；
- *父子线程传值？* → `InheritableThreadLocal`（创建子线程时复制）；线程池场景失效 → 阿里 `TransmittableThreadLocal`（TTL）。
:::

## CAS 是什么？ABA 问题如何解决？ <Badge type="warning" text="进阶" />

::: details 参考答案
**CAS（Compare-And-Swap）**：CPU 原子指令（x86 的 `lock cmpxchg`），包含三个操作数——内存位置 V、期望值 A、新值 B：仅当 V 的当前值等于 A 时才更新为 B，否则失败（通常配合自旋重试）。Java 中通过 `Unsafe`/`VarHandle` 暴露，是 Atomic 系列类与 AQS 的基石。

```java
AtomicInteger count = new AtomicInteger(0);
count.incrementAndGet();   // 底层：自旋 CAS(V, expect, expect+1)
```

**CAS 的三个问题**：
1. **ABA 问题**：值从 A → B → A，CAS 检查时以为"没变过"——但在链表等场景中间状态的变化可能已造成破坏；
   - **解决**：加版本号。`AtomicStampedReference`（值 + int 版本戳）、`AtomicMarkableReference`（值 + boolean 标记）；
2. **自旋开销**：竞争激烈时大量空转浪费 CPU；
   - **解决**：`LongAdder` 分散热点（base + Cell[] 分段累加，sum 时汇总），高并发计数性能远超 AtomicLong；
3. **只能保证单个变量原子性**：多变量需封装为对象用 `AtomicReference`，或干脆加锁。

**高频追问**：*Atomic 类与 volatile 的关系？* → Atomic 内部的 value 用 volatile 保证可见性，CAS 保证复合操作原子性，两者配合缺一不可。
:::
