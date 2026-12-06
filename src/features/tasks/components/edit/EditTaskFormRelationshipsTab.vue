<script setup>
import { ref, computed } from 'vue'
import MultiSelect from 'primevue/multiselect'
import { useTasksStore } from '@/stores/tasksStore'
import { ExclamationTriangleIcon, ExclamationCircleIcon, LinkIcon } from '@heroicons/vue/24/solid'

const props = defineProps({
    task: { type: Object, required: true }
})

const tasksStore = useTasksStore()

// "živi" task iz store-a; props.task je kopija iz formsStore i ne vidi izmene
const task = computed(() => tasksStore.findTask(props.task.id) ?? props.task)

const dependencies = computed(() => task.value.dependencies ?? []) // Depends on (Blocked By)
const blocking = computed(() => task.value.blocking ?? [])         // Blocks
const linked = computed(() => task.value.linked ?? [])             // Linked tasks

const ids = (list) => list.map((t) => t.id)

const dependencyIds = computed(() => ids(dependencies.value))
const blockingIds = computed(() => ids(blocking.value))
const linkedIds = computed(() => ids(linked.value))

const pending = ref(false)
const error = ref('')

// svi učitani taskovi iz istog spejsa (i subtaskovi), bez samog taska,
// plus već povezani čija lista nije učitana
const baseOptions = computed(() => {
    const spaceId = task.value.space?.id
    const map = new Map()

    const walk = (tasks) => {
        for (const t of tasks) {
            if (t.space?.id === spaceId && t.id !== task.value.id) {
                map.set(t.id, {
                    id: t.id,
                    name: t.name,
                    archived: !!t.archived,
                    status: t.status ?? null,
                    list: t.list ? { id: t.list.id, name: t.list.name } : null
                })
            }
            walk(t.subtasks ?? [])
        }
    }

    Object.values(tasksStore.tasks.list).forEach(walk)

    for (const t of [...dependencies.value, ...blocking.value, ...linked.value]) {
        if (!map.has(t.id)) map.set(t.id, t)
    }

    // label se koristi za chip i za pretragu
    return [...map.values()].map((o) => ({
        ...o,
        label: o.archived ? `${o.name} (archived)` : o.name
    }))
})

// arhiviran task se nudi samo ako je već u toj grupi (da bi mogao da se ukloni)
const keepArchived = (o, currentIds) => !o.archived || currentIds.includes(o.id)

// isti task ne može biti i u "Depends on" i u "Blocks": server bi to odbio kao ciklus
const dependencyOptions = computed(() =>
    baseOptions.value.filter(
        (o) => !blockingIds.value.includes(o.id) && keepArchived(o, dependencyIds.value)
    )
)

const blockOptions = computed(() =>
    baseOptions.value.filter(
        (o) => !dependencyIds.value.includes(o.id) && keepArchived(o, blockingIds.value)
    )
)

// linkovi se ne isključuju sa ostalim poljima
const linkedOptions = computed(() =>
    baseOptions.value.filter((o) => keepArchived(o, linkedIds.value))
)

// jedan klik = jedna promena: nađi koji id je dodat ili uklonjen
const toggle = async (newIds, currentIds, options, add, remove) => {
    if (pending.value) return

    const addedId = newIds.find((id) => !currentIds.includes(id))
    const removedId = currentIds.find((id) => !newIds.includes(id))

    pending.value = true
    error.value = ''

    try {
        if (addedId !== undefined) {
            await add(task.value.id, options.find((o) => o.id === addedId))
        } else if (removedId !== undefined) {
            await remove(task.value.id, removedId)
        }
    } catch (e) {
        error.value = e.response?.data?.message ?? 'Could not update relationships.'
    } finally {
        pending.value = false
    }
}

// v-model: čita trenutno stanje iz store-a, a pri promeni odmah snima
const selectedDependencies = computed({
    get: () => dependencyIds.value,
    set: (newIds) =>
        toggle(newIds, dependencyIds.value, dependencyOptions.value, tasksStore.addBlockedBy, tasksStore.removeBlockedBy)
})

const selectedBlocks = computed({
    get: () => blockingIds.value,
    set: (newIds) =>
        toggle(newIds, blockingIds.value, blockOptions.value, tasksStore.addBlocks, tasksStore.removeBlocks)
})

