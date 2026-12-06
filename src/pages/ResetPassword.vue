<!-- src/views/ResetPassword.vue -->
<script setup>
import { ref, computed, onBeforeMount } from 'vue'
import { useRoute } from 'vue-router'
import Card from 'primevue/card'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Message from 'primevue/message'
import { axiosTest } from '@/axios'

const route = useRoute()

// Uzmi token samo ako je običan string (?token=abc), ne niz (?token=a&token=b)
const token = typeof route.query?.token === 'string' ? route.query.token : ''

const newPassword = ref('')
const confirmNewPassword = ref('')

const loading = ref(false)
const done = ref(false)
const error = ref('')
const tokenInvalid = ref(false);

const MIN_LENGTH = 8

const mismatch = computed(
  () => confirmNewPassword.value !== '' && newPassword.value !== confirmNewPassword.value
)

const canSubmit = computed(
  () =>
    newPassword.value.length >= MIN_LENGTH &&
    newPassword.value === confirmNewPassword.value
)

const passwordReset = () => {
  if (loading.value || !canSubmit.value) return

  loading.value = true
  error.value = ''

  axiosTest
    .post('auth/reset-password', {
      new_password: newPassword.value,
      reset_password_token: token,
    })
    .then((res) => {
      if (res.data.success) {
        done.value = true
      } else {
        // Server vraća 200 sa porukom kad je token nevažeći, istekao ili iskorišćen
        tokenInvalid.value = true
      }
    })
    .catch(() => {
      error.value = 'Došlo je do greške. Pokušaj ponovo.'
    })
    .finally(() => {
      loading.value = false
    })
}

onBeforeMount(()=>{
    axiosTest.post('auth/validate-reset-password-token',{
        reset_password_token: token
    }).catch(e => tokenInvalid.value = true)
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <Card class="w-full max-w-sm">
      <template #title>Nova lozinka</template>

      <template #content>
        <!-- 1. Nema tokena u URL-u ili je token nevažeći -->
        <div v-if="!token || tokenInvalid" class="flex flex-col gap-4">
          <Message severity="error">
            Link za promenu lozinke nije ispravan ili je istekao.
          </Message>
          <RouterLink to="/forgot-password" class="text-sm text-center underline">
            Zatraži novi link
          </RouterLink>
        </div>

        <!-- 2. Lozinka je promenjena -->
        <div v-else-if="done" class="flex flex-col gap-4">
          <Message severity="success">Lozinka je promenjena.</Message>
          <Button label="Idi na prijavu" fluid @click="$router.push('/login')" />
        </div>

        <!-- 3. Forma -->
        <form v-else class="flex flex-col gap-4" @submit.prevent="passwordReset">
          <div class="flex flex-col gap-2">
            <label for="new-password">Nova lozinka</label>
            <Password
              v-model="newPassword"
              input-id="new-password"
              :feedback="false"
              toggle-mask
              fluid
              autocomplete="new-password"
              aria-describedby="new-password-help"
            />
            <small id="new-password-help">Najmanje {{ MIN_LENGTH }} karaktera.</small>
          </div>

          <div class="flex flex-col gap-2">
            <label for="confirm-password">Potvrdi novu lozinku</label>
            <Password
              v-model="confirmNewPassword"
              input-id="confirm-password"
              :feedback="false"
              toggle-mask
              fluid
              :invalid="mismatch"
              autocomplete="new-password"
            />
            <small v-if="mismatch" class="text-red-500">Lozinke se ne poklapaju.</small>
          </div>

          <Message v-if="error" severity="error">{{ error }}</Message>

          <Button
            type="submit"
            label="Sačuvaj lozinku"
            :loading="loading"
            :disabled="!canSubmit"
            fluid
          />
        </form>
      </template>
    </Card>
  </div>
</template>