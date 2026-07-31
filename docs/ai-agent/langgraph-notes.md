# 大模型技术之 LangGraph <Badge type="tip" text="LangGraph" /> <Badge type="info" text="框架学习" /> <Badge type="warning" text="讲义 V1.0.3" />

::: info 文档说明
本页整理自《尚硅谷大模型技术之 LangGraph》课程讲义（V1.0.3，作者：尚硅谷研究院），已转换为网页格式供**在线预览**。推荐配合 [Agent 框架与工程实践](/ai-agent/frameworks) 与 [学习资料推荐](/ai-agent/resources) 一起学习。
:::

## 1. LangGraph 概述

### 1.1 什么是 LangGraph

LangGraph 是一个**低级编排框架**（可以直接掌控系统行为的原子级组件）和运行时环境，用于构建、管理和部署长期运行的有状态智能体（Agents）。核心理念是将 Agent 工作流建模为**图（Graph）**，其中：

- **节点（Nodes）**：代表计算单元，可以是 LLM 调用、工具执行或任何自定义逻辑
- **边（Edges）**：定义节点之间的转换逻辑，决定执行流程
- **状态（State）**：在整个图执行过程中共享和传递的数据

LangGraph 提供了构建生产级智能体应用的核心能力：

- **持久化执行**：构建能够从故障中恢复并长时间运行的智能体
- **人机协作**：在任何时刻检查和修改智能体状态
- **记忆管理**：支持短期工作记忆和跨会话的长期记忆
- **流式处理**：专为流式工作流设计
- **生产级部署**：为有状态、长期运行的工作流提供可扩展的基础设施

LangGraph 可独立使用，也可与 LangChain、LangSmith 无缝集成。与 LangChain 的高级抽象不同，它提供了更细粒度的控制，让开发者能够精确控制智能体的执行流程，适合需要定制化编排的复杂应用场景。

- GitHub 地址：<https://github.com/langchain-ai/langgraph>
- 官方文档：<https://docs.langchain.com/oss/python/langgraph/overview>

### 1.2 为什么需要 LangGraph

随着应用复杂度的提升，传统的 Agent 框架往往面临着状态管理混乱、执行流程不可控、错误恢复困难等挑战。大语言模型的使用不仅仅是作为执行工具，而更多作为**推理引擎**的需求在日益增长。这种转变带来的是更多的重复（循环）和复杂条件的交互需求，这就导致基于 LCEL（LangChain Expression Language）的线性序列构建方式在构建更复杂、更智能的系统时显示出了明显的局限性。

LangGraph 作为 LangChain 团队推出的新一代 Agent 框架，通过引入**图计算模型**和**状态机**理念，为构建生产级 AI Agent 提供了全新的解决方案。

### 1.3 LangGraph 使用场景

- 复杂的多智能体系统
- 需要长期记忆的应用
- 需要人工审核的工作流
- 后台处理任务和实时交互
- 需要精细控制的定制化智能体编排

### 1.4 与 LangChain 的区别

| 特性 | LangGraph | LangChain |
| --- | --- | --- |
| 抽象级别 | 低级，提供细粒度控制 | 高级，提供开箱即用的链 |
| 状态管理 | 内置状态机和检查点 | 需要自行管理状态 |
| 执行模型 | 基于图的并行执行 | 线性链式执行 |
| 持久化 | 原生支持 | 需要额外实现 |
| 适用场景 | 复杂、有状态的工作流 | 简单的链式调用 |

### 1.5 LangGraph 架构设计

**Pregel 架构**：LangGraph 的运行时基于 Google 的 Pregel 算法，这是一种用于大规模并行图计算的模型。执行过程分为三个阶段：

1. **Plan（规划）**：确定本轮要执行的节点
2. **Execution（执行）**：并行执行所有选中的节点
3. **Update（更新）**：将节点输出更新到通道（channels）

每个执行轮次称为一个"超步（super-step）"，系统会持续迭代直到没有节点需要执行。

- **Actors（PregelNode）**：订阅通道、读取和写入数据的节点，实现 LangChain 的 Runnable 接口。
- **Channels（通道）**：用于 actors 之间通信，包括：
  - `LastValue`：存储最后发送的值
  - `Topic`：可配置的发布-订阅主题
  - `BinaryOperatorAggregate`：用于聚合操作

## 2. 快速入门

### 2.1 环境安装

```bash
# 创建环境
conda create -n langgraph python==3.12
conda activate langgraph

# 执行安装
pip install -U langgraph

# 确认成功
pip show langgraph
```

### 2.2 简单示例

```python
from langgraph.graph import StateGraph, MessagesState, START, END

# 1、定义节点函数
def mock_llm(state: MessagesState):
    """ 模拟调用LLM """
    return {"messages": [{"role": "ai", "content": "hello world"}]}

# 2、定义图
graph = StateGraph(MessagesState)

# 3、添加节点和边
graph.add_node(mock_llm)
graph.add_edge(START, "mock_llm")
graph.add_edge("mock_llm", END)

# 4、编译图
graph = graph.compile()

# 5、调用图
response = graph.invoke({"messages": [{"role": "user", "content": "hi!"}]})
print(response)
```

## 3. Graph API

从核心来看，LangGraph 将智能体工作流建模为图。你可以使用三个关键组件来定义智能体的行为：

- **State**：一种共享数据结构，用于表示应用程序的当前快照。
- **Nodes**：对智能体逻辑进行编码的函数。它们接收当前状态作为输入，执行一些计算或副作用，并返回更新后的状态。
- **Edges**：根据当前状态确定下一个要执行的 Node 的函数。它们可以是条件分支或固定转换。

节点执行工作，边指示下一步该做什么。`StateGraph` 类是要使用的主要图类，它由用户定义的 State 对象进行参数化。要构建图，首先需要定义状态，然后添加节点和边，接着进行编译。

### 3.1 State

定义图时，首先要做的是定义图的 State。State 由图的 schema 以及 **reducer 函数**组成，其中 reducer 函数指定了如何对状态进行更新。State 的 schema 将作为图中所有 Nodes 和 Edges 的输入模式，它可以是 `TypedDict` 或 Pydantic 模型。

#### 3.1.1 Schema

指定图的架构的主要方式是使用 `TypedDict`。如果想在状态中提供默认值，请使用 `dataclass`。

LangGraph 中 `state_schema`、`input_schema` 和 `output_schema` 这三个概念是用于管理图状态的不同方面：

- **state_schema**：图的完整内部状态，包含了所有节点可能读写的字段，必须指定，不能为空。是图的"全局状态空间"，所有节点都可以访问和写入这个 schema 中的任何字段。
- **input_schema**：定义图接受什么输入，是 state_schema 的子集。可选参数，如果不指定，默认等于 state_schema。
- **output_schema**：定义图返回什么输出，是 state_schema 的子集。可选参数，如果不指定，默认等于 state_schema。

::: details 演示：输入输出模式与私有状态传递（点击展开代码）

