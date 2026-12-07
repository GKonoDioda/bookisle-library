<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import ThemeToggle from '../components/ThemeToggle.vue'
import { request, sendJson } from '../api.js'

const profile = reactive({
  displayName: '',
  username: '',
  phone: '',
  email: '',
  qqNumber: '',
  readerId: '',
  readerType: '',
  joinDate: '',
  avatarImage: '',
})
const emojiChoices = {
  '📚': '书本头像',
  '🌿': '绿植头像',
  '🌙': '月亮头像',
  '🐱': '猫咪头像',
  '🦊': '狐狸头像',
}
const avatarEmoji = ref('')
const fileInput = ref(null)
const saving = ref(false)
const ready = ref(false)
const notice = ref('')
const failed = ref(false)
const avatarText = computed(
  () => (profile.displayName || profile.username).trim().slice(0, 1) || '读',
)
const displayName = ref('读者')
let timer
let avatarRevision = 0

function toast(message, error = false) {
  notice.value = message
  failed.value = error
  clearTimeout(timer)
  timer = setTimeout(() => {
    notice.value = ''
  }, 2000)
}

function showError(error) {
  if (error.status === 401) location.replace('/login.html?role=USER')
  else toast(error.message, true)
}

onMounted(async () => {
  try {
    const account = await request('/api/auth/me')
    if (!account.authenticated) return location.replace('/login.html?role=USER')
    if (account.role !== 'USER') return location.replace('/')
    const data = await request('/api/auth/profile')
    for (const key of Object.keys(profile)) profile[key] = data[key] || ''
    displayName.value = profile.displayName || profile.username || '读者'
    document.title = `${displayName.value} · 书屿图书馆`
    ready.value = true
  } catch (error) {
    showError(error)
  }
})

function clearFile() {
  if (fileInput.value) fileInput.value.value = ''
}

