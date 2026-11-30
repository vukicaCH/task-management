<script setup>
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import { useTasksStore } from '@/stores/tasksStore'
import { useFormsStore } from '@/stores/formsStore'
import TaskTableAssignees from '@/components/Content/List/TaskTablePartials/TaskTableAssignees.vue'

const props = defineProps({
    task: { type: Object, required: true }
})

const tasksStore = useTasksStore()
const formsStore = useFormsStore()

const task = props.task

const statusOptions = [
    { id: '1', name: 'Open' },
    { id: '2', name: 'In progress' },
    { id: '3', name: 'Closed' },
    { id: '4', name: 'Done' }
]

const priorityOptions = [
    { id: '1', name: 'Urgent' },
    { id: '2', name: 'High' },
    { id: '3', name: 'Normal' },
    { id: '4', name: 'Low' }
]

const toDate = (v) => (v ? dayjs(v).toDate() : null)
const toYmd = (v) => (v ? dayjs(v).format('YYYY-MM-DD') : null)

const name = ref(task.name ?? '')
const status = ref(task.status?.id ?? null)
const priority = ref(task.priority?.id ?? null)
const startDate = ref(toDate(task.start_date))
const dueDate = ref(toDate(task.due_date))

const assignees = ref([]);

const error = ref('')
const saving = ref(false)

const nameError = computed(() => {
    const value = name.value.trim()
    if (!value) return 'Name is required'
    if (value.length > 255) return 'Name is too long (max 255 characters)'
    return ''
})

const dateError = computed(() => {
    const start = toYmd(startDate.value)
    const due = toYmd(dueDate.value)

    return start && due && start > due
        ? 'Start date can\'t be after due date'
        : ''
})

//watchEffect(() => assignees.value, ()=> console.log(assignees.value))

const isValid = computed(() => nameError.value === '' && dateError.value === '')

const submit = async () => {
    await tasksStore.editTask(task, {
        name: name.value.trim(),
        status: status.value,
        priority: priority.value,
        start_date: toYmd(startDate.value),
        due_date: toYmd(dueDate.value)
    })
}

const toggleAssignee = (member) => {
    if(assignees.value.includes(member.id)){
        assignees.value = [...assignees.value, member.id];
    }else{
        assignees.value = assignees.value.filter(a => a.id !== member.id);
    }
}

defineExpose({ submit, isValid })
</script>

<template>
    <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-1">
            <label for="task-name" class="text-sm !font-medium">Name</label>
            <InputText
                id="task-name"
                size="small"
                class="!py-1 !text-sm !border-3"
                v-model="name"
                :invalid="!!nameError"
                fluid
            />
            <small v-if="nameError" class="text-red-500">{{ nameError }}</small>
        </div>

        <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col gap-1">
                <label for="task-status" class="text-sm !font-medium">Status</label>
                <Select
                    :pt="{
                        root: { class: '!border-3' },
                        label: { class: '!py-1 !px-2 !text-sm' },
                        overlay: { class: 'task-select-panel' },
                        option: { class: '!py-1 !px-2 !text-xs ignore' },
                        dropdownIcon: { class: '!w-3 !h-3' },
                    }"
                    size="small"
                    v-model="status"
                    input-id="task-status"
                    :options="statusOptions"
                    option-label="name"
                    option-value="id"
                    placeholder="Select status..."
                    fluid
                />
            </div>

            <div class="flex flex-col gap-1">
                <label for="task-priority" class="text-sm !font-medium">Priority</label>
                <Select
                    :pt="{
                        root: { class: '!border-3' },
                        label: { class: '!py-1 !px-2 !text-sm' },
                        overlay: { class: 'task-select-panel' },
                        option: { class: '!py-1 !px-2 !text-xs ignore' },
                        dropdownIcon: { class: '!w-3 !h-3' },
                    }"
                    size="small"
                    v-model="priority"
                    input-id="task-priority"
                    :options="priorityOptions"
                    option-label="name"
                    option-value="id"
                    placeholder="No priority"
                    show-clear
                    fluid
                />
            </div>
        </div>

        <div class="grid grid-cols-2 gap-4">
            <div class="flex flex-col gap-1">
                <label for="task-start-date" class="text-sm !font-medium">Start date</label>
                <DatePicker
                    size="small"
                    v-model="startDate"
                    input-id="task-start-date"
                    date-format="yy-mm-dd"
                    placeholder="Select date..."
                    :max-date="dueDate ?? undefined"
                    show-button-bar
                    :invalid="!!dateError"
                    fluid
                    :pt="{
                        panel: 'ignore text-xs',
                        dayView: { class: 'text-sm' },
                        day: { class: 'text-sm' },
                        weekDay: { class: 'text-sm' },
                        weekHeader: { class: 'text-sm' },
                        pcTodayButton: { root: { class: '!text-sm !py-1 !px-2' } },
                        pcClearButton: { root: { class: '!text-sm !py-1 !px-2' } },
                        pcInputText: { root: { class: '!py-1 !px-2 !border-3 !text-sm' } },
                        root(obj){
                            obj.state.d_value = date ? date : null
                        }
                    }"
                />
            </div>

            <div class="flex flex-col gap-1">
                <label for="task-due-date" class="text-sm !font-medium">Due date</label>
                <DatePicker
                    size="small"
                    v-model="dueDate"
                    input-id="task-due-date"
                    date-format="yy-mm-dd"
                    placeholder="Select date..."
                    :min-date="startDate ?? undefined"
                    show-button-bar
                    :invalid="!!dateError"
                    fluid
                    :pt="{
                        panel: 'ignore text-xs',
                        dayView: { class: 'text-sm' },
                        day: { class: 'text-sm' },
                        weekDay: { class: 'text-sm' },
                        weekHeader: { class: 'text-sm' },
                        pcTodayButton: { root: { class: '!text-sm !py-1 !px-2' } },
                        pcClearButton: { root: { class: '!text-sm !py-1 !px-2' } },
                        pcInputText: { root: { class: '!py-1 !px-2 !border-3 !text-sm' } },
                        root(obj){
                            obj.state.d_value = date ? date : null
                        }
                    }"
                />
            </div>

            <div class="flex items-center">
                <label for="task-assingees" class="text-sm !font-medium">Assignees:</label>
                <TaskTableAssignees
                    :task="task"
                    :save-on-select="false"
                    @toggle-assignee="(member) => toggleAssignee(member)"
                />
            </div>
        </div>

        <small v-if="dateError" class="text-red-500 -mt-2">{{ dateError }}</small>
        <small v-if="error" class="text-red-500">{{ error }}</small>
    </div>
</template>