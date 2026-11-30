<script setup>
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import Menu from 'primevue/menu'
import { Select } from 'primevue';
import { useUsersStore } from '@/stores/usersStore.js'
import { useWorkspaceStore } from '@/stores/workspaceStore';
import { storeToRefs } from 'pinia';
import { ChevronDownIcon, UserIcon } from '@heroicons/vue/24/solid';
import WorkspaceMenu from '@/components/Workspace/Menu.vue'

const usersStore = useUsersStore();
const workspaceStore = useWorkspaceStore();

const router = useRouter()
const menu = ref()

function toggle(event) {
  menu.value.toggle(event)
}

const logout = async () => {
  await usersStore.logUserOut();
  router.push('/login');
}

// Stavke sa `route` se renderuju kao router-link, a `command` je običan klik
const items = ref([
    { label: 'Spaces', icon: 'pi pi-key', command: () => router.push('/') }, 
    { label: 'Change Password', icon: 'pi pi-key', command: () => router.push('change-password') },
    { label: 'Log out', icon: 'pi pi-sign-out', command: logout },
])
</script>

<template>
    <div class="h-[100px] w-full flex items-center gap-5 px-7">
        <button
            severity="secondary"
            aria-label="settings"
            aria-haspopup="true"
            aria-controls="settings_menu"
            @click="toggle"
            class="cursor-pointer rounded-full border-2 text-gray-500 border-gray-600 hover:border-gray-700 hover:text-gray-700 flex items-center justify-center px-2.5 py-2.5"
        >
            <UserIcon class="w-4 h-4" />
            <ChevronDownIcon class="w-3 h-3" />
        </button>
        <Menu id="settings_menu" ref="menu" :model="items" popup />

        <WorkspaceMenu />
    </div>
</template>