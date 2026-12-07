<script setup>
import { useUsersStore } from '@/stores/usersStore'

const usersStore = useUsersStore()
</script>

<template>
    <div
        v-if="usersStore.user?.is_demo"
        class="flex items-center justify-center gap-3 bg-amber-500/15 text-amber-300 text-xs py-1.5 px-3"
    >
        <span>
            You're exploring a demo account.
            Everything you create is deleted after you leave the app, log out or after 24 hours automatically.</span>
        <button
            type="button"
            class="underline !font-medium cursor-pointer hover:text-amber-200"
            @click="usersStore.logUserOut()"
        >
            Exit demo
        </button>
    </div>
</template>