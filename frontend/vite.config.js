import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

const root = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, 'BOOKISLE_')
  const proxy = {
    '/api': {
      target: env.BOOKISLE_API_TARGET || 'http://127.0.0.1:8015',
      changeOrigin: true,
    },
  }

  return {
    plugins: [vue()],
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 4173, strictPort: true, proxy },
    build: {
      rollupOptions: {
        input: Object.fromEntries(
          ['index', 'login', 'user', 'profile'].map((page) => [
            page,
            resolve(root, page + '.html'),
          ]),
        ),
      },
    },
  }
})
