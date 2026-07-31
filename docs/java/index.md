# Java 面试题专题

本专题系统整理 Java 后端方向的高频面试题，覆盖大厂面试的核心考察领域。

## 📚 内容目录

| 章节 | 核心考点 | 难度分布 |
| --- | --- | --- |
| [语言基础](./basics) | equals/hashCode、String、异常、泛型、新特性 | ⭐ ~ ⭐⭐ |
| [集合框架](./collections) | HashMap 源码、ConcurrentHashMap、ArrayList | ⭐⭐ ~ ⭐⭐⭐ |
| [并发编程](./concurrency) | JMM、volatile、synchronized、线程池、AQS | ⭐⭐ ~ ⭐⭐⭐ |
| [JVM 虚拟机](./jvm) | 内存区域、垃圾回收、类加载、调优实战 | ⭐⭐ ~ ⭐⭐⭐ |
| [Spring 生态](./spring) | IoC/AOP、Bean 生命周期、事务、Spring Boot | ⭐⭐ ~ ⭐⭐⭐ |

## 🧭 资源导航

| 分类 | 内容 |
| --- | --- |
| [🔥 高频面试题 TOP 20](./hot-questions) | 按频率排序的必刷题清单，含答题策略 |
| [🔗 官方地址导航](./official) | OpenJDK / Spring / Netty 等框架官网与文档 |
| [📚 学习资料推荐](./resources) | 《深入理解 JVM》等书籍与 JavaGuide 等面试库 |
| [🌟 精选开源项目](./projects) | Spring / RocketMQ / mall 等 GitHub 明星项目，含技术栈与亮点 |

## 🎯 学习建议

::: tip 备考路线
1. **四大金刚必须精通**：HashMap、ConcurrentHashMap、线程池、JVM 垃圾回收——这四块几乎场场必问，要能讲到源码/机制层面；
2. **并发是深度分水岭**：JMM、volatile 可见性、AQS 原理决定你能否通过高级岗位面试；
3. **Spring 重原理轻 API**：IoC 容器启动流程、Bean 生命周期、循环依赖三级缓存、事务失效场景是高频考点。
:::

::: warning 面试趋势
虚拟线程（Virtual Threads，JDK 21 正式发布）已成为新的高频考点；此外 ZGC/分代 ZGC、GraalVM 原生镜像、Spring Boot 3.x（AOT）等新技术也越来越多地出现在面试中。
:::
