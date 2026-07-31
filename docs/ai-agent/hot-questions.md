# 高频面试题 TOP 20

按出现频率整理的 AI Agent 方向必刷题清单，点击链接可跳转到对应章节的详细解析。

## 🔥 必考题（几乎场场必问）

| # | 题目 | 考察点 | 详解入口 |
| --- | --- | --- | --- |
| 1 | 什么是 AI Agent？和 Chatbot / Workflow 有什么区别？ | 基础概念 | [Agent 基础概念](./basics#q1) |
| 2 | 讲讲 ReAct 模式的工作原理 | Agent 循环 | [Agent 基础概念](./basics#q2) |
| 3 | RAG 的完整流程是怎样的？每个环节有哪些优化手段？ | RAG 链路 | [RAG 检索增强生成](./rag#q1) |
| 4 | Function Calling 的实现机制是什么？ | 工具调用 | [Agent 基础概念](./basics#q4) |
| 5 | 什么是大模型幻觉？如何缓解？ | LLM 原理 | [LLM 核心原理](./llm#q6) |
| 6 | Transformer 的自注意力机制是如何计算的？ | LLM 原理 | [LLM 核心原理](./llm#q2) |
| 7 | 文档分块（Chunking）有哪些策略？如何选择 chunk size？ | RAG 优化 | [RAG 检索增强生成](./rag#q2) |
| 8 | LangChain 和 LangGraph 有什么区别？分别适合什么场景？ | 框架选型 | [Agent 框架与工程实践](./frameworks#q1) |

## ⭐ 高频题

| # | 题目 | 考察点 | 详解入口 |
| --- | --- | --- | --- |
| 9 | Agent 的记忆（Memory）如何设计？短期记忆和长期记忆的区别？ | 记忆机制 | [Agent 基础概念](./basics#q3) |
| 10 | 向量检索用的相似度度量有哪些？HNSW 索引原理？ | 向量检索 | [RAG 检索增强生成](./rag#q4) |
| 11 | 什么是 MCP 协议？解决了什么问题？ | 协议标准 | [Agent 基础概念](./basics#q5) |
| 12 | 重排序（Rerank）为什么能提升 RAG 效果？ | RAG 优化 | [RAG 检索增强生成](./rag#q5) |
| 13 | 微调（Fine-tuning）和 RAG 如何选择？ | 方案设计 | [RAG 检索增强生成](./rag#q8) |
| 14 | Temperature、Top-p 等采样参数的作用？ | 推理参数 | [LLM 核心原理](./llm#q7) |
| 15 | 多 Agent 协作有哪些架构模式？ | 多 Agent | [Agent 基础概念](./basics#q6) |

## 💡 进阶题（高级岗位 / 加分项）

| # | 题目 | 考察点 | 详解入口 |
| --- | --- | --- | --- |
| 16 | 如何评估一个 Agent / RAG 系统的效果？有哪些指标和工具？ | 评估体系 | [RAG 检索增强生成](./rag#q10) |
| 17 | 长上下文窗口下如何做上下文工程（Context Engineering）？ | 上下文管理 | [Agent 框架与工程实践](./frameworks#q2) |
| 18 | 如何控制 Agent 的 Token 成本与延迟？ | 工程落地 | [Agent 框架与工程实践](./frameworks#q6) |
| 19 | Agent 的安全护栏（Guardrails）如何设计？如何防 Prompt 注入？ | 安全 | [Agent 框架与工程实践](./frameworks#q7) |
| 20 | KV Cache 的原理是什么？为什么能加速推理？ | 推理优化 | [LLM 核心原理](./llm#q3) |

::: tip 答题策略
- **概念题**：先给一句话定义，再展开核心组成，最后补充一个实际例子；
- **方案题**（如 RAG 优化、成本控制）：按「问题 → 候选方案 → 权衡取舍 → 实际选择」的结构回答；
- **加分技巧**：主动关联自己的项目经历，把「我知道」升级为「我做过、我踩过坑」。
:::

::: warning 面试趋势提醒
2025~2026 年新增热点：**MCP 生态**、**Agent 评估（Evals）**、**Computer Use / Browser Use**、**多 Agent 编排**、**上下文工程**。建议至少深入掌握其中两个方向。
:::
