# 官方地址导航

收录 Python 生态主流框架与工具的官方网站、文档与 GitHub 仓库。

## 🐍 语言官方

| 名称 | 地址 | 说明 |
| --- | --- | --- |
| Python 官网 | [python.org](https://www.python.org/) | 官方下载与新闻 |
| 官方文档（中文） | [docs.python.org/zh-cn/3/](https://docs.python.org/zh-cn/3/) | 标准库 + 语言参考，中文翻译 |
| PEP 索引 | [peps.python.org](https://peps.python.org/) | Python 增强提案（PEP 8 / PEP 484 等必读） |
| PyPI | [pypi.org](https://pypi.org/) | 官方第三方包仓库 |
| CPython 源码 | [github.com/python/cpython](https://github.com/python/cpython) | 解释器源码，GIL / dict 实现可直接查阅 |

## 🌐 Web 框架

| 名称 | 官网 / 文档 | GitHub | 说明 |
| --- | --- | --- | --- |
| Django | [djangoproject.com](https://www.djangoproject.com/) | [django/django](https://github.com/django/django) | 全功能重量级框架，自带 ORM / Admin |
| FastAPI | [fastapi.tiangolo.com](https://fastapi.tiangolo.com/zh/) | [fastapi/fastapi](https://github.com/fastapi/fastapi) | 高性能异步框架，类型提示驱动，自动生成 API 文档 |
| Flask | [flask.palletsprojects.com](https://flask.palletsprojects.com/) | [pallets/flask](https://github.com/pallets/flask) | 轻量微框架，插件生态丰富 |
| Tornado | [tornadoweb.org](https://www.tornadoweb.org/) | [tornadoweb/tornado](https://github.com/tornadoweb/tornado) | 老牌异步网络库与 Web 框架 |

## 🧰 常用库与工具

| 名称 | 官网 / 文档 | GitHub | 说明 |
| --- | --- | --- | --- |
| SQLAlchemy | [sqlalchemy.org](https://www.sqlalchemy.org/) | [sqlalchemy/sqlalchemy](https://github.com/sqlalchemy/sqlalchemy) | 最主流的 ORM / SQL 工具包 |
| Pydantic | [docs.pydantic.dev](https://docs.pydantic.dev/) | [pydantic/pydantic](https://github.com/pydantic/pydantic) | 数据校验库，FastAPI 的基石 |
| Celery | [docs.celeryq.dev](https://docs.celeryq.dev/) | [celery/celery](https://github.com/celery/celery) | 分布式任务队列 |
| pytest | [pytest.org](https://docs.pytest.org/) | [pytest-dev/pytest](https://github.com/pytest-dev/pytest) | 事实标准的测试框架 |
| uv | [docs.astral.sh/uv](https://docs.astral.sh/uv/) | [astral-sh/uv](https://github.com/astral-sh/uv) | Rust 编写的极速包管理器（pip/venv 替代品） |
| Ruff | [docs.astral.sh/ruff](https://docs.astral.sh/ruff/) | [astral-sh/ruff](https://github.com/astral-sh/ruff) | 极速 Linter + Formatter |

## 📊 数据科学与 AI

| 名称 | 官网 | GitHub | 说明 |
| --- | --- | --- | --- |
| NumPy | [numpy.org](https://numpy.org/) | [numpy/numpy](https://github.com/numpy/numpy) | 科学计算基础库 |
| pandas | [pandas.pydata.org](https://pandas.pydata.org/) | [pandas-dev/pandas](https://github.com/pandas-dev/pandas) | 数据分析事实标准 |
| PyTorch | [pytorch.org](https://pytorch.org/) | [pytorch/pytorch](https://github.com/pytorch/pytorch) | 深度学习主流框架 |
| scikit-learn | [scikit-learn.org](https://scikit-learn.org/) | [scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn) | 传统机器学习库 |

::: tip 使用建议
面试常问「Python 3.12 / 3.13 有什么新特性」，建议关注官方 [What's New](https://docs.python.org/zh-cn/3/whatsnew/) 页面，重点了解 free-threaded（无 GIL）模式与 JIT 编译器进展。
:::
