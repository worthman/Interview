<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  /** 语言：python | java | javascript */
  lang: 'python' | 'java' | 'javascript'
  /** 初始代码 */
  code: string
  /** 可选标题 */
  title?: string
}>()

const LANG_CONFIG = {
  python: { compiler: 'python313', label: 'Python 3' },
  java: { compiler: 'java2102', label: 'Java' },
  javascript: { compiler: 'v8trunk', label: 'JavaScript' }
} as const

const config = computed(() => LANG_CONFIG[props.lang])

const source = ref(props.code.trim())
const output = ref('')
const status = ref<'idle' | 'running' | 'success' | 'error'>('idle')
const elapsed = ref(0)

// Tab 键插入两个空格，而不是跳出编辑器
function onTab(e: KeyboardEvent) {
  const el = e.target as HTMLTextAreaElement
  const start = el.selectionStart
  const end = el.selectionEnd
  source.value = source.value.slice(0, start) + '  ' + source.value.slice(end)
  requestAnimationFrame(() => {
    el.selectionStart = el.selectionEnd = start + 2
  })
}

function reset() {
  source.value = props.code.trim()
  output.value = ''
  status.value = 'idle'
}

async function run() {
  if (status.value === 'running') return
  status.value = 'running'
  output.value = ''
  const startTime = performance.now()
  try {
    // Godbolt 不支持 public 顶层类（源文件名不叫 Main.java），提交前去掉 public 修饰符
    const submitted = props.lang === 'java'
      ? source.value.replace(/\bpublic\s+(?=(?:final\s+|abstract\s+)*class\b)/g, '')
      : source.value
    const res = await fetch(`https://godbolt.org/api/compiler/${config.value.compiler}/compile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        source: submitted,
        options: {
          compilerOptions: { executorRequest: true },
          filters: { execute: true },
          executeParameters: { args: [], stdin: '' }
        }
      })
    })
    if (res.status === 429) {
      throw new Error('请求过于频繁（公共沙箱限流），请稍等几秒再运行')
    }
    if (!res.ok) {
      throw new Error(`沙箱服务异常（HTTP ${res.status}），请稍后重试`)
    }
    const data = await res.json()
    const joinLines = (arr?: { text: string }[]) =>
      (arr || []).map(l => l.text).join('\n')
    const parts: string[] = []
    // 编译阶段失败（如 Java 编译错误）单独展示
    const compileFailed = data.buildResult && data.buildResult.code !== 0
    if (compileFailed) {
      const compileErr = joinLines(data.buildResult.stderr).trim()
      if (compileErr) parts.push(`[编译输出]\n${compileErr}`)
    }
    const stdout = joinLines(data.stdout).replace(/\n$/, '')
    const stderr = joinLines(data.stderr).trim()
    if (stdout) parts.push(stdout)
    if (stderr) parts.push(`[stderr]\n${stderr}`)
    const failed = compileFailed || data.code !== 0 || data.didExecute === false
    output.value = parts.join('\n\n') || '(无输出)'
    status.value = failed ? 'error' : 'success'
  } catch (err: any) {
    output.value = err?.message?.includes('fetch')
      ? '网络错误：无法连接在线沙箱（godbolt.org），请检查网络后重试'
      : String(err?.message || err)
    status.value = 'error'
  } finally {
    elapsed.value = Math.round(performance.now() - startTime)
  }
}
</script>

<template>
  <div class="playground">
    <div class="pg-toolbar">
      <span class="pg-lang" :class="lang">{{ config.label }}</span>
      <span v-if="title" class="pg-title">{{ title }}</span>
      <span class="pg-spacer" />
      <button class="pg-btn pg-reset" @click="reset" title="恢复初始代码">↺ 重置</button>
      <button class="pg-btn pg-run" :disabled="status === 'running'" @click="run">
        {{ status === 'running' ? '⏳ 运行中…' : '▶ 运行' }}
      </button>
    </div>
    <textarea
      v-model="source"
      class="pg-editor"
      spellcheck="false"
      :rows="Math.max(source.split('\n').length + 1, 6)"
      @keydown.tab.prevent="onTab"
    />
    <div v-if="status !== 'idle'" class="pg-output" :class="status">
      <div class="pg-output-head">
        <span>输出</span>
        <span v-if="status !== 'running'" class="pg-elapsed">{{ elapsed }} ms · 远程沙箱</span>
      </div>
      <pre v-if="status === 'running'" class="pg-output-body">正在提交到在线沙箱执行…</pre>
      <pre v-else class="pg-output-body">{{ output }}</pre>
    </div>
  </div>
</template>

<style scoped>
.playground {
  margin: 16px 0 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
  background: var(--vp-c-bg-soft);
}

.pg-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-bottom: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-alt);
}

.pg-lang {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 10px;
  border-radius: 10px;
  color: #fff;
}
.pg-lang.python { background: #3776ab; }
.pg-lang.java { background: #e76f00; }
.pg-lang.javascript { background: #b8a000; }

.pg-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--vp-c-text-2);
}

.pg-spacer { flex: 1; }

.pg-btn {
  font-size: 13px;
  padding: 4px 14px;
  border-radius: 6px;
  border: 1px solid var(--vp-c-divider);
  cursor: pointer;
  transition: all 0.2s;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}
.pg-btn:hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }

.pg-run {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #fff;
  font-weight: 600;
}
.pg-run:hover:not(:disabled) { background: var(--vp-c-brand-2); color: #fff; }
.pg-run:disabled { opacity: 0.6; cursor: not-allowed; }

.pg-editor {
  display: block;
  width: 100%;
  padding: 12px 16px;
  border: none;
  outline: none;
  resize: vertical;
  font-family: var(--vp-font-family-mono);
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
  tab-size: 4;
}

.pg-output { border-top: 1px solid var(--vp-c-divider); }

.pg-output-head {
  display: flex;
  justify-content: space-between;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-alt);
}

.pg-elapsed { font-weight: 400; }

.pg-output-body {
  margin: 0;
  padding: 12px 16px;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 320px;
  overflow: auto;
}

.pg-output.success .pg-output-body { color: var(--vp-c-text-1); }
.pg-output.error .pg-output-body { color: var(--vp-c-danger-1); }
</style>
