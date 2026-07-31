# 大模型技术之 LangChain <Badge type="tip" text="LangChain" /> <Badge type="info" text="框架学习" /> <Badge type="warning" text="讲义 V1.0.2" />

::: info 文档说明
本页整理自《尚硅谷大模型技术之 LangChain》课程讲义（V1.0.2，作者：尚硅谷研究院），已转换为网页格式供**在线预览**。推荐配合 [大模型技术之 LangGraph](/ai-agent/langgraph-notes) 与 [学习资料推荐](/ai-agent/resources) 一起学习。
:::

## 1. LangChain 概述

### 1.1 什么是 LangChain

LangChain 是一个用于构建大语言模型（LLM）应用的**开源编排框架**，它把 LLM 应用开发中的常见环节抽象为标准化、可组合的组件：

- **Model I/O**：统一各家大模型的调用接口（提示词输入 → 模型调用 → 输出解析）
- **Retrieval**：文档加载、切分、向量化、存储与检索，支撑 RAG 应用
- **Chains**：把多个组件按声明式语法（LCEL）串联为可复用的调用链
- **Agents**：让 LLM 自主决策调用哪些工具来完成任务
- **Memory**：管理多轮对话的上下文记忆

核心价值：**屏蔽不同模型厂商的接口差异，用统一的抽象快速搭建 LLM 应用**，避免为每个模型编写重复的胶水代码。

- GitHub 地址：<https://github.com/langchain-ai/langchain>
- 官方文档：<https://docs.langchain.com/oss/python/langchain/overview>

### 1.2 LangChain 生态

| 组件 | 定位 |
| --- | --- |
| `langchain-core` | 核心抽象（Runnable、消息、提示词模板等） |
| `langchain` | 链、Agent、检索策略等高层封装 |
| `langchain-community` / `langchain-openai` 等 | 各家模型与第三方服务的集成包 |
| LangGraph | 低级编排框架，构建有状态多智能体工作流 |
| LangSmith | 调试、测试、评估与监控平台 |
| LangServe | 把链部署为 REST API |

### 1.3 环境安装

```bash
# 创建环境
conda create -n langchain python==3.12
conda activate langchain

# 安装 LangChain 及常用集成包
pip install -U langchain langchain-openai langchain-community

# 确认成功
pip show langchain
```

## 2. Model I/O

Model I/O 是 LangChain 最基础的模块，覆盖"提示词构造 → 模型调用 → 输出解析"完整流程。

### 2.1 模型调用

LangChain 把模型分为两类：

- **Chat Models（聊天模型）**：以消息列表为输入输出，是当前主流（如 GPT-4、Qwen、DeepSeek）
- **LLMs（文本补全模型）**：纯文本进、纯文本出，逐渐被聊天模型取代

推荐使用 `init_chat_model` 统一初始化各家模型：

::: code-group

```python [init_chat_model（推荐）]
"""通过 init_chat_model 统一初始化模型，切换厂商只需改参数"""
import os
from langchain.chat_models import init_chat_model

# OpenAI 兼容接口（以 DashScope 上的 Qwen 为例）
model = init_chat_model(
    model="qwen-plus",
    model_provider="openai",
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",
    api_key=os.getenv("DASHSCOPE_API_KEY"),
)

response = model.invoke("你好，用一句话介绍你自己")
print(response.content)
```

```python [ChatOpenAI 直接实例化]
"""直接实例化具体厂商的模型类"""
import os
from langchain_openai import ChatOpenAI

model = ChatOpenAI(
    model="qwen-plus",
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",
    api_key=os.getenv("DASHSCOPE_API_KEY"),
    temperature=0.7,
)

response = model.invoke("你好")
print(response.content)
```

:::

**常用调用方式**：

```python
# 同步调用
model.invoke("讲个笑话")

# 批量调用
model.batch(["问题1", "问题2"])

# 流式调用（打字机效果）
for chunk in model.stream("写一首关于春天的诗"):
    print(chunk.content, end="", flush=True)

# 异步调用
await model.ainvoke("讲个笑话")
```

### 2.2 消息（Messages）

聊天模型的输入输出都是**消息**，常用类型：

