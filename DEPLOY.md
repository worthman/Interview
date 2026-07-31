# 部署文档：将 Interview Hub 部署到 GitHub Pages

本文档提供从零开始将本站部署到 GitHub Pages 的完整步骤。

## 一、前置条件

- 一个 GitHub 账号；
- 本地已安装 [Git](https://git-scm.com/) 和 [Node.js](https://nodejs.org/)（建议 v18 以上，本项目使用 v22 开发）。

## 二、本地开发

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器（默认 http://localhost:5173）
npm run docs:dev

# 3. 生产构建（产物输出到 docs/.vitepress/dist）
npm run docs:build

# 4. 本地预览构建产物
npm run docs:preview
```

## 三、关键配置：base 路径

打开 `docs/.vitepress/config.mts`，根据你的仓库名修改 `base`：

| 部署地址 | base 取值 |
| --- | --- |
| `https://<用户名>.github.io/<仓库名>/` | `'/<仓库名>/'` |
| `https://<用户名>.github.io/`（仓库名为 `<用户名>.github.io`） | `'/'` |

本项目默认配置为 `base: '/Interview/'`，即假设仓库名为 **Interview**。
**如果你的仓库名不同，务必同步修改**，否则部署后页面样式和链接会全部失效（404）。

```ts
export default defineConfig({
  base: '/Interview/',   // ← 改成 '/你的仓库名/'
  ...
})
```

> 注意：`docs/.vitepress/config.mts` 中 `head` 里 favicon 的路径 `/Interview/logo.svg` 也需要随 base 同步修改。

## 四、创建 GitHub 仓库并推送代码

```bash
# 1. 初始化 Git 仓库（如果尚未初始化）
git init
git add .
git commit -m "feat: 初始化 Interview Hub 面试题网站"

# 2. 在 GitHub 上创建名为 Interview 的新仓库（不要勾选 README/gitignore）
#    然后关联远程仓库：
git remote add origin https://github.com/<你的用户名>/Interview.git

# 3. 推送到 main 分支
git branch -M main
git push -u origin main
```

## 五、启用 GitHub Pages（关键步骤）

1. 打开仓库页面 → **Settings** → 左侧菜单 **Pages**；
2. 在 **Build and deployment** 下的 **Source** 中，选择 **GitHub Actions**（不是 "Deploy from a branch"）；
3. 保存后无需其他配置。

> 本项目已内置部署工作流 `.github/workflows/deploy.yml`，它会：
> - 在每次推送到 `main` 分支时自动触发；
> - 使用 Node 22 安装依赖并执行 `npm run docs:build`；
> - 将 `docs/.vitepress/dist` 产物发布到 GitHub Pages。

## 六、触发部署与验证

1. 推送任意提交到 `main` 分支（或在 **Actions** 页签手动运行 "Deploy VitePress site to Pages" 工作流）；
2. 打开仓库的 **Actions** 页签，等待工作流执行完成（绿色 ✅，约 1~2 分钟）；
3. 访问 `https://<你的用户名>.github.io/Interview/` 查看站点。

## 七、日常更新流程

之后每次更新面试题内容，只需：

```bash
git add .
git commit -m "docs: 新增 XXX 面试题"
git push
```

推送后 GitHub Actions 会自动重新构建并发布，约 1~2 分钟后线上生效。

## 八、常见问题（FAQ)

### 0. build 失败：`HttpError: Not Found` / `Get Pages site failed`

`Setup Pages` 步骤查询不到 Pages 站点，说明仓库尚未启用 Pages。必须手动启用一次（一次性操作）：

到 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**，然后重新运行工作流。

注意：若看到 `Create Pages site failed: Resource not accessible by integration`，是因为 `enablement: true` 自动建站需要仓库 admin 权限，而工作流内置的 `GITHUB_TOKEN` 无法获得该权限，同样需要按上述方式手动启用。另外，免费个人账号的 **私有仓库无法使用 GitHub Pages**，需将仓库设为 Public 或升级付费计划。

### 1. 页面能打开但样式丢失 / 点击链接 404

`base` 配置与仓库名不匹配。检查 `docs/.vitepress/config.mts` 中的 `base` 是否为 `'/仓库名/'`（前后都要有斜杠）。

### 2. Actions 构建失败：`npm ci` 报错

- 确认 `package-lock.json` 已提交到仓库（`npm ci` 依赖它）；
- 若本地更换过 npm 源导致 lock 文件异常，删除 `node_modules` 与 `package-lock.json` 后重新 `npm install` 并提交。

### 3. Actions 显示成功但页面 404

- 确认 Settings → Pages → Source 已选择 **GitHub Actions**；
- 首次部署可能有几分钟 CDN 延迟，稍等后强制刷新（Ctrl+F5）。

### 4. 死链接导致构建失败

VitePress 默认检测到死链接会中断构建。修复文档中的无效链接，或在配置中临时添加 `ignoreDeadLinks: true`（不推荐长期使用）。

### 5. 想绑定自定义域名

1. Settings → Pages → Custom domain 填入域名并保存（会自动创建 CNAME）；
2. 在 DNS 服务商处添加 CNAME 记录指向 `<用户名>.github.io`；
3. 将 `base` 改回 `'/'` 并重新部署。

## 九、部署架构一览

```text
本地编写 Markdown ──git push──▶ GitHub 仓库 (main)
                                    │ 触发
                                    ▼
                        GitHub Actions 工作流
                        ├─ actions/checkout      拉取代码
                        ├─ actions/setup-node    安装 Node 22
                        ├─ npm ci                安装依赖
                        ├─ npm run docs:build    VitePress 构建
                        ├─ upload-pages-artifact 上传产物
                        └─ deploy-pages          发布
                                    │
                                    ▼
                    https://<用户名>.github.io/Interview/
```
