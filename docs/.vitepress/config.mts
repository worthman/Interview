import { defineConfig } from 'vitepress'

// GitHub Pages 部署配置说明：
// 如果部署到 https://<用户名>.github.io/<仓库名>/，base 需设置为 '/<仓库名>/'
// 如果部署到 https://<用户名>.github.io/（仓库名为 <用户名>.github.io），base 设置为 '/'
export default defineConfig({
  base: '/Interview/',
  lang: 'zh-CN',
  title: 'Interview Hub',
  description: 'AI Agent、Python、Java、JavaScript 面试题知识库 —— 系统化整理高频面试题与深度解析',
  lastUpdated: true,
  cleanUrls: true,

  // 启用数学公式支持（LLM 原理页面使用）
  markdown: {
    math: true
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/Interview/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#3451b2' }]
  ],

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Interview Hub',

    nav: [
      { text: '首页', link: '/' },
      { text: 'AI Agent', link: '/ai-agent/', activeMatch: '/ai-agent/' },
      { text: 'Python', link: '/python/', activeMatch: '/python/' },
      { text: 'Java', link: '/java/', activeMatch: '/java/' },
      { text: 'JavaScript', link: '/js/', activeMatch: '/js/' },
      { text: '贡献指南', link: '/contribute' }
    ],

    sidebar: {
      '/ai-agent/': [
        {
          text: 'AI Agent 面试题',
          items: [
            { text: '专题导览', link: '/ai-agent/' },
            { text: 'Agent 基础概念', link: '/ai-agent/basics' },
            { text: 'LLM 核心原理', link: '/ai-agent/llm' },
            { text: 'RAG 检索增强生成', link: '/ai-agent/rag' },
            { text: 'Agent 框架与工程实践', link: '/ai-agent/frameworks' }
          ]
        },
        {
          text: '资源导航',
          items: [
            { text: '🔥 高频面试题 TOP 20', link: '/ai-agent/hot-questions' },
            { text: '🔗 官方地址导航', link: '/ai-agent/official' },
            { text: '📚 学习资料推荐', link: '/ai-agent/resources' },
            { text: '🌟 精选开源项目', link: '/ai-agent/projects' }
          ]
        },
        {
          text: '讲义在线预览',
          items: [
            { text: '📑 LangChain 讲义', link: '/ai-agent/langchain-notes' },
            { text: '📑 LangGraph 讲义', link: '/ai-agent/langgraph-notes' }
          ]
        }
      ],
      '/python/': [
        {
          text: 'Python 面试题',
          items: [
            { text: '专题导览', link: '/python/' },
            { text: '语言基础', link: '/python/basics' },
            { text: '进阶特性', link: '/python/advanced' },
            { text: '并发编程', link: '/python/concurrency' },
            { text: 'Web 开发与框架', link: '/python/web' },
            { text: '🧪 在线演示 Playground', link: '/python/playground' }
          ]
        },
        {
          text: '资源导航',
          items: [
            { text: '🔥 高频面试题 TOP 20', link: '/python/hot-questions' },
            { text: '🔗 官方地址导航', link: '/python/official' },
            { text: '📚 学习资料推荐', link: '/python/resources' },
            { text: '🌟 精选开源项目', link: '/python/projects' }
          ]
        }
      ],
      '/java/': [
        {
          text: 'Java 面试题',
          items: [
            { text: '专题导览', link: '/java/' },
            { text: '语言基础', link: '/java/basics' },
            { text: '集合框架', link: '/java/collections' },
            { text: '并发编程', link: '/java/concurrency' },
            { text: 'JVM 虚拟机', link: '/java/jvm' },
            { text: 'Spring 生态', link: '/java/spring' },
            { text: '🧪 在线演示 Playground', link: '/java/playground' }
          ]
        },
        {
          text: '资源导航',
          items: [
            { text: '🔥 高频面试题 TOP 20', link: '/java/hot-questions' },
            { text: '🔗 官方地址导航', link: '/java/official' },
            { text: '📚 学习资料推荐', link: '/java/resources' },
            { text: '🌟 精选开源项目', link: '/java/projects' }
          ]
        }
      ],
      '/js/': [
        {
          text: 'JavaScript 面试题',
          items: [
            { text: '专题导览', link: '/js/' },
            { text: '语言基础', link: '/js/basics' },
            { text: '进阶特性', link: '/js/advanced' },
            { text: '异步编程', link: '/js/async' },
            { text: '🧪 在线演示 Playground', link: '/js/playground' }
          ]
        },
        {
          text: '资源导航',
          items: [
            { text: '🔥 高频面试题 TOP 20', link: '/js/hot-questions' },
            { text: '🔗 官方地址导航', link: '/js/official' },
            { text: '📚 学习资料推荐', link: '/js/resources' },
            { text: '🌟 精选开源项目', link: '/js/projects' }
          ]
        }
      ]
    },

    // 本地全文搜索（无需第三方服务）
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索面试题',
            buttonAriaLabel: '搜索面试题'
          },
          modal: {
            noResultsText: '未找到相关题目',
            resetButtonTitle: '清除查询条件',
            displayDetails: '显示详细列表',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com' }
    ],

    outline: {
      level: [2, 3],
      label: '本页题目'
    },

    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },

    lastUpdated: {
      text: '最后更新于'
    },

    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',

    footer: {
      message: '基于 VitePress 构建 · 持续更新中',
      copyright: 'Copyright © 2026 Interview Hub'
    }
  }
})
