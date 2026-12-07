<script setup>
import DemoBanner from './DemoBanner.vue';
import UserMenu from './UserMenu.vue';
import WorkspaceMenu from '@/features/workspaces/components/Menu.vue';
</script>

<template>
    <DemoBanner />
    <div class="h-[100px] flex justify-start items-center gap-2 px-7">
        <UserMenu />
        <WorkspaceMenu />
    </div>
</template>