```python
"""
LangGraph 图输入输出模式和私有状态传递演示

该演示展示了：
1. 如何定义图的输入和输出模式
2. 如何在节点间传递私有状态
"""
from langgraph.graph import StateGraph, START, END
from typing_extensions import TypedDict

# 定义输入状态模式
class InputState(TypedDict):
    question: str

# 定义输出状态模式
class OutputState(TypedDict):
    answer: str

# 定义整体状态模式，结合输入和输出
class OverallState(InputState, OutputState):
    pass

# 定义处理节点
def answer_node(state: InputState):
    """处理输入并生成答案的节点"""
    print(f"执行 answer_node 节点:")
    print(f"  输入: {state}")

    # 示例答案
    answer = "再见" if "bye" in state["question"].lower() else "你好"
    result = {"answer": answer, "question": state["question"]}

    print(f"  输出: {result}")
    return result

# 定义整体状态（这是在节点间共享的公共状态）
class OverallStatePrivate(TypedDict):
    a: str

# node_1 的输出包含不属于整体状态的私有数据
class Node1Output(TypedDict):
    private_data: str

# 私有数据仅在 node_1 和 node_2 之间共享
def node_1(state: OverallStatePrivate) -> Node1Output:
    """第一个节点，生成私有数据"""
    output = {"private_data": "由 node_1 设置"}
    print(f"进入 node_1 节点:")
    print(f"  输入: {state}")
    print(f"  返回: {output}")
    return output

# 节点2的输入只请求 node_1 之后可用的私有数据
class Node2Input(TypedDict):
    private_data: str

def node_2(state: Node2Input) -> OverallStatePrivate:
    """第二个节点，可以访问 node_1 的私有数据"""
    output = {"a": "由 node_2 设置"}
    print(f"进入 node_2 节点:")
    print(f"  输入: {state}")
    print(f"  返回: {output}")
    return output

# 节点3只能访问整体状态（无法访问 node_1 的私有数据）
def node_3(state: OverallStatePrivate) -> OverallStatePrivate:
    """第三个节点，只能访问整体状态"""
    output = {"a": "由 node_3 设置"}
    print(f"进入 node_3 节点:")
    print(f"  输入: {state}")
    print(f"  返回: {output}")
    return output

def demo_input_output_schema():
    """演示输入输出模式"""
    print("=== 演示输入输出模式 ===")

    # 使用指定的输入和输出模式构建图
    builder = StateGraph(OverallState, input_schema=InputState, output_schema=OutputState)
    builder.add_node("answer_node", answer_node)  # 添加答案节点
    builder.add_edge(START, "answer_node")  # 定义起始边
    builder.add_edge("answer_node", END)  # 定义结束边
    graph = builder.compile()  # 编译图

    # 使用输入调用图并打印结果
    result = graph.invoke({"question": "你好"})
    print(f"图调用结果: {result}\n")

def demo_private_state():
    """演示私有状态传递"""
    print("=== 演示私有状态传递 ===")

    # 连接节点序列
    # node_2 接受来自 node_1 的私有数据，而 node_3 看不到来自 node_1 的私有数据
    builder = StateGraph(OverallStatePrivate).add_sequence([node_1, node_2, node_3])
    builder.add_edge(START, "node_1")
    graph = builder.compile()

    # 使用初始状态调用图
    response = graph.invoke({"a": "在开始时设置"})
    print(f"\n图调用的输出: {response}\n")

def main():
    print("=== LangGraph 图输入输出模式和私有状态传递演示 ===\n")
    demo_input_output_schema()
    demo_private_state()
    print("=== 演示完成 ===")

if __name__ == "__main__":
    main()
```

:::

#### 3.1.2 Reducer

reducer 是理解节点更新如何应用于 State 的关键，State 中的每个键都有其独立的 reducer 函数。每个 node 的返回值中的每个 key 与全局 state_schema 中对应的 key 进行合并更新，具体更新逻辑取决于每个 key 指定的 reducer 函数。

Reducer 常用函数有以下几种：

| Reducer | 说明 |
| --- | --- |
| 默认行为 | 未指定 Reducer 时使用**覆盖更新** |
| `add_messages` | 用于消息列表追加 |
| `operator.add` | 用于列表追加或数值累加、字符串连接 |
| `operator.mul` | 用于数值相乘（官方设计存在缺陷，见下文） |
| 自定义 Reducer | 支持用户自定义合并逻辑 |

**① 默认覆盖**：如果未明确指定 reducer 函数，则默认对该键的更新是覆盖行为。

```python
"""LangGraph Reducer函数演示 - 默认Reducer（覆盖更新）"""
from typing import List
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

class DefaultReducerState(TypedDict):
    foo: int
    bar: List[str]

def node_default_1(state: DefaultReducerState) -> dict:
    return {"foo": 2}

def node_default_2(state: DefaultReducerState) -> dict:
    return {"bar": ["bye"]}

def run_demo():
    print("1. 默认Reducer（覆盖更新）演示:")
    builder = StateGraph(DefaultReducerState)
    builder.add_node("node1", node_default_1)
    builder.add_node("node2", node_default_2)
    builder.add_edge(START, "node1")
    builder.add_edge("node1", "node2")
    builder.add_edge("node2", END)
    graph = builder.compile()

    result = graph.invoke({"foo": 1, "bar": ["hi"]})
    print(f"初始状态: {{'foo': 1, 'bar': ['hi']}}")
    print(f"执行结果: {result}\n")

if __name__ == "__main__":
    run_demo()
```

**② add_messages**：专门用于处理消息列表，当使用 `add_messages` 时，消息会被转换为 LangChain 的消息对象（如 `HumanMessage`、`AIMessage` 等）。

```python
"""LangGraph Reducer函数演示 - add_messages Reducer（消息列表专用）"""
from typing import Annotated, List
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages

class AddMessagesState(TypedDict):
    messages: Annotated[List, add_messages]

def chat_node_1(state: AddMessagesState) -> dict:
    return {"messages": [("assistant", "Hello from node 1")]}

def chat_node_2(state: AddMessagesState) -> dict:
    return {"messages": [("assistant", "Hello from node 2")]}

def run_demo():
    print("2. add_messages Reducer（消息列表专用）演示:")
    builder = StateGraph(AddMessagesState)
    builder.add_node("chat1", chat_node_1)
    builder.add_node("chat2", chat_node_2)
    builder.add_edge(START, "chat1")
    builder.add_edge(START, "chat2")  # 并行执行
    builder.add_edge("chat1", END)
    builder.add_edge("chat2", END)
    graph = builder.compile()

    result = graph.invoke({"messages": [("user", "Hi there!")]})
    print(f"初始状态: {{'messages': [('user', 'Hi there!')]}}")
    print(f"执行结果: {result}\n")

if __name__ == "__main__":
    run_demo()
```

**③ operator.add**：将元素追加到现有元素中，支持列表、字符串、数值类型的追加。

::: code-group

```python [列表追加]
"""LangGraph Reducer函数演示 - operator.add Reducer（列表追加）"""
import operator
from typing import Annotated, List
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

class ListAddState(TypedDict):
    data: Annotated[List[int], operator.add]

def producer_1(state: ListAddState) -> dict:
    return {"data": [1, 2]}

def producer_2(state: ListAddState) -> dict:
    return {"data": [3, 4]}

def run_demo():
    print("3.1 operator.add Reducer（列表追加）演示:")
    builder = StateGraph(ListAddState)
    builder.add_node("producer1", producer_1)
    builder.add_node("producer2", producer_2)
    builder.add_edge(START, "producer1")
    builder.add_edge(START, "producer2")  # 并行执行
    builder.add_edge("producer1", END)
    builder.add_edge("producer2", END)
    graph = builder.compile()

    result = graph.invoke({"data": [0]})
    print(f"初始状态: {{'data': [0]}}")
    print(f"执行结果: {result}\n")

if __name__ == "__main__":
    run_demo()
```

```python [字符串连接]
"""LangGraph Reducer函数演示 - 字符串连接Reducer"""
import operator
from typing import Annotated
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

class StringConcatState(TypedDict):
    text: Annotated[str, operator.add]

def add_text_1(state: StringConcatState) -> dict:
    return {"text": "Hello "}

def add_text_2(state: StringConcatState) -> dict:
    return {"text": "World!"}

def run_demo():
    print("3.2 字符串连接Reducer演示:")
    builder = StateGraph(StringConcatState)
    builder.add_node("add_text_1", add_text_1)
    builder.add_node("add_text_2", add_text_2)
    builder.add_edge(START, "add_text_1")
    builder.add_edge(START, "add_text_2")  # 并行执行
    builder.add_edge("add_text_1", END)
    builder.add_edge("add_text_2", END)
    graph = builder.compile()

    result = graph.invoke({"text": "Say: "})
    print(f"初始状态: {{'text': 'Say: '}}")
    print(f"执行结果: {result}\n")

if __name__ == "__main__":
    run_demo()
```

