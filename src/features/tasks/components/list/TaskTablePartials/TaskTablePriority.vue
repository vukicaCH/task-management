<script setup>
import { Select } from 'primevue';
import { onClickOutside } from '@vueuse/core'
import { useTemplateRef, watchEffect } from 'vue'
import { useTasksStore } from '@/stores/tasksStore';

const {task} = defineProps({
    task: {
        type: Object,
        required: true
    }
})

const taskRef = toRef(()=> task)

const tasksStore = useTasksStore();

const target = useTemplateRef('target')
const ignoreElSelector = '.ignore'

const editMode = ref(false)
const priority = ref({})

// null = bez prioriteta; Number() izjednačava '3' sa backenda i 3 iz options
const toId = (p) => p?.id != null ? Number(p.id) : null

// poslednja snimljena vrednost (baseline za poređenje)
const savedPriorityId = ref(null)

const toggleEditMode = () => {
    editMode.value = !editMode.value;
    tasksStore.listEditMode = !tasksStore.listEditMode;
}

watchEffect(() => {
    priority.value = {...taskRef.value.priority}
    savedPriorityId.value = toId(taskRef.value.priority)
})

const options = [
    {id: 1, priority: 'urgent', color: '#f50000', hoverColor: '#d00000', textColor: '#f2acac'},
    {id: 2, priority: 'high',   color: '#f8ae00', hoverColor: '#d39400', textColor: '#f86300'},
    {id: 3, priority: 'normal', color: '#6fddff', hoverColor: '#5ebcd9', textColor: '#6f93ff'},
    {id: 4, priority: 'low',    color: '#d8d8d8', hoverColor: '#b8b8b8', textColor: '#737373'}
];

const priorityTextAndColor = computed(() => {
    const id = priority.value?.id;

    if(id){
        return options.find(option => option.id == id)
    }else{
        return {priority: 'no priority', color: 'gray', hoverColor: '#4b5563', textColor: 'white'}
    }
})

// true samo kad se trenutni izbor razlikuje od snimljene vrednosti
const canEditTask = computed(() => toId(priority.value) !== savedPriorityId.value)

onClickOutside(
    target,
    () => {
        if(!editMode.value) return

        if(canEditTask.value){
            const newId = toId(priority.value)

            savedPriorityId.value = newId
            tasksStore.editTask(task, {priority: newId})
        }

        toggleEditMode()
    },
    {ignore: [ignoreElSelector]}
)
</script>

<template>
    <div class="h-7 w-full flex items-center justify-center">
        <div v-if="editMode" ref="target">
            <Select
                v-model="priority"
                :options="options"
                placeholder="Select Priority..."
                showClear
                size="small"
                :pt="{
                    label: { class: '!py-1 !px-1.5 !text-xs' },
                    dropdown: { class: '!w-6' },
                    option: { class: 'ignore !py-1 !px-2' },
                    dropdownIcon: { class: '!w-3 !h-3' },
                    clearIcon: { class: '!w-3 !h-3' },
                }"
            >
                <template #value="{value, placeholder}">
                    <div v-if="value" class="flex items-center">
                        <div :style="{backgroundColor: priorityTextAndColor.color, color: priorityTextAndColor.textColor}" class="py-1 px-2 !font-semibold max-w-[80px] w-auto text-xs text-center rounded-md">{{ priorityTextAndColor.priority }}</div>
                    </div>
                    <span v-else>
                        {{ placeholder }}
                    </span>
                </template>
                <template #option="{option}">
                    <div :style="{backgroundColor: option.color, color: option.textColor}" class="py-1 px-2 !font-semibold max-w-[80px] w-auto text-xs text-center rounded-md">{{ option.priority }}</div>
                </template>
            </Select>
        </div>
        <div v-else>
            <div
                @click="toggleEditMode"
                :style="{
                    '--bg': priorityTextAndColor.color,
                    '--bg-hover': priorityTextAndColor.hoverColor,
                    color: priorityTextAndColor.textColor
                }"
                class="priority-badge cursor-pointer py-1 px-2 !font-semibold max-w-[80px] w-auto text-xs text-center rounded-md"
            >
                {{ priorityTextAndColor.priority }}
            </div>
        </div>
    </div>
</template>

<style scoped>
.priority-badge {
    background-color: var(--bg);
    transition: background-color 0.15s;
}

.priority-badge:hover {
    background-color: var(--bg-hover);
}
</style>