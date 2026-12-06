<script setup>
import Splitter from 'primevue/splitter'
import SplitterPanel from 'primevue/splitterpanel'
import { useFormsStore } from '@/stores/formsStore'
import EditMembers from './members/EditMembers.vue';
import { useWorkspaceStore } from '@/stores/workspaceStore.js';
import EditGeneral from './general/EditGeneral.vue';
import { useTemplateRef } from 'vue';

const formsStore = useFormsStore()
const workspaceStore = useWorkspaceStore();

const workspaceName = ref(formsStore.workspace.name)

const generalRef = useTemplateRef('generalRef')

const deleteWorkspace = async () => {
    await workspaceStore.deleteWorkspace( formsStore.workspace.id)
    formsStore.toggleForm()
}

const submit = async () => {
    await generalRef.value.submit();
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
                <EditGeneral ref="generalRef"/>
            </SplitterPanel>

            <SplitterPanel v-if="workspaceStore.hasPermission('member.view')" :size="80" class="pl-4 overflow-y-auto">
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
                :disabled="generalRef?.isEditDisabled"
                @click="submit"
            >
                Save Workspace
            </button>
        </div>
    </div>
</template>