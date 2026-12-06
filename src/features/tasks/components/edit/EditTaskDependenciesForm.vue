<script setup>
import { ref, computed } from 'vue'
import Listbox from 'primevue/listbox'
import { useFormsStore } from '@/stores/formsStore'
import { useTasksStore } from '@/stores/tasksStore'

const formsStore = useFormsStore()
const tasksStore = useTasksStore()

// formsStore.task je kopija, pa čitamo "živi" task iz store-a
const task = computed(() => tasksStore.findTask(formsStore.task.id) ?? formsStore.task)

const blockedBy = computed(() => task.value.dependencies ?? [])
const blocks = computed(() => task.value.blocking ?? [])

const blockedByIds = computed(() => blockedBy.value.map((t) => t.id))
const blocksIds = computed(() => blocks.value.map((t) => t.id))

const pending = ref(false)
const error = ref('')

const DONE = 4

// svi učitani taskovi iz istog spejsa (i subtaskovi), bez samog taska,
// plus već povezani čija lista nije učitana
const candidates = computed(() => {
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
                    list: t.list
                })
            }
            walk(t.subtasks ?? [])
        }
    }

    Object.values(tasksStore.tasks.list).forEach(walk)

    for (const t of [...blockedBy.value, ...blocks.value]) {
        if (!map.has(t.id)) map.set(t.id, t)
    }

    return [...map.values()]
})

// arhiviran task se nudi samo ako je već u toj grupi (da bi mogao da se ukloni)
const blockedByOptions = computed(() =>
    candidates.value.filter(
        (t) => !blocksIds.value.includes(t.id) && (!t.archived || blockedByIds.value.includes(t.id))
    )
)

const blocksOptions = computed(() =>
    candidates.value.filter(
        (t) => !blockedByIds.value.includes(t.id) && (!t.archived || blocksIds.value.includes(t.id))
    )
)

// zajednička logika za obe liste: prvo uklanjanja, pa dodavanja
const save = async (ids, currentIds, options, add, remove) => {
    if (pending.value) return

    const added = ids.filter((id) => !currentIds.includes(id))
    const removed = currentIds.filter((id) => !ids.includes(id))

    pending.value = true
    error.value = ''

    try {
        for (const id of removed) {
            await remove(task.value.id, id)
        }
        for (const id of added) {
            await add(task.value.id, options.find((o) => o.id === id))
        }
    } catch (e) {
        error.value = e.response?.data?.message ?? 'Could not update dependencies.'
        
    } finally {
        pending.value = false
    }
}

const selectedBlockedBy = computed({
    get: () => blockedByIds.value,
    set: (ids) =>
        save(ids, blockedByIds.value, blockedByOptions.value, tasksStore.addBlockedBy, tasksStore.removeBlockedBy)
})

const selectedBlocks = computed({
    get: () => blocksIds.value,
    set: (ids) =>
        save(ids, blocksIds.value, blocksOptions.value, tasksStore.addBlocks, tasksStore.removeBlocks)
})

const isDone = (t) => Number(t.status?.id) === DONE
</script>

<template>
    <div class="flex flex-col gap-4">
        <p class="text-surface-500 dark:text-surface-400">
            Dependencies for <i>"{{ task.name }}"</i>:
        </p>

        <div class="grid grid-cols-2 gap-4">
            <!-- Blocked By -->
            <div class="flex flex-col gap-1">
                <span class="text-sm !font-medium">Blocked By</span>
                <span class="text-xs text-gray-400">This task waits on these tasks.</span>

                <Listbox
                    v-model="selectedBlockedBy"
                    :options="blockedByOptions"
                    option-label="name"
                    option-value="id"
                    multiple
                    filter
                    filter-placeholder="Search tasks..."
                    :disabled="pending"
                    empty-message="No tasks in this space."
                    list-style="max-height: 260px"
                >
                    <template #option="{ option }">
                        <div class="flex flex-col min-w-0">
                            <span
                                class="text-sm truncate"
                                :class="{ 'line-through text-gray-400': option.archived }"
                            >
                                {{ option.name }}
                            </span>
                            <span class="text-xs text-gray-400 truncate">
                                {{ option.list?.name }}
                                <template v-if="isDone(option)"> · Done</template>
                                <template v-if="option.archived"> · Archived</template>
                            </span>
                        </div>
                    </template>
                </Listbox>
            </div>

            <!-- Blocks -->
            <div class="flex flex-col gap-1">
                <span class="text-sm !font-medium">Blocks</span>
                <span class="text-xs text-gray-400">These tasks wait on this task.</span>

                <Listbox
                    v-model="selectedBlocks"
                    :options="blocksOptions"
                    option-label="name"
                    option-value="id"
                    multiple
                    filter
                    filter-placeholder="Search tasks..."
                    :disabled="pending"
                    empty-message="No tasks in this space."
                    list-style="max-height: 260px"
                >
                    <template #option="{ option }">
                        <div class="flex flex-col min-w-0">
                            <span
                                class="text-sm truncate"
                                :class="{ 'line-through text-gray-400': option.archived }"
                            >
                                {{ option.name }}
                            </span>
                            <span class="text-xs text-gray-400 truncate">
                                {{ option.list?.name }}
                                <template v-if="option.archived"> · Archived</template>
                            </span>
                        </div>
                    </template>
                </Listbox>
            </div>
        </div>

        <small v-if="error" class="text-red-500">{{ error }}</small>
    </div>
</template>