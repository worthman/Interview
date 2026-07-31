# 学习资料推荐

精选 AI Agent 方向的课程、书籍、论文与社区资源，按学习阶段排序。

## 📑 站内讲义在线预览

尚硅谷大模型技术系列讲义，已整理为网页版支持在线阅读，含完整代码演示：

| 资料 | 分类标签 | 在线预览 | 推荐理由 |
| --- | --- | --- | --- |
| 大模型技术之 LangChain（V1.0.2） | <Badge type="tip" text="LangChain" /> <Badge type="info" text="框架学习" /> <Badge type="info" text="RAG" /> | [点击阅读](/ai-agent/langchain-notes) | Model I/O、LCEL、RAG 全链路、Agent 工具调用，适合入门打基础 |
| 大模型技术之 LangGraph（V1.0.3） | <Badge type="tip" text="LangGraph" /> <Badge type="info" text="框架学习" /> <Badge type="info" text="多智能体" /> | [点击阅读](/ai-agent/langgraph-notes) | State/Nodes/Edges 图编排、Command、持久化与流处理，进阶必学 |

::: tip 学习顺序建议
先学 **LangChain**（模型调用与 RAG 基础），再学 **LangGraph**（有状态工作流与多智能体编排），两者配合 [Agent 框架与工程实践](/ai-agent/frameworks) 面试题食用效果更佳。
:::

## 📖 入门课程

| 资料 | 类型 | 地址 | 推荐理由 |
| --- | --- | --- | --- |
| DeepLearning.AI 短课程系列 | 免费视频课 | [learn.deeplearning.ai](https://learn.deeplearning.ai/) | 吴恩达团队出品，LangChain / RAG / Agents 专题短小精悍 |
| Hugging Face Agents Course | 免费课程 | [huggingface.co/learn/agents-course](https://huggingface.co/learn/agents-course) | 系统讲解 Agent 概念到 smolagents / LangGraph 实战 |
| Microsoft: AI Agents for Beginners | 开源教程 | [github.com/microsoft/ai-agents-for-beginners](https://github.com/microsoft/ai-agents-for-beginners) | 微软官方 10+ 课时入门教程，含代码示例 |
| Prompt Engineering Guide | 在线文档 | [promptingguide.ai](https://www.promptingguide.ai/) | 提示工程百科全书，含中文版 |

## 📚 深度阅读

| 资料 | 类型 | 地址 | 推荐理由 |
| --- | --- | --- | --- |
| Lilian Weng: LLM Powered Autonomous Agents | 博客 | [lilianweng.github.io](https://lilianweng.github.io/posts/2023-06-23-agent/) | Agent 领域引用率最高的综述文章，必读 |
| Anthropic: Building Effective Agents | 官方博客 | [anthropic.com/research/building-effective-agents](https://www.anthropic.com/research/building-effective-agents) | 工作流 vs Agent 的经典分类，面试高频引用 |
| OpenAI: A Practical Guide to Building Agents | 官方指南 | [openai.com](https://cdn.openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf) | OpenAI 官方 Agent 构建实践指南（PDF） |
| 《大规模语言模型：从理论到实践》 | 书籍 | [intro-llm.github.io](https://intro-llm.github.io/) | 复旦大学出品，中文 LLM 系统教材，免费电子版 |
| 动手学大模型应用开发 | 开源教程 | [github.com/datawhalechina/llm-universe](https://github.com/datawhalechina/llm-universe) | Datawhale 中文实战教程，RAG + Agent 全覆盖 |

## 📄 必读论文

| 论文 | 主题 | 地址 |
| --- | --- | --- |
| Attention Is All You Need | Transformer 架构 | [arxiv.org/abs/1706.03762](https://arxiv.org/abs/1706.03762) |
| ReAct: Synergizing Reasoning and Acting | ReAct 范式 | [arxiv.org/abs/2210.03629](https://arxiv.org/abs/2210.03629) |
| Chain-of-Thought Prompting | 思维链 | [arxiv.org/abs/2201.11903](https://arxiv.org/abs/2201.11903) |
| Retrieval-Augmented Generation (RAG) | RAG 开山之作 | [arxiv.org/abs/2005.11401](https://arxiv.org/abs/2005.11401) |
| Toolformer | 工具调用 | [arxiv.org/abs/2302.04761](https://arxiv.org/abs/2302.04761) |
| Reflexion | 自我反思 | [arxiv.org/abs/2303.11366](https://arxiv.org/abs/2303.11366) |

## 🔥 掘金热门面试文章（近两年）

| 文章 | 内容亮点 |
| --- | --- |
| [2026 年最新 AI Agent 面试（0）概述篇](https://juejin.cn/post/7662545137146511402) | 系列开篇：RAG 本质、与微调区别、幻觉缓解、效果评估，附大厂真题出处 |
| [2026 年最新 AI Agent 面试（01）Agent 基础与推理范式](https://juejin.cn/post/7662570924793282603) | P7 / Agent 架构师视角：系统边界、能力来源与工程取舍，ReAct 等推理范式对比 |
| [2026 年最新 AI Agent 面试（07）大模型架构基础](https://juejin.cn/post/7662637781215199295) | Transformer / 注意力机制 / 位置编码深度考察，区分「调包侠」与真懂模型 |
| [真实 LLM 应用开发面试复盘：RAG + Agent 高频考题避坑](https://juejin.cn/post/7585214391828840491) | 真实面试复盘：RAG 优化、Agent 服务架构、模型选型与成本控制，含候选人回答点评 |
| [打造最值钱的 AI Agent：从核心概念到高性能代码实战](https://juejin.cn/post/7659249446257278991) | 结合 LangChain 详解 Tool 调用原理与异步并发性能对比，面向全栈开发 |
| [写给 2025 秋招同学的 AI 技术题库](https://juejin.cn/post/7558299379653771300) | 500+ 道 AI 面试题：大模型、智能体、多模态、工程化六大方向系统梳理 |
| [2026 算法面试必考！多模态与前沿 AI 硬核解析](https://juejin.cn/post/7665201713042554934) | RAG 为什么能降低幻觉等原理题的深度拆解，适合进阶背景补充 |
| [闭包、RAG 与 AI 面试官：前端程序员的 LangChain 之旅](https://juejin.cn/post/7586922268022947876) | 以实战项目串讲提示词模板、工作流编排，适合前端背景转 AI 方向 |

::: warning 阅读提示
掘金文章质量参差不齐且可能随时间失效，建议以官方文档与本站题解为准，文章作为面试视角与真题风向的补充参考。
:::

## 🌐 社区与资讯

- [Hugging Face Blog](https://huggingface.co/blog) —— 模型与技术前沿动态
- [LangChain Blog](https://blog.langchain.dev/) —— Agent 工程实践案例
- [机器之心](https://www.jiqizhixin.com/) / [量子位](https://www.qbitai.com/) —— 中文 AI 资讯
- [Papers With Code](https://paperswithcode.com/) —— 论文 + 代码一站式检索

::: tip 学习路线建议
**第 1 周**：Prompt Engineering + LLM 基础原理 → **第 2~3 周**：RAG 完整链路实战 → **第 4 周**：LangGraph / AutoGen 搭建多 Agent 应用 → **持续**：跟进论文与框架版本更新。
:::