const selectedLinked = computed({
    get: () => linkedIds.value,
    set: (newIds) =>
        toggle(newIds, linkedIds.value, linkedOptions.value, tasksStore.linkTasks, tasksStore.unlinkTasks)
})

// isti izgled za sva tri polja
const multiSelectPt = {
    root: { class: '!border-3' },
    label: { class: '!py-1 !px-2 !text-sm' },
    overlay: { class: 'task-select-panel' },
    option: { class: '!py-1 !px-2 !text-xs ignore' },
    dropdownIcon: { class: '!w-3 !h-3' },
    pcChip: {
        root: { class: '!py-1 !px-2 !text-sm !gap-1' },
        label: { class: '!font-semibold' },
        removeIcon: { class: '!w-3.5 !h-3.5' }
    }
}
</script>

<template>
    <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-1">
            <label for="task-dependencies" class="text-sm !font-medium flex gap-1.5 items-center">
                Depends on
                <ExclamationTriangleIcon class="w-5 h-5 text-yellow-500" />
            </label>
            <MultiSelect
                v-model="selectedDependencies"
                input-id="task-dependencies"
                :options="dependencyOptions"
                option-label="label"
                option-value="id"
                placeholder="Select tasks..."
                display="chip"
                filter
                filter-placeholder="Search tasks..."
                :max-selected-labels="3"
                :show-toggle-all="false"
                :loading="pending"
                :disabled="pending"
                fluid
                :pt="multiSelectPt"
            >
                <template #option="{ option }">
                    <div class="flex flex-col">
                        <span class="text-sm" :class="{ 'text-gray-400 line-through': option.archived }">
                            {{ option.name }}
                        </span>
                        <span class="text-xs text-gray-400">
                            {{ option.list?.name }}
                            <template v-if="Number(option.status?.id) === 4"> · Done</template>
                            <template v-if="option.archived"> · Archived</template>
                        </span>
                    </div>
                </template>
            </MultiSelect>
        </div>

        <div class="flex flex-col gap-1">
            <label for="task-blocks" class="text-sm !font-medium flex gap-1.5 items-center">
                Blocks
                <ExclamationCircleIcon class="w-5 h-5 text-red-500" />
            </label>
            <MultiSelect
                v-model="selectedBlocks"
                input-id="task-blocks"
                :options="blockOptions"
                option-label="label"
                option-value="id"
                placeholder="Select tasks..."
                display="chip"
                filter
                filter-placeholder="Search tasks..."
                :max-selected-labels="3"
                :show-toggle-all="false"
                :loading="pending"
                :disabled="pending"
                fluid
                :pt="multiSelectPt"
            >
                <template #option="{ option }">
                    <div class="flex flex-col">
                        <span class="text-sm" :class="{ 'text-gray-400 line-through': option.archived }">
                            {{ option.name }}
                        </span>
                        <span class="text-xs text-gray-400">
                            {{ option.list?.name }}<template v-if="option.archived"> · Archived</template>
                        </span>
                    </div>
                </template>
            </MultiSelect>
        </div>

        <div class="flex flex-col gap-1">
            <label for="task-linked" class="text-sm !font-medium flex gap-1.5 items-center">
                Linked tasks
                <LinkIcon class="w-4 h-4 text-blue-300" />
            </label>
            <MultiSelect
                v-model="selectedLinked"
                input-id="task-linked"
                :options="linkedOptions"
                option-label="label"
                option-value="id"
                placeholder="Select tasks..."
                display="chip"
                filter
                filter-placeholder="Search tasks..."
                :max-selected-labels="3"
                :show-toggle-all="false"
                :loading="pending"
                :disabled="pending"
                fluid
                :pt="multiSelectPt"
            >
                <template #option="{ option }">
                    <div class="flex flex-col">
                        <span class="text-sm" :class="{ 'text-gray-400 line-through': option.archived }">
                            {{ option.name }}
                        </span>
                        <span class="text-xs text-gray-400">
                            {{ option.list?.name }}<template v-if="option.archived"> · Archived</template>
                        </span>
                    </div>
                </template>
            </MultiSelect>
        </div>

        <small v-if="error" class="text-red-500">{{ error }}</small>
    </div>
</template>