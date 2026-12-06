<script setup>
import UserMenu from './UserMenu.vue';
import WorkspaceMenu from '@/features/workspaces/components/Menu.vue';
</script>

<template>
    <div class="h-[100px] flex justify-start items-center gap-2 px-7">
        <UserMenu />
        <WorkspaceMenu />
    </div>
</template>