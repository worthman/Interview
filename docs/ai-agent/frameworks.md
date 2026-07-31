# Agent 框架与工程实践

## LangChain 和 LangGraph 有什么区别？分别适用什么场景？ <Badge type="tip" text="基础" />

::: details 参考答案
两者同属 LangChain 生态，但定位不同：

**LangChain**：
- LLM 应用开发的"组件库 + 链式编排"框架；
- 提供模型接入、Prompt 模板、输出解析、文档加载、向量库集成等标准化组件；
- LCEL（管道语法 `prompt | llm | parser`）适合**线性、无环**的处理流程。

**LangGraph**：
- 基于**状态图（StateGraph）**的 Agent 编排框架；
- 将流程建模为节点（Node）+ 边（Edge）+ 共享状态（State），原生支持**循环、条件分支、并行**；
- 内置持久化检查点（Checkpointing）、人工介入（Human-in-the-Loop）、时间旅行调试。

**选择建议**：

| 场景 | 推荐 |
| --- | --- |
| 简单链式流程（RAG 问答、摘要） | LangChain / LCEL |
| 需要循环迭代的 Agent（ReAct、反思修正） | LangGraph |
| 多 Agent 协作、需要暂停等待人工审批 | LangGraph |

```python
from langgraph.graph import StateGraph, END

graph = StateGraph(AgentState)
graph.add_node("agent", call_model)      # LLM 决策节点
graph.add_node("tools", execute_tools)   # 工具执行节点
graph.add_conditional_edges("agent", should_continue,
                            {"continue": "tools", "end": END})
graph.add_edge("tools", "agent")         # 形成 ReAct 循环
app = graph.compile()
```
:::

## 如何管理 Agent 的上下文窗口，避免长任务中上下文爆炸？ <Badge type="danger" text="高频" />

::: details 参考答案
长任务中对话历史 + 工具返回结果会迅速撑满上下文窗口，导致成本上升、注意力稀释（Context Rot）。常用策略：

**1. 压缩（Compaction/Summarization）**
- 达到阈值（如窗口的 70%）时，将较早的对话历史摘要压缩，保留关键决策与结论；
- 注意保留"任务目标、已完成步骤、当前状态"三要素，避免摘要丢失关键约束。

**2. 裁剪与选择性保留**
- 滑动窗口：只保留最近 N 轮；
- 工具结果瘦身：大结果（如整页 HTML）先做抽取/截断再入上下文，或只保留引用句柄。

**3. 外部化记忆（Offloading）**
- 中间产物写入文件/数据库，上下文中只保留路径或摘要，需要时再读回；
- 这正是"Agent 写 TODO 文件、阶段性笔记"模式的本质。

**4. 子 Agent 隔离**
- 将搜索、分析等高 Token 消耗的子任务派给子 Agent，子 Agent 用独立上下文完成后只返回精炼结论。

**5. 检索式注入（RAG over History）**
- 全部历史入向量库，每轮只检索与当前步骤相关的片段注入。

**面试加分点**：提及 KV Cache 友好性——系统提示与工具定义放前缀且保持稳定、只做追加不改历史，可显著提高缓存命中率降低成本。
:::

## 什么是 Prompt Engineering 中的少样本提示（Few-shot）和思维链（CoT）？ <Badge type="tip" text="基础" />

::: details 参考答案
**Few-shot Prompting（少样本提示）**：
- 在提示词中提供若干"输入 → 输出"示例，让模型通过**上下文学习（In-Context Learning）**模仿格式与逻辑；
- 适用：输出格式要求严格（如特定 JSON 结构）、任务边界模糊需要示例定义的场景；
- 注意：示例的**多样性与代表性**比数量更重要，示例顺序也会影响效果。

**Chain-of-Thought（思维链）**：
- 引导模型在给出最终答案前**先输出推理步骤**（"Let's think step by step" 或提供带推理过程的示例）；
- 对数学、逻辑推理、多步分析类任务提升显著；
- 变体：
  - **Zero-shot CoT**：仅加一句"一步步思考"；
  - **Self-Consistency**：多次采样 CoT 路径，投票取多数答案；
  - **Tree of Thoughts**：将推理扩展为树状搜索，支持回溯。

