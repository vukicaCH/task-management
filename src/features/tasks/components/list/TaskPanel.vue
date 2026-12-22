<script setup>
import { Panel } from 'primevue';
import { ChevronLeftIcon, ChevronDownIcon, FolderIcon } from '@heroicons/vue/24/outline';
import TaskTable from './TaskTable.vue';
import { useSpaceStore } from '@/stores/spaceStore';
import { useTasksStore } from '@/stores/tasksStore';
import { useViewsStore } from '@/stores/viewsStore';

const {list, autoExpand} = defineProps({
    list:{
        type: Object,
        required: true
    },
    autoExpand :{
        type: Boolean,
        required: false,
        default: false
    }
})

const spaceStore = useSpaceStore();
const tasksStore = useTasksStore();
const viewsStore = useViewsStore();

const view = computed(() => viewsStore.views.list[list.id])

const isList = computed(() => spaceStore.currentType === 'list');

const onCollapse = async (collapsed, listId) => {
    if(!collapsed && !(listId in tasksStore.tasks.list)) tasksStore.hydrateTasks(list.id)
}

watchEffect(() => {
    if ((isList.value || autoExpand) && !(list.id in tasksStore.tasks.list)) {
        tasksStore.hydrateTasks(list.id)
    }
})
</script>

<template>
    <Panel
        :key="list.id"
        :header="list.name"
        toggleable
        :collapsed="!isList && !autoExpand"
        @update:collapsed="(collapsed) => onCollapse(collapsed, list.id)"
        class="min-w-0 max-w-full"
    >
        <template #header>
            <div class="flex flex-col">
                <span class="text-xs text-gray-400 flex gap-1 !font-medium" v-if="list.folder"><FolderIcon class="w-4"/> {{ list.folder.name }}</span>
                <span class="!font-medium">{{ list.name }}</span>
            </div>
        </template>
        <template #toggleicon="{collapsed}">
            <ChevronLeftIcon v-if="collapsed" class="w-5 h-5" />
            <ChevronDownIcon v-else class="w-5 h-5" />
        </template>
        <div class="w-0 min-w-full rounded-md overflow-hidden">
            <TaskTable :list-id="list.id" />
        </div>
    </Panel>
</template>