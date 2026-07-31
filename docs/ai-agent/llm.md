# LLM 核心原理

## 请简述 Transformer 的整体架构 <Badge type="tip" text="基础" />

::: details 参考答案
Transformer 由《Attention Is All You Need》（2017）提出，核心是**完全基于注意力机制**，抛弃了 RNN 的顺序计算。

**整体结构**（原始 Encoder-Decoder 架构）：

- **Encoder**（N 层堆叠）：多头自注意力 → Add & Norm → 前馈网络（FFN） → Add & Norm；
- **Decoder**（N 层堆叠）：带掩码的多头自注意力 → 交叉注意力（关注 Encoder 输出） → FFN，每个子层同样有残差连接与层归一化；
- **其他组件**：词嵌入（Token Embedding）、位置编码（Positional Encoding）、输出端的线性层 + Softmax。

**三大架构流派**：

| 架构 | 代表模型 | 适用场景 |
| --- | --- | --- |
| Encoder-only | BERT | 理解类任务（分类、抽取） |
| Decoder-only | GPT、Llama、Qwen | 生成类任务（当前 LLM 主流） |
| Encoder-Decoder | T5、BART | 翻译、摘要等 Seq2Seq 任务 |

**关键理解**：现代 LLM 几乎都是 Decoder-only + 因果掩码（Causal Mask），通过"预测下一个 Token"完成预训练。
:::

## Self-Attention 的计算过程是什么？为什么要除以 √d_k？ <Badge type="warning" text="进阶" />

::: details 参考答案
**计算过程**：

1. 输入序列的每个 Token 向量分别乘以三个可学习矩阵 W_Q、W_K、W_V，得到 Query、Key、Value；
2. 计算注意力分数并加权求和：

$$
\text{Attention}(Q, K, V) = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V
$$

3. **多头注意力（Multi-Head）**：将 Q/K/V 拆分为 h 个头并行计算，再拼接投影——让模型从不同子空间捕捉不同类型的依赖关系。

**为什么除以 √d_k（缩放因子）？**

- 当维度 d_k 较大时，Q·K 点积的方差会随 d_k 线性增大（假设分量独立且方差为 1，点积方差为 d_k）；
- 过大的点积值会将 softmax 推入**梯度极小的饱和区**（输出接近 one-hot），导致训练不稳定、梯度消失；
- 除以 √d_k 将方差重新归一到 1，保持 softmax 处于梯度健康的区间。

**常见追问**：*Self-Attention 的时间复杂度？* → O(n²·d)，n 为序列长度。这也是长上下文优化（FlashAttention、稀疏注意力、线性注意力）的动机。
:::

## KV Cache 是什么？为什么能加速推理？ <Badge type="warning" text="进阶" />

::: details 参考答案
**背景**：LLM 自回归生成时，每生成一个新 Token 都要对**全部历史 Token** 做注意力计算。若不做优化，第 t 步需要重新计算前 t-1 个 Token 的 Key 和 Value，存在大量重复计算。

**KV Cache 原理**：
- 历史 Token 的 K、V 在生成过程中**不会改变**（因果掩码保证），因此可以缓存起来；
- 每步只需计算**新 Token** 的 Q、K、V，将新 K/V 追加进缓存，再用新 Q 与全部缓存的 K/V 做注意力；
- 使每步计算量从 O(t²) 降为 O(t)。

**代价与优化**：
- 显存占用大：`2 × 层数 × 头数 × head_dim × 序列长度 × 精度字节数`，长上下文场景下 KV Cache 可能超过模型权重本身；
- 优化手段：
  - **MQA / GQA**：多个 Query 头共享一组（或少数几组）K/V 头，直接压缩缓存量（Llama 3、Qwen 均采用 GQA）；
  - **PagedAttention**（vLLM）：借鉴操作系统分页管理显存，消除碎片；
  - **量化 KV Cache**：如 INT8/FP8 存储。

**面试加分点**：能解释 Prefill（首 Token 前的并行计算，算力瓶颈）与 Decode（逐 Token 生成，显存带宽瓶颈）两阶段差异。
:::

