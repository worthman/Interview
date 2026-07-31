# 学习资料推荐

精选 Python 方向的书籍、教程与社区资源，按学习阶段排序。

## 📖 入门教程

| 资料 | 类型 | 地址 | 推荐理由 |
| --- | --- | --- | --- |
| 官方 Tutorial（中文） | 在线文档 | [docs.python.org/zh-cn/3/tutorial/](https://docs.python.org/zh-cn/3/tutorial/) | 最权威的入门教程，覆盖语言核心 |
| 廖雪峰 Python 教程 | 在线教程 | [liaoxuefeng.com](https://liaoxuefeng.com/books/python/introduction/) | 中文入门经典，配套练习 |
| 《Python Crash Course》 | 书籍 | — | 蟒蛇书，零基础友好，项目驱动 |
| Real Python | 在线教程 | [realpython.com](https://realpython.com/) | 英文站，专题文章质量极高 |

## 📚 进阶必读

| 资料 | 类型 | 地址 | 推荐理由 |
| --- | --- | --- | --- |
| 《Fluent Python（流畅的 Python）》第 2 版 | 书籍 | [示例代码](https://github.com/fluentpython/example-code-2e) | 进阶圣经：数据模型、装饰器、协程、元编程 |
| 《Effective Python》第 2 版 | 书籍 | [示例代码](https://github.com/bslatkin/effectivepython) | 90 条编写高质量 Python 的具体建议 |
| 《CPython Internals》 | 书籍 | [realpython.com/products/cpython-internals-book/](https://realpython.com/products/cpython-internals-book/) | 深入解释器源码：编译、GIL、内存管理 |
| Python Cookbook 第 3 版（中文） | 在线书 | [python3-cookbook.readthedocs.io](https://python3-cookbook.readthedocs.io/zh-cn/latest/) | 数据结构、并发、元编程实用配方 |
| SuperFastPython | 博客 | [superfastpython.com](https://superfastpython.com/) | 并发专题最全站点：threading / multiprocessing / asyncio |

## 🎯 面试专项

| 资料 | 类型 | 地址 | 推荐理由 |
| --- | --- | --- | --- |
| interview_python | GitHub 仓库 | [github.com/taizilongxu/interview_python](https://github.com/taizilongxu/interview_python) | 中文 Python 面试题集，星标数万 |
| python-interview-questions | GitHub 仓库 | [github.com/kenwoodjw/python_interview_question](https://github.com/kenwoodjw/python_interview_question) | 300+ 中文面试题带答案 |
| LeetCode | 刷题平台 | [leetcode.cn](https://leetcode.cn/) | 算法题用 Python 刷，熟悉常用内置函数 |
| pytudes | GitHub 仓库 | [github.com/norvig/pytudes](https://github.com/norvig/pytudes) | Peter Norvig 的 Python 练习曲，代码品味标杆 |

## 🔥 掘金热门面试文章（近两年）

| 文章 | 内容亮点 |
| --- | --- |
| [一文搞懂 Python 并发：GIL、多线程 / 多进程 / 协程怎么选](https://juejin.cn/post/7651932218912522280) | 面试最高频的并发选型题：I/O 密集 vs CPU 密集的完整决策框架 |
| [Python 面试官：你来解释一下协程的实现原理](https://juejin.cn/post/7494149952697991178) | 从 yield 到 asyncio 的协程演进史，含常用 API 与使用场景 |
| [Python 并发编程：从 GIL 的枷锁到异步的自由](https://juejin.cn/post/7468659119278669835) | 并发模型三阶段演进梳理，适合建立完整知识图谱 |
| [后端 Python / Node 面试题（完整答案版）](https://juejin.cn/post/7643355476539867142) | FastAPI 特性、Pydantic 校验、依赖注入等现代 Python 后端考点含标准答案 |
| [FastAPI 面试题系统总结](https://juejin.cn/post/7616650313060597811) | 由浅入深覆盖 FastAPI 高频考点：依赖注入、异步、性能原理 |
| [Python 多线程、多进程与协程面试题解析](https://juejin.cn/post/7358649535382994984) | 逐题解析常见并发面试题，适合刷题前查漏补缺 |
| [Python 并发编程模型：面试中的重点考察点](https://juejin.cn/post/7358709354423943203) | 总结并发面试四大易错点：并发/并行混淆、GIL 影响、IPC、协程调度 |

::: warning 阅读提示
掘金文章质量参差不齐且可能随时间失效，建议以官方文档与本站题解为准，文章作为面试视角与真题风向的补充参考。
:::

## 🌐 社区与资讯

- [Python 官方论坛](https://discuss.python.org/) —— PEP 讨论第一现场
- [Python Weekly](https://www.pythonweekly.com/) —— 每周精选资讯邮件
- [PyCoder's Weekly](https://pycoders.com/) —— 高质量周刊
- [Awesome Python](https://github.com/vinta/awesome-python) —— 分类齐全的资源大全

::: tip 学习路线建议
**入门**：官方 Tutorial + 廖雪峰教程 → **进阶**：《流畅的 Python》精读（重点：数据模型 / 装饰器 / 生成器 / 协程）→ **面试冲刺**：interview_python 过题 + 本站高频题 → **深挖**：CPython 源码（dict / GIL 实现）。
:::