| 消息类型 | 角色 | 说明 |
| --- | --- | --- |
| `SystemMessage` | system | 系统指令，设定模型的角色与行为 |
| `HumanMessage` | user | 用户输入 |
| `AIMessage` | assistant | 模型回复（可能包含工具调用请求） |
| `ToolMessage` | tool | 工具执行结果，回传给模型 |

```python
from langchain_core.messages import SystemMessage, HumanMessage

messages = [
    SystemMessage(content="你是一位资深 Python 面试官，回答要简洁专业"),
    HumanMessage(content="解释一下 GIL 是什么"),
]
response = model.invoke(messages)
print(response.content)
```

### 2.3 提示词模板（Prompt Templates）

提示词模板把"固定的指令结构"与"动态的变量"分离，实现提示词的复用：

::: code-group

```python [PromptTemplate]
"""字符串提示词模板"""
from langchain_core.prompts import PromptTemplate

prompt = PromptTemplate.from_template(
    "请把下面这句话翻译成{language}：{text}"
)
print(prompt.invoke({"language": "英语", "text": "我爱编程"}))
# text='请把下面这句话翻译成英语：我爱编程'
```

```python [ChatPromptTemplate]
"""聊天提示词模板：按角色组织"""
from langchain_core.prompts import ChatPromptTemplate

prompt = ChatPromptTemplate.from_messages([
    ("system", "你是一位{domain}领域的专家"),
    ("user", "{question}"),
])
messages = prompt.invoke({"domain": "机器学习", "question": "什么是过拟合？"})
print(messages)
```

```python [MessagesPlaceholder]
"""占位符：把整段历史消息插入模板"""
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import HumanMessage, AIMessage

prompt = ChatPromptTemplate.from_messages([
    ("system", "你是一个乐于助人的助手"),
    MessagesPlaceholder(variable_name="history"),
    ("user", "{question}"),
])
messages = prompt.invoke({
    "history": [HumanMessage("我叫张三"), AIMessage("你好张三！")],
    "question": "我叫什么名字？",
})
```

:::

### 2.4 输出解析器（Output Parsers）

模型输出的是自然语言文本，输出解析器负责把它转换为程序可用的结构化数据：

::: code-group

```python [StrOutputParser]
"""最常用：把 AIMessage 提取为纯字符串"""
from langchain_core.output_parsers import StrOutputParser

chain = prompt | model | StrOutputParser()
text = chain.invoke({"question": "你好"})   # 直接得到 str
```

```python [JsonOutputParser]
"""解析模型输出的 JSON 文本为 Python 字典"""
from langchain_core.output_parsers import JsonOutputParser

parser = JsonOutputParser()
prompt = PromptTemplate.from_template(
    "列出3个{topic}相关的术语。{format_instructions}",
    partial_variables={"format_instructions": parser.get_format_instructions()},
)
chain = prompt | model | parser
result = chain.invoke({"topic": "机器学习"})   # dict / list
```

:::

### 2.5 结构化输出（Structured Outputs）

比输出解析器更可靠的方式是 `with_structured_output`，直接让模型按 Pydantic 模型返回结构化对象：

```python
"""结构化输出：模型直接返回 Pydantic 对象"""
from pydantic import BaseModel, Field

class Person(BaseModel):
    """人物信息"""
    name: str = Field(description="姓名")
    age: int = Field(description="年龄")
    skills: list[str] = Field(description="技能列表")

structured_model = model.with_structured_output(Person)
person = structured_model.invoke("张三今年28岁，会Python和Go")
print(person)          # Person(name='张三', age=28, skills=['Python', 'Go'])
print(person.name)     # 类型安全地访问字段
```

## 3. Runnable 与 LCEL

### 3.1 Runnable 接口

LangChain 的所有核心组件（模型、提示词模板、解析器、检索器）都实现了统一的 **Runnable** 接口，因此拥有一致的调用方法：

| 方法 | 说明 |
| --- | --- |
| `invoke` / `ainvoke` | 单个输入 → 单个输出 |
| `batch` / `abatch` | 批量输入并行处理 |
| `stream` / `astream` | 流式输出 |

