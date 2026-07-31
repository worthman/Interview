# Agent 基础概念

## 什么是 AI Agent？它与普通的 LLM 应用有什么区别？ <Badge type="tip" text="基础" />

::: details 参考答案
**AI Agent（智能体）** 是一种能够感知环境、自主规划并采取行动以达成目标的智能系统。以 LLM 为"大脑"的 Agent 通常包含四大核心组件：

1. **规划（Planning）**：任务分解、子目标设定、自我反思与修正；
2. **记忆（Memory）**：短期记忆（上下文窗口）+ 长期记忆（向量数据库等外部存储）；
3. **工具使用（Tool Use)**：调用搜索引擎、代码解释器、API 等外部能力；
4. **行动（Action）**：根据规划执行具体操作并观察结果。

**与普通 LLM 应用的核心区别**：

| 维度 | 普通 LLM 应用（如 Chatbot） | AI Agent |
| --- | --- | --- |
| 交互模式 | 单轮/多轮问答，被动响应 | 自主循环：规划 → 行动 → 观察 → 修正 |
| 能力边界 | 仅限模型内部知识 | 可调用外部工具扩展能力 |
| 任务复杂度 | 单步任务 | 多步骤、长链路复杂任务 |
| 自主性 | 无 | 可自主决策下一步行动 |
:::

## 请解释 ReAct 模式的工作原理 <Badge type="warning" text="进阶" />

::: details 参考答案
**ReAct（Reasoning + Acting）** 是最经典的 Agent 推理范式，由论文《ReAct: Synergizing Reasoning and Acting in Language Models》提出。

其核心是让 LLM 交替进行**推理（Thought）**和**行动（Action）**，形成闭环：

```text
Thought 1: 用户问"北京今天适合跑步吗"，我需要先查询北京今天的天气。
Action 1: search_weather(city="北京")
Observation 1: 北京今日晴，气温 18~26°C，空气质量优（AQI 45）。
Thought 2: 天气晴朗、温度适宜、空气质量优，适合户外跑步，可以给出结论了。
Final Answer: 今天北京天气晴朗，气温 18~26°C，空气质量优，非常适合跑步！
```

**关键优势**：
- 推理过程可解释、可追踪，便于调试；
- 通过 Observation 引入外部真实信息，显著减少幻觉；
- 出错时可以在下一轮 Thought 中自我修正。

**局限性**：
- 每一步都要调用一次 LLM，多步任务延迟和 Token 成本高；
- 容易陷入循环（反复执行相似动作），工程上需要设置最大迭代次数与循环检测。
:::

## Agent 的记忆机制是如何设计的？短期记忆和长期记忆有什么区别？ <Badge type="warning" text="进阶" />

::: details 参考答案
**短期记忆（Short-term Memory）**：
- 本质是 LLM 的**上下文窗口**（In-Context），保存当前会话的对话历史与中间推理结果；
- 受上下文长度限制，常用管理策略：滑动窗口截断、历史摘要压缩（Summarization）、重要性筛选。

**长期记忆（Long-term Memory）**：
- 存储在**外部系统**中，跨会话持久化；
- 常见实现：向量数据库（语义检索）、知识图谱（结构化关系）、传统数据库（用户画像/偏好）；
- 使用时通过检索（Retrieval）将相关记忆注入当前上下文。

**工程实践中的典型架构**：

```text
用户输入
  │
  ▼
记忆检索 ──→ 向量库（历史对话/用户偏好/领域知识）
  │
  ▼
Prompt 组装（系统提示 + 检索到的长期记忆 + 短期对话历史 + 当前输入）
  │
  ▼
LLM 推理 ──→ 回复用户
  │
  ▼
记忆写入（重要信息摘要后存入向量库）
```

**面试加分点**：提及记忆的"遗忘"与"更新"机制——如基于时间衰减的权重、记忆去重与冲突消解（新旧信息矛盾时以最新验证信息为准）。
:::

## 什么是 Function Calling（工具调用）？其完整流程是怎样的？ <Badge type="tip" text="基础" />

::: details 参考答案
**Function Calling** 是让 LLM 以结构化方式调用外部函数/API 的机制。模型本身**不执行**函数，只负责决策"调用哪个函数、传什么参数"。

**完整流程**（以 OpenAI 风格 API 为例）：

1. **注册工具**：开发者在请求中以 JSON Schema 声明可用函数（名称、描述、参数结构）；
2. **模型决策**：LLM 分析用户意图，若需调用工具则返回 `tool_calls`（含函数名与 JSON 参数）；
3. **应用执行**：应用侧解析参数、执行实际函数（查数据库、调 API 等）；
4. **结果回传**：将函数执行结果作为 `tool` 角色消息追加到对话中；
5. **生成回复**：LLM 基于工具结果生成最终自然语言回答。

```python
tools = [{
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "查询指定城市的实时天气",
        "parameters": {
            "type": "object",
            "properties": {
                "city": {"type": "string", "description": "城市名称"}
            },
            "required": ["city"]
        }
    }
}]
```

**常见追问**：
- *如何处理模型生成的非法参数？* → 用 JSON Schema 校验 + 失败重试（把报错信息回传给模型让其修正）；
- *多个工具如何选择？* → 依赖高质量的函数 description；工具过多时可先做工具检索（Tool RAG）再注入候选子集。
:::

