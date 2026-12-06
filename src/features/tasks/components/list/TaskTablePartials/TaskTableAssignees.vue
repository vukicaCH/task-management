<script setup>
import Popover from 'primevue/popover'
import InputText from 'primevue/inputtext'
import { UserPlusIcon, CheckIcon } from '@heroicons/vue/24/outline'
import { useTasksStore } from '@/stores/tasksStore'
import { useWorkspaceStore } from '@/stores/workspaceStore'

const props = defineProps({
    task: { type: Object, required: true },
    saveOnSelect: {type: Boolean, default: true}
})

const emit = defineEmits(['toggleAssignee']);

const tasksStore = useTasksStore()
const workspaceStore = useWorkspaceStore()

const task = toRef(() => props.task);

//watchEffect(()=> console.log(task.value.assignees))

const op = ref()
const search = ref('')
const pending = ref(new Set()) // id-evi korisnika čiji zahtev je u toku
const error = ref('')

const MAX_VISIBLE = 3

const assignees = computed(() => task.value.assignees ?? [])
const visible = computed(() =>  assignees.value.slice(0, MAX_VISIBLE))
const hiddenCount = computed(() => Math.max(0, assignees.value.length - MAX_VISIBLE))

const displayName = (u) => u.username ?? u.name ?? u.email ?? '?'

const initials = (u) => {
    const parts = displayName(u).trim().split(/\s+/).filter(Boolean)
    if (!parts.length) return '?'
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

// klase moraju biti napisane u celosti, da ih Tailwind pronađe
const avatarColors = ['bg-emerald-600', 'bg-sky-600', 'bg-violet-600', 'bg-amber-600', 'bg-rose-600', 'bg-teal-600']
const avatarColor = (u) => avatarColors[u.id % avatarColors.length]

const isAssigned = (userId) =>assignees.value.some((a) => a.id === userId)

const members = computed(() => {
    const q = search.value.trim().toLowerCase()
    const list = workspaceStore.currentWorkspace?.members ?? []

    return q
        ? list.filter((m) => `${displayName(m)} ${m.email ?? ''}`.toLowerCase().includes(q))
        : list
})

const toggle = (event) => {
    search.value = ''
    error.value = ''
    op.value.toggle(event)
}

const toggleAssignee = async (member) => {
    if (pending.value.has(member.id)) return

    error.value = ''
    pending.value.add(member.id)

    const request = isAssigned(member.id)
        ? tasksStore.removeAssignee(task.value.id, member.id)
        : tasksStore.addAssignee(task.value.id, member.id)

    return request.finally(() => pending.value.delete(member.id))
}
</script>

<template>
    <button
        type="button"
        class="flex items-center cursor-pointer rounded px-1 py-0.5 hover:bg-gray-700"
        v-tooltip="assignees.length ? assignees.map(displayName).join(', ') : 'Assign'"
        @click="toggle"
    >
        <template v-if="assignees.length">
            <div
                v-for="(user, i) in visible"
                :key="user.id"
                class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] !font-semibold text-white ring-2 ring-gray-900"
                :class="[avatarColor(user), { '-ml-1.5': i > 0 }]"
            >
                {{ initials(user) }}
            </div>
            <div
                v-if="hiddenCount"
                class="-ml-1.5 w-6 h-6 rounded-full bg-gray-600 flex items-center justify-center text-[10px] !font-semibold text-white ring-2 ring-gray-900"
            >
                +{{ hiddenCount }}
            </div>
        </template>

        <UserPlusIcon v-else class="w-4 h-4 stroke-2 text-gray-400" />
    </button>

    <Popover
        ref="op"
        :pt="{ root: { class: 'ignore' } }"
        @show="tasksStore.listEditMode = true"
        @hide="tasksStore.listEditMode = false"
    >
        <div class="w-[240px] flex flex-col gap-2">
            <InputText
                v-model="search"
                placeholder="Search members..."
                size="small"
                fluid
                autofocus
                :pt="{ root: { class: '!py-1 !px-2 !text-xs' } }"
            />

            <ul class="flex flex-col max-h-60 overflow-y-auto">
                <li
                    v-for="member in members"
                    :key="member.id"
                    class="flex items-center gap-2 rounded-md px-2 py-1.5 cursor-pointer hover:bg-gray-700"
                    :class="{ 'opacity-50 pointer-events-none': pending.has(member.id) }"
                    @click="toggleAssignee(member)"
                >
                    <div
                        class="w-6 h-6 rounded-full flex items-center justify-center text-[10px] !font-semibold text-white shrink-0"
                        :class="avatarColor(member)"
                    >
                        {{ initials(member) }}
                    </div>

                    <div class="flex flex-col min-w-0 flex-1">
                        <span class="text-xs !font-medium truncate">{{ displayName(member) }}</span>
                        <span v-if="member.email" class="text-[11px] text-gray-400 truncate">{{ member.email }}</span>
                    </div>

                    <CheckIcon v-if="isAssigned(member.id)" class="w-4 h-4 stroke-2 text-emerald-400 shrink-0" />
                </li>

                <li v-if="!members.length" class="text-xs text-gray-400 px-2 py-1.5">
                    No members found.
                </li>
            </ul>

            <small v-if="error" class="text-red-500">{{ error }}</small>
        </div>
    </Popover>
</template>