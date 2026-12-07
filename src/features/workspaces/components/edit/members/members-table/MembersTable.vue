<script setup>
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import { Button } from 'primevue';
import TableOwnerNodeEditor from './TableOwnerNodeEditor.vue';
import { useWorkspaceStore } from '@/stores/workspaceStore';
import InviteMemberDialog from './InviteMemberDialog.vue';
import MembersRemoveUserNode from './MembersRemoveUserNode.vue';

const {canEdit} = defineProps({
    canEdit:{
        type: Boolean,
        default: false
    }
})

const workspaceStore = useWorkspaceStore();

const membersList = computed(()=>{

    const members = workspaceStore.currentWorkspace?.members ?? [];

    return workspaceStore.hasPermission('member.invite') ? [
        {id: -1}, // tricking datatable into allowing custom header below column names
        ...members
    ] : [...members]
})


const initials = (name) => {
    const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)

    if (!parts.length) return '?'

    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

// klase moraju biti napisane u celosti, da ih Tailwind pronađe
const roleClasses = {
    owner: 'bg-gray-700 text-gray-100',
    admin: 'bg-gray-800 text-gray-300',
    member: 'bg-gray-800 text-gray-400'
}

const roleLabel = (role) => role.charAt(0).toUpperCase() + role.slice(1)

const columnNames = ['email', 'role', 'last_active', 'invited_by', 'invited_on'];

const getColHeader = (col) => {
    return col.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

const inviteOpen = ref(false)

</script>

<template>
    <DataTable
        :value="membersList"
        data-key="id"
        scrollable
        table-style="table-layout:fixed;"
    >
        <Column field="username" header="Username" 
            style="width:120px;">
            <template #body="{ data }">
                <div v-if="data.id > 0" class="flex items-center gap-3 min-w-0">
                    <div
                        class="text-xs w-8 h-8 rounded-full bg-gray-200 text-gray-800 text-xs !font-semibold flex items-center justify-center shrink-0"
                    >
                        {{ initials(data.username) }}
                    </div>

                    <span class="!font-semibold truncate text-xs">{{ data.username }}</span>

                    <span
                        class="text-xs !font-medium px-2 py-0.5 rounded-md shrink-0"
                        :class="roleClasses[data.role] ?? roleClasses.member"
                    >
                        {{ roleLabel(data.role) }}
                    </span>
                </div>
                <div v-else>
                    <Button
                        v-if="canEdit"
                        severity="secondary"
                        outlined
                        size="small"
                        class="!text-xs"
                        @click="() => inviteOpen = true"
                    >
                        + Invite People
                    </Button>
                </div>
            </template>
        </Column>

        <Column
            v-for="col in columnNames"
            style="width:100px;"
            :field="col"
            :header="getColHeader(col)"
        >
            <template #body="{ data }">
                <div v-if="data.id > 0">
                    <div v-if="col === 'role' && canEdit">
                        <TableOwnerNodeEditor :member="data" :workspace-id="workspaceStore.currentWorkspace.id" />
                    </div>
                    <div v-else-if="col === 'invited_by'">
                        <div class="flex items-center gap-3 min-w-0">
                            <span class="!font-semibold truncate text-xs">{{ data.invited_by?.username }}</span>
                        </div>
                    </div>
                    <div v-else class="text-xs">{{ data?.[col] }}</div>
                    </div>
            </template>
        </Column>

        <Column v-if="canEdit" style="width: 3rem">
            <template #body="{ data }">
                <MembersRemoveUserNode v-if="data.id > 0" :user="data" />
            </template>
        </Column>
    </DataTable>

    <InviteMemberDialog v-model:visible="inviteOpen" />
</template>