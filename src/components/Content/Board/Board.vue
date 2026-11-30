<script setup>
import draggable from 'vuedraggable'
import { useSpaceStore } from '@/stores/spaceStore';
import { useTasksStore } from '@/stores/tasksStore';
import { useViewsStore } from '@/stores/viewsStore';
import BoardTask from './BoardTask.vue';
import BoardSkeleton from '@/components/skeletons/BoardSkeleton.vue';

const spaceStore = useSpaceStore();
const tasksStore = useTasksStore();
const viewsStore = useViewsStore();

// status id-evi na backendu: 1 open, 2 in progress, 3 closed, 4 done
const TODO_STATUS = 1
const COMPLETE_STATUS = 4
const COMPLETE_STATUSES = [3, 4]

const isComplete = (task) => COMPLETE_STATUSES.includes(Number(task.status?.id))

const toDoTasks = ref([]);
const completeTasks = ref([]);

const view = computed(() => {
    return viewsStore.views[spaceStore.currentType][spaceStore.currentTypeId]
})

const loaded = computed(() => spaceStore.currentTypeId in tasksStore.tasks[spaceStore.currentType])

// gradi obe kolone iz store-a; koristi se i za vraćanje kartice posle greške
const splitTasks = () => {
    const all = tasksStore.tasks[spaceStore.currentType]?.[spaceStore.currentTypeId] ?? []

    toDoTasks.value = all.filter((task) => !isComplete(task))
    completeTasks.value = all.filter(isComplete)
}

watchEffect(() => {
    const id = spaceStore.currentTypeId
    const type = spaceStore.currentType

    if (id in tasksStore.tasks[type]) {
        splitTasks()
    }
})

// draggable je karticu već premestio u novu kolonu, pa se server poziva
// samo za kolonu u koju je spuštena (evt.added), a ne za promenu redosleda (evt.moved)
const onChange = async (evt, targetStatus) => {
    if (!evt.added) return

    try {
        await tasksStore.editTask(evt.added.element, { status: targetStatus })
    } catch (e) {
        splitTasks() // store nije menjan, pa se kartica vraća u staru kolonu
    }
}

const optimisticallyCompleteTask = (id) => {
    const taskToBeMoved = toDoTasks.value.find(task => task.id === id);

    toDoTasks.value = toDoTasks.value.filter(task => task.id !== taskToBeMoved.id);
    completeTasks.value = [...completeTasks.value, taskToBeMoved]
}
</script>

<template>
    <div v-if="loaded">

        <div class="flex gap-4">
            <div>
                <span class="!font-medium">To Do Tasks: {{ toDoTasks.length }}</span>

                <draggable
                    v-model="toDoTasks"
                    group="tasks"
                    item-key="id"
                    ghost-class="opacity-40"
                    :delay="150"
                    :delay-on-touch-only="true"
                    class="rounded-md !space-y-0.75 p-1 w-[275px] h-[600px] overflow-y-auto"
                    @change="onChange($event, TODO_STATUS)"
                >
                    <template #item="{ element }">
                        <div class="cursor-grab">
                            <BoardTask
                                :task="element"
                                @task-completed="(id) => optimisticallyCompleteTask(id)"
                            />
                        </div>
                    </template>
                </draggable>
            </div>

            <div>
                <span class="!font-medium">Complete Tasks: <span class="text-green-500 !font-bold">{{ completeTasks.length }}</span></span>

                <draggable
                    v-model="completeTasks"
                    group="tasks"
                    item-key="id"
                    ghost-class="opacity-40"
                    :delay="150"
                    :delay-on-touch-only="true"
                    class="rounded-md !space-y-0.75 p-1 w-[275px] h-[600px] overflow-y-auto"
                    @change="onChange($event, COMPLETE_STATUS)"
                >
                    <template #item="{ element }">
                        <div class="cursor-grab">
                            <BoardTask
                                :task="element"
                            />
                        </div>
                    </template>
                </draggable>
            </div>
        </div>
    </div>
    <BoardSkeleton v-else />
</template>