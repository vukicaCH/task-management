<script setup>
import TaskPanel from '@/features/tasks/components/list/TaskPanel.vue';
import TaskTable from '@/features/tasks/components/list/TaskTable.vue';
import { useSpaceStore } from '@/stores/spaceStore';

const spaceStore = useSpaceStore();

const listId = computed(() => {
    if(spaceStore.lists){
        return spaceStore.getLists[0];
    }

    return null;
})

watch(() => listId.value, () => console.log(listId.value))
</script>

<template>
    <div class="w-full h-[300px] overflow-y-auto">
        <TaskPanel v-if="listId" :list="listId" auto-expand />
    </div>
</template>