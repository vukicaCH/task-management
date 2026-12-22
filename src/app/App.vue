<script setup>
import ReAuthModal from '../auth/ReAuthModal.vue';
import CustomToast from '@/common/components/CustomToast.vue';
import Forms from './Forms.vue';
import Tutorial from './Tutorial.vue';
</script>

<template>

  <ReAuthModal />
  <CustomToast />

  <Tutorial />

  <Forms />

  <RouterView />
</template>
