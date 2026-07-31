# 贡献指南：如何编写面试题

本站所有面试题均使用 **Markdown** 编写，遵循统一的格式规范，让内容整洁一致、便于搜索。

## 📁 目录结构

```text
docs/
├── .vitepress/
│   ├── config.mts          # 站点配置（导航、侧边栏、搜索）
│   └── theme/              # 自定义主题样式
├── index.md                # 首页
├── ai-agent/               # AI Agent 专题
├── python/                 # Python 专题
├── java/                   # Java 专题
└── contribute.md           # 本页
```

## ✍️ 题目编写模板

每道题目遵循以下结构：**二级标题（题目）+ 难度徽章 + 折叠答案**。

````markdown
## 题目内容写在这里？ <Badge type="tip" text="基础" />

::: details 参考答案
答案正文，支持所有 Markdown 语法。

**代码示例**：

```python
def hello():
    print("Hello, Interview Hub!")
```

**常见追问**：可以补充面试官的延伸问题。
:::
````

## 🏷️ 难度徽章规范

| 徽章写法 | 效果 | 适用 |
| --- | --- | --- |
| `<Badge type="tip" text="基础" />` | 绿色 | 基础/必考入门题 |
| `<Badge type="warning" text="进阶" />` | 黄色 | 进阶原理题 |
| `<Badge type="danger" text="高频" />` | 红色 | 高频/高级/系统设计题 |

## 🧩 常用 Markdown 扩展

VitePress 提供了实用的容器语法：

```markdown
::: tip 提示
绿色提示框
:::

::: warning 注意
黄色警告框
:::

::: danger 危险
红色警告框
:::

::: details 点击展开
折叠内容（本站答案统一用它包裹）
:::
```

代码块支持行高亮与语言标注：

````markdown
```java{2}
int a = 1;
int b = 2;  // 本行会被高亮
```
````

## ➕ 新增一个题目分类

1. 在 `docs/` 下创建新目录，如 `docs/golang/`，添加 `index.md` 与内容页；
2. 在 `docs/.vitepress/config.mts` 的 `nav` 中添加导航入口；
3. 在 `sidebar` 中添加对应的侧边栏配置；
4. 提交后 GitHub Actions 会自动构建部署。

## ✅ 提交流程

```bash
git checkout -b feat/add-golang-questions   # 创建分支
# ... 编写内容 ...
npm run docs:dev                            # 本地预览确认效果
git add . && git commit -m "feat: 新增 Golang 面试题"
git push origin feat/add-golang-questions   # 发起 Pull Request
```
