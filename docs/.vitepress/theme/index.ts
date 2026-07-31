import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import CodePlayground from './components/CodePlayground.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // 全局注册在线运行组件，可在任意 Markdown 页面直接使用
    app.component('CodePlayground', CodePlayground)
  }
} satisfies Theme