```python [数值累加]
"""LangGraph Reducer函数演示 - 数值累加Reducer"""
import operator
from typing import Annotated
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

class NumberAddState(TypedDict):
    count: Annotated[int, operator.add]

def increment_1(state: NumberAddState) -> dict:
    return {"count": 5}

def increment_2(state: NumberAddState) -> dict:
    return {"count": 3}

def run_demo():
    print("3.3 数值累加Reducer演示:")
    builder = StateGraph(NumberAddState)
    builder.add_node("increment_1", increment_1)
    builder.add_node("increment_2", increment_2)
    builder.add_edge(START, "increment_1")
    builder.add_edge(START, "increment_2")  # 并行执行
    builder.add_edge("increment_1", END)
    builder.add_edge("increment_2", END)
    graph = builder.compile()

    result = graph.invoke({"count": 10})
    print(f"初始状态: {{'count': 10}}")
    print(f"执行结果: {result}\n")

if __name__ == "__main__":
    run_demo()
```

:::

**④ operator.mul**：用于数值字段的相乘操作，官方设计上存在缺陷。

```python
"""LangGraph Reducer函数演示 - operator.mul Reducer（数值相乘）"""
import operator
from typing import Annotated
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

class MultiplyState(TypedDict):
    factor: Annotated[float, operator.mul]

def multiplier(state: MultiplyState) -> dict:
    return {"factor": 2.0}

def run_demo():
    """
    ！！！operator.mul实际使用上，官方设计存在bug：！！！
    在执行初始阶段（我们定义的第一个node前），会默认调用一次reducer，
    用默认值与invoke传递的值进行计算：
    此案例中，invoke中传递了一个默认值5.0，由于会默认调用一次reducer，
    执行的计算是： 0.0（float默认值） * 5.0(invoke传递的初始值) = 0.0
    导致后续乘法结果一直都是0

    解决方案： 使用自定义reducer
    """
    print("4. operator.mul Reducer（数值相乘）演示:")
    builder = StateGraph(MultiplyState)
    builder.add_node("multiplier", multiplier)
    builder.add_edge(START, "multiplier")
    builder.add_edge("multiplier", END)
    graph = builder.compile()

    result = graph.invoke({"factor": 5.0})
    print(f"初始状态: {{'factor': 5.0}}")
    print(f"执行结果: {result}\n")

if __name__ == "__main__":
    run_demo()
```

**⑤ 自定义 Reducer 函数**

::: code-group

```python [案例一：合并字典]
"""LangGraph Reducer函数演示 - 自定义Reducer函数"""
from typing import Annotated, Dict, Any
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

def custom_reducer(current_value: Dict[str, Any], new_value: Dict[str, Any]) -> Dict[str, Any]:
    """合并两个字典，新值会覆盖旧值，但保留旧值中不存在的键"""
    result = current_value.copy()
    result.update(new_value)
    return result

class CustomReducerState(TypedDict):
    metadata: Annotated[Dict[str, Any], custom_reducer]

def update_metadata(state: CustomReducerState) -> dict:
    return {"metadata": {"timestamp": "2025-01-01", "version": "1.0"}}

def run_demo():
    print("5. 自定义Reducer演示:")
    builder = StateGraph(CustomReducerState)
    builder.add_node("update_metadata", update_metadata)
    builder.add_edge(START, "update_metadata")
    builder.add_edge("update_metadata", END)
    graph = builder.compile()

    result = graph.invoke({"metadata": {"user_id": "123", "session": "abc"}})
    print(f"初始状态: {{'metadata': {{'user_id': '123', 'session': 'abc'}}}}")
    print(f"执行结果: {result}\n")

if __name__ == "__main__":
    run_demo()
```

```python [案例二：自定义乘法reducer]
"""
LangGraph Reducer函数演示 - 自定义 mul reducer 实现数值相乘
使用全局变量区分初始化调用和正常调用
"""
from typing import Annotated
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

# 使用全局变量来跟踪是否是第一次调用（初始化阶段）
_is_initial_call = True

def my_mul_reducer(current_value: float, new_value: float) -> float:
    """自定义乘法reducer，使用全局变量区分初始化调用和正常调用"""
    global _is_initial_call

    print(f"Reducer被调用: current_value={current_value}, "
          f"new_value={new_value}, is_initial_call={_is_initial_call}")

    # 如果是初始化调用，直接返回new_value，避免默认值0的影响
    if _is_initial_call:
        _is_initial_call = False  # 重置标志
        return new_value
    else:
        # 正常的乘法操作，包括乘以0的情况
        return current_value * new_value

class MultiplyState(TypedDict):
    factor: Annotated[float, my_mul_reducer]

def multiplier_by_two(state: MultiplyState) -> dict:
    """将factor乘以2"""
    return {"factor": 2.0}

def multiplier_by_zero(state: MultiplyState) -> dict:
    """将factor乘以0"""
    return {"factor": 0.0}

def run_demo():
    """演示增强版乘法reducer的使用"""
    global _is_initial_call

    print("=== operator.mul 增强版解决方案演示 ===\n")

    # 演示1: 正常乘法操作
    print("1. 正常乘法操作演示:")
    _is_initial_call = True  # 重置初始化标志
    builder = StateGraph(MultiplyState)
    builder.add_node("multiplier_by_two", multiplier_by_two)
    builder.add_edge(START, "multiplier_by_two")
    builder.add_edge("multiplier_by_two", END)
    graph = builder.compile()

    result = graph.invoke({"factor": 5.0})
    print(f"执行结果: {result}")
    print(f"预期结果: 10.0 (5.0 * 2.0)\n")

    # 演示2: 乘以0的操作
    print("2. 乘以0的操作演示:")
    _is_initial_call = True
    builder2 = StateGraph(MultiplyState)
    builder2.add_node("multiplier_by_zero", multiplier_by_zero)
    builder2.add_edge(START, "multiplier_by_zero")
    builder2.add_edge("multiplier_by_zero", END)
    graph2 = builder2.compile()

    result2 = graph2.invoke({"factor": 5.0})
    print(f"执行结果: {result2}")
    print(f"预期结果: 0.0 (5.0 * 0.0)\n")

    # 演示3: 连续乘法操作
    print("3. 连续乘法操作演示:")
    _is_initial_call = True
    builder3 = StateGraph(MultiplyState)
    builder3.add_node("multiplier_by_two_1", multiplier_by_two)
    builder3.add_node("multiplier_by_zero", multiplier_by_zero)
    builder3.add_node("multiplier_by_two_2", multiplier_by_two)

    builder3.add_edge(START, "multiplier_by_two_1")
    builder3.add_edge("multiplier_by_two_1", "multiplier_by_zero")
    builder3.add_edge("multiplier_by_zero", "multiplier_by_two_2")
    builder3.add_edge("multiplier_by_two_2", END)

    graph3 = builder3.compile()

    result3 = graph3.invoke({"factor": 3.0})
    print(f"执行结果: {result3}")
    print(f"预期过程: 3.0 -> 6.0 -> 0.0 -> 0.0")
    print(f"预期结果: 0.0\n")

if __name__ == "__main__":
    run_demo()
```

:::

**⑥ 实际应用示例**：一个完整的聊天机器人示例。

