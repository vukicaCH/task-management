<script setup>
import DatePicker from 'primevue/datepicker';
import { watchEffect, useTemplateRef, nextTick } from 'vue'
import { onClickOutside } from '@vueuse/core'
import dayjs from 'dayjs';
import { useTasksStore } from '@/stores/tasksStore';
import { LockClosedIcon } from '@heroicons/vue/24/outline';

const {task, field} = defineProps({
    task:{
        type: Object,
        required: true,
    },

    field:{
        type: String,
        required: true
    }
})

const tasksStore = useTasksStore()

const taskRef = toRef(() => task);

const target = useTemplateRef('target')
const pickerRef = ref(null)
const ignoreElSelector = '.ignore'

const date = ref();
const editMode = ref(false)
const canEditTask = ref(false);

const isReadOnly = tasksStore.readOnlyFields.includes(field)

watchEffect(()=> {
    date.value = taskRef.value[field] ? new Date(taskRef.value[field]) : null;
})

const openEditor = async () => {
    editMode.value = true;
    tasksStore.listEditMode = true;

    await nextTick()
    pickerRef.value?.$el.querySelector('input')?.focus()
}

const closeEditor = () => {
    if(canEditTask.value){
        tasksStore.editTask(task, {
            [field]: date.value ? dayjs(date.value).format('YYYY-MM-DD') : null
        })
    }

    editMode.value = false;
    canEditTask.value = false;
    tasksStore.listEditMode = false;
}

onClickOutside(
    target,
    () => {
        if(editMode.value) closeEditor()
    },
    {ignore: [ignoreElSelector]}
)

watch(date, ()=> {
    const newTimestamp = date.value ? date.value.getTime() : null;
    const oldTimestamp = taskRef.value[field] ? new Date(taskRef.value[field]).getTime() : null;

    canEditTask.value = newTimestamp !== oldTimestamp
})
</script>

<template>
    <div v-if="editMode" ref="target">
        <DatePicker
            ref="pickerRef"
            v-model="date"
            dateFormat="yy-mm-dd"
            show-button-bar
            :clear-button-props="{hidden: !date}"
            @clear-click="date = null"
            :placeholder="isReadOnly ? 'Read Only' : 'Select Date...'"
            :disabled="isReadOnly"
            input-class="max-w-[100px]"
            panelClass="text-sm!important"
            size="small"
            :pt="{
                panel: 'ignore text-xs',
                dayView: { class: 'text-xs' },
                day: { class: 'text-xs' },
                weekDay: { class: 'text-xs' },
                weekHeader: { class: 'text-xs' },
                pcTodayButton: { root: { class: '!text-xs !py-1 !px-2' } },
                pcClearButton: { root: { class: '!text-xs !py-1 !px-2' } },
                pcInputText: { root: { class: '!py-1 !px-2 !border-3 !text-xs' } },
                root(obj){
                    obj.state.d_value = date ? date : null
                }
            }"
        />
    </div>
    <div v-else>
        <div v-if="isReadOnly" v-tooltip.right="{ value: 'Read Only', class: 'text-xs!' }" class="cursor-not-allowed text-xs flex items-center gap-1 text-gray-400">
            <div>
                <div v-if="date" class="!font-medium">{{ dayjs(date).format('YYYY-MM-DD') }}</div>
                <div v-else class="!font-medium">No Date</div>
            </div>
            <LockClosedIcon class="w-4 h-4 !stroke-2" />
        </div>
        <div v-else @click="openEditor" class="cursor-pointer !font-medium text-xs flex items-center gap-1 text-gray-400 hover:text-gray-500">
            {{ date ? dayjs(date).format('YYYY-MM-DD') : 'Add date' }}
        </div>
    </div>
</template>