<script setup>
import { TrashIcon } from '@heroicons/vue/24/outline'
import { useUsersStore } from '@/stores/usersStore';
import { useWorkspaceStore } from '@/stores/workspaceStore';

const {user} = defineProps({
    user:{
        type: Object,
        required: true
    }
})

const workspaceStore = useWorkspaceStore();
const usersStore = useUsersStore();

const canRemove = (member) => {
    if(usersStore.user.id === user.id) return false

    const caller = workspaceStore.currentWorkspace?.role
    if (member.role === 'owner') return false
    if (caller === 'owner') return true
    return member.role === 'member'
}

const remove = async (member) => {
    if (!confirm(`Remove ${member.name} from this workspace?`)) return

    try {
        await workspaceStore.removeMember(workspaceStore.currentWorkspace.id, member.id)
    } catch (e) {
        alert(e.response?.data?.message ?? 'Could not remove the member.')
    }
}
</script>

<template>
    <button
        v-if="canRemove(user)"
        type="button"
        v-tooltip="'Remove from workspace'"
        class="p-1 rounded hover:bg-gray-700 cursor-pointer"
        @click="remove(user)"
    >
        <TrashIcon class="w-4 h-4 stroke-2 text-red-400" />
    </button>
</template>