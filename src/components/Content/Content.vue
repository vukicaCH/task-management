<script setup>
import ContentSkeleton from '../skeletons/ContentSkeleton.vue';
import Breadcrumbs from './Breadcrumbs.vue';
import Tabs from './Tabs.vue';
import { useSpaceStore } from '@/stores/spaceStore';
import { useWorkspaceStore } from '@/stores/workspaceStore.js';

const spaceStore = useSpaceStore();
</script>

<template>
    <div v-if="spaceStore.ready">
        <div v-if="spaceStore.currentSpace">
            <Breadcrumbs />
            <Tabs />
        </div>
        <div v-else>Select space, folder or list to see content.</div>
    </div>
    <ContentSkeleton v-else />
</template>