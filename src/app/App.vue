<script setup>
import ReAuthModal from '../auth/ReAuthModal.vue';
import CustomToast from '@/common/components/CustomToast.vue';
import Forms from './Forms.vue';
</script>

<template>

  <ReAuthModal />
  <CustomToast />

  <Forms />

  <RouterView />
</template>