function uploadAvatar(event) {
  const file = event.target.files?.[0]
  if (!file) return
  const revision = ++avatarRevision
  if (
    !['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)
  ) {
    clearFile()
    return toast('请选择 PNG、JPG、WEBP 或 GIF 图片', true)
  }
  if (file.size > 2 * 1024 * 1024) {
    clearFile()
    return toast('头像图片不能超过 2 MB', true)
  }
  const reader = new FileReader()
  reader.onload = () => {
    if (revision !== avatarRevision) return
    profile.avatarImage = String(reader.result || '')
    avatarEmoji.value = ''
    toast('头像已选择，请点击保存个人资料')
  }
  reader.onerror = () => {
    if (revision === avatarRevision) toast('读取头像失败，请重试', true)
  }
  reader.readAsDataURL(file)
}

function chooseAvatar(emoji) {
  ++avatarRevision
  clearFile()
  avatarEmoji.value = emoji
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const context = canvas.getContext('2d')
  const gradient = context.createLinearGradient(0, 0, 256, 256)
  gradient.addColorStop(0, '#d9f4ef')
  gradient.addColorStop(1, '#e5edff')
  context.fillStyle = gradient
  context.fillRect(0, 0, 256, 256)
  context.font = '150px "Apple Color Emoji","Segoe UI Emoji",sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(emoji, 128, 132)
  profile.avatarImage = canvas.toDataURL('image/png')
  toast('头像已生成，请点击保存个人资料')
}

function clearAvatar() {
  ++avatarRevision
  clearFile()
  avatarEmoji.value = ''
  profile.avatarImage = ''
  toast('已切换为文字头像，请点击保存个人资料')
}

async function save() {
  if (!ready.value || saving.value) return
  saving.value = true
  try {
    const { displayName: name, phone, email, qqNumber, avatarImage } = profile
    const result = await sendJson('/api/auth/profile', 'PUT', {
      displayName: name,
      phone,
      email,
      qqNumber,
      avatarImage,
    })
    displayName.value = name
    toast(result.message || '个人资料保存成功')
  } catch (error) {
    showError(error)
  } finally {
    saving.value = false
  }
}

onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div class="shell">
    <header class="topbar">
      <div class="brand">
        <div class="mark">书</div>
        <div><strong>书屿</strong><small>BOOKISLE · 个人资料</small></div>
      </div>
      <div class="account">
        <a class="btn" href="/user.html">← 返回读者中心</a>
        <ThemeToggle />
      </div>
    </header>
    <section class="hero isle-hero">
      <div>
        <h1>个人资料</h1>
        <p>管理你的读者档案与联系方式。修改后将同步更新读者端显示姓名。</p>
      </div>
    </section>
    <div class="layout">
      <aside class="panel">
        <div class="identity">
          <div class="big-avatar" id="bigAvatar">
            <img
              v-if="profile.avatarImage"
              :src="profile.avatarImage"
              alt="个人头像"
            /><template v-else>{{ avatarText }}</template>
          </div>
          <div class="avatar-tools">
            <label class="btn" for="avatarFile">上传头像</label
            ><input
              class="avatar-file"
              id="avatarFile"
              ref="fileInput"
              type="file"
              :disabled="!ready"
              @change="uploadAvatar"
              accept="image/png,image/jpeg,image/webp,image/gif"
            /><button
              class="btn"
              type="button"
              id="clearAvatar"
              :disabled="!ready"
              @click="clearAvatar"
            >
              使用文字头像
            </button>
          </div>
          <div class="avatar-help">
            也可以选择下方的头像样式。图片支持 PNG/JPG/WEBP/GIF，最大 2 MB。
          </div>
          <div class="avatar-tools" id="avatarChoices">
            <button
              v-for="(label, emoji) in emojiChoices"
              :key="emoji"
              class="avatar-emoji"
              type="button"
              :aria-label="label"
              :class="{ active: avatarEmoji === emoji }"
              :disabled="!ready"
              @click="chooseAvatar(emoji)"
            >
              {{ emoji }}
            </button>
          </div>
          <h2 id="identityName">{{ displayName }}</h2>
          <p id="identityUsername">
            {{
              profile.username ? '账号：' + profile.username : '书屿注册读者'
            }}
          </p>
          <span class="reader-chip">书屿注册读者</span>
        </div>
        <div class="quick-info">
          <div class="quick-row">
            <span>读者编号</span
            ><strong id="quickReaderId">{{ profile.readerId || '—' }}</strong>
          </div>
          <div class="quick-row">
            <span>读者类型</span
            ><strong id="quickType">{{ profile.readerType || '—' }}</strong>
          </div>
          <div class="quick-row">
            <span>加入日期</span
            ><strong id="quickJoinDate">{{ profile.joinDate || '—' }}</strong>
          </div>
          <div class="quick-row">
            <span>登录身份</span><strong>读者用户</strong>
          </div>
        </div>
      </aside>
      <main class="panel">
        <div class="form-head">
          <h2>基本信息</h2>
          <p>请确保联系方式准确，以便图书馆联系你处理借阅或反馈事项。</p>
        </div>
        <form id="profileForm" @submit.prevent="save">
          <div class="form-body">
            <div class="field-grid">
              <div class="field">
                <label for="displayName">读者姓名 *</label
                ><input
                  id="displayName"
                  v-model.trim="profile.displayName"
                  name="displayName"
                  maxlength="80"
                  required
                  placeholder="请输入姓名"
                /><span class="hint">该姓名会显示在读者中心与书友讨论中。</span>
              </div>
              <div class="field">
                <label for="username">登录账号</label
                ><input id="username" :value="profile.username" readonly /><span
                  class="hint"
                  >登录账号暂不支持在个人资料中修改。</span
                >
              </div>
              <div class="field">
                <label for="phone">联系电话</label
                ><input
                  id="phone"
                  v-model.trim="profile.phone"
                  name="phone"
                  maxlength="40"
                  autocomplete="tel"
                  placeholder="请输入联系电话"
                />
              </div>
              <div class="field">
                <label for="email">电子邮箱</label
                ><input
                  id="email"
                  v-model.trim="profile.email"
                  name="email"
                  maxlength="120"
                  type="email"
                  autocomplete="email"
                  placeholder="请输入电子邮箱"
                />
              </div>
              <div class="field">
                <label for="qqNumber">绑定 QQ 号</label
                ><input
                  id="qqNumber"
                  v-model.trim="profile.qqNumber"
                  name="qqNumber"
                  inputmode="numeric"
                  maxlength="20"
                  autocomplete="off"
                  placeholder="请输入 QQ 号码"
                /><span class="hint"
                  >此处保存 QQ 号码，不会自动授权登录或验证 QQ 账号。</span
                >
              </div>
              <div class="field">
                <label for="readerId">读者编号</label
                ><input id="readerId" :value="profile.readerId" readonly />
              </div>
              <div class="field">
                <label for="readerType">读者类型</label
                ><input id="readerType" :value="profile.readerType" readonly />
              </div>
            </div>
            <div class="form-actions">
              <small>保存后立即生效，无需重新登录。</small
              ><button
                class="primary"
                id="saveButton"
                type="submit"
                :disabled="!ready || saving"
              >
                {{ saving ? '正在保存…' : '保存个人资料' }}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
    <div class="footer">书屿图书馆 · 让每一次阅读都值得</div>
  </div>
  <div
    class="toast"
    id="toast"
    role="status"
    aria-live="polite"
    :class="{ show: notice, error: failed }"
  >
    {{ notice }}
  </div>
</template>