**面试加分点**：指出对 o1/R1 等**推理模型**（Reasoning Models），显式 CoT 提示可能是多余甚至有害的——模型内部已进行长链推理，提示词应只描述任务与约束。
:::

## Agent 项目如何做可观测性（Observability）？ <Badge type="warning" text="进阶" />

::: details 参考答案
Agent 的非确定性使可观测性成为生产落地的刚需，核心是**全链路追踪（Tracing）**：

**需要采集的数据**：
1. **Trace/Span 层级**：一次任务 = 一条 Trace；每次 LLM 调用、工具执行、检索 = 一个 Span；
2. **LLM 调用详情**：完整的输入 Prompt、输出、模型名、Token 用量、延迟、finish_reason；
3. **工具调用详情**：函数名、入参、返回值、异常；
4. **业务指标**：任务成功率、人工接管率、用户反馈（点赞/点踩）。

**主流工具**：
- **LangSmith**：LangChain 官方，与 LangGraph 深度集成；
- **Langfuse**：开源可自托管，支持任意框架；
- **OpenTelemetry GenAI 语义约定**：标准化趋势，便于接入现有 APM 体系。

**实践要点**：
- 对 Prompt 中的敏感数据（PII）做脱敏后再上报；
- 基于 Trace 数据构建评估闭环：线上 badcase → 标注 → 回归评测集；
- 设置成本告警：单任务 Token 超阈值、循环次数异常时告警。
:::

## 设计一个"智能客服 Agent"，你会如何架构？ <Badge type="danger" text="系统设计" />

::: details 参考答案
可以按"分层 + 路由"的思路作答：

**1. 接入层**
- 多渠道统一接入（网页、App、微信），会话管理与用户身份识别。

**2. 意图理解与路由层**
- 轻量分类器（或小模型）做一级意图识别：闲聊 / 知识问答 / 业务办理 / 投诉升级；
- 简单高频问题走 FAQ 缓存直接返回（省成本、低延迟）；
- 复杂问题路由到对应处理管道。

**3. 核心处理层**
- **知识问答**：RAG 管道（混合检索 + 重排序），知识库覆盖产品文档、政策条款；
- **业务办理**：Function Calling 调用订单查询、退款申请等内部 API，涉及资金操作强制二次确认；
- **多轮状态管理**：LangGraph 状态机维护槽位填充（如退款需要订单号 + 原因）。

**4. 安全与兜底层**
- 输入侧：提示词注入检测、敏感词过滤；
- 输出侧：合规审核（不承诺、不辱骂）、PII 脱敏；
- **人工升级机制**：意图不明确连续 2 轮 / 用户情绪负面 / 高风险操作 → 转人工，并携带完整上下文摘要。

**5. 评估与迭代层**
- 全链路 Tracing + 会话满意度采集；
- badcase 回流评测集，每次 Prompt/模型变更跑回归评估。

**面试加分点**：主动讨论 trade-off——如"为什么不让一个大而全的 Agent 处理所有事"（可控性、成本、故障隔离），以及降级方案（LLM 服务不可用时回退到规则引擎 + FAQ）。
:::

## 如何控制 Agent 的调用成本？ <Badge type="warning" text="进阶" />

::: details 参考答案
成本控制可以从五个方向入手：

**1. 模型分级（Model Routing）**
- 简单任务（分类、抽取、改写）用小模型，复杂推理用大模型；
- 典型架构：小模型做路由器/预处理，大模型只处理真正困难的请求。

**2. 缓存**
- **Prompt Caching**：系统提示、工具定义、少样本示例等稳定前缀命中厂商的前缀缓存（可省 50%~90% 输入费用）；
- **语义缓存**：相似问题直接返回历史答案（Embedding 相似度判断）。

**3. 上下文瘦身**
- 精简系统提示与工具描述；
- 工具返回结果压缩后再入上下文；
- 历史对话摘要化（见上下文管理题）。

**4. 流程优化**
- 限制最大迭代轮数，检测并打断无效循环；
- 能一次批量完成的操作不拆成多轮（如并行工具调用）；
- 输出限长：`max_tokens` 按需设置，要求模型简洁作答。

**5. 监控与治理**
- 按用户/任务维度设 Token 预算与熔断；
- Tracing 面板定位 Token 消耗大户（通常是巨型工具返回或失控循环）。
:::