```python
from typing import Annotated, List
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
import operator

class ChatState(TypedDict):
    messages: Annotated[list, add_messages]  # 消息历史
    tags: Annotated[List[str], operator.add]  # 标签列表
    score: Annotated[float, operator.add]     # 累计分数

def process_user_message(state: ChatState) -> dict:
    user_message = state["messages"][-1]  # 获取最新消息
    # 正确访问消息内容
    return {
        "messages": [("assistant", f"Echo: {user_message.content}")],
        "tags": ["processed"],
        "score": 1.0
    }

def add_sentiment_tag(state: ChatState) -> dict:
    return {
        "tags": ["positive"],
        "score": 0.5
    }

# 构建图
builder = StateGraph(ChatState)
builder.add_node("process", process_user_message)
builder.add_node("sentiment", add_sentiment_tag)

builder.add_edge(START, "process")
builder.add_edge(START, "sentiment")
builder.add_edge("process", END)
builder.add_edge("sentiment", END)

graph = builder.compile()

# 使用示例 - 使用正确的消息格式
result = graph.invoke({
    "messages": [{"role": "user", "content": "Hello, how are you?"}],
    "tags": ["greeting"],
    "score": 0.0
})

print(result)
```

::: tip Reducer 总结
Reducer 函数在 LangGraph 中的作用：

1. **控制状态更新方式**：决定新值如何与现有值合并。
2. **处理并行更新**：当多个节点同时更新同一字段时，确保数据一致性。
3. **提供灵活性**：支持不同的合并策略，如覆盖、追加、相加等。
4. **增强表达力**：允许开发者根据业务需求自定义合并逻辑。
:::

### 3.2 Nodes

在 LangGraph 中，节点是 Python 函数（可以是同步的，也可以是异步的），它们接受以下参数：

- `state`：图的状态
- `config`：一个 `RunnableConfig` 对象，包含诸如 `thread_id` 之类的配置信息以及诸如 `tags` 之类的跟踪信息
- `runtime`：一个 `Runtime` 对象，包含运行时 context 以及其他信息，如 `store` 和 `stream_writer`

定义好 node 函数后，使用 `add_node` 方法将这些节点添加到图中。如果在向图中添加节点时未指定名称，系统会为其分配一个与函数名相同的默认名称。

- **START Node**：特殊节点，代表将用户输入发送到图中的节点，用于确定应首先调用哪些节点。
- **END Node**：特殊节点，代表终端节点，表示哪些边在完成后没有动作。

#### 3.2.1 Node Caching（节点缓存）

LangGraph 支持基于节点输入对任务/节点进行缓存。使用缓存的方法：

1. 编译图（或指定入口点）时指定缓存。
2. 为节点指定缓存策略。每个缓存策略支持：
   - `key_func`：根据节点的输入生成缓存键，默认使用 pickle 对输入进行 hash 运算。
   - `ttl`：缓存的生存时间（以秒为单位）。如果未指定，缓存将永不过期。

```python
import time
from typing_extensions import TypedDict
from langgraph.graph import StateGraph
from langgraph.cache.memory import InMemoryCache
from langgraph.types import CachePolicy

# 定义状态
class State(TypedDict):
    x: int
    result: int

# 创建图
builder = StateGraph(State)

# 定义节点
def expensive_node(state: State) -> dict[str, int]:
    # expensive computation
    time.sleep(2)
    return {"result": state["x"] * 2}

# 添加节点，并设置缓存策略
builder.add_node("expensive_node", expensive_node, cache_policy=CachePolicy(ttl=3))
# 设置入口和出口
builder.set_entry_point("expensive_node")
builder.set_finish_point("expensive_node")

# 编译图
graph = builder.compile(cache=InMemoryCache())

# 执行图
print(graph.invoke({"x": 5}, stream_mode='updates'))
# [{'expensive_node': {'result': 10}}]
# 第二次运行利用缓存并快速返回
print(graph.invoke({"x": 5}, stream_mode='updates'))
# [{'expensive_node': {'result': 10}, '__metadata__': {'cached': True}}]
```

#### 3.2.2 添加重试策略

为节点添加重试策略，需要在 `add_node` 中设置 `retry_policy` 参数（接受一个 `RetryPolicy` 命名元组对象）。默认情况下，`retry_on` 参数使用 `default_retry_on` 函数，该函数会在遇到任何异常时重试，**除了**以下情况：

`ValueError`、`TypeError`、`ArithmeticError`、`ImportError`、`LookupError`、`NameError`、`SyntaxError`、`RuntimeError`、`ReferenceError`、`StopIteration`、`StopAsyncIteration`、`OSError`

::: details 演示：默认重试策略 / 自定义重试策略 / 不会重试的异常（点击展开代码）

```python
"""LangGraph 节点重试策略演示"""
from typing import Dict, Any
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.types import RetryPolicy

# 定义状态
class State(TypedDict):
    result: str

# 模拟不稳定的API调用，使用全局变量跟踪尝试次数
attempt_counter = 0

def unstable_api_call(state: State) -> Dict[str, Any]:
    """模拟一个不稳定的API调用，有一定概率失败"""
    global attempt_counter
    attempt_counter += 1
    print(f"尝试调用API，这是第 {attempt_counter} 次尝试")

    # 模拟前几次尝试失败，最后一次成功
    if attempt_counter < 3:
        raise Exception(f"模拟API调用失败 (尝试 {attempt_counter})")
    else:
        return {"result": f"API调用成功，经过 {attempt_counter} 次尝试"}

# 自定义重试策略
def custom_retry_on(exception: Exception) -> bool:
    """自定义重试条件：只对特定错误进行重试"""
    if "模拟API调用失败" in str(exception):
        print(f"捕获到可重试异常: {exception}")
        return True
    print(f"捕获到不可重试异常: {exception}")
    return False

# 模拟抛出 ValueError 的节点
def value_error_call(state: State) -> Dict[str, Any]:
    """模拟抛出 ValueError 的节点（不会被默认重试策略重试）"""
    print("调用会抛出 ValueError 的节点")
    raise ValueError("模拟 ValueError 异常")

def run_demo():
    print("=== LangGraph 节点重试策略演示 ===\n")
    global attempt_counter
    attempt_counter = 0

    # 演示1: 使用默认重试策略
    print("1. 使用默认重试策略:")
    builder1 = StateGraph(State)
    builder1.add_node(
        "unstable_call",
        unstable_api_call,
        retry_policy=RetryPolicy(max_attempts=5)  # 允许最多5次尝试
    )
    builder1.add_edge(START, "unstable_call")
    builder1.add_edge("unstable_call", END)
    graph1 = builder1.compile()

    try:
        result = graph1.invoke({"result": ""})
        print(f"最终结果: {result}\n")
    except Exception as e:
        print(f"最终失败: {type(e).__name__}: {e}\n")

    # 演示2: 使用自定义重试策略
    print("2. 使用自定义重试策略:")
    attempt_counter = 0
    builder2 = StateGraph(State)
    builder2.add_node(
        "custom_retry_call",
        unstable_api_call,
        retry_policy=RetryPolicy(max_attempts=5, retry_on=custom_retry_on)
    )
    builder2.add_edge(START, "custom_retry_call")
    builder2.add_edge("custom_retry_call", END)
    graph2 = builder2.compile()

    try:
        result = graph2.invoke({"result": ""})
        print(f"最终结果: {result}\n")
    except Exception as e:
        print(f"最终失败: {type(e).__name__}: {e}\n")

    # 演示3: 不会重试的异常类型
    print("3. 测试不会重试的异常类型:")
    builder3 = StateGraph(State)
    builder3.add_node(
        "value_error_call",
        value_error_call,
        retry_policy=RetryPolicy(max_attempts=3)
    )
    builder3.add_edge(START, "value_error_call")
    builder3.add_edge("value_error_call", END)
    graph3 = builder3.compile()

    try:
        result = graph3.invoke({"result": ""})
        print(f"最终结果: {result}\n")
    except Exception as e:
        print(f"最终失败: {type(e).__name__}: {e}\n")

if __name__ == "__main__":
    run_demo()
```

:::

#### 3.2.3 延迟节点执行

延迟节点执行就是将某个节点的执行推迟到所有其他待处理任务完成后，这在分支长度不同的情况下尤其适用（设置 `defer=True`）。

