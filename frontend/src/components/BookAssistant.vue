<script setup>
import { nextTick, ref } from 'vue'
import { sendJson } from '../api.js'

const shortcuts = {
  经典文学: '推荐一些经典文学作品',
  计算机入门: '推荐几本适合入门的计算机书籍',
  阅读计划: '如何制定读书计划？',
}
const open = ref(false)
const busy = ref(false)
const question = ref('')
const input = ref(null)
const launch = ref(null)
const chat = ref(null)
const messages = ref([
  {
    kind: 'bot',
    text: '你好！我只回答与书籍、作者、阅读和图书推荐有关的问题。你可以问我：“推荐几本适合入门的历史书”。',
  },
])

async function toggle() {
  open.value = !open.value
  await nextTick()
  if (open.value) {
    input.value?.focus()
    scrollChat()
  } else {
    launch.value?.focus()
  }
}

function useShortcut(text) {
  question.value = text
  input.value?.focus()
}

function scrollChat() {
  if (chat.value) chat.value.scrollTop = chat.value.scrollHeight
}

async function submit() {
  const message = question.value.trim()
  if (!message || message.length > 500 || busy.value) return

  busy.value = true
  question.value = ''
  const replyIndex =
    messages.value.push(
      { kind: 'me', text: message },
      { kind: 'bot', text: '正在查找相关书籍…' },
    ) - 1
  await nextTick()
  scrollChat()
  try {
    const data = await sendJson('/api/my/book-ai', 'POST', { message })
    messages.value[replyIndex] = {
      kind: 'bot',
      text: data.reply || '暂时没有可用回答。',
      books: Array.isArray(data.books) ? data.books : [],
    }
  } catch (error) {
    messages.value[replyIndex].text =
      error.status === 401
        ? '登录状态已过期，请重新登录后使用。'
        : '暂时无法处理问题，请稍后重试。'
  } finally {
    busy.value = false
    await nextTick()
    if (open.value) {
      scrollChat()
      input.value?.focus()
    }
  }
}
</script>

<template>
  <button
    ref="launch"
    id="bookAiLaunch"
    class="book-ai-launch"
    type="button"
    aria-controls="bookAiPanel"
    :aria-expanded="open"
    @click="toggle"
  >
    📚 AI 图书助手
  </button>
  <section
    v-show="open"
    id="bookAiPanel"
    class="book-ai-panel"
    role="dialog"
    aria-modal="false"
    aria-label="AI 图书助手"
    @keydown.esc="toggle"
  >
    <div class="book-ai-head">
      <div>
        <h2>📚 书屿 AI 图书助手</h2>
        <p>专注书籍问答、阅读建议与馆藏推荐</p>
      </div>
      <button
        class="book-ai-close"
        type="button"
        aria-label="关闭"
        @click="toggle"
      >
        ×
      </button>
    </div>
    <div ref="chat" class="book-ai-chat" aria-live="polite">
      <template v-for="(message, index) in messages" :key="index">
        <div class="book-ai-message" :class="message.kind">
          {{ message.text }}
        </div>
        <div v-if="message.books?.length" class="book-ai-books">
          <div
            v-for="book in message.books"
            :key="book.id || book.title"
            class="book-ai-book"
          >
            <strong>《{{ book.title }}》</strong>
            <small
              >{{ book.author || '作者未知' }} ·
              {{ book.category || '未分类' }} ·
              {{
                book.available > 0
                  ? '可借 ' + book.available + ' 本'
                  : '暂不可借'
              }}</small
            >
          </div>
        </div>
      </template>
    </div>
    <div class="book-ai-shortcuts">
      <button
        v-for="(text, label) in shortcuts"
        :key="label"
        type="button"
        @click="useShortcut(text)"
      >
        {{ label }}
      </button>
    </div>
    <form class="book-ai-form" @submit.prevent="submit">
      <textarea
        ref="input"
        v-model="question"
        class="book-ai-input"
        rows="2"
        maxlength="500"
        placeholder="输入与书籍有关的问题…"
        aria-label="提问内容"
        required
      ></textarea>
      <button type="submit" class="book-ai-send" :disabled="busy">发送</button>
    </form>
    <div class="book-ai-tip">仅限书籍相关问题 · 馆藏状态以图书列表为准</div>
  </section>
</template>
