# 高频面试题 TOP 20

按出现频率整理的 Java 方向必刷题清单，点击链接可跳转到对应章节的详细解析。

## 🔥 必考题（几乎场场必问）

| # | 题目 | 考察点 | 详解入口 |
| --- | --- | --- | --- |
| 1 | HashMap 的底层实现？扩容机制？为什么线程不安全？ | 集合源码 | [集合框架](./collections#q1) |
| 2 | ConcurrentHashMap 如何保证线程安全（JDK 8）？ | 并发容器 | [集合框架](./collections#q2) |
| 3 | 线程池的核心参数与执行流程？如何合理配置？ | 线程池 | [并发编程](./concurrency#q3) |
| 4 | JVM 内存区域划分？哪些区域会 OOM？ | JVM 内存 | [JVM 虚拟机](./jvm#q1) |
| 5 | 垃圾回收算法与常见收集器（CMS / G1 / ZGC）？ | GC | [JVM 虚拟机](./jvm#q2) |
| 6 | volatile 的作用？如何保证可见性与有序性？ | JMM | [并发编程](./concurrency#q1) |
| 7 | synchronized 的锁升级过程？和 ReentrantLock 的区别？ | 锁机制 | [并发编程](./concurrency#q2) |
| 8 | Spring Bean 的生命周期？循环依赖如何解决（三级缓存）？ | Spring 原理 | [Spring 生态](./spring#q2) |

## ⭐ 高频题

| # | 题目 | 考察点 | 详解入口 |
| --- | --- | --- | --- |
| 9 | equals 和 hashCode 为什么要一起重写？ | 语言基础 | [语言基础](./basics#q1) |
| 10 | String 为什么不可变？字符串常量池机制？ | 语言基础 | [语言基础](./basics#q2) |
| 11 | ArrayList 和 LinkedList 的区别与扩容机制？ | 集合框架 | [集合框架](./collections#q3) |
| 12 | AQS 的实现原理？CountDownLatch / Semaphore 如何基于 AQS？ | AQS | [并发编程](./concurrency#q4) |
| 13 | 类加载过程与双亲委派模型？如何打破？ | 类加载 | [JVM 虚拟机](./jvm#q4) |
| 14 | Spring AOP 的实现原理？JDK 动态代理 vs CGLIB？ | AOP | [Spring 生态](./spring#q4) |
| 15 | Spring 事务的传播行为？事务失效的常见场景？ | 事务 | [Spring 生态](./spring#q5) |

## 💡 进阶题（高级岗位 / 加分项）

| # | 题目 | 考察点 | 详解入口 |
| --- | --- | --- | --- |
| 16 | ThreadLocal 的原理？为什么会内存泄漏？ | ThreadLocal | [并发编程](./concurrency#q5) |
| 17 | 如何排查线上 CPU 飙高 / 频繁 Full GC 问题？ | 调优实战 | [JVM 虚拟机](./jvm#q5) |
| 18 | 虚拟线程（Virtual Threads）的原理？和平台线程的区别？ | JDK 21 | [语言基础](./basics#q6) |
| 19 | Spring Boot 自动配置原理？@Conditional 系列注解？ | Spring Boot | [Spring 生态](./spring#q6) |
| 20 | G1 的 Region 设计与 Mixed GC 流程？ZGC 的着色指针？ | GC 深入 | [JVM 虚拟机](./jvm#q3) |

::: tip 答题策略
- **源码题**（HashMap / AQS / 线程池）：按「数据结构 → 关键流程 → 设计考量 → 版本演进」四步回答；
- **JVM 排查题**：给出完整工具链路：`top → jstack / jmap → arthas → MAT`，体现实战经验；
- **Spring 原理题**：能画出 Bean 生命周期 / 三级缓存流程图的候选人通过率显著更高。
:::

::: warning 面试趋势提醒
2025~2026 年新增热点：**虚拟线程与结构化并发**、**分代 ZGC**、**Spring Boot 3.x + GraalVM 原生镜像**、**Spring AI 集成 LLM**。传统「八股」正在向「新特性 + 落地场景」演进。
:::
