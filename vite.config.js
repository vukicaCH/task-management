import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import AutoImport from 'unplugin-auto-import/vite'

// https://vite.dev/config/
export default defineConfig(({mode}) => ({
  base: mode === 'production' ? '/task-management/' : '/',
  server:{
    host: 'frontend.my-project.test',
    port: 3000,
    headers: {
      'Content-Security-Policy': "frame-ancestors 'self';",
      'x-content-type-options' : 'nosniff'
    }
  },
  plugins: [
    vue({
      template: {
        transformAssetUrls: {
          base: null,
          includeAbsolute: false,
        },
      },
    }),
    vueDevTools(),
    tailwindcss(),
    AutoImport({
      imports: [
        'vue',
        {
          pinia: ['defineStore', 'createPinia'],
          axios: [['default', 'axios']],
        }
      ]
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  build: {
    outDir: 'dist'
  }
}))
