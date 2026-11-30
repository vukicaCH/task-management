<!-- src/components/ReauthModal.vue -->
<script setup>
import { ref, watch } from 'vue'
import Dialog from 'primevue/dialog'
import Password from 'primevue/password'
import Button from 'primevue/button'
import Message from 'primevue/message'
import { axiosTest } from '../axios.js'
import { isReauthOpen, reauthSuccess, reauthCancel } from '../composables/useReauth.js'
import { useUsersStore } from '@/stores/usersStore.js'

const usersStore = useUsersStore();

const password = ref('')
const error = ref('')
const loading = ref(false)

watch(isReauthOpen, (open) => {
  if (open) {
    password.value = ''
    error.value = ''
  }
})

async function confirm() {
  if (!password.value || loading.value) return

  loading.value = true
  error.value = ''

  try {
    await axiosTest.post('auth/verify-password', { password: password.value })
    reauthSuccess();
    usersStore.user.fresh = true;
     // razrešava Promise iz requestReauth()
  } catch (e) {
    const status = e.response?.status
    if (status === 401) error.value = 'Wrong password.'
    else if (status === 429) error.value = 'Too many attempts.'
    else error.value = 'Error happened. Please try again later.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <Dialog
    :visible="isReauthOpen"
    modal
    header="Potvrdi lozinku"
    :style="{ width: '24rem' }"
    :closable="!loading"
    @update:visible="(v) => !v && reauthCancel()"
  >
    <p class="!mb-4">Za ovu radnju potrebno je da potvrdiš svoju lozinku.</p>

    <Password
      v-model="password"
      :feedback="false"
      toggle-mask
      fluid
      placeholder="Lozinka"
      autocomplete="current-password"
      @keyup.enter="confirm"
    />

    <Message v-if="error" severity="error" class="!mt-3">{{ error }}</Message>

    <template #footer>
      <Button label="Otkaži" severity="secondary" text :disabled="loading" @click="reauthCancel" />
      <Button label="Potvrdi" :loading="loading" :disabled="!password" @click="confirm" />
    </template>
  </Dialog>
</template>