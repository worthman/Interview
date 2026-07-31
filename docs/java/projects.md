# 精选开源项目

从 GitHub 精选的 Java 明星项目，覆盖框架源码、中间件与业务实战方向。

## 🌱 框架源码方向

### Spring Boot / Spring Framework

- **仓库**：[spring-projects/spring-boot](https://github.com/spring-projects/spring-boot) ⭐ 77k+ · [spring-projects/spring-framework](https://github.com/spring-projects/spring-framework) ⭐ 58k+
- **技术栈**：Java 17+ + Gradle + Reactor
- **项目介绍**：Java 后端事实标准框架，IoC / AOP / 自动配置的源头。
- **项目亮点**：
  - `refresh()` 容器启动流程、三级缓存解决循环依赖是必读源码段落；
  - 自动配置（`@EnableAutoConfiguration` + spring.factories/AutoConfiguration.imports）的 SPI 设计；
  - 3.x 拥抱 AOT / GraalVM 原生镜像，面试可展开云原生话题。

### Netty

- **仓库**：[netty/netty](https://github.com/netty/netty) ⭐ 34k+
- **技术栈**：Java + NIO + 堆外内存
- **项目介绍**：高性能异步事件驱动网络框架，Dubbo / RocketMQ / Elasticsearch 的网络层基石。
- **项目亮点**：
  - Reactor 主从多线程模型、EventLoop 无锁串行化设计，网络编程面试核心素材；
  - ByteBuf 内存池化（jemalloc 思想）与零拷贝实现；
  - 时间轮（HashedWheelTimer）、FastThreadLocal 等组件常被单独拿来提问。

### Dubbo

- **仓库**：[apache/dubbo](https://github.com/apache/dubbo) ⭐ 41k+
- **技术栈**：Java + Netty + Zookeeper / Nacos + Triple (gRPC 兼容) 协议
- **项目介绍**：阿里开源的高性能 RPC 与微服务框架，Apache 顶级项目。
- **项目亮点**：
  - SPI 自适应扩展机制（`@Adaptive`）是「打破双亲委派 + 扩展点设计」的经典案例；
  - 服务注册发现、负载均衡、集群容错策略可与面试八股直接对应；
  - Triple 协议兼容 gRPC，体现 RPC 协议演进趋势。

## 🧰 中间件方向

### RocketMQ

- **仓库**：[apache/rocketmq](https://github.com/apache/rocketmq) ⭐ 22k+
- **技术栈**：Java + Netty + mmap 零拷贝
- **项目介绍**：阿里开源的分布式消息中间件，金融级可靠性。
- **项目亮点**：
  - CommitLog 顺序写 + mmap 零拷贝的存储设计，IO 性能面试高分素材；
  - 事务消息（半消息 + 回查）是「分布式事务」的标准答案之一；
  - 延迟消息、消息重试、死信队列等机制均为面试高频。

### Nacos

- **仓库**：[alibaba/nacos](https://github.com/alibaba/nacos) ⭐ 31k+
- **技术栈**：Java + Spring Boot + Raft（JRaft）+ Distro 协议
- **项目介绍**：动态服务发现、配置管理与服务管理平台。
- **项目亮点**：
  - AP（Distro）与 CP（Raft）双协议并存，CAP 理论的活教材；
  - 配置中心长轮询推送机制，可对比 Apollo 讲权衡；
  - 与 Spring Cloud Alibaba 深度集成，微服务面试必备背景知识。

### Sentinel / Seata

- **仓库**：[alibaba/Sentinel](https://github.com/alibaba/Sentinel) ⭐ 22k+ · [apache/incubator-seata](https://github.com/apache/incubator-seata) ⭐ 25k+
- **技术栈**：Java + 滑动窗口 / 责任链 + Netty
- **项目介绍**：Sentinel 负责流量治理（限流 / 熔断 / 降级），Seata 负责分布式事务（AT / TCC / SAGA）。
- **项目亮点**：
  - Sentinel 滑动窗口统计 + 责任链（ProcessorSlot）架构，限流算法面试直接对标；
  - Seata AT 模式的全局锁 + undo_log 反向补偿，是「分布式事务怎么落地」的最佳答案；
  - 两者都是高并发系统设计面试的实战弹药库。

## 💼 业务实战方向（适合写进简历）

### mall

- **仓库**：[macrozheng/mall](https://github.com/macrozheng/mall) ⭐ 80k+
- **技术栈**：Spring Boot + MyBatis + MySQL + Redis + RabbitMQ + Elasticsearch + MongoDB + Docker
- **项目介绍**：最流行的开源电商系统，覆盖商品、订单、购物车、支付、搜索全流程。
- **项目亮点**：
  - 技术栈与国内企业高度一致，学完即可对标真实业务面试；
  - 秒杀、库存扣减、订单超时取消等场景是高并发面试题的落地版本；
  - 配套教程完善（mall-learning），适合系统性搭建项目经历。

### RuoYi-Vue / RuoYi-Cloud

- **仓库**：[yangzongzhuan/RuoYi-Vue](https://github.com/yangzongzhuan/RuoYi-Vue) ⭐ 30k+
- **技术栈**：Spring Boot + Spring Security + MyBatis + JWT + Vue
- **项目介绍**：国内使用最广的快速开发脚手架，权限管理系统标杆。
- **项目亮点**：
  - RBAC 权限模型 + JWT 认证 + 数据权限注解实现，权限面试题的完整参考答案；
  - 代码生成器、定时任务、操作日志等企业级通用模块一应俱全；
  - Cloud 版演示了 Nacos + Gateway + OpenFeign 微服务全家桶落地。

### xxl-job

- **仓库**：[xuxueli/xxl-job](https://github.com/xuxueli/xxl-job) ⭐ 29k+
- **技术栈**：Spring Boot + 自研 RPC + MySQL + Quartz 思想
- **项目介绍**：轻量级分布式任务调度平台，国内公司几乎人手一套。
- **项目亮点**：
  - 调度中心 + 执行器架构，任务分片广播是「分布式任务如何拆分」的标准实现；
  - 故障转移、失败重试、时间轮触发等机制可直接对应面试题；
  - 代码量适中（数万行），是通读完整分布式系统的绝佳起点。

::: tip 如何把开源项目写进简历
1. **业务型起步**：mall / RuoYi 跑通并改造 1~2 个模块（如把秒杀改成 Redis + Lua 方案）；
2. **中间件深挖**：选 RocketMQ 或 Nacos 精读一个核心链路，能画图讲清即达高级水准；
3. **量化包装**：「基于 mall 重构库存扣减，压测 QPS 从 X 提升到 Y」远比「熟悉电商系统」有说服力。
:::
