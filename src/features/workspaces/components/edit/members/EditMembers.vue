<script setup>
import { useWorkspaceStore } from '@/stores/workspaceStore.js';
import MembersTable from './members-table/MembersTable.vue';
import { useUsersStore } from '@/stores/usersStore.js';

const workspaceStore = useWorkspaceStore()
const usersStore = useUsersStore();

const canEdit = computed(() => workspaceStore.hasPermission('member.manage') && !usersStore.user.is_demo)
</script>

<template>
    <div>
        <span class="text-lg !font-medium">Members</span>
        <div class="pt-2 flex flex-col gap-1">
            <MembersTable :can-edit="canEdit" />
        </div>
    </div>
</template>