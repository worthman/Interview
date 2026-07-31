# Interview Hub 📚

> 基于 [VitePress](https://vitepress.dev/) 构建的技术面试题知识库，收录 **AI Agent**、**Python**、**Java** 三大方向的高频面试题与深度解析。

## ✨ 特性

- 🤖 **AI Agent 专题**：Agent 架构、LLM 原理、RAG、MCP、多 Agent 协作等前沿考点
- 🐍 **Python 专题**：语言基础、装饰器/生成器、GIL 并发模型、asyncio、Web 框架
- ☕ **Java 专题**：集合框架、JUC 并发、JVM 调优、Spring 生态
- 🔍 **本地全文搜索**：无需第三方服务，秒级定位题目
- 📝 **Markdown 驱动**：题目编写零门槛，支持代码高亮、折叠答案、难度徽章
- 🚀 **自动化部署**：GitHub Actions 推送即发布到 GitHub Pages

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 本地开发（http://localhost:5173）
npm run docs:dev

# 生产构建
npm run docs:build

# 预览构建产物
npm run docs:preview
```

## 📁 项目结构

```text
.
├── .github/workflows/deploy.yml   # GitHub Actions 自动部署工作流
├── docs/
│   ├── .vitepress/
│   │   ├── config.mts             # 站点配置（导航/侧边栏/搜索/base）
│   │   └── theme/                 # 自定义主题样式
│   ├── public/                    # 静态资源（logo 等）
│   ├── index.md                   # 首页
│   ├── ai-agent/                  # AI Agent 面试题
│   ├── python/                    # Python 面试题
│   ├── java/                      # Java 面试题
│   └── contribute.md              # 贡献指南（题目编写规范）
├── DEPLOY.md                      # 完整部署文档
└── package.json
```

## 📖 文档

- [部署文档](./DEPLOY.md)：从零部署到 GitHub Pages 的完整步骤与 FAQ
- [贡献指南](./docs/contribute.md)：面试题的 Markdown 编写规范

## 📄 License

MIT
