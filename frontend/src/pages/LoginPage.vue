<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import ThemeToggle from '../components/ThemeToggle.vue'
import { request, sendJson } from '../api.js'

const role = ref(
  new URLSearchParams(location.search).get('role') === 'USER'
    ? 'USER'
    : 'ADMIN',
)
const reader = computed(() => role.value === 'USER')
const registering = ref(false)
const error = ref('')
const pending = ref(false)
const login = reactive({ username: '', password: '' })
const registration = reactive({
  readerId: '',
  contact: '',
  username: '',
  password: '',
})
const title = computed(() =>
  registering.value ? '注册读者账号' : reader.value ? '读者登录' : '管理员登录',
)
const subtitle = computed(() =>
  registering.value
    ? '请使用图书馆已登记的读者编号进行绑定。'
    : reader.value
      ? '登录后可检索馆藏、查看个人借阅记录并预约座位。'
      : '登录后进入管理工作台，维护馆藏、读者、借阅和座位预约。',
)

function selectRole(next) {
  role.value = next
  setRegistration(false)
  const url = new URL(location.href)
  url.searchParams.set('role', next)
  history.replaceState({}, '', url)
}

function setRegistration(value) {
  registering.value = value
  error.value = ''
}

function enter(account) {
  sessionStorage.removeItem('zhiyue_due_reminder_shown')
  location.replace(account.role === 'ADMIN' ? '/' : '/user.html')
}

async function submit() {
  if (pending.value) return
  error.value = ''
  pending.value = true
  try {
    const account = registering.value
      ? await sendJson('/api/auth/register', 'POST', registration)
      : await sendJson('/api/auth/login', 'POST', {
          ...login,
          role: role.value,
        })
    enter(account)
  } catch (failure) {
    error.value = failure.message
  } finally {
    pending.value = false
  }
}

onMounted(async () => {
  try {
    const account = await request('/api/auth/me')
    if (account.authenticated) enter(account)
  } catch (failure) {
    error.value = '无法连接后端，请检查 Spring Boot 是否已启动。'
  }
})
</script>

<template>
  <div class="shell">
    <aside class="hero">
      <div class="brand">
        <div class="mark" aria-hidden="true">书</div>
        <div><strong>书屿</strong><small>BOOKISLE</small></div>
      </div>
      <div class="hero-copy">
        <h1>书屿图书馆</h1>
        <p>查找馆藏、管理借阅、预约阅览座位</p>
      </div>
    </aside>
    <main class="form-side">
      <div class="isle-theme-row"><ThemeToggle /></div>
      <div class="form-wrap">
        <h2 class="welcome" id="welcomeTitle">{{ title }}</h2>
        <p class="sub" id="welcomeSub">{{ subtitle }}</p>
        <div class="tabs">
          <button
            class="tab"
            data-role="USER"
            type="button"
            id="userTab"
            :class="{ active: reader }"
            :aria-pressed="reader"
            :disabled="pending"
            @click="selectRole('USER')"
          >
            读者登录</button
          ><button
            class="tab"
            data-role="ADMIN"
            type="button"
            id="adminTab"
            :class="{ active: !reader }"
            :aria-pressed="!reader"
            :disabled="pending"
            @click="selectRole('ADMIN')"
          >
            管理员登录
          </button>
        </div>
        <div class="error" id="errorBox" role="alert" :class="{ show: error }">
          {{ error }}
        </div>
        <form id="loginForm" v-show="!registering" @submit.prevent="submit">
          <div class="field">
            <label for="username">账号</label
            ><input
              id="username"
              v-model.trim="login.username"
              name="username"
              autocomplete="username"
              placeholder="请输入账号"
              required
              maxlength="32"
            />
          </div>
          <div class="field">
            <label for="password">密码</label
            ><input
              id="password"
              v-model="login.password"
              name="password"
              type="password"
              autocomplete="current-password"
              placeholder="请输入密码"
              required
            />
          </div>
          <button
            class="primary"
            type="submit"
            id="loginButton"
            :disabled="pending"
          >
            {{ reader ? '登录读者端' : '登录管理员端' }}　→
          </button>
        </form>
        <div
          class="toggle-register"
          id="registerToggle"
          v-show="reader && !registering"
        >
          还没有读者账号？
          <button
            type="button"
            class="link"
            id="showRegister"
            @click="setRegistration(true)"
          >
            注册读者账号
          </button>
        </div>
        <form
          class="register-box"
          id="registerForm"
          :class="{ show: registering }"
          @submit.prevent="submit"
        >
          <div class="field">
            <label for="readerId">读者编号</label
            ><input
              id="readerId"
              v-model.trim="registration.readerId"
              name="readerId"
              placeholder="例如 RD2024002"
              autocomplete="off"
              required
            />
          </div>
          <div class="field">
            <label for="contact">登记手机号或邮箱</label
            ><input
              id="contact"
              v-model.trim="registration.contact"
              name="contact"
              placeholder="需与读者档案中的联系方式一致"
              autocomplete="off"
              required
            />
          </div>
          <div class="field">
            <label for="newUsername">设置登录账号</label
            ><input
              id="newUsername"
              v-model.trim="registration.username"
              name="username"
              placeholder="3–32 位字母、数字或 . _ -"
              autocomplete="username"
              required
              minlength="3"
              maxlength="32"
            />
          </div>
          <div class="field">
            <label for="newPassword">设置密码</label
            ><input
              id="newPassword"
              v-model="registration.password"
              name="password"
              type="password"
              placeholder="至少 8 位"
              autocomplete="new-password"
              required
              minlength="8"
              maxlength="64"
            />
          </div>
          <button
            class="primary"
            type="submit"
            id="registerButton"
            :disabled="pending"
          >
            注册并进入读者端　→
          </button>
          <div class="toggle-register">
            已有账号？
            <button
              type="button"
              class="link"
              id="backToLogin"
              @click="setRegistration(false)"
            >
              返回登录
            </button>
          </div>
        </form>
        <div class="hint" id="demoHint" v-show="!registering">
          <b>默认演示账号</b><br />管理员：<code>admin</code> /
          <code>Admin@123456</code><br />读者：<code>reader</code> /
          <code>Reader@123456</code><br />正式使用前请修改默认密码。
        </div>
      </div>
    </main>
  </div>
</template>