```python
"""
LangGraph 延迟节点执行演示

本示例展示了如何使用 defer=True 来实现节点延迟执行，
确保该节点等待所有其他并行分支任务完成后才执行。
"""
import operator
from typing import Annotated
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    # The operator.add reducer fn makes this append-only
    aggregate: Annotated[list, operator.add]

def a(state: State):
    """节点a：启动分支"""
    print(f'Adding "A" to {state["aggregate"]}')
    return {"aggregate": ["A"]}

def b(state: State):
    """节点b：第一个分支，与节点c并行执行"""
    print(f'Adding "B" to {state["aggregate"]}')
    return {"aggregate": ["B"]}

def b_2(state: State):
    """节点b2：第二个分支，在节点b完成后执行"""
    print(f'Adding "B_2" to {state["aggregate"]}')
    return {"aggregate": ["B_2"]}

def c(state: State):
    """节点c：另一个分支，与节点b并行执行"""
    print(f'Adding "C" to {state["aggregate"]}')
    return {"aggregate": ["C"]}

def d(state: State):
    """节点d：延迟执行的汇总节点（defer=True），等待所有其他任务完成后才执行"""
    print(f'Adding "D" to {state["aggregate"]}')
    return {"aggregate": ["D"]}

# 创建图
builder = StateGraph(State)

# 添加节点
builder.add_node("a", a)
builder.add_node("b", b)
builder.add_node("b_2", b_2)
builder.add_node("c", c)
builder.add_node("d", d, defer=True)  # 设置defer=True延迟执行

# 添加边
builder.add_edge(START, "a")
builder.add_edge("a", "b")
builder.add_edge("a", "c")
builder.add_edge("b", "b_2")
builder.add_edge("b_2", "d")
builder.add_edge("c", "d")
builder.add_edge("d", END)

# 编译图
graph = builder.compile()

# 执行图
print("=== 开始执行工作流 ===")
result = graph.invoke({})
print("=== 执行结果 ===")
print(result)
```

### 3.3 Edges

边定义了逻辑的路由方式以及图如何决定停止。边有几种关键类型：

- **Normal Edges**（普通边）：直接从一个节点连接到下一个节点。
- **Conditional Edges**（条件边）：调用函数以确定接下来要前往哪个（哪些）节点。
- **Entry Point**（入口点）：用户输入到达时首先调用哪个节点。
- **Conditional Entry Point**（条件入口点）：调用一个函数来确定当用户输入到达时，首先调用哪个（些）节点。

一个节点可以有多个出边。如果一个节点有多个出边，那么所有这些目标节点都将作为下一个超级步骤的一部分**并行执行**。

::: code-group

```python [普通边]
"""LangGraph普通边演示：直接连接两个节点，无条件跳转"""
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

class GraphState(TypedDict):
    value: int
    step: str

def node_a(state: GraphState) -> dict:
    print("执行节点A")
    return {"value": state["value"] + 1, "step": "A执行完毕"}

def node_b(state: GraphState) -> dict:
    print("执行节点B")
    return {"value": state["value"] * 2, "step": "B执行完毕"}

def node_c(state: GraphState) -> dict:
    print("执行节点C")
    return {"value": state["value"] - 1, "step": "C执行完毕"}

def main():
    print("=== 普通边演示 ===")
    builder = StateGraph(GraphState)
    builder.add_node("node_a", node_a)
    builder.add_node("node_b", node_b)
    builder.add_node("node_c", node_c)

    # 添加普通边
    builder.add_edge(START, "node_a")     # 从开始到A
    builder.add_edge("node_a", "node_b")  # 从A到B
    builder.add_edge("node_b", "node_c")  # 从B到C
    builder.add_edge("node_c", END)       # 从C到结束

    graph = builder.compile()
    result = graph.invoke({"value": 1})
    print(f"执行结果: {result}\n")

if __name__ == "__main__":
    main()
```

```python [条件边]
"""LangGraph条件边演示：根据当前状态动态决定下一个要执行的节点"""
from typing import Literal
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

class GraphState(TypedDict):
    value: int
    step: str

def node_a(state: GraphState) -> dict:
    print("执行节点A")
    return {"value": state["value"] + 1, "step": "A执行完毕"}

def node_b(state: GraphState) -> dict:
    print("执行节点B")
    return {"value": state["value"] * 2, "step": "B执行完毕"}

def node_c(state: GraphState) -> dict:
    print("执行节点C")
    return {"value": state["value"] - 1, "step": "C执行完毕"}

# 条件边的路由函数
def route_condition(state: GraphState) -> Literal["node_b", "node_c"]:
    """根据value值决定路由到哪个节点"""
    if state["value"] % 2 == 0:
        return "node_b_alias"  # 偶数路由到节点B
    else:
        return "node_c_alias"  # 奇数路由到节点C

def main():
    print("=== 条件边演示 ===")
    builder = StateGraph(GraphState)
    builder.add_node("node_a", node_a)
    builder.add_node("node_b", node_b)
    builder.add_node("node_c", node_c)

    builder.add_edge(START, "node_a")  # 入口点

    # 添加条件边
    builder.add_conditional_edges(
        "node_a",         # 源节点
        route_condition,  # 路由函数
        {                 # 路由映射
            "node_b_alias": "node_b",
            "node_c_alias": "node_c"
        }
    )

    builder.add_edge("node_b", END)
    builder.add_edge("node_c", END)

    graph = builder.compile()

    print("输入值为偶数:")
    result = graph.invoke({"value": 2})
    print(f"执行结果: {result}")

    print("\n输入值为奇数:")
    result = graph.invoke({"value": 1})
    print(f"执行结果: {result}\n")

if __name__ == "__main__":
    main()
```

```python [条件入口点]
"""LangGraph条件入口点演示：根据输入状态动态决定从哪个节点开始执行"""
from typing import Literal
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

class GraphState(TypedDict):
    value: int
    step: str

def node_a(state: GraphState) -> dict:
    print("执行节点A")
    return {"value": state["value"] + 1, "step": "A执行完毕"}

def node_b(state: GraphState) -> dict:
    print("执行节点B")
    return {"value": state["value"] * 2, "step": "B执行完毕"}

def node_d(state: GraphState) -> dict:
    print("执行节点D")
    return {"value": state["value"] + 10, "step": "D执行完毕"}

# 条件入口点的路由函数
def entry_condition(state: GraphState) -> Literal["node_a", "node_d"]:
    """根据输入值决定从哪个节点开始"""
    if state.get("value", 0) > 5:
        return "node_d"  # 大于5从节点D开始
    else:
        return "node_a"  # 否则从节点A开始

def main():
    print("=== 条件入口点演示 ===")
    builder = StateGraph(GraphState)
    builder.add_node("node_a", node_a)
    builder.add_node("node_d", node_d)
    builder.add_node("node_b", node_b)

    # 添加条件入口点
    builder.add_conditional_edges(
        START,            # 起始点
        entry_condition,  # 路由函数
        {                 # 路由映射
            "node_a": "node_a",
            "node_d": "node_d"
        }
    )

    builder.add_edge("node_a", "node_b")
    builder.add_edge("node_d", "node_b")
    builder.add_edge("node_b", END)

    graph = builder.compile()

    print("输入值小于等于5:")
    result = graph.invoke({"value": 3})
    print(f"执行结果: {result}")

    print("\n输入值大于5:")
    result = graph.invoke({"value": 10})
    print(f"执行结果: {result}\n")

if __name__ == "__main__":
    main()
```

:::

#### 3.3.1 创建和控制循环

在创建带有循环的图时，需要一种终止执行的机制。最常见的做法是添加一条条件边，当达到某个终止条件时，该边会路由到 END 节点。

