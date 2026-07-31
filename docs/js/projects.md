# 精选开源项目

从 GitHub 精选的 JavaScript / 前端明星项目，覆盖框架源码、工程化与业务实战方向。

## 🖼️ 框架源码方向

### Vue 3

- **仓库**：[vuejs/core](https://github.com/vuejs/core) ⭐ 50k+
- **技术栈**：TypeScript + Monorepo (pnpm workspace) + Rollup + Vitest
- **项目介绍**：Vue 3 核心仓库，包含响应式系统、运行时与编译器三大模块。
- **项目亮点**：
  - `@vue/reactivity` 可独立阅读：Proxy + effect 依赖收集的教科书实现；
  - 编译时优化（PatchFlag / 静态提升 / Block Tree）体现「编译时 + 运行时」结合的设计哲学；
  - Monorepo 包拆分清晰，是学习大型 TS 项目组织方式的范本。

### React

- **仓库**：[facebook/react](https://github.com/facebook/react) ⭐ 240k+
- **技术栈**：JavaScript (Flow) + Fiber 架构 + Scheduler
- **项目介绍**：全球使用最广的 UI 库，Fiber 架构与并发特性是源码核心。
- **项目亮点**：
  - Fiber 双缓存树 + 时间切片实现可中断渲染，面试聊「React 18 并发」的根基；
  - Hooks 链表存储原理解释了「为什么 Hooks 不能写在条件语句里」；
  - Scheduler 的优先级调度（Lane 模型）是前端架构面试的高阶素材。

### Vite

- **仓库**：[vitejs/vite](https://github.com/vitejs/vite) ⭐ 75k+
- **技术栈**：TypeScript + esbuild + Rollup + ESM
- **项目介绍**：下一代前端构建工具，开发态基于原生 ESM 按需编译，生产态用 Rollup 打包。
- **项目亮点**：
  - 「开发不打包」的核心思路：拦截浏览器 ESM 请求、实时按需转换；
  - 依赖预构建（esbuild）解决 CommonJS 兼容与请求瀑布问题；
  - 插件机制兼容 Rollup 生态，钩子设计值得精读，工程化面试必备。

## 🛠️ 工程化 / 基础库方向

### axios

- **仓库**：[axios/axios](https://github.com/axios/axios) ⭐ 108k+
- **技术栈**：JavaScript + Promise + 适配器模式
- **项目介绍**：最流行的 HTTP 客户端，同时支持浏览器（XHR/fetch）与 Node.js。
- **项目亮点**：
  - 拦截器链（interceptors）基于 Promise 链实现，代码量小、设计精妙；
  - 适配器模式屏蔽浏览器 / Node 环境差异，跨端设计的经典案例；
  - 体量适中（核心几千行），公认的「第一个适合精读的前端源码」。

### NestJS

- **仓库**：[nestjs/nest](https://github.com/nestjs/nest) ⭐ 72k+
- **技术栈**：TypeScript + 装饰器 + 依赖注入 + Express/Fastify
- **项目介绍**：企业级 Node.js 服务端框架，架构深受 Angular / Spring 启发。
- **项目亮点**：
  - IoC 容器 + 装饰器元数据（reflect-metadata）实现依赖注入，Node 端的「Spring」；
  - 模块化 + 守卫 / 拦截器 / 管道的分层设计，服务端架构面试直接对标；
  - 全栈岗位（Node BFF）面试的最常考框架。

### VitePress / vuepress

- **仓库**：[vuejs/vitepress](https://github.com/vuejs/vitepress) ⭐ 15k+
- **技术栈**：TypeScript + Vite + Vue 3 + Markdown-it
- **项目介绍**：Vue 官方静态站点生成器（本站即基于 VitePress 构建）。
- **项目亮点**：
  - Markdown → Vue 组件的编译管线，理解 SSG（静态站点生成）原理的最短路径；
  - 主题系统 + 构建时数据加载（loader）设计简洁；
  - 与本站直接相关，改造本站主题就是现成的项目经历。

## 💼 业务实战方向（适合写进简历）

### vue-element-admin / vue-pure-admin

- **仓库**：[PanJiaChen/vue-element-admin](https://github.com/PanJiaChen/vue-element-admin) ⭐ 90k+ · [pure-admin/vue-pure-admin](https://github.com/pure-admin/vue-pure-admin) ⭐ 20k+
- **技术栈**：Vue 2 + Element UI / Vue 3 + Vite + TypeScript + Element Plus + Pinia
- **项目介绍**：前端中后台管理系统模板的两代标杆（前者 Vue2 经典，后者 Vue3 新秀）。
- **项目亮点**：
  - 动态路由 + 按钮级权限控制是前端权限面试题的完整参考实现；
  - 封装层设计（axios 二次封装、组件二次封装）可直接迁移到工作项目；
  - 面试常问的「大型前端项目如何组织」在这里都有答案。

### Excalidraw

- **仓库**：[excalidraw/excalidraw](https://github.com/excalidraw/excalidraw) ⭐ 100k+
- **技术栈**：TypeScript + React + Canvas + Firebase
- **项目介绍**：开源手绘风白板应用，支持多人实时协作。
- **项目亮点**：
  - Canvas 渲染引擎 + 图形碰撞检测，是「JS 处理复杂图形交互」的最佳学习对象；
  - 端到端加密的多人协作（WebSocket + CRDT 思想）为协同编辑面试提供素材；
  - 产品完成度极高，二次开发（如嵌入自己的项目）非常出彩。

### Next.js 全栈项目（Cal.com）

- **仓库**：[calcom/cal.com](https://github.com/calcom/cal.com) ⭐ 37k+
- **技术栈**：Next.js + TypeScript + tRPC + Prisma + PostgreSQL + Turborepo
- **项目介绍**：开源的日程预约平台（Calendly 替代品），生产级全栈项目。
- **项目亮点**：
  - tRPC 端到端类型安全 + Prisma ORM，代表当前 TS 全栈最主流技术组合；
  - Turborepo Monorepo 工程化实践，大型项目组织的现代方案；
  - 真实商业产品的代码质量，学习「工业级」React 写法的最佳样本。

::: tip 如何把开源项目写进简历
1. **由浅入深**：axios（几千行）→ Vue reactivity（万行）→ Vite / React（大型），循序渐进精读；
2. **实战落地**：基于 vue-pure-admin 搭一个完整业务系统，重点打磨权限与封装层设计；
3. **讲出深度**：面试说「我读过 Vue3 响应式源码，effect 的依赖清理是这样做的…」远胜「熟悉 Vue」。
:::