## SFT、RLHF、DPO 分别是什么？它们的关系是怎样的？ <Badge type="warning" text="进阶" />

::: details 参考答案
这是 LLM 对齐（Alignment）训练的三个关键技术：

**1. SFT（Supervised Fine-Tuning，监督微调）**
- 用高质量"指令-回答"对做监督学习，让基座模型学会遵循指令的格式与风格；
- 是对齐流程的第一步，决定模型的基本行为模式。

**2. RLHF（Reinforcement Learning from Human Feedback）**
- 三阶段：SFT → 训练奖励模型（RM，学习人类偏好排序） → 用 PPO 算法以 RM 打分为奖励优化策略模型；
- 效果好但工程复杂：需同时维护 4 个模型（策略、参考、奖励、价值），训练不稳定、成本高。

**3. DPO（Direct Preference Optimization）**
- 跳过显式奖励模型，直接在偏好数据对（chosen vs rejected）上优化策略；
- 数学上证明与 RLHF 目标等价，但训练更简单稳定（只需策略模型 + 冻结的参考模型）；
- 局限：离线学习，效果上限受偏好数据质量制约。

**关系总结**：`基座模型 → SFT →（RLHF 或 DPO 等偏好优化）→ 对话模型`。

**面试加分点**：提及后续演进——GRPO（DeepSeek-R1 使用，面向可验证奖励的推理强化学习）、RLAIF（用 AI 反馈替代人类标注）。
:::

## LoRA 微调的原理是什么？相比全量微调有什么优劣？ <Badge type="tip" text="基础" />

::: details 参考答案
**原理**：LoRA（Low-Rank Adaptation）基于一个假设——微调时权重的变化量 ΔW 是**低秩**的。因此冻结原始权重 W，只训练两个小矩阵：

$$
W' = W + \Delta W = W + BA, \quad B \in \mathbb{R}^{d \times r},\ A \in \mathbb{R}^{r \times k},\ r \ll \min(d, k)
$$

- 训练参数量从 d×k 降为 r×(d+k)，通常只有原模型的 0.1%~1%；
- 推理时可将 BA 合并回 W，**零额外延迟**。

**优势**：
- 显存/算力需求大幅降低（配合 QLoRA 量化，单卡可微调 70B 模型）；
- 一个基座 + 多个 LoRA 适配器，可低成本支持多任务切换；
- 不易灾难性遗忘（原权重冻结）。

**劣势**：
- 拟合能力上限低于全量微调，对与预训练分布差异极大的任务效果有限；
- 超参（秩 r、alpha、作用层）需要调优。

**常见追问**：*QLoRA 的改进点？* → 将基座权重量化为 4-bit（NF4）存储，反量化计算，配合分页优化器进一步降低显存。
:::

## 什么是大模型的幻觉（Hallucination）？如何缓解？ <Badge type="danger" text="高频" />

::: details 参考答案
**定义**：模型生成看似流畅合理、但与事实不符或无中生有的内容。

**产生原因**：
1. 训练数据中本身含有错误/过时信息；
2. 语言模型的本质是"下一个 Token 的概率预测"，优化目标是流畅性而非真实性；
3. 知识截止日期之后的信息模型不可能知道；
4. 解码策略的随机采样引入不确定性。

**缓解手段（按层次）**：

| 层次 | 方法 |
| --- | --- |
| 数据层 | 提高预训练/微调数据质量，注入拒答样本（教模型说"我不知道"） |
| 模型层 | RLHF 对齐诚实性、事实性偏好优化 |
| 推理层 | 降低 temperature、Self-Consistency（多次采样取一致答案） |
| 系统层 | **RAG**（最有效的工程手段，用检索到的事实约束生成）、要求模型引用来源、外部事实校验器二次验证 |
| 交互层 | 提示词要求"仅基于给定上下文回答，找不到答案时明确说明" |

**面试加分点**：区分两类幻觉——**事实性幻觉**（与世界知识冲突）与**忠实性幻觉**（与给定上下文冲突），RAG 主要解决前者，但可能引入后者（模型无视检索内容自由发挥）。
:::

