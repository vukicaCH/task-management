<script setup>
import Splitter from 'primevue/splitter'
import SplitterPanel from 'primevue/splitterpanel'
import { useFormsStore } from '@/stores/formsStore'
import { InputText } from 'primevue';
import EditMembers from './EditMembers.vue'
import { useWorkspaceStore } from '@/stores/workspaceStore.js';

const formsStore = useFormsStore()
const workspaceStore = useWorkspaceStore();

const workspaceName = ref(formsStore.workspace.name)

const isEditDisabled = computed(()=>{
    return (
        workspaceName.value == formsStore.workspace.name ||
        workspaceName.value.trim() === ''
    )
});

watch(() => isEditDisabled.value, (val) => console.log(val))

const deleteWorkspace = async () => {
    await workspaceStore.deleteWorkspace( formsStore.workspace.id)
    formsStore.toggleForm()
}

const submit = async () => {
    await workspaceStore.updateWorkspace( formsStore.workspace.id ,{name: workspaceName.value})
    formsStore.toggleForm()
}
</script>

<template>
    <div>
        <Splitter
            :gutter-size="4"
            class="!border-0 !bg-transparent"
            style="height: 380px"
            :pt="{
                gutter: { class: 'pointer-events-none' },
            }"
        >
            <SplitterPanel v-if="workspaceStore.hasPermission('workspace.update')" :size="20" class="pr-4 overflow-y-auto">
                <span class="text-lg !font-medium">General</span>
                <div>
                    <div class="pt-2 flex flex-col gap-1">
                        <span class="text-sm !font-medium">Name:</span>
                        <InputText
                            v-model="workspaceName"
                            autofocus
                            class="!border-2 !mt-1 !py-2 !text-sm"
                        />
                    </div>
                </div>
            </SplitterPanel>

            <SplitterPanel v-if="workspaceStore.hasPermission('member.view')" :size="80" class="pl-4 overflow-y-auto">
                <span class="text-lg !font-medium">Members</span>
                <EditMembers class="!mt-6"/>
            </SplitterPanel>
        </Splitter>

        <div class="flex justify-end gap-2 !mt-5">
            <button
                type="button"
                class="text-red-400 px-5 py-2 rounded-md !font-medium border-2 border-red-800 hover:text-gray-300 cursor-pointer"
                @click="deleteWorkspace"
            >
                Delete
            </button>

            <button
                type="button"
                class="bg-gray-600 text-white px-5 py-2 rounded-md !font-medium border border-gray-600 disabled:text-gray-700 hover:text-gray-300 cursor-pointer"
                :disabled="isEditDisabled"
                @click="submit"
            >
                Save Workspace
            </button>
        </div>
    </div>
</template>