**递归限制**设定了图在抛出错误之前允许执行的超级步骤数量，默认值 **25**，在 `graph.invoke` 的 `config` 参数中指定。超出限制后会引发 `GraphRecursionError`，可以捕获并处理这个异常。

```python
from typing import Literal
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.errors import GraphRecursionError

class LoopState(TypedDict):
    count: int
    result: str
    max_count: int

def node_a(state: LoopState) -> dict:
    """节点a：处理逻辑并更新计数"""
    print(f"执行节点a，当前计数: {state['count']}")
    return {
        'count': state['count'] + 1,
        'result': f"已处理{state['count']}次"
    }

def node_b(state: LoopState) -> dict:
    """节点b：辅助处理"""
    print(f"执行节点b，当前计数: {state['count']}")
    return {'result': f"已处理{state['count']}次 - 辅助处理"}

def route(state: LoopState) -> Literal["b", END]:
    """条件路由函数：决定是继续循环还是终止"""
    # 终止条件：当计数达到最大值时终止
    if state['count'] >= state['max_count']:
        print(f"满足终止条件，计数 {state['count']} >= {state['max_count']}，返回END")
        return END
    else:
        print(f"未满足终止条件，计数 {state['count']} < {state['max_count']}，返回b")
        return "b"

# 创建图
builder = StateGraph(LoopState)
builder.add_node("a", node_a)
builder.add_node("b", node_b)

builder.add_edge(START, "a")
builder.add_conditional_edges("a", route)
builder.add_edge("b", "a")

graph = builder.compile()

print("=== 开始执行工作流 ===")
try:
    result = graph.invoke(input={
        'count': 0,
        'result': '',
        'max_count': 3
    }, config={
        'recursion_limit': 6  # 设置递归限制
    })
    print("=== 执行结果 ===")
    print(result)
except GraphRecursionError as e:
    print(f"递归错误: {e}")
```

### 3.4 Send（Map-Reduce 模式）

在某些场景下，我们需要动态地根据运行时状态来决定执行哪些节点。**Map-Reduce** 模式就是这样一个典型场景：

1. 一个节点生成一个动态数量的对象列表。
2. 另一个节点需要对列表中的每个对象进行处理。
3. 最终将所有处理结果合并。

为了支持这种设计模式，LangGraph 支持从条件边返回 `Send` 对象。`Send` 接受两个参数：第一个是**节点的名称**，第二个是**要传递给该节点的状态**。

```python
"""
LangGraph Map-Reduce 模式演示

演示如何使用 Send 对象实现 map-reduce 设计模式。
第一个节点生成一个对象列表，然后将其他节点应用于所有这些对象。
"""
from typing import Annotated, List, Sequence
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.types import Send

# 定义状态
class OverallState(TypedDict):
    subjects: List[str]
    jokes: Annotated[List[str], lambda x, y: x + y]  # 使用列表合并的方式

# 第一个节点：生成需要处理的主题列表
def generate_subjects(state: OverallState) -> dict:
    """生成需要处理的主题列表"""
    print("执行节点: generate_subjects")
    subjects = ["猫", "狗", "程序员"]
    print(f"生成主题列表: {subjects}")
    return {"subjects": subjects}

# Map节点：为每个主题生成笑话
def make_joke(state: OverallState) -> dict:
    """为单个主题生成笑话"""
    subject = state.get("subject", "未知")
    print(f"执行节点: make_joke，处理主题: {subject}")

    jokes_map = {
        "猫": "为什么猫不喜欢在线购物？因为它们更喜欢实体店！",
        "狗": "为什么狗不喜欢计算机？因为它们害怕被鼠标咬！",
        "程序员": "为什么程序员喜欢洗衣服？因为他们在寻找bugs！",
        "未知": "这是一个关于未知主题的神秘笑话。"
    }

    joke = jokes_map.get(subject, f"这是一个关于{subject}的即兴笑话。")
    print(f"生成笑话: {joke}")
    return {"jokes": [joke]}

# 条件边函数：根据主题列表生成Send对象列表
def map_subjects_to_jokes(state: OverallState) -> Sequence[Send]:
    """将主题列表映射到joke生成任务"""
    print("执行条件边函数: map_subjects_to_jokes")
    subjects = state["subjects"]

    # 为每个主题创建一个Send对象，指向make_joke节点
    # 每个Send对象包含节点名称和传递给该节点的状态
    send_list = [Send("make_joke", {"subject": subject}) for subject in subjects]
    print(f"生成Send对象列表: {send_list}")
    return send_list

def main():
    print("=== Map-Reduce 模式演示 ===\n")

    builder = StateGraph(OverallState)
    builder.add_node("generate_subjects", generate_subjects)
    builder.add_node("make_joke", make_joke)

    builder.add_edge(START, "generate_subjects")

    # 添加条件边，使用Send对象实现map-reduce
    builder.add_conditional_edges(
        "generate_subjects",   # 源节点
        map_subjects_to_jokes  # 路由函数，返回Send对象列表
    )

    builder.add_edge("make_joke", END)

    graph = builder.compile()

    initial_state = {"subjects": [], "jokes": []}
    result = graph.invoke(initial_state)
    print(f"\n最终结果: {result}")

if __name__ == "__main__":
    main()
```

执行流程：先执行 `generate_subjects` 生成主题列表 → 条件边函数为每个主题创建一个 `Send` 对象 → `make_joke` 节点被**并行执行 3 次** → 所有笑话合并到一个列表。这种模式非常适合：批量处理用户请求、并行处理文档集合、分布式任务调度。

### 3.5 Command

在 LangGraph 中，`Command` 是一个特殊的返回对象，允许节点在**一次返回中同时完成两件事**：更新状态（`update`）和指定下一个要执行的节点（`goto`）。这样就可以把"节点逻辑"和"路由逻辑"合并在同一个函数中，而不再需要额外的条件边。

```python
from langgraph.types import Command
from typing import Literal

def my_node(state: State) -> Command[Literal["node_b", "node_c"]]:
    # 返回类型注解 Command[Literal[...]] 用于告诉 LangGraph 可能跳转的目标节点，
    # 这对图的编译校验和可视化渲染都是必要的
    if state["foo"] == "a":
        return Command(update={"foo": "b"}, goto="node_b")
    return Command(update={"foo": "c"}, goto="node_c")
```

::: details 演示：使用 Command 实现状态更新 + 动态路由（点击展开代码）

```python
"""LangGraph Command 演示 - 在节点中同时更新状态和控制流程"""
import random
from typing import Literal
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START
from langgraph.types import Command

class State(TypedDict):
    foo: str

def node_a(state: State) -> Command[Literal["node_b", "node_c"]]:
    """节点A：随机决定下一步走向，并更新状态"""
    print("执行 node_a")
    value = random.choice(["a", "b"])

    if value == "a":
        goto = "node_b"
    else:
        goto = "node_c"

    # Command 同时完成：1) 状态更新  2) 指定下一个节点
    return Command(update={"foo": value}, goto=goto)

def node_b(state: State):
    print("执行 node_b")
    return {"foo": state["foo"] + " -> b"}

def node_c(state: State):
    print("执行 node_c")
    return {"foo": state["foo"] + " -> c"}

builder = StateGraph(State)
builder.add_node(node_a)
builder.add_node(node_b)
builder.add_node(node_c)
builder.add_edge(START, "node_a")
# 注意：node_a 到 node_b / node_c 之间【不需要】再添加边，
# 路由完全由 Command 的 goto 决定
graph = builder.compile()

result = graph.invoke({"foo": ""})
print(f"最终结果: {result}")
```

:::

**Command 与条件边如何选择？**

| 对比项 | Command | 条件边（add_conditional_edges） |
| --- | --- | --- |
| 状态更新 | ✅ 同时支持更新状态和路由 | ❌ 仅路由，不能更新状态 |
| 逻辑位置 | 路由逻辑写在节点内部 | 路由逻辑独立为边函数 |
| 适用场景 | 需要"更新状态 + 跳转"一步完成（如多智能体交接） | 纯粹的条件分支，不涉及状态修改 |
| 图结构可读性 | 路由隐藏在节点中，需靠类型注解表达 | 边关系在图定义处一目了然 |