## Temperature、Top-p、Top-k 这些解码参数分别控制什么？ <Badge type="tip" text="基础" />

::: details 参考答案
这些参数控制 LLM 从概率分布中**采样下一个 Token** 的策略：

**Temperature（温度）**
- 对 logits 做缩放：`softmax(logits / T)`；
- T → 0：分布尖锐化，趋近贪心解码，输出确定、保守；
- T > 1：分布平坦化，输出多样但更易出错；
- 经验值：代码/事实问答 0~0.3，创意写作 0.7~1.0。

**Top-k**
- 只保留概率最高的 k 个候选 Token，重新归一化后采样；
- k 固定不变，无法适应分布形状（分布尖锐时 k 太大、平坦时 k 太小）。

**Top-p（核采样，Nucleus Sampling）**
- 按概率从高到低累加，保留累计概率达到 p 的最小 Token 集合；
- 候选集大小**动态自适应**分布形状，通常优于 Top-k，常用 p = 0.9~0.95。

**组合顺序**：一般先 Top-k → 再 Top-p → 温度缩放后采样（不同框架实现顺序略有差异）。

**常见追问**：*为什么设置了 temperature=0 输出还可能不一致？* → 浮点运算的非确定性（GPU 并行归约顺序）、MoE 路由、批处理差异等。
:::

## Tokenizer 是什么？为什么它对 AI 应用工程很重要？ <Badge type="tip" text="基础" />

::: details 参考答案
**Tokenizer（分词器）** 负责把文本切分为模型真正处理的最小单元——**Token**。模型处理的既不是字符也不是单词，主流方案是子词（Subword）算法：BPE（GPT 系列）、WordPiece（BERT）、SentencePiece/Unigram（LLaMA、T5）。

**为什么工程上必须理解 Tokenizer**：

| 影响维度 | 说明 |
| --- | --- |
| 上下文长度 | 上下文窗口按 Token 计数，同一段文本不同 Tokenizer 切出的 Token 数可能差很多 |
| 计费成本 | API 按 Token 计费，中文通常 1 字 ≈ 1~2 Token，成本评估必须基于实际 Tokenizer |
| 分块与截断 | RAG 的 chunk_size、截断策略都以 Token 为单位，用字符数估算会出错 |
| 多语言表现 | 以英文语料为主训练的 Tokenizer 对中文切分效率低（同样内容占用更多 Token） |

**面试加分点**：能说明"为什么 9.11 > 9.9 这类错误与 Tokenizer 有关"（数字被切成不同 Token 片段影响比较）、以及做成本预估时应调用官方 tokenizer（如 tiktoken）实测而不是拍脑袋。
:::

## 量化、蒸馏、LoRA 分别解决什么问题？如何选择？ <Badge type="warning" text="进阶" />

::: details 参考答案
三者都是"让大模型更省资源"的手段，但关注点完全不同：

| 技术 | 原理 | 关注点 | 典型场景 |
| --- | --- | --- | --- |
| **量化（Quantization）** | 权重从 FP16 降到 INT8/INT4 等低精度 | **部署压缩**：降低显存与推理成本 | 单卡部署大模型、边缘推理（GPTQ/AWQ/GGUF） |
| **蒸馏（Distillation）** | 小模型（学生）学习大模型（教师）的输出分布 | **模型缩小**：得到轻量替代品 | 高并发在线服务、端侧模型 |
| **LoRA** | 冻结原权重，只训练低秩增量矩阵 | **低成本微调**：领域定制 | 有限算力下做风格/领域适配 |

**选择思路**：
- 模型能力够用但**跑不起/太贵** → 量化；
- 需要**更小的模型**长期高并发服务 → 蒸馏（或直接选小尺寸开源模型）;
- 模型能力不够贴合**领域风格/术语** → LoRA 微调；
- 三者可叠加：先 LoRA 微调，再量化部署（如 QLoRA 直接在量化模型上微调）。

**常见追问**：*量化会损失多少效果？* → INT8 几乎无损，INT4 在复杂推理任务上可能有可感知下降，需用业务评测集实测而非只看通用榜单。
:::
