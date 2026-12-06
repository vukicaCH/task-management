<script setup>
import Toast from 'primevue/toast';
</script>

<template>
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
</template>