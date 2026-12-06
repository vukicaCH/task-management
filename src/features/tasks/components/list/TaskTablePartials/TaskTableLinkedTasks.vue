<script setup>
import { ref, computed, inject } from 'vue'
import { XMarkIcon } from '@heroicons/vue/24/outline'
import { useTasksStore } from '@/stores/tasksStore'
import { useFormsStore } from '@/stores/formsStore';

const props = defineProps({
    task: { type: Object, required: true }
})

const openForm = inject('openForm');

const tasksStore = useTasksStore()
const formsStore = useFormsStore()

const MAX_VISIBLE = 2

const linked = computed(() => props.task.linked ?? [])
const visible = computed(() => linked.value.slice(0, MAX_VISIBLE))
const hiddenCount = computed(() => Math.max(0, linked.value.length - MAX_VISIBLE))

const removingId = ref(null) // link koji se upravo briše

const openLinkTasksForm = () => {
    formsStore.toggleForm('EditLinkedTasks');
    formsStore.task = {...props.task}
}

const unlink = async (id) => {
    if (removingId.value) return

    removingId.value = id

    tasksStore
        .unlinkTasks(props.task.id, id)
        .finally(() => removingId.value = null)
}
</script>

<template>
    <div>
        <div v-if="linked.length" class="flex gap-1 items-center">
            <span
                v-for="l in visible"
                :key="l.id"
                class="group flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-gray-300 text-gray-700 hover:bg-gray-400"
                :class="{
                    'line-through opacity-60': l.archived,
                    'opacity-50 pointer-events-none': removingId === l.id
                }"
            >
                <span class="max-w-[70px] truncate">{{ l.name }}</span>

                <button
                    type="button"
                    class="hidden group-hover:flex rounded-full hover:bg-gray-500 hover:text-white cursor-pointer"
                    @click.stop="unlink(l.id)"
                >
                    <XMarkIcon class="w-3 h-3 stroke-2" />
                </button>
            </span>

            <button
                type="button"
                class="px-2 py-1 rounded-full text-xs bg-gray-300 text-gray-700 hover:bg-gray-400 cursor-pointer shrink-0"
                @click="openForm('EditLinkedTasks', task)"
            >
                {{ hiddenCount ? `+${hiddenCount}` : '+' }}
            </button>
        </div>

        <button
            v-else
            type="button"
            class="!font-medium hover:text-gray-500 cursor-pointer border p-3 rounded-md w-[100px] text-center"
            @click="openForm('EditLinkedTasks', task)"
        >
            Add +
        </button>
    </div>
</template>