### 3.2 LCEL 表达式语言

LCEL（LangChain Expression Language）使用管道操作符 `|` 把 Runnable 组件声明式地串联为链，前一个组件的输出自动成为后一个组件的输入：

```python
"""LCEL 基础链：提示词 → 模型 → 解析器"""
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

prompt = ChatPromptTemplate.from_template("用一句话解释：{concept}")
chain = prompt | model | StrOutputParser()

print(chain.invoke({"concept": "量子纠缠"}))

# 链本身也是 Runnable，同样支持 batch / stream
for chunk in chain.stream({"concept": "黑洞"}):
    print(chunk, end="", flush=True)
```

**常用组合原语**：

::: code-group

```python [RunnablePassthrough]
"""透传输入，常用于 RAG 中保留原始问题"""
from langchain_core.runnables import RunnablePassthrough

chain = {
    "context": retriever,                 # 检索相关文档
    "question": RunnablePassthrough(),    # 原样传递用户问题
} | prompt | model
```

```python [RunnableLambda]
"""把任意 Python 函数包装为 Runnable"""
from langchain_core.runnables import RunnableLambda

to_upper = RunnableLambda(lambda x: x.upper())
chain = model | StrOutputParser() | to_upper
```

```python [RunnableParallel]
"""并行执行多个分支，结果合并为字典"""
from langchain_core.runnables import RunnableParallel

parallel = RunnableParallel(
    joke=joke_chain,
    poem=poem_chain,
)
result = parallel.invoke({"topic": "程序员"})
# {'joke': '...', 'poem': '...'}
```

:::

::: tip LCEL 的适用边界
LCEL 适合**线性、无环**的处理流程。当应用需要循环、条件分支、状态持久化、人机协作时，应改用 [LangGraph](/ai-agent/langgraph-notes) 进行图编排。
:::

## 4. RAG 检索增强生成

RAG（Retrieval-Augmented Generation）通过"先检索相关资料、再让模型基于资料回答"来缓解幻觉、引入私有知识。完整链路：**文档加载 → 切分 → 向量化 → 存储 → 检索 → 生成**。

### 4.1 文档加载（Document Loaders）

```python
# 按文件类型选择加载器（部分需要额外依赖）
from langchain_community.document_loaders import (
    TextLoader,          # 纯文本
    PyPDFLoader,         # PDF（pip install pypdf）
    CSVLoader,           # CSV
    WebBaseLoader,       # 网页（pip install beautifulsoup4）
)

loader = PyPDFLoader("知识库文档.pdf")
docs = loader.load()
print(f"加载了 {len(docs)} 页，第一页内容预览：{docs[0].page_content[:100]}")
```

### 4.2 文档切分（Text Splitters）

长文档必须切分为适合检索的片段，最常用的是**递归字符切分器**：

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,      # 每块最大字符数
    chunk_overlap=50,    # 相邻块重叠字符数，避免语义被硬切断
)
chunks = splitter.split_documents(docs)
print(f"切分为 {len(chunks)} 个片段")
```

### 4.3 嵌入模型与向量存储

::: details 演示：嵌入 + Milvus 向量库 + 相似度检索（点击展开代码）

```python
"""RAG 演示 - 文本向量化并存入 Milvus，执行相似度检索"""
import os
from langchain_openai import OpenAIEmbeddings
from langchain_milvus import Milvus   # pip install langchain-milvus

# 1、初始化嵌入模型（以 DashScope 的 text-embedding-v3 为例）
embeddings = OpenAIEmbeddings(
    model="text-embedding-v3",
    base_url="https://dashscope.aliyuncs.com/compatible-mode/v1",
    api_key=os.getenv("DASHSCOPE_API_KEY"),
)

# 2、把切分后的文档写入 Milvus 向量库
vector_store = Milvus.from_documents(
    documents=chunks,
    embedding=embeddings,
    connection_args={"uri": "http://localhost:19530"},
    collection_name="knowledge_base",
)

# 3、相似度检索：返回与问题最相关的 K 个片段
results = vector_store.similarity_search("什么是检索增强生成？", k=3)
for doc in results:
    print(doc.page_content[:80], "\n---")