## 什么是 MCP（Model Context Protocol）？它解决了什么问题？ <Badge type="danger" text="高频热点" />

::: details 参考答案
**MCP（Model Context Protocol）** 是 Anthropic 于 2024 年底开源的标准协议，用于规范 LLM 应用与外部数据源/工具之间的连接方式，被称为"AI 应用的 USB-C 接口"。

**解决的核心问题——M×N 集成难题**：
- 传统方式：M 个 AI 应用 × N 个工具/数据源 = M×N 套定制集成代码；
- MCP 方式：工具方实现一次 MCP Server，应用方实现一次 MCP Client，即可互通，集成成本降为 M+N。

**核心架构**：

| 角色 | 职责 |
| --- | --- |
| MCP Host | 宿主应用（如 Claude Desktop、IDE） |
| MCP Client | 宿主内的协议客户端，与 Server 一对一连接 |
| MCP Server | 暴露能力的服务端，提供 Tools / Resources / Prompts 三类原语 |

**三类核心原语**：
- **Tools**：可执行的函数（模型驱动调用）；
- **Resources**：可读取的数据/文件（应用驱动）；
- **Prompts**：可复用的提示词模板（用户驱动）。

传输层支持 stdio（本地进程）与 Streamable HTTP（远程服务）。
:::

## 多 Agent 系统（Multi-Agent）有哪些常见的协作模式？ <Badge type="danger" text="高频热点" />

::: details 参考答案
常见协作模式有四种：

1. **顺序流水线（Sequential / Pipeline）**
   - Agent 依次处理并传递结果，如：需求分析 Agent → 编码 Agent → 测试 Agent；
   - 简单可控，但缺乏灵活性。

2. **主管-工作者模式（Supervisor / Orchestrator-Workers）**
   - 一个 Supervisor Agent 负责任务拆解与路由，多个专职 Worker Agent 执行子任务；
   - 最常用的模式，LangGraph 官方推荐；关键在于 Supervisor 的路由决策质量。

3. **层级模式（Hierarchical）**
   - Supervisor 之上再套 Supervisor，形成树状组织，适合超复杂任务；
   - 层级过深会放大误差与延迟。

4. **群体讨论/辩论模式（Group Chat / Debate）**
   - 多个 Agent 平等发言、互相批判（如 AutoGen 的 GroupChat）；
   - 通过辩论提升答案质量，但 Token 消耗大、收敛难控制。

**面试加分点**：
- 指出多 Agent 并非银弹——通信开销、错误传播、状态一致性都是代价，简单任务用单 Agent + 好的工具集往往更优（Anthropic《Building Effective Agents》的核心观点）；
- 提及上下文隔离的价值：每个子 Agent 拥有独立上下文窗口，可避免单一上下文被撑爆。
:::

## 如何评估一个 Agent 系统的效果？ <Badge type="warning" text="进阶" />

::: details 参考答案
Agent 评估（Agent Evals）是工程落地的关键环节，可从四个层面展开：

**1. 端到端任务成功率（End-to-End）**
- 指标：任务完成率、正确率；
- 方法：构建带标准答案的评测集（Golden Dataset），自动比对或 LLM-as-a-Judge 打分。

**2. 单步/组件级评估（Step-wise）**
- 工具选择准确率：是否调用了正确的工具、参数是否合法；
- 路由准确率（多 Agent 场景）：任务是否分派给了正确的 Agent；
- RAG 组件：检索召回率、上下文相关性。

**3. 轨迹评估（Trajectory）**
- 对比 Agent 实际执行路径与理想路径（精确匹配 / 前缀匹配 / 包含关系）；
- 检测无效循环、冗余步骤。

**4. 运营指标**
- 延迟（P50/P99）、单任务 Token 成本、工具调用失败率、人工接管率。

**常用工具**：LangSmith、Langfuse、OpenAI Evals、DeepEval。

**面试加分点**：强调"评测集要来自真实失败案例的持续回流"——线上 badcase 沉淀为回归测试用例，形成评估飞轮。
:::

## Agent 安全有哪些常见风险？如何设计护栏（Guardrails）？ <Badge type="warning" text="进阶" />

::: details 参考答案
**常见风险**：

1. **提示词注入（Prompt Injection）**：恶意输入（含网页/文档中的间接注入）操纵 Agent 执行非预期操作；
2. **工具滥用**：Agent 被诱导调用危险工具（删除文件、转账、发送邮件）；
3. **数据泄露**：系统提示词、用户隐私、API 密钥被套取；
4. **过度自主**：Agent 在无人监督下执行不可逆操作。

**护栏设计（分层防御）**：

| 层级 | 措施 |
| --- | --- |
| 输入层 | 注入检测模型、输入格式校验、内容审核 |
| 提示层 | 明确权限边界的系统提示、外部内容与指令隔离（标记不可信来源） |
| 工具层 | 最小权限原则、危险操作白名单/沙箱执行、参数校验 |
| 执行层 | 高风险操作强制人工确认（Human-in-the-Loop）、最大迭代次数限制 |
| 输出层 | 敏感信息过滤（PII/密钥扫描）、输出内容审核 |

**面试加分点**：提及"间接提示词注入"是 Agent 特有的攻击面——Agent 读取的网页、邮件、文档都可能藏有恶意指令，因此**凡是来自外部的内容都应视为数据而非指令**。
:::
