<script setup>
import { useUsersStore } from './stores/usersStore';
import ReAuthModal from './views/ReAuthModal.vue';
import Menu from './views/Menu.vue';
import Forms from '@/forms/Forms.vue';
import { useToast } from 'primevue/usetoast';
import Toast from 'primevue/toast';

const usersStore = useUsersStore();
</script>

<template>

  <ReAuthModal />
  <Toast
    position="bottom-left"
    :pt="{
        message: { class: '!rounded-lg !border !shadow-lg' },
        messageContent: { class: '!p-3 !gap-2' },
        summary: { class: '!text-sm !font-semibold' },
        detail: { class: '!text-xs' },
        closeButton: { class: '!w-6 !h-6' }
    }"
  />

  <div v-if="usersStore.loggedIn">
    <Menu />
    <Forms /> 
  </div>

  
  <RouterView />
</template>