# 4、转换为 Retriever（Runnable 接口，可直接接入 LCEL 链）
retriever = vector_store.as_retriever(search_kwargs={"k": 3})
```

:::

### 4.4 检索与生成

把检索器接入 LCEL 链，构成完整的 RAG 问答：

::: details 演示：完整 RAG 问答链（点击展开代码）

```python
"""RAG 演示 - 检索 + 生成完整问答链"""
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough

# RAG 提示词：要求模型仅基于检索到的上下文回答
prompt = ChatPromptTemplate.from_template(
    """请仅根据以下上下文回答问题，如果上下文中没有答案就说不知道。

上下文：
{context}

问题：{question}"""
)

def format_docs(docs):
    """把检索到的文档列表拼接为字符串"""
    return "\n\n".join(doc.page_content for doc in docs)

rag_chain = (
    {"context": retriever | format_docs, "question": RunnablePassthrough()}
    | prompt
    | model
    | StrOutputParser()
)

answer = rag_chain.invoke("什么是检索增强生成？")
print(answer)
```

:::

## 5. Agents 与 Tools

### 5.1 工具（Tools）

工具是给 LLM 使用的函数，用 `@tool` 装饰器定义。**函数名、docstring、参数类型注解**都会作为工具描述提供给模型，直接影响模型能否正确选用工具：

```python
from langchain_core.tools import tool

@tool
def get_weather(city: str) -> str:
    """查询指定城市的当前天气"""
    # 实际应用中这里调用天气 API
    return f"{city}今天晴，气温 25℃"

@tool
def calculate(expression: str) -> str:
    """计算数学表达式，例如 '2 + 3 * 4'"""
    return str(eval(expression))   # 仅演示，生产环境勿用 eval

# 工具的关键属性
print(get_weather.name)          # get_weather
print(get_weather.description)   # 查询指定城市的当前天气
print(get_weather.args)          # {'city': {...}}
```

模型通过 `bind_tools` 绑定工具后即可产生**工具调用请求**（但不会真正执行）：

```python
model_with_tools = model.bind_tools([get_weather, calculate])
response = model_with_tools.invoke("北京今天天气怎么样？")
print(response.tool_calls)
# [{'name': 'get_weather', 'args': {'city': '北京'}, 'id': '...'}]
```

### 5.2 创建 Agent

Agent 在"模型决定调用工具 → 执行工具 → 结果回传模型"之间自动循环，直到模型给出最终答案。推荐使用 `create_agent`（基于 LangGraph 实现）：

::: details 演示：create_agent 构建工具调用智能体（点击展开代码）

```python
"""Agent 演示 - create_agent 自动完成工具调用循环"""
from langchain.agents import create_agent

agent = create_agent(
    model=model,
    tools=[get_weather, calculate],
    system_prompt="你是一个乐于助人的助手，优先使用工具回答问题",
)

# Agent 内部自动循环：模型请求工具 → 执行 → 结果回传 → 模型总结
result = agent.invoke({
    "messages": [{"role": "user", "content": "北京天气怎么样？另外帮我算一下 23 * 47"}]
})

# 打印完整消息轨迹：Human → AI(tool_calls) → Tool → AI(最终回答)
for message in result["messages"]:
    message.pretty_print()
```

:::

**Agent 执行流程**：

1. 用户问题进入，模型分析是否需要工具
2. 需要 → 模型输出 `tool_calls`，框架执行对应工具
3. 工具结果以 `ToolMessage` 回传给模型
4. 模型继续判断：还需要工具则回到第 2 步，否则输出最终回答

### 5.3 流式输出 Agent 过程

```python
# 流式观察 Agent 每一步动作（工具调用、工具结果、最终回答）
for chunk in agent.stream(
    {"messages": [{"role": "user", "content": "上海天气如何？"}]},
    stream_mode="updates",
):
    print(chunk)
```

::: info 讲义范围说明
原讲义在 Agent 流式输出章节之后还包含更多实战内容，本页整理至此。构建更复杂的有状态多智能体应用，请继续学习 [大模型技术之 LangGraph](/ai-agent/langgraph-notes)。
:::
