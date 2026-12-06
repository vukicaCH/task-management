<!-- src/views/ForgotPassword.vue -->
<script setup>
import { ref } from 'vue'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Button from 'primevue/button'
import Message from 'primevue/message'
import { axiosTest } from '@/axios'

const username = ref('')

const loading = ref(false)
const sent = ref(false)
const message = ref('')
const error = ref('')

const passwordReset = () => {
  if (loading.value || sent.value) return

  loading.value = true
  error.value = ''

  axiosTest
    .post('auth/forgot-password', { username: username.value })
    .then((res) => {
      // Server uvek vraća istu poruku, bez obzira da li nalog postoji
      message.value = res.data.message
      sent.value = true
    })
    .catch((e) => {
      error.value =
        e.response?.status === 400
          ? 'Unesi korisničko ime.'
          : 'Došlo je do greške. Pokušaj ponovo.'
    })
    .finally(() => {
      loading.value = false
    })
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <Card class="w-full max-w-sm">
      <template #title>Zaboravljena lozinka</template>
      <template #subtitle>
        Unesi korisničko ime i poslaćemo ti uputstvo za novu lozinku.
      </template>

      <template #content>
        <form class="flex flex-col gap-4" @submit.prevent="passwordReset">
          <div class="flex flex-col gap-2">
            <label for="username">Korisničko ime</label>
            <InputText
              id="username"
              v-model="username"
              autocomplete="username"
              :disabled="sent"
              fluid
              autofocus
            />
          </div>

          <Message v-if="sent" severity="success">{{ message }}</Message>
          <Message v-if="error" severity="error">{{ error }}</Message>

          <Button
            type="submit"
            label="Pošalji uputstvo"
            :loading="loading"
            :disabled="!username || sent"
            fluid
          />

          <RouterLink to="/login" class="text-sm text-center underline">
            Nazad na prijavu
          </RouterLink>
        </form>
      </template>
    </Card>
  </div>
</template>