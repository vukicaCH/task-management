<script setup>
import { useWorkspaceStore } from '@/stores/workspaceStore.js';
import MembersTable from './members-table/MembersTable.vue';

const workspaceStore = useWorkspaceStore()
</script>

<template>
    <div>
        <span class="text-lg !font-medium">Members</span>
        <div class="pt-2 flex flex-col gap-1">
            <MembersTable :can-edit="workspaceStore.hasPermission('member.manage')" />
        </div>
    </div>
</template>