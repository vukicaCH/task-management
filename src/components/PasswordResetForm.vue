<script setup>
import { axiosTest } from '@/axios';

const passwordReset = () => {
    axiosTest.post('auth/reset-password', {
        new_password: newPass.value,
        reset_password_token: localStorage.getItem('reset-token')
    }).then(res => console.log(res.data));
}

const newPass = ref('');
</script>

<template>
    <div class="flex gap-3 !mt-3">
      <input v-model="newPass" class="border-2 border-white" placeholder="new password" />
      <button @click="passwordReset" class="border-2 border-white p-1">submit</button>
    </div>
</template>