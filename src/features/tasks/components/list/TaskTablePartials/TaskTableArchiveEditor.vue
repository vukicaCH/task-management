<script setup>
import { Select } from 'primevue';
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

const target = useTemplateRef('target')
const ignoreElSelector = '.ignore'

const editMode = ref(false)
const canEditTask = ref(false);

const archived = ref()

watchEffect(()=> archived.value = taskRef.value.archived)

const toggleEditMode = () => {
    editMode.value = !editMode.value;
    tasksStore.listEditMode = !tasksStore.listEditMode;
}

const options = [
    {label: 'Yes', value: true},
    {label: 'No', value: false}
]

onClickOutside(
    target,
    () => {
        if(editMode.value && canEditTask.value){
            tasksStore.editTask(task, {archived: archived.value})
        }

        canEditTask.value = false
        toggleEditMode()
    },
    {ignore: [ignoreElSelector]}
)

watch(archived, () => canEditTask.value = archived.value != taskRef.value.archived)
</script>

<template>
    <div v-if="editMode" ref="target">
        <Select
            v-model="archived"
            :options="options"
            option-label="label"
            option-value="value"
            :pt="{
                label: { class: '!py-1 !px-1.5 !text-xs' },
                dropdown: { class: '!w-6' },
                option: { class: 'ignore !py-1 !px- !text-xs' },
                dropdownIcon: { class: '!w-3 !h-3' },
            }"
        />
    </div>
    <div v-else>
        <div @click="toggleEditMode" class="cursor-pointer text-xs !font-medium hover:text-gray-500">
            {{ archived ? 'Yes' : 'No' }}
        </div>
    </div>
</template>