经验法则：**需要同时更新状态和控制流程时用 `Command`；只做条件判断路由时用条件边**。

#### 3.5.1 导航到父图中的节点

如果使用了**子图（Subgraph）**，可能需要从子图内的节点跳转到父图的另一个节点，此时指定 `graph=Command.PARENT` 即可：

```python
def my_node(state: State) -> Command[Literal["other_subgraph"]]:
    return Command(
        update={"foo": "bar"},
        goto="other_subgraph",   # 目标是【父图】中的节点
        graph=Command.PARENT     # 声明跳转发生在父图层级
    )
```

::: warning 注意
当从子图向父图跳转并更新父图与子图**共享的状态键**时，必须为该共享键在父图 State 中定义 reducer，否则更新会失败。这种跳转模式是实现**多智能体交接（handoff）**的核心机制。
:::

#### 3.5.2 在工具中更新图状态

一个常见的实用场景是在**工具函数内部**更新图状态。例如查询用户信息的工具，执行完毕后直接把用户信息写入状态：

::: details 演示：工具中通过 Command 更新图状态（点击展开代码）

```python
"""LangGraph 演示 - 在工具（Tool）内部通过 Command 更新图状态"""
from langchain_core.tools import tool
from langchain_core.tools.base import InjectedToolCallId
from langchain_core.messages import ToolMessage
from typing import Annotated
from langgraph.types import Command
from langgraph.prebuilt import InjectedState

# 模拟用户数据库
USER_DB = {
    "user_123": {"name": "张三", "vip": True},
    "user_456": {"name": "李四", "vip": False},
}

@tool
def lookup_user_info(
    user_id: str,
    tool_call_id: Annotated[str, InjectedToolCallId],
) -> Command:
    """根据用户ID查询用户信息，并把结果写入图状态"""
    user_info = USER_DB.get(user_id, {})
    return Command(
        update={
            # 把查询结果更新到状态的 user_info 键
            "user_info": user_info,
            # 工具调用后必须追加一条 ToolMessage，否则消息历史不完整
            "messages": [
                ToolMessage(
                    content=f"已查询到用户信息: {user_info}",
                    tool_call_id=tool_call_id,
                )
            ],
        }
    )
```

工具返回 `Command` 后，LangGraph 的 `ToolNode` 会自动识别并把 `update` 应用到图状态，后续节点即可直接读取 `state["user_info"]` 实现个性化响应。

:::

### 3.6 Runtime Context

很多时候节点需要一些"不属于对话状态、但运行时必需"的信息，例如用户 ID、数据库连接、要使用的模型名称等。这类信息不应该混入 State（它们不随对话演进），而应该通过**运行时上下文（Runtime Context）**传入：

- 定义图时通过 `context_schema` 声明上下文结构
- 调用图时通过 `invoke(..., context={...})` 传入实际值
- 节点函数通过第二个参数 `runtime: Runtime[ContextSchema]` 读取

::: details 演示：通过 Runtime Context 传递用户信息（点击展开代码）

```python
"""LangGraph Runtime Context 演示 - 向节点传递运行时配置"""
from dataclasses import dataclass
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.runtime import Runtime

# 1、定义上下文结构（不参与状态更新，仅运行时只读）
@dataclass
class ContextSchema:
    user_name: str
    model_provider: str = "openai"

class State(TypedDict):
    greeting: str

# 2、节点通过第二个参数 runtime 访问上下文
def greet(state: State, runtime: Runtime[ContextSchema]) -> dict:
    user_name = runtime.context.user_name
    provider = runtime.context.model_provider
    return {"greeting": f"你好，{user_name}！（当前模型提供商：{provider}）"}

# 3、定义图时指定 context_schema
builder = StateGraph(State, context_schema=ContextSchema)
builder.add_node("greet", greet)
builder.add_edge(START, "greet")
builder.add_edge("greet", END)
graph = builder.compile()

# 4、调用时通过 context 参数传入实际值
result = graph.invoke(
    {"greeting": ""},
    context={"user_name": "张三"}
)
print(result)   # {'greeting': '你好，张三！（当前模型提供商：openai）'}
```

:::

::: tip State vs Runtime Context
- **State**：随执行不断变化的数据（消息历史、中间结果），可被节点写入，可被持久化。
- **Runtime Context**：一次调用内固定的只读配置（用户身份、模型选择、外部连接），节点只读不写。
:::

### 3.7 可视化

LangGraph 支持将编译后的图导出为 Mermaid 流程图，方便检查图结构是否符合预期：

```python
# 方式一：输出 Mermaid 源码（可粘贴到 mermaid.live 查看）
print(graph.get_graph().draw_mermaid())

# 方式二：直接生成 PNG 图片（需要网络访问 mermaid.ink 或安装 pyppeteer）
with open("graph.png", "wb") as f:
    f.write(graph.get_graph().draw_mermaid_png())

# 方式三：在 Jupyter Notebook 中内联显示
from IPython.display import Image, display
display(Image(graph.get_graph().draw_mermaid_png()))
```

### 3.8 异步编程（Async）

LangGraph 对异步有一等公民的支持：把节点函数定义为 `async def`，并使用 `ainvoke` / `astream` 调用即可。在节点内部大量调用 LLM API（I/O 密集型）的场景下，异步能显著提升并发吞吐。

::: details 演示：异步节点与 ainvoke（点击展开代码）

```python
"""LangGraph 异步编程演示"""
import asyncio
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END

class State(TypedDict):
    value: str

# 异步节点：用 async def 定义，内部可以 await 任意异步操作
async def async_node(state: State) -> dict:
    await asyncio.sleep(1)   # 模拟异步 I/O（如调用 LLM API）
    return {"value": state["value"] + " -> 异步处理完成"}

builder = StateGraph(State)
builder.add_node("async_node", async_node)
builder.add_edge(START, "async_node")
builder.add_edge("async_node", END)
graph = builder.compile()

async def main():
    # 异步调用图：使用 ainvoke 而非 invoke
    result = await graph.ainvoke({"value": "开始"})
    print(result)

if __name__ == "__main__":
    asyncio.run(main())
```

:::

## 4. 高级特性

### 4.1 持久化（Persistence）

LangGraph 内置了持久化层，通过**检查点器（Checkpointer）**实现。编译图时传入检查点器，图在每个超步（super-step）执行后都会自动保存一份状态快照（**Checkpoint**）。这些快照按**线程（Thread）**分组保存，从而支撑以下能力：

- **短期记忆**：同一 thread 内的多轮对话自动共享消息历史
- **人机协作**：执行可在任意检查点暂停，等待人工审核后恢复
- **容错恢复**：从最后一个成功的检查点继续执行，而不是从头重跑
- **时间旅行**：回放、分叉历史状态，调试智能体行为

#### 4.1.1 Threads 与 Checkpoints

- **Thread**：一次会话的唯一标识，调用时通过 `config={"configurable": {"thread_id": "..."}}` 指定。不同 thread_id 之间状态完全隔离。
- **Checkpoint**：某个超步执行后的状态快照，包含状态值、下一步待执行节点、元数据等。可通过 `graph.get_state(config)` 查看最新状态，`graph.get_state_history(config)` 遍历历史检查点。

#### 4.1.2 InMemorySaver（内存检查点）

::: details 演示：使用 InMemorySaver 实现多轮对话记忆（点击展开代码）

