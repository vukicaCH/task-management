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
      if (status === 401) error.value = 'Pogrešno korisničko ime ili lozinka.'
      else if (status === 429) error.value = 'Previše neuspešnih pokušaja. Pokušaj ponovo za 15 minuta.'
      else error.value = 'Došlo je do greške. Pokušaj ponovo.'
    })
    .finally(() => {
      loading.value = false
    })
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <Card class="w-full max-w-sm">
      <template #title>Prijava</template>

      <template #content>
        <form class="flex flex-col gap-4" @submit.prevent="login">
          <div class="flex flex-col gap-2">
            <label for="username">Korisničko ime</label>
            <InputText
              id="username"
              v-model="username"
              autocomplete="username"
              fluid
              autofocus
            />
          </div>

          <div class="flex flex-col gap-2">
            <label for="password">Lozinka</label>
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
            <label for="remember-me">Zapamti me</label>
          </div>

          <Message v-if="error" severity="error">{{ error }}</Message>

          <Button
            type="submit"
            label="Prijavi se"
            :loading="loading"
            :disabled="!username || !password"
            fluid
          />

          <RouterLink to="/forgot-password" class="text-sm text-center underline">
            Zaboravljena lozinka?
          </RouterLink>
        </form>
      </template>
    </Card>
  </div>
</template>