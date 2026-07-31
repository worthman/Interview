# 精选开源项目

从 GitHub 精选的 AI Agent 明星项目，覆盖对话应用、知识库、多 Agent 与自动化方向。研读源码 + 复刻功能是准备项目经历的最佳方式。

## 🌟 明星级项目（Star 数领先）

### Dify

- **仓库**：[langgenius/dify](https://github.com/langgenius/dify) ⭐ 100k+
- **技术栈**：Python (Flask) + TypeScript (Next.js) + PostgreSQL + Redis + Celery + Docker
- **项目介绍**：开源 LLM 应用开发平台，提供可视化编排、RAG 管道、Agent 能力与模型管理。
- **项目亮点**：
  - 可视化 Workflow 编排引擎，节点化设计（LLM / 知识检索 / 代码执行 / 条件分支）；
  - 内置完整 RAG 管道：多格式文档解析 → 分块 → 向量化 → 混合检索 → Rerank；
  - BaaS 架构，一键发布为 API / 网页应用，国内落地案例极多，面试认可度高。

### RAGFlow

- **仓库**：[infiniflow/ragflow](https://github.com/infiniflow/ragflow) ⭐ 50k+
- **技术栈**：Python + React + Elasticsearch / Infinity + MySQL + MinIO + Docker
- **项目介绍**：基于深度文档理解的开源 RAG 引擎，主打「Quality in, quality out」。
- **项目亮点**：
  - DeepDoc 深度文档解析：版面分析 + 表格结构识别（OCR/TSR），解决 PDF 解析老大难；
  - 模板化分块（Template-based Chunking），可视化分块结果、人工干预可解释；
  - 融合检索（关键词 + 向量）+ Rerank，引用溯源降低幻觉。

### AutoGPT

- **仓库**：[Significant-Gravitas/AutoGPT](https://github.com/Significant-Gravitas/AutoGPT) ⭐ 170k+
- **技术栈**：Python (FastAPI) + Next.js + PostgreSQL + Docker
- **项目介绍**：自主 Agent 的开山项目，现已演化为低代码 Agent 构建与运行平台。
- **项目亮点**：
  - 最早实现「目标拆解 → 自主执行 → 自我反思」完整循环的项目，理解 Agent 演进史必读；
  - 新版采用 Block 化架构，Agent 逻辑组件可复用、可组合；
  - 面试可深入讨论其早期版本无限循环、任务漂移等经典缺陷及解法。

## 🛠️ 工程实践型项目

### LobeChat

- **仓库**：[lobehub/lobe-chat](https://github.com/lobehub/lobe-chat) ⭐ 60k+
- **技术栈**：TypeScript + Next.js + Zustand + PostgreSQL / pglite + tRPC
- **项目介绍**：现代化设计的开源 AI 聊天框架，支持多模型服务商、知识库与插件市场。
- **项目亮点**：
  - 支持 40+ 模型服务商一键切换，多模态（视觉 / TTS / 文生图）齐全；
  - 插件系统基于 Function Calling 实现，是学习工具调用工程化的优秀样本；
  - 客户端数据库（pglite）+ 服务端双模式，前端架构设计考究。

### FastGPT

- **仓库**：[labring/FastGPT](https://github.com/labring/FastGPT) ⭐ 25k+
- **技术栈**：TypeScript + Next.js + MongoDB + PostgreSQL (pgvector)
- **项目介绍**：基于 LLM 的知识库问答系统，提供开箱即用的数据处理与可视化 Flow 编排。
- **项目亮点**：
  - QA 拆分 + 索引增强的独特数据预处理策略，检索命中率高；
  - 可视化 Flow 编排复杂问答流程，支持问题分类、多路检索合并；
  - 国内私有化部署主流选择，中文文档完善，二次开发友好。

### MetaGPT

- **仓库**：[FoundationAgents/MetaGPT](https://github.com/FoundationAgents/MetaGPT) ⭐ 55k+
- **技术栈**：Python + asyncio + Pydantic
- **项目介绍**：多 Agent 协作框架，用「软件公司」隐喻组织产品经理、架构师、工程师等角色协同完成开发任务。
- **项目亮点**：
  - SOP（标准作业程序）编码进 Agent 协作流：一行需求 → PRD → 设计 → 代码；
  - 角色（Role）+ 动作（Action）+ 消息池（Message Pool）的订阅式架构，是多 Agent 通信设计的典型范例；
  - 论文入选 ICLR 2024 Oral，学术与工程双重背书。

## 🚀 前沿方向项目

### OpenHands（原 OpenDevin）

- **仓库**：[All-Hands-AI/OpenHands](https://github.com/All-Hands-AI/OpenHands) ⭐ 40k+
- **技术栈**：Python + React + Docker 沙箱
- **项目介绍**：开源 AI 软件工程师，能自主写代码、跑命令、浏览网页完成开发任务。
- **项目亮点**：
  - CodeAct 范式：Agent 用可执行代码作为统一行动语言，而非受限的 JSON 工具调用；
  - Docker 沙箱隔离执行环境，安全架构设计值得研究；
  - SWE-bench 榜单常客，面试聊 Coding Agent 绕不开的项目。

### browser-use

- **仓库**：[browser-use/browser-use](https://github.com/browser-use/browser-use) ⭐ 60k+
- **技术栈**：Python + Playwright + LangChain
- **项目介绍**：让 AI Agent 像人一样操作浏览器：访问网页、填表、点击、抓取信息。
- **项目亮点**：
  - DOM 元素提取 + 视觉标注结合，解决「LLM 如何看懂网页」的核心问题；
  - 2025 年增长最快的 Agent 项目之一，Browser Use 是当前面试新热点；
  - 代码量适中，非常适合通读源码理解 Agent-环境交互设计。

::: tip 如何把开源项目写进简历
1. **跑通 + 读懂**：本地部署跑通，画出核心模块架构图；
2. **改造 + 扩展**：加一个新功能（如给 FastGPT 加一种 Rerank 策略），形成自己的 fork；
3. **量化 + 复盘**：记录改造前后的效果指标（检索准确率、响应耗时），面试时用数据说话。
:::
