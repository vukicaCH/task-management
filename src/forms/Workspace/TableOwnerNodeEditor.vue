<script setup>
import { ref, computed, watchEffect, useTemplateRef } from 'vue'
import { Select } from 'primevue'
import { onClickOutside } from '@vueuse/core'
import { LockClosedIcon } from '@heroicons/vue/24/outline'
import { useWorkspaceStore } from '@/stores/workspaceStore'
import { useUsersStore } from '@/stores/usersStore'

const props = defineProps({
    member: { type: Object, required: true },     // { id, role, ... }
    workspaceId: { type: Number, required: true }  // samo owner i admin smeju da menjaju uloge
})

const workspaceStore = useWorkspaceStore()
const usersStore = useUsersStore();

const target = useTemplateRef('target')
const ignoreElSelector = '.ignore'

const editMode = ref(false)
const saving = ref(false)
const error = ref('')

const role = ref(props.member.role)

watchEffect(() => (role.value = props.member.role))

const currentUserRole = computed(()=> workspaceStore.currentWorkspace.role);

const options = [
    { label: 'Admin', value: 'admin' },
    { label: 'Member', value: 'member' }
]

const label = computed(
    () => props.member.role.charAt(0).toUpperCase() + props.member.role.slice(1)
)

const canSave = computed(() => role.value !== props.member.role)

const getTooltipMessage = computed(() => {

    if(usersStore.user.id === props.member.id){
        return 'You can\'t change your role.'
    }

    if(currentUserRole.value === 'admin'){
        if(props.member.role === 'owner'){
            return 'You can\'t change owner\'s role.'
        }else if(props.member.role === 'admin'){
            return 'You can\'t change another admin\'s role.'
        }
    }
})

const canEdit = computed(()=> !Boolean(getTooltipMessage.value))

const openEditor = () => {
    if(!canEdit.value) return

    error.value = ''
    editMode.value = true
}

const closeEditor = async () => {
    if (saving.value) return

    if (canSave.value) {
        saving.value = true

        try {
            await workspaceStore.updateMemberRole(props.workspaceId, props.member.id, role.value)
        } catch (e) {
            // vrati stari izbor i prikaži poruku sa servera
            role.value = props.member.role
            error.value = e.response?.data?.message ?? 'Could not change the role.'
        } finally {
            saving.value = false
        }
    }

    editMode.value = false
}

onClickOutside(
    target,
    () => {
        if (editMode.value) closeEditor()
    },
    { ignore: [ignoreElSelector] }
)

</script>

<template>
    <div v-if="editMode" ref="target">
        <Select
            v-model="role"
            :options="options"
            option-label="label"
            option-value="value"
            size="small"
            :loading="saving"
            :pt="{
                label: { class: '!py-1 !px-1.5 !text-xs' },
                dropdown: { class: '!w-6' },
                option: { class: 'ignore !py-1 !px-2 !text-xs' },
                dropdownIcon: { class: '!w-3 !h-3' }
            }"
        />
    </div>
    <div v-else>
        <div
            class="text-xs !font-medium flex items-center gap-1"
            @click="openEditor"
            :class="{
                'text-gray-400 cursor-not-allowed' : !canEdit,
                'hover:text-gray-400 cursor-pointer' : canEdit
            }"
            v-tooltip="{value: getTooltipMessage}"
        >
            {{ label }}
            <LockClosedIcon v-if="!canEdit" class="w-4 h-4 !stroke-2" />
        </div>
    </div>
</template>