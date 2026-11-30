<script setup>
import { InputText } from 'primevue';
import { useFormsStore } from '@/stores/formsStore';
import { useWorkspaceStore } from '@/stores/workspaceStore';

const workspaceStore = useWorkspaceStore();
const formsStore = useFormsStore();

const workspaceName = ref('');

const createWorkspace = async (e) => {
    e.preventDefault();

    await workspaceStore.createWorkspace(workspaceName.value)
    formsStore.toggleForm()
}
</script>

<template>
    <div>
        <p class="text-surface-500 dark:text-surface-400 text-sm">
            A Workspace is all in one box. Place for your spaces, folders, lists, members and friends!
        </p>

        <form @submit="(e) => createWorkspace(e)">
            <div class="pt-8 flex flex-col gap-1">
                <span class="text-sm !font-medium">Name:</span>
                <InputText autofocus v-model="workspaceName" />
            </div>

            <div class="flex justify-end !mt-5">
                <button
                    type="submit"
                    class="bg-gray-600 text-white px-5 py-2 rounded-md !font-medium border border-gray-600 disabled:text-gray-700 hover:text-gray-300 cursor-pointer"
                    :disabled="!workspaceName"
                >
                    Submit
                </button>
            </div>
        </form>
    </div>
</template>