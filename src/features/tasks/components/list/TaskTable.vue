<script setup>
import TreeTable from 'primevue/treetable';
import Column from 'primevue/column';
import { useTasksStore } from '@/stores/tasksStore';
import { useFormsStore } from '@/stores/formsStore';
import TaskTableNameEditor from './TaskTablePartials/TaskTableNameEditor.vue';
import TaskTableAddTaskForm from './TaskTablePartials/TaskTableAddTaskForm.vue';
import { Button } from 'primevue';
import TaskTableNode from './TaskTablePartials/TaskTableNode.vue';

const props = defineProps({
    listId:{
        type: Number,
        required: true
    },
})

const tasksStore = useTasksStore();
const formsStore = useFormsStore();

const isNewTasksFormOpen = ref(false)

const toggleNewTaskForm = () => {
    isNewTasksFormOpen.value = !isNewTasksFormOpen.value
}

const tasks = computed(() => {
    console.log('srbi devedesetih');
    if(props.listId in tasksStore.tasks.list){
        const treeTasks = buildTaskTree(tasksStore.tasks.list[props.listId])

        if(isNewTasksFormOpen.value){
            return [{list_id: props.listId}, ...treeTasks] //this will allow us to add new task form inside table header
        }

        return treeTasks;
    }

    return [];
})

function buildTaskTree(tasks) {
    return tasks.map(task => {
        let children = [];

        if(task.subtasks){
            children = task.subtasks?.map(subtask => ({
                key: task.id,
                label: task.name,
                parent: subtask.parent,
                data: {...subtask},
            }))
        }

        return {
            key: task.id,
            label: task.name,
            data: {...task},
            children : [...children,  {parent_id: task.id, list_id: task.list.id}]
        }
    });
}

const loaded = computed(() => props.listId in tasksStore.tasks.list)

const getColHeader = (col) => {
    return col.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

const openForm = (formName, task) => {
    formsStore.toggleForm(formName);
    formsStore.task = {...task}
}

provide('openForm', openForm);

const xlColumns = ['dependencies', 'linked'];
</script>

<template>
    <TreeTable
        :value="tasks"
        :loading="!loaded"
        scrollable
        table-style="table-layout:fixed;"
        header-style="text-align:right"
        class="task-table"
    >
        <template #header>
            <Button
                severity="secondary"
                outlined
                @click="toggleNewTaskForm"
                size="small"
                class="!text-xs"
            >
                + Add Task
            </Button>
        </template>
        <Column
            field="name"
            header="Name"
            expander
            frozen
            style="width:200px;"
        >
            <template #body="{node}">
                    <TaskTableNameEditor v-if="node.data" :task="node.data" />
                    <TaskTableAddTaskForm
                        v-else
                        :parent_id="node?.parent_id"
                        :list_id="node.list_id"
                        @close="toggleNewTaskForm"
                    />
            </template>
        </Column>
        <Column
            v-for="col in tasksStore.columns"
            :field="col"
            :header="getColHeader(col)"
            :pt="{
                columnHeaderContent: {
                    class: 'justify-center',
                },
            }"
            :style="{ width: xlColumns.includes(col) ? '250px' : '150px' }"
        >
            <template #body="{node}">
                <div v-if="node.data" class="flex justify-center w-full h-full">
                    <TaskTableNode :column="col" :task="node.data" />
                </div>
            </template>
        </Column>
    </TreeTable>
</template>

<style scoped>
:deep(.p-treetable-frozen-column) {
    z-index: 10;
}

.task-table :deep(.p-treetable-tbody > tr > td.p-treetable-frozen-column) {
    background: var(--p-treetable-row-background);
}
</style>