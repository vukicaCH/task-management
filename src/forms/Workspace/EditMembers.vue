<script setup>
import { useWorkspaceStore } from '@/stores/workspaceStore.js';
import MembersTable from './MembersTable.vue';

const workspaceStore = useWorkspaceStore()
</script>

<template>
    <div>
        <MembersTable :can-edit="workspaceStore.hasPermission('member.manage')" />
    </div>
</template>