```python
"""LangGraph 持久化演示 - InMemorySaver 实现短期记忆"""
from langgraph.graph import StateGraph, MessagesState, START, END
from langgraph.checkpoint.memory import InMemorySaver

def chat_node(state: MessagesState):
    """模拟 LLM 回复：回显当前已积累的消息数量"""
    count = len(state["messages"])
    return {"messages": [{"role": "ai", "content": f"这是第 {count} 条消息了"}]}

builder = StateGraph(MessagesState)
builder.add_node("chat", chat_node)
builder.add_edge(START, "chat")
builder.add_edge("chat", END)

# 关键：编译时传入检查点器
checkpointer = InMemorySaver()
graph = builder.compile(checkpointer=checkpointer)

# 同一个 thread_id：第二次调用能"记住"第一次的消息
config = {"configurable": {"thread_id": "thread-1"}}
graph.invoke({"messages": [{"role": "user", "content": "你好"}]}, config)
result = graph.invoke({"messages": [{"role": "user", "content": "还记得我吗"}]}, config)
print(f"同一线程消息数: {len(result['messages'])}")   # 4 条（两轮对话全部保留）

# 换一个 thread_id：状态完全隔离，从零开始
config2 = {"configurable": {"thread_id": "thread-2"}}
result2 = graph.invoke({"messages": [{"role": "user", "content": "新会话"}]}, config2)
print(f"新线程消息数: {len(result2['messages'])}")    # 2 条

# 查看检查点
snapshot = graph.get_state(config)
print(f"最新检查点状态: {snapshot.values}")
for cp in graph.get_state_history(config):
    print(f"历史检查点: checkpoint_id={cp.config['configurable']['checkpoint_id']}")
```

:::

::: warning 注意
`InMemorySaver` 只适合实验和教学，进程重启后数据即丢失。生产环境应使用数据库后端的检查点器，如 `SqliteSaver`、`PostgresSaver`。
:::

#### 4.1.3 SQLite 检查点（SqliteSaver）

需先安装扩展包：`pip install langgraph-checkpoint-sqlite`

::: details 演示：使用 SqliteSaver 把会话持久化到磁盘（点击展开代码）

```python
"""LangGraph 持久化演示 - SqliteSaver 磁盘级检查点"""
import sqlite3
from langgraph.graph import StateGraph, MessagesState, START, END
from langgraph.checkpoint.sqlite import SqliteSaver

def chat_node(state: MessagesState):
    count = len(state["messages"])
    return {"messages": [{"role": "ai", "content": f"已收到 {count} 条消息"}]}

builder = StateGraph(MessagesState)
builder.add_node("chat", chat_node)
builder.add_edge(START, "chat")
builder.add_edge("chat", END)

# 检查点写入 SQLite 文件，重启进程后会话依然可恢复
conn = sqlite3.connect("checkpoints.sqlite", check_same_thread=False)
checkpointer = SqliteSaver(conn)
graph = builder.compile(checkpointer=checkpointer)

config = {"configurable": {"thread_id": "user-42"}}
result = graph.invoke({"messages": [{"role": "user", "content": "你好"}]}, config)
print(result)

# 重新运行脚本时，只要 thread_id 相同，历史消息会自动加载
```

:::

### 4.2 持久化执行（Durable Execution）

持久化执行指工作流在关键点保存进度，中断（人工审核暂停、进程崩溃、网络故障）后可从断点**精确恢复**，而不是从头重跑。只要编译时传入了检查点器，持久化执行能力就自动启用。

**确定性与一致重放**：恢复执行时，LangGraph 会从 thread 的最后一个检查点开始**重放**。为了保证重放结果一致，需遵循两条原则：

1. 节点逻辑应尽量**确定性**：相同输入产生相同输出
2. 有副作用或非确定的操作（API 请求、随机数、当前时间）应封装在独立节点或 `task` 中，使其结果能被检查点记录，重放时直接复用已记录的结果而不重新执行

**持久性模式（durability）**：调用图时可通过 `durability` 参数在性能与可靠性之间权衡：

| 模式 | 行为 | 适用场景 |
| --- | --- | --- |
| `"exit"` | 仅在图执行结束时保存检查点 | 性能优先，可接受中途失败重跑 |
| `"async"`（默认） | 每个超步异步保存，不阻塞下一步执行 | 性能与可靠性均衡，绝大多数场景 |
| `"sync"` | 每个超步同步保存完成后才继续 | 可靠性优先，不容忍任何丢失 |

```python
# 指定持久性模式
graph.invoke(inputs, config, durability="sync")
```

::: details 演示：从失败处恢复工作流（点击展开代码）

```python
"""LangGraph 持久化执行演示 - 模拟崩溃后从检查点恢复"""
from typing_extensions import TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver

class State(TypedDict):
    steps: str

# 用全局开关模拟：第一次执行时 step_2 报错，恢复执行时正常
_should_fail = True

def step_1(state: State):
    print("执行 step_1")
    return {"steps": state["steps"] + " -> step_1"}

def step_2(state: State):
    global _should_fail
    if _should_fail:
        _should_fail = False
        raise RuntimeError("模拟崩溃！")
    print("执行 step_2")
    return {"steps": state["steps"] + " -> step_2"}

builder = StateGraph(State)
builder.add_node("step_1", step_1)
builder.add_node("step_2", step_2)
builder.add_edge(START, "step_1")
builder.add_edge("step_1", "step_2")
builder.add_edge("step_2", END)
graph = builder.compile(checkpointer=InMemorySaver())

config = {"configurable": {"thread_id": "recovery-demo"}}

# 第一次执行：step_2 崩溃，但 step_1 的结果已被检查点保存
try:
    graph.invoke({"steps": "start"}, config)
except RuntimeError as e:
    print(f"捕获异常: {e}")

# 恢复执行：传入 None 表示从检查点继续，step_1 不会重复执行
result = graph.invoke(None, config)
print(f"恢复后的结果: {result}")   # start -> step_1 -> step_2
```

:::

### 4.3 流处理（Streaming）

LLM 应用响应往往需要数秒生成，流式输出是提升用户体验的关键。LangGraph 通过 `stream` / `astream` 提供多种流模式，通过 `stream_mode` 参数选择：

| stream_mode | 输出内容 | 典型用途 |
| --- | --- | --- |
| `"values"` | 每个超步后的**完整状态** | 展示当前全量状态 |
| `"updates"` | 每个节点产生的**增量更新** | 追踪各节点的输出 |
| `"messages"` | LLM 生成的 **token 级流** | 打字机效果的聊天界面 |
| `"custom"` | 节点内部通过 writer 发出的**自定义数据** | 进度条、中间日志 |
| `"debug"` | 尽可能详细的执行信息 | 调试 |

多个模式可以组合传入，如 `stream_mode=["updates", "messages"]`。

::: code-group

```python [values 模式]
# 每个超步后输出完整状态
for chunk in graph.stream(inputs, stream_mode="values"):
    print(chunk)
```

```python [updates 模式]
# 只输出每个节点产生的增量更新：{节点名: 更新内容}
for chunk in graph.stream(inputs, stream_mode="updates"):
    print(chunk)
```

```python [messages 模式]
# token 级流式输出，适合聊天场景的打字机效果
for message_chunk, metadata in graph.stream(inputs, stream_mode="messages"):
    if message_chunk.content:
        print(message_chunk.content, end="", flush=True)
```

```python [custom 模式]
from langgraph.config import get_stream_writer

def my_node(state: State):
    writer = get_stream_writer()
    writer({"progress": "已完成 50%"})   # 自定义进度信息
    # ... 继续处理 ...
    return {"result": "done"}

for chunk in graph.stream(inputs, stream_mode="custom"):
    print(chunk)   # {'progress': '已完成 50%'}
```

:::

::: info 讲义范围说明
原讲义在流处理章节之后还包含更多实战内容，本页整理至此。更多进阶用法（人机协作 interrupt、子图、多智能体编排）请参考 [LangGraph 官方文档](https://docs.langchain.com/oss/python/langgraph/overview)。
:::