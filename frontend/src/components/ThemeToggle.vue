<script setup>
import { computed, onUnmounted, ref, watchEffect } from 'vue'

const key = 'bookisle-color-mode'
const stored = localStorage.getItem(key)
const dark = ref(
  stored
    ? stored === 'dark'
    : matchMedia('(prefers-color-scheme: dark)').matches,
)
const label = computed(() => (dark.value ? '浅色模式' : '深色模式'))
const wash = ref(null)
let timer

watchEffect(() => {
  document.body.classList.toggle('dark', dark.value)
})

function toggle(event) {
  const node = wash.value
  if (event.detail) {
    node.style.setProperty(
      '--wash-x',
      (event.clientX / window.innerWidth) * 100 + '%',
    )
    node.style.setProperty(
      '--wash-y',
      (event.clientY / window.innerHeight) * 100 + '%',
    )
  }
  node.classList.add('active')
  clearTimeout(timer)
  timer = setTimeout(() => node.classList.remove('active'), 45)
  dark.value = !dark.value
  localStorage.setItem(key, dark.value ? 'dark' : 'light')
}

onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <Teleport to="body">
    <div ref="wash" id="themeWash" class="theme-wash" aria-hidden="true"></div>
  </Teleport>
  <button
    id="themeToggle"
    class="theme-toggle"
    type="button"
    :aria-pressed="dark"
    :aria-label="'切换' + label"
    :title="'切换' + label"
    @click="toggle"
  >
    <span class="theme-icon" aria-hidden="true">{{ dark ? '☀' : '☾' }}</span>
    <span class="theme-label">{{ label }}</span>
  </button>
</template>
