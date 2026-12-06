<script setup>
import { ref, computed } from 'vue'
import Listbox from 'primevue/listbox'
import { useFormsStore } from '@/stores/formsStore'
import { useTasksStore } from '@/stores/tasksStore'

const formsStore = useFormsStore()
const tasksStore = useTasksStore()

// formsStore.task je kopija ({...task}), pa uzimamo "živi" task iz store-a,
// da forma vidi izmene koje linkTasks/unlinkTasks prave
const task = computed(() => tasksStore.findTask(formsStore.task.id) ?? formsStore.task)

const linked = computed(() => task.value.linked ?? [])
const linkedIds = computed(() => linked.value.map((l) => l.id))

const pending = ref(false)
const error = ref('')

// svi učitani taskovi iz istog spejsa (i subtaskovi), bez samog taska,
// plus već linkovani čija lista nije učitana
const options = computed(() => {
    const spaceId = task.value.space?.id
    const map = new Map()

    const walk = (tasks) => {
        for (const t of tasks) {
            if (t.space?.id === spaceId && t.id !== task.value.id) {
                map.set(t.id, { id: t.id, name: t.name, archived: !!t.archived, list: t.list })
            }
            walk(t.subtasks ?? [])
        }
    }

    Object.values(tasksStore.tasks.list).forEach(walk)

    for (const l of linked.value) {
        if (!map.has(l.id)) map.set(l.id, l)
    }

    // arhiviran task se nudi samo ako je već linkovan (da bi mogao da se ukloni)
    return [...map.values()].filter((t) => !t.archived || linkedIds.value.includes(t.id))
})

// v-model: čita trenutne linkove, a pri promeni snima razliku
const selected = computed({
    get: () => linkedIds.value,
    set: async (ids) => {
        if (pending.value) return

        const added = ids.filter((id) => !linkedIds.value.includes(id))
        const removed = linkedIds.value.filter((id) => !ids.includes(id))

        pending.value = true
        error.value = ''

        try {
            for (const id of removed) {
                await tasksStore.unlinkTasks(task.value.id, id)
            }
            for (const id of added) {
                const other = options.value.find((o) => o.id === id)
                await tasksStore.linkTasks(task.value.id, other)
            }
        } catch (e) {
            error.value = e.response?.data?.message ?? 'Could not update linked tasks.'
        } finally {
            pending.value = false
        }
    }
})
</script>

<template>
    <div class="flex flex-col gap-2">
        <p class="text-surface-500 dark:text-surface-400">
            Linked tasks for <i>"{{ task.name }}"</i>:
        </p>

        <Listbox
            v-model="selected"
            :options="options"
            option-label="name"
            option-value="id"
            multiple
            filter
            filter-placeholder="Search tasks..."
            :disabled="pending"
            empty-message="No tasks in this space."
            list-style="max-height: 300px"
        >
            <template #option="{ option }">
                <div class="flex items-center gap-3">
                    <span class="text-sm !font-medium truncate" :class="{ 'line-through text-gray-400': option.archived }">
                        {{ option.name }} <template v-if="option.archived"> · Archived</template>
                    </span>
                    <span class="text-xs text-gray-400 truncate !mt-1">
                        <span class="!font-medium">List:</span> {{ option.list?.name }}
                    </span>
                </div>
            </template>
        </Listbox>

        <small v-if="error" class="text-red-500">{{ error }}</small>
    </div>
</template>