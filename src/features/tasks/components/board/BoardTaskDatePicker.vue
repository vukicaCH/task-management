<script setup>
import { useTasksStore } from '@/stores/tasksStore'
import { CalendarIcon } from '@heroicons/vue/24/outline'
import dayjs from 'dayjs'
import { Popover, DatePicker, Button } from 'primevue'
import BoardTaskDatesForDatePicker from './BoardTaskDatesForDatePicker.vue'
import { showError } from '@/error.js'

const props = defineProps({
    task: { type: Object, required: true }
})

const emit = defineEmits(['dates-changed'])

const tasksStore = useTasksStore()

const op = ref()
const saving = ref(false)

// null-safe: prazan datum je null, a ne 1970
const toDate = (v) => (v ? dayjs(v).toDate() : null)
const toYmd = (v) => (v ? dayjs(v).format('YYYY-MM-DD') : null)

const startDate = ref(toDate(props.task.start_date))
const dueDate = ref(toDate(props.task.due_date))

const startChanged = computed(() => toYmd(startDate.value) !== toYmd(props.task.start_date))
const dueChanged = computed(() => toYmd(dueDate.value) !== toYmd(props.task.due_date))
const canEdit = computed(() => startChanged.value || dueChanged.value)

const rangeError = computed(() => {
    const start = toYmd(startDate.value)
    const due = toYmd(dueDate.value)

    return start && due && start > due;
})

watch(()=> rangeError.value, (newVal)=> {
    if(newVal){
        showError('Start date can\'t be after due date');
    }
})

const toggle = (event) => {
    // svako otvaranje popover-a kreće od aktuelnih vrednosti taska
    if (!op.value.visible) {
        startDate.value = toDate(props.task.start_date)
        dueDate.value = toDate(props.task.due_date)
    }
    op.value.toggle(event)
}

const setDates = async () => {
    if (!canEdit.value || rangeError.value || saving.value) {
        if (!canEdit.value) op.value.hide()
        return
    }

    saving.value = true

    try {
        await tasksStore.editTask(props.task, {
            start_date: toYmd(startDate.value),
            due_date: toYmd(dueDate.value)
        })

        emit('dates-changed', {
            start_date: toYmd(startDate.value),
            due_date: toYmd(dueDate.value)
        })

        op.value.hide()
    } catch (e) {
        //
    } finally {
        saving.value = false
    }
}

const toolTipText = computed(() => {
    const { start_date, due_date } = props.task
    if (start_date && due_date) return 'Dates'
    if (start_date) return 'Start Date'
    return 'Due Date'
})
</script>

<template>
    <div class="flex items-center gap-1">
        <button @click="toggle" v-tooltip="`${toolTipText}`" class="cursor-pointer flex items-center gap-1 rounded border border-gray-600 hover:bg-gray-700 p-1">
            <calendar-icon class="w-4 h-4" />
            <BoardTaskDatesForDatePicker :start-date="task.start_date" :due-date="task.due_date" />
        </button>
    </div>

    <Popover ref="op">
        <div class="flex flex-col gap-2">
            <div class="flex flex-col gap-0.5">
                <span class="text-xs !font-medium">Start Date</span>
                <DatePicker
                    v-model="startDate"
                    dateFormat="dd/mm/yy"
                    placeholder="Select Start Date..."
                    :max-date="dueDate ?? undefined"
                    show-button-bar
                    :invalid="rangeError"
                />
            </div>
            <div class="flex flex-col gap-0.5">
                <span class="text-xs !font-medium">Due Date</span>
                <DatePicker
                    v-model="dueDate"
                    dateFormat="dd/mm/yy"
                    placeholder="Select Due Date..."
                    show-button-bar
                    :invalid="rangeError"
                />
            </div>

            <Button :disabled="!canEdit || rangeError" :loading="saving" @click="setDates">Save</Button>
        </div>
    </Popover>
</template>