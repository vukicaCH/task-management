<script setup>
import { useSpaceStore } from '@/stores/spaceStore';
import ListCreateButton from './ListCreateButton.vue';
import ColumnChooser from './ColumnChooser.vue';
import TaskPanel from '@/features/tasks/components/list/TaskPanel.vue';

const spaceStore = useSpaceStore()

</script>

<template>
    <div v-if="spaceStore.getLists.length" class="!space-y-2 overflow-y-hidden">
        <ColumnChooser />
        <TaskPanel v-for="list in spaceStore.getLists" :list />
    </div>

    <ListCreateButton v-else />
</template>