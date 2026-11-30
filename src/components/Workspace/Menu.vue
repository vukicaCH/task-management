<script setup>
import Popover from 'primevue/popover'
import { ChevronDownIcon, Cog6ToothIcon, UsersIcon, PlusIcon, ArrowLeftStartOnRectangleIcon } from '@heroicons/vue/24/outline'
import { useWorkspaceStore } from '@/stores/workspaceStore'
import { useSpaceStore } from '@/stores/spaceStore'
import { useFormsStore } from '@/stores/formsStore';

const emit = defineEmits(['settings', 'people', 'create'])

const workspaceStore = useWorkspaceStore()
const formsStore = useFormsStore();

const op = ref()
const toggle = (event) => op.value.toggle(event)

// klase moraju biti napisane u celosti, da ih Tailwind pronađe
const avatarColors = [
    'bg-emerald-600',
    'bg-sky-600',
    'bg-violet-600',
    'bg-amber-600',
    'bg-rose-600',
    'bg-teal-600'
]

const avatarColor = (workspace) => avatarColors[workspace.id % avatarColors.length]
const initial = (workspace) => workspace?.name?.trim().charAt(0).toUpperCase() ?? '?'

const current = computed(() => workspaceStore.currentWorkspace)

// "Switch Workspaces" prikazuje samo ostale workspace-e
const others = computed(
    () => workspaceStore.workspaces.filter((w) => w.id !== current.value?.id)
)

const switchTo = async (workspace) => {
    op.value.hide()
    workspaceStore.currentWorkspace = workspace
}

const action = (formName) => {
    op.value.hide()
    formsStore.setFormWorkspace(workspaceStore.currentWorkspace)
    formsStore.toggleForm(formName)
}

const leave = async () => {
    if (!confirm(`Leave "${current.value.name}"?`)) return

    op.value.hide()

    try {
        await workspaceStore.leaveWorkspace(current.value.id)
    } catch (e) {
        alert(e.response?.data?.message ?? 'Could not leave the workspace.')
    }
}
</script>

<template>
    <button
        v-if="current"
        type="button"
        class="flex items-center gap-2 rounded-md p-2 bg-gray-800 hover:bg-gray-700 cursor-pointer"
        @click="toggle"
    >
        <div
            class="w-6 h-6 rounded flex items-center justify-center text-xs !font-bold text-white"
            :class="avatarColor(current)"
        >
            {{ initial(current) }}
        </div>
        <span class="text-sm !font-semibold max-w-[160px] truncate">{{ current.name }}</span>
        <ChevronDownIcon class="w-4 h-4 stroke-2" />
    </button>

    <Popover ref="op" :pt="{ content: { class: '!p-0' } }">
        <div v-if="current" class="w-[300px] flex flex-col gap-3 p-3">
            <!-- trenutni workspace -->
            <div class="flex items-center gap-3">
                <div
                    class="w-10 h-10 rounded-lg flex items-center justify-center text-lg !font-bold text-white shrink-0"
                    :class="avatarColor(current)"
                >
                    {{ initial(current) }}
                </div>
                <span class="!font-semibold truncate">{{ current.name }}</span>
            </div>

            <button
                type="button"
                class="flex items-center justify-center gap-2 rounded-md border border-gray-600 py-1.5 text-sm !font-medium hover:bg-gray-700 cursor-pointer"
                @click="action('EditWorkspace')"
            >
                <Cog6ToothIcon class="w-4 h-4 stroke-2" />
                Settings
            </button>

            <!-- Switch Workspaces -->
            <div v-if="others.length" class="flex flex-col gap-1">
                <span class="text-xs text-gray-400 !font-medium px-1">Switch Workspaces</span>

                <button
                    v-for="workspace in others"
                    :key="workspace.id"
                    type="button"
                    class="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-gray-700 cursor-pointer text-left"
                    @click="switchTo(workspace)"
                >
                    <div
                        class="w-6 h-6 rounded flex items-center justify-center text-xs !font-bold text-white shrink-0"
                        :class="avatarColor(workspace)"
                    >
                        {{ initial(workspace) }}
                    </div>
                    <span class="text-sm truncate">{{ workspace.name }}</span>
                </button>
            </div>

            <!-- Create -->
            <button
                type="button"
                class="flex items-center justify-center gap-2 rounded-md border border-gray-600 py-1.5 text-sm !font-medium hover:bg-gray-700 cursor-pointer"
                @click="action('CreateWorkspace')"
            >
                <PlusIcon class="w-4 h-4 stroke-2" />
                Create Workspace
            </button>

            <button
                v-if="current.role !== 'owner'"
                type="button"
                class="flex items-center justify-center gap-2 rounded-md py-1.5 text-sm !font-medium text-red-400 hover:bg-gray-700 cursor-pointer"
                @click="leave"
            >
                <ArrowLeftStartOnRectangleIcon class="w-4 h-4 stroke-2" />
                Leave Workspace
            </button>
        </div>
    </Popover>
</template>