<script setup>
import { ref, computed, inject } from 'vue'
import { XMarkIcon, NoSymbolIcon, ArrowRightIcon } from '@heroicons/vue/24/outline'
import { useTasksStore } from '@/stores/tasksStore'
import { useFormsStore } from '@/stores/formsStore';

const props = defineProps({
    task: { type: Object, required: true }
})

const openForm = inject('openForm')

const tasksStore = useTasksStore()
const formsStore = useFormsStore()

const MAX_VISIBLE = 2
const DONE = 4

// obe vrste u jednom nizu, sa oznakom smera
const items = computed(() => [
    ...(props.task.dependencies ?? []).map((t) => ({ ...t, type: 'blocked_by' })),
    ...(props.task.blocking ?? []).map((t) => ({ ...t, type: 'blocks' }))
])

const visible = computed(() => items.value.slice(0, MAX_VISIBLE))
const hidden = computed(() => items.value.slice(MAX_VISIBLE))

const removingKey = ref(null)

const keyOf = (item) => `${item.type}-${item.id}`

const isDone = (item) => Number(item.status?.id) === DONE

// klase moraju biti napisane u celosti, da ih Tailwind pronađe
const badgeClass = (item) => {
    if (item.type === 'blocks') return 'bg-amber-200 text-amber-900 hover:bg-amber-300'
    return isDone(item)
        ? 'bg-emerald-200 text-emerald-900 hover:bg-emerald-300'
        : 'bg-red-200 text-red-900 hover:bg-red-300'
}

const tooltip = (item) =>
    item.type === 'blocked_by'
        ? `Blocked by: ${item.name}${isDone(item) ? ' (done)' : ''}`
        : `Blocks: ${item.name}`

const remove = async (item) => {
    if (removingKey.value) return

    removingKey.value = keyOf(item)

    const request = item.type === 'blocked_by' ?
        tasksStore.removeBlockedBy(props.task.id, item.id) :
        tasksStore.removeBlocks(props.task.id, item.id)

    request.finally(() => removingKey.value = null)
}
</script>

<template>
    <div>
        <div v-if="items.length" class="flex gap-1 items-center">
            <span
                v-for="item in visible"
                :key="keyOf(item)"
                v-tooltip="tooltip(item)"
                class="group flex items-center gap-1 px-2 py-1 rounded-full text-xs"
                :class="[
                    badgeClass(item),
                    {
                        'line-through opacity-60': item.archived,
                        'opacity-50 pointer-events-none': removingKey === keyOf(item)
                    }
                ]"
            >
                <NoSymbolIcon v-if="item.type === 'blocked_by'" class="w-3 h-3 stroke-2 shrink-0" />
                <ArrowRightIcon v-else class="w-3 h-3 stroke-2 shrink-0" />

                <span class="max-w-[70px] truncate">{{ item.name }}</span>

                <button
                    type="button"
                    v-tooltip="'Remove dependency'"
                    class="hidden group-hover:flex rounded-full hover:bg-black/20 cursor-pointer"
                    @click.stop="remove(item)"
                >
                    <XMarkIcon class="w-3 h-3 stroke-2" />
                </button>
            </span>

            <button
                type="button"
                class="px-2 py-1 rounded-full text-xs bg-gray-300 text-gray-700 hover:bg-gray-400 cursor-pointer shrink-0"
                @click="() => openForm('EditDependencies', task)"
            >
                +{{ hidden.length > 0 ? hidden.length : '' }}
            </button>
        </div>

        <button
            v-else
            type="button"
            class="!font-medium hover:text-gray-500 cursor-pointer border p-3 rounded-md w-[100px] text-center"
            @click="() => openForm('EditDependencies', task)"
        >
            Add +
        </button>
    </div>
</template>