<!-- src/views/Login.vue -->
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import Checkbox from 'primevue/checkbox'
import Button from 'primevue/button'
import Message from 'primevue/message'
import { axiosTest } from '@/axios'
import { useUsersStore } from '@/stores/usersStore'

const usersStore = useUsersStore()
const router = useRouter()

const username = ref('')
const password = ref('')
const rememberMe = ref(false)

const loading = ref(false)
const demoLoading = ref(false)
const error = ref('')

const login = () => {
  if (loading.value) return

  loading.value = true
  error.value = ''

  axiosTest
    .post('auth/login', {
      username: username.value,
      password: password.value,
      rememberMe: rememberMe.value,
    })
    .then((res) => {
      if (res.data.success) {
        usersStore.user = res.data.user
        usersStore.loggedIn = true
        router.push('/')
      }
    })
    .catch((e) => {
      const status = e.response?.status
      if (status === 401) error.value = 'Incorrect username or password.'
      else if (status === 429) error.value = 'Too many failed attempts. Please try again in 15 minutes.'
      else error.value = 'Something went wrong. Please try again.'
    })
    .finally(() => {
      loading.value = false
    })
}

const tryDemo = async () => {
    demoLoading.value = true
    try {
        await usersStore.startDemo()
    } catch {
        // poruku (npr. "Too many demo accounts") prikazuje globalni Toast
    } finally {
        demoLoading.value = false
    }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <Card class="w-full max-w-sm">
      <template #title>Sign in</template>

      <template #content>
        <form class="flex flex-col gap-4" @submit.prevent="login">
          <div class="flex flex-col gap-2">
            <label for="username">Username</label>
            <InputText
              id="username"
              v-model="username"
              autocomplete="username"
              fluid
              autofocus
            />
          </div>

          <div class="flex flex-col gap-2">
            <label for="password">Password</label>
            <Password
              v-model="password"
              input-id="password"
              :feedback="false"
              toggle-mask
              fluid
              autocomplete="current-password"
            />
          </div>

          <div class="flex items-center gap-2">
            <Checkbox v-model="rememberMe" input-id="remember-me" binary />
            <label for="remember-me">Remember me</label>
          </div>

          <Message v-if="error" severity="error">{{ error }}</Message>

          <Button
            type="submit"
            label="Sign in"
            :loading="loading"
            :disabled="!username || !password"
            fluid
          />

          <RouterLink to="/forgot-password" class="text-sm text-center underline">
            Forgot your password?
          </RouterLink>
        </form>

        <div class="flex items-center gap-3 my-4 text-xs text-gray-400">
            <div class="flex-1 border-t border-gray-600"></div>
            or
            <div class="flex-1 border-t border-gray-600"></div>
        </div>

        <button
            type="button"
            class="w-full rounded-md border border-gray-500 py-2 !font-medium hover:bg-gray-700 cursor-pointer disabled:opacity-50"
            :disabled="demoLoading"
            @click="tryDemo"
        >
            {{ demoLoading ? 'Preparing demo...' : 'Try the demo' }}
        </button>
        <p class="text-xs text-gray-400 text-center mt-2">
            No sign-up needed. Demo data is deleted after you leave the app, log out or after 24 hours automatically.
        </p>
      </template>
    </Card>
  </div>
</template>