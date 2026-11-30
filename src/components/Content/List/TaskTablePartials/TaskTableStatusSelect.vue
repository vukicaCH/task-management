<script setup>
import { Select } from 'primevue';
import { useSpaceStore } from '@/stores/spaceStore';
import { useTasksStore } from '@/stores/tasksStore';
import { onClickOutside } from '@vueuse/core'

const {task} = defineProps({
    task:{
        type: Object,
        required: true,
    },
})

const taskRef = toRef(()=> task)

const tasksStore = useTasksStore();

const selectRef = ref(null)
const target = useTemplateRef('target')
const ignoreElSelector = '.ignore'

const editMode = ref(false)
const canEditTask = ref(false);

const status = ref()

watchEffect(()=> {
    status.value = taskRef.value.status
});

const options = [
    { id: '1', status: 'open'},
    { id: '2', status: 'in progress'},
    { id: '3', status: 'closed'},
    { id: '4', status: 'done'}
];

const statusClasses = {
    '1': 'text-white border-white hover:bg-white/10',
    '2': 'text-blue-400 border-blue-400 hover:bg-blue-400/20',
    '3': 'text-yellow-800 border-yellow-800 hover:bg-yellow-800/20',
    '4': 'text-green-300 border-green-300 hover:bg-green-300/20',
}

const toggleEditMode = async () => {
    editMode.value = !editMode.value;

    if(editMode.value){
        await nextTick()
        selectRef.value?.show(true)
    }

    tasksStore.listEditMode = !tasksStore.listEditMode;
}

onClickOutside(
    target,
    () => {
        if(editMode.value && canEditTask.value){
            tasksStore.editTask(task, {status: status.value.id})
        }

        canEditTask.value = false
        toggleEditMode()
    },
    {ignore: [ignoreElSelector]}
)

watch(status, () => canEditTask.value = status.value.id != taskRef.value.status?.id)
</script>

<template>
    <div v-if="editMode" ref="target">
        <Select
            ref="selectRef"
            v-model="status"
            :options="options"
            size="small"
            option-label="status"
            :pt="{
                label: { class: '!py-1 !px-2 !text-xs' },
                overlay: { class: 'task-select-panel' },
                option: { class: '!py-1 !px-2 !text-xs ignore' },
                dropdownIcon: { class: '!w-3 !h-3' },
            }"
        />
    </div>
    <div v-else>
        <div
            @click="toggleEditMode"
            class="cursor-pointer border-2 text-xs !font-medium px-2 py-1 rounded-md"
            :class="statusClasses[status.id] ?? statusClasses['red-400']"
        >
            {{ status.status }}
        </div>
    </div>
</template>