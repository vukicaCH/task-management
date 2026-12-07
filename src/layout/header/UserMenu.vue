<script setup>
import { useRouter } from 'vue-router'
import Menu from 'primevue/menu'
import { useUsersStore } from '@/stores/usersStore.js'
import { ChevronDownIcon, UserIcon } from '@heroicons/vue/24/solid';

const usersStore = useUsersStore();

const router = useRouter()
const menu = ref()

function toggle(event) {
  menu.value.toggle(event)
}

const logout = () => {
    usersStore.logUserOut();
}

// Stavke sa `route` se renderuju kao router-link, a `command` je običan klik
const items = computed(() => {

    if(usersStore.user.is_demo){
        return [
            { label: 'Log out', icon: 'pi pi-sign-out', command: logout },
        ]
    }

    return [
        { label: 'Change Password', icon: 'pi pi-key', command: () => router.push('change-password') },
        { label: 'Log out', icon: 'pi pi-sign-out', command: logout },
    ]
})
</script>

<template>
    <button
        type="button"
        aria-label="User menu"
        aria-haspopup="true"
        aria-controls="settings_menu"
        @click="toggle"
        class="inline-flex shrink-0 items-center gap-3 h-6 py-5 px-2.5 rounded-lg bg-slate-800 cursor-pointer transition-colors hover:bg-slate-700 hover:text-gray-200"
    >
        <span class="flex items-center justify-center gap-1 rounded-md">
            <UserIcon class="w-3.5 h-3.5" />
            <span class="!font-semibold truncate text-gray-400">{{usersStore.user.username}}</span>
        </span>
        <ChevronDownIcon class="w-4 h-4" />
    </button>
    <Menu id="settings_menu" ref="menu" :model="items" popup />
</template>