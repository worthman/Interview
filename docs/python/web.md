# Python Web 开发与框架

## 📑 本页题目导航

| # | 题目 | 难度 |
| --- | --- | --- |
| 1 | [Django、Flask、FastAPI 三大框架如何选型？](#q1) | 必考 |
| 2 | [WSGI 和 ASGI 有什么区别？](#q2) | 进阶 |
| 3 | [FastAPI 的依赖注入（Depends）是如何工作的？有什么好处？](#q3) | 进阶 |
| 4 | [ORM 的 N+1 查询问题是什么？如何解决？](#q4) | 高频 |
| 5 | [什么是 Pydantic？它在 FastAPI 中扮演什么角色？](#q5) | 基础 |
| 6 | [如何设计一个高并发的 Python Web 服务？](#q6) | 系统设计 |

## Django、Flask、FastAPI 三大框架如何选型？ <Badge type="tip" text="必考" /> {#q1}

::: details 参考答案
| 维度 | Django | Flask | FastAPI |
| --- | --- | --- | --- |
| 定位 | 全家桶（batteries included） | 轻量微框架 | 现代异步 API 框架 |
| 内置能力 | ORM、Admin、认证、表单、迁移 | 仅核心（路由 + 模板），插件扩展 | 数据校验（Pydantic）、自动 API 文档 |
| 异步支持 | 3.0+ 逐步支持（ASGI） | 原生同步为主 | 原生 async/await |
| 性能 | 中 | 中 | 高（基于 Starlette + uvloop） |
| 典型场景 | 内容管理、后台系统、快速全栈开发 | 小型服务、灵活定制 | 微服务 API、AI 模型服务、高并发 I/O |

**选型建议**：
- 需要完整后台（Admin）与快速 CRUD → Django；
- 简单服务、想完全掌控技术栈 → Flask;
- 纯 API 服务、高并发、AI 服务化（LLM 推理接口几乎清一色 FastAPI） → FastAPI。

**面试加分点**：FastAPI 的三大卖点——Pydantic 类型校验（请求/响应自动验证与序列化）、自动生成 OpenAPI/Swagger 文档、依赖注入系统（Depends）。
:::

## WSGI 和 ASGI 有什么区别？ <Badge type="warning" text="进阶" /> {#q2}

::: details 参考答案
两者都是 Python Web 服务器与应用之间的**接口规范**：

**WSGI（Web Server Gateway Interface）**：
- 同步阻塞模型：一个请求占用一个 worker（进程/线程）直到响应完成；
- 应用签名：`app(environ, start_response)`；
- 服务器：Gunicorn、uWSGI；框架：Django（传统模式）、Flask；
- 局限：不支持 WebSocket、长连接、服务器推送。

**ASGI（Asynchronous Server Gateway Interface）**：
- 异步事件驱动：单 worker 可并发处理大量连接；
- 应用签名：`async def app(scope, receive, send)`，基于消息事件；
- 支持 HTTP、**WebSocket**、SSE、HTTP/2；
- 服务器：Uvicorn、Hypercorn、Daphne；框架：FastAPI、Starlette、Django（ASGI 模式）。

**部署实践**：生产环境常用 `Gunicorn + UvicornWorker` 组合——Gunicorn 负责多进程管理与优雅重启，Uvicorn worker 提供异步事件循环：

```bash
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
```
:::

## FastAPI 的依赖注入（Depends）是如何工作的？有什么好处？ <Badge type="warning" text="进阶" /> {#q3}

::: details 参考答案
**工作机制**：路径操作函数的参数用 `Depends(callable)` 声明依赖，FastAPI 在处理请求时自动解析依赖树——先执行依赖函数（可嵌套），将返回值注入到处理函数。

```python
from fastapi import FastAPI, Depends, HTTPException, Header

app = FastAPI()

# 依赖1：数据库会话（yield 形式支持清理逻辑）
async def get_db():
    db = SessionLocal()
    try:
        yield db          # yield 之后的代码在响应完成后执行
    finally:
        db.close()

# 依赖2：当前用户（依赖可以再依赖其他依赖）
async def get_current_user(token: str = Header(...), db=Depends(get_db)):
    user = await verify_token(db, token)
    if not user:
        raise HTTPException(status_code=401)
    return user

@app.get("/orders")
async def list_orders(user=Depends(get_current_user), db=Depends(get_db)):
    return await query_orders(db, user.id)
```

**好处**：
1. **解耦与复用**：认证、数据库会话、分页参数等横切逻辑写一次到处用；
2. **可测试性**：`app.dependency_overrides[get_db] = fake_db` 一行替换依赖，轻松做单元测试；
3. **自动文档**：依赖中声明的参数（Header、Query）自动出现在 OpenAPI 文档中；
4. **层级缓存**：同一请求中相同依赖默认只执行一次（`use_cache=True`）。
:::

## ORM 的 N+1 查询问题是什么？如何解决？ <Badge type="danger" text="高频" /> {#q4}

::: details 参考答案
**问题描述**：查询 N 条主记录后，遍历访问其关联对象时，ORM 惰性加载导致**每条记录再触发一次 SQL**，总计 1 + N 条查询。

```python
# Django 示例：1 条查订单 + N 条查用户 = N+1 条 SQL
orders = Order.objects.all()            # SELECT * FROM order
for o in orders:
    print(o.user.name)                  # 每次触发 SELECT * FROM user WHERE id=...
```

**解决方案（Django）**：

```python
# select_related：外键/一对一 → SQL JOIN 一次取回
orders = Order.objects.select_related("user")

# prefetch_related：多对多/反向外键 → 两条 SQL + 内存关联
orders = Order.objects.prefetch_related("items")
```

**解决方案（SQLAlchemy）**：

```python
from sqlalchemy.orm import joinedload, selectinload

# joinedload：JOIN 方式
stmt = select(Order).options(joinedload(Order.user))

# selectinload：IN 子查询方式（集合关系推荐）
stmt = select(Order).options(selectinload(Order.items))
```

**面试加分点**：
- 如何发现 N+1？→ 开发期打印 SQL 日志、Django Debug Toolbar、APM 监控慢接口的查询次数；
- `select_related`（JOIN，单条 SQL，适合一对一）与 `prefetch_related`（两条 SQL，适合一对多/多对多）的本质区别要能讲清。
:::

## 什么是 Pydantic？它在 FastAPI 中扮演什么角色？ <Badge type="tip" text="基础" /> {#q5}

::: details 参考答案
**Pydantic** 是基于 Python 类型注解的**数据校验与序列化库**（v2 核心用 Rust 重写，性能大幅提升）。

```python
from pydantic import BaseModel, Field, field_validator

class CreateUserRequest(BaseModel):
    name: str = Field(min_length=2, max_length=20)
    age: int = Field(ge=0, le=150)
    email: str

    @field_validator("email")
    @classmethod
    def check_email(cls, v: str) -> str:
        if "@" not in v:
            raise ValueError("邮箱格式不正确")
        return v.lower()

# 校验失败抛出 ValidationError，含详细的字段级错误信息
user = CreateUserRequest(name="张三", age=25, email="ZHANG@X.COM")
user.model_dump()        # 转 dict
user.model_dump_json()   # 转 JSON 字符串
```

**在 FastAPI 中的角色**：
1. **请求校验**：请求体自动解析为 Pydantic 模型，非法数据自动返回 422 与详细错误；
2. **响应序列化**：`response_model` 声明返回结构，自动过滤多余字段；
3. **文档生成**：模型自动转为 JSON Schema，驱动 Swagger UI；
4. **配置管理**：`pydantic-settings` 从环境变量加载类型安全的配置。

**面试加分点**：Pydantic 也是 LLM 结构化输出的事实标准——OpenAI/LangChain 的 Structured Output 直接用 Pydantic 模型定义 Schema。
:::

## 如何设计一个高并发的 Python Web 服务？ <Badge type="danger" text="系统设计" /> {#q6}

::: details 参考答案
可以分层作答：

**1. 应用层**
- FastAPI + async/await 全异步链路（异步 DB 驱动 asyncpg、异步 HTTP 客户端 httpx、异步缓存 redis-py async）；
- 阻塞操作隔离：CPU 密集任务丢给进程池或独立服务，同步库调用走 `run_in_executor`；
- 多进程部署：Gunicorn 多 worker（一般 CPU 核数 × 1~2）充分利用多核。

**2. 缓存层**
- Redis 缓存热点数据（Cache-Aside 模式），注意缓存穿透（空值缓存/布隆过滤器）、击穿（互斥重建/逻辑过期）、雪崩（过期时间加随机抖动）；
- 本地缓存（进程内 LRU）挡一层超热点。

**3. 数据层**
- 连接池（asyncpg pool / SQLAlchemy pool）避免频繁建连；
- 读写分离、慢查询治理（索引、N+1 消除）；
- 重活异步化：耗时任务投递到 Celery / ARQ 消息队列，接口立即返回任务 ID。

**4. 架构层**
- Nginx 反向代理 + 负载均衡，多实例水平扩展（服务无状态化，会话放 Redis）；
- 限流（令牌桶）、熔断降级、超时控制防止级联故障。

**5. 可观测性**
- Prometheus 指标（QPS、P99 延迟、错误率）+ 结构化日志 + 分布式追踪（OpenTelemetry）。

**面试加分点**：给出量化思路——先压测（locust）找瓶颈，再针对性优化，避免"一上来就堆架构"。
:::
