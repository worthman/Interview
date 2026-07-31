# 精选开源项目

从 GitHub 精选的 Python 明星项目，研读源码是提升代码功力与准备项目经历的捷径。

## 🌐 Web / 后端方向

### FastAPI

- **仓库**：[fastapi/fastapi](https://github.com/fastapi/fastapi) ⭐ 80k+
- **技术栈**：Python + Starlette + Pydantic + Uvicorn (ASGI)
- **项目介绍**：现代高性能 Web 框架，基于类型提示自动完成参数校验与 OpenAPI 文档生成。
- **项目亮点**：
  - 依赖注入系统设计精巧（`Depends`），源码是学习 Python 类型系统高级用法的范本；
  - 基于 ASGI 全异步，性能接近 Node.js / Go 框架；
  - 面试可深挖：Pydantic 校验原理、ASGI 协议、依赖注入解析流程。

### Django

- **仓库**：[django/django](https://github.com/django/django) ⭐ 80k+
- **技术栈**：Python + 自研 ORM + 模板引擎
- **项目介绍**：「自带电池」的全功能 Web 框架，20 年历史仍是企业级开发主流。
- **项目亮点**：
  - ORM 的 QuerySet 惰性求值、Migration 系统是经典设计，面试常问；
  - 中间件洋葱模型、信号（Signals）机制体现成熟框架的扩展性设计；
  - Admin 自动生成后台，理解其 ModelAdmin 元编程实现很加分。

### Home Assistant

- **仓库**：[home-assistant/core](https://github.com/home-assistant/core) ⭐ 75k+
- **技术栈**：Python + asyncio + aiohttp + SQLAlchemy
- **项目介绍**：全球最大的开源智能家居平台，支持数千种设备集成。
- **项目亮点**：
  - 超大规模 asyncio 实战项目，事件总线 + 状态机架构值得精读；
  - 插件化集成体系（Integration）展示了 Python 动态加载的工程化用法；
  - 代码规范严格（类型标注全覆盖 + 高测试覆盖率），是工程素养的教科书。

## 🛠️ 工具 / 基础设施方向

### Rich / Textual

- **仓库**：[Textualize/rich](https://github.com/Textualize/rich) ⭐ 50k+ · [Textualize/textual](https://github.com/Textualize/textual) ⭐ 27k+
- **技术栈**：纯 Python，零重依赖
- **项目介绍**：Rich 是终端富文本渲染库，Textual 在其之上实现了终端 TUI 应用框架。
- **项目亮点**：
  - 纯 Python 实现终端渲染引擎（布局、样式、动画），算法与抽象设计俱佳；
  - Textual 借鉴 Web 前端思想（CSS、响应式布局）做 TUI，跨界设计思路新颖；
  - 代码可读性极高，适合作为「第一个精读的开源项目」。

### Celery

- **仓库**：[celery/celery](https://github.com/celery/celery) ⭐ 26k+
- **技术栈**：Python + RabbitMQ / Redis + kombu
- **项目介绍**：分布式任务队列，异步任务、定时任务的事实标准。
- **项目亮点**：
  - 生产者-消费者架构、任务重试 / 幂等、结果后端等分布式话题的最佳学习载体；
  - 面试高频：如何保证任务不丢失？如何处理任务堆积？Worker 并发模型（prefork/gevent）；
  - 搭配 Django / FastAPI 使用的经验极易在面试中展开。

### httpx / requests

- **仓库**：[encode/httpx](https://github.com/encode/httpx) ⭐ 14k+ · [psf/requests](https://github.com/psf/requests) ⭐ 53k+
- **技术栈**：Python + httpcore / urllib3
- **项目介绍**：requests 是同步 HTTP 客户端标杆；httpx 是其精神续作，同时支持同步与异步。
- **项目亮点**：
  - requests 的 API 设计被誉为「Pythonic 典范」，适合学习优雅接口设计；
  - httpx 展示了同一套 API 如何同时兼容 sync/async 双模式；
  - 连接池、重试、超时控制是后端面试的常问工程细节。

## 🤖 AI / 数据方向

### vLLM

- **仓库**：[vllm-project/vllm](https://github.com/vllm-project/vllm) ⭐ 45k+
- **技术栈**：Python + PyTorch + CUDA + Ray
- **项目介绍**：高吞吐 LLM 推理与服务引擎，PagedAttention 论文的官方实现。
- **项目亮点**：
  - PagedAttention 用操作系统分页思想管理 KV Cache，面试聊推理优化必备谈资；
  - Continuous Batching 大幅提升 GPU 利用率；
  - Python 调度层 + CUDA 算子层的混合架构，展示 Python 在高性能场景的角色。

### Scrapy

- **仓库**：[scrapy/scrapy](https://github.com/scrapy/scrapy) ⭐ 53k+
- **技术栈**：Python + Twisted（异步网络引擎）
- **项目介绍**：老牌爬虫框架，中间件、管道、调度器的架构设计影响深远。
- **项目亮点**：
  - 引擎 / 调度器 / 下载器 / Spider / Pipeline 五大组件解耦，架构面试可复用；
  - 中间件机制与 Django 异曲同工，可对比讲解；
  - 数据岗位面试常问：去重策略（布隆过滤器）、分布式爬虫（scrapy-redis）。

::: tip 如何把开源项目写进简历
1. **选型匹配岗位**：后端岗选 FastAPI + Celery 组合，AI 岗选 vLLM / LangChain 生态；
2. **由用到读**：先在自己项目中使用，遇到问题时顺着堆栈读进源码，形成真实的踩坑故事；
3. **输出倒逼输入**：给项目提一个 PR（文档修正也算），面试时「我给 XX 提过 PR」极具说服力。
:::
