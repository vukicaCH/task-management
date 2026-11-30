<script setup>
import Button from 'primevue/button';
import { useTasksStore } from '@/stores/tasksStore';

const {parent_id, list_id} = defineProps({
    parent_id: {
        type: Number,
        required: false,
    },

    list_id:{
        type: Number,
        required: true
    }
})

const emit = defineEmits(['close'])

const editMode = ref(false);

const tasksStore = useTasksStore()

const taskName = ref('');

const input = ref();

const loading = ref(false)

const createTask = (e) => {
    e.preventDefault();

    loading.value = true;

    tasksStore
        .createTask(list_id, {name: taskName.value}, parent_id)
        .then(() => loading.value = false)
    
    taskName.value = ''
    input.value.focus()
}

const handleCancelClick = () => {
    if(!parent_id) emit('close')
    else editMode.value = false
}
</script>

<template>
    <div class="w-[300px] h-8 flex items-center">
        <form v-if="editMode || !parent_id" class="flex gap-2" @submit="(e) => createTask(e)">
            <input
                class="focus:ring-0 focus:outline-none border-b text-xs !p-0 !m-0"
                v-model="taskName"
                ref="input"
                @vue:mounted="(input) => input.el.focus()"
                placeholder="Task Name"
                :disabled="loading"
            />
            <Button
                severity="secondary"
                label="Cancel"
                @click="handleCancelClick"
                :disabled="loading"
                size="small"
                class="!text-xs"
            />
            <Button
                severity="contrast"
                :label="loading ? '...' : 'Submit'"
                :disabled="loading"
                type="submit"
                size="small"
                class="!text-xs !px-2"
            />
        </form>
        <div v-else>
            <Button
                severity="secondary"
                outlined
                @click="editMode = true"
                size="small"
                class="!py-1 !px-2 !text-xs"
            >
                + Add Task
            </Button>
        </div>
    </div>
</template>