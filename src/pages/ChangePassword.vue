<script setup>
import { axiosTest } from '@/axios';
import Header from '@/layout/header/Header.vue';
import { useRouter } from 'vue-router';

const router = useRouter();

const oldPassword = ref('');

const newPassword = ref('');
const newPasswordConfirm = ref('');

const changePassword = () => {
  axiosTest.post('auth/change-password',{
    oldPassword: oldPassword.value,
    newPassword: newPassword.value,
    newPasswordConfirm: newPasswordConfirm.value
  }).then(res => {
    if(res.data.success){
      router.push('/');
    }
  })
}
</script>

<template>
    <Header />

    <div class="flex flex-col gap-3 !mt-3 w-[300px]">
      <input type="password" v-model="oldPassword" class="border-2 border-white rounded-lg p-1" placeholder="Old Password" />
      <input type="password" v-model="newPassword" class="border-2 border-white rounded-lg p-1" placeholder="New Password" />
      <input type="password" v-model="newPasswordConfirm" class="border-2 border-white rounded-lg p-1" placeholder="Confirm New Password" />
      <button @click="changePassword" class="border-2 border-white p-1">submit</button>
    </div>
</template>