<script setup>
import { InputText, Button } from 'primevue';
import { PencilIcon } from '@heroicons/vue/24/solid';
import { useTasksStore } from '@/stores/tasksStore';
import { onClickOutside } from '@vueuse/core'
import { useTemplateRef } from 'vue';
import { useFormsStore } from '@/stores/formsStore';
import { useRouter } from 'vue-router';

const {task} = defineProps({
    task:{
        type: Object,
        required: true,
    },
})

const taskRef = toRef(()=> task)

const tasksStore = useTasksStore();
const formsStore = useFormsStore();

const target = useTemplateRef('target')
const ignoreElSelector = '.ignore'

const inputRef = ref(null);

const editMode = ref(false)
const canEditTask = ref(false);

const toggleEditMode = () => {
    editMode.value = !editMode.value;
    tasksStore.listEditMode = !tasksStore.listEditMode;
    nextTick().then(() => inputRef.value?.$el.focus())
}

const name = ref()

watchEffect(()=> name.value = taskRef.value.name)

onClickOutside(
    target,
    () => {
        if(editMode.value && canEditTask.value){
            tasksStore.editTask(task, {name: name.value})
        }

        canEditTask.value = false
        toggleEditMode()
    },
    {ignore: [ignoreElSelector]}
)

watch(name, () => canEditTask.value = name.value != taskRef.value.name)

const openRichTaskEditor = (e) => {
    e.stopPropagation();

    formsStore.toggleForm('EditTask');
    formsStore.setFormTask({...task});
}
</script>

<template>
    <div v-if="editMode" ref="target">
        <InputText
            v-model="name"
            size="small"
            class="!py-1 !text-xs !border-3"
            autofocus
            ref="inputRef"
        />
    </div>
    <div v-else @click="toggleEditMode" class="cursor-pointer flex gap-2 items-center">
        <span class="text-xs !font-medium hover:text-gray-500">{{ name }}</span>
        <Button
            severity="secondary"
            size="small"
            class="!text-xs !font-medium"
            @click="openRichTaskEditor"
        >
            Edit <PencilIcon class="w-3 h-3" />
        </Button>
    </div>
</template>