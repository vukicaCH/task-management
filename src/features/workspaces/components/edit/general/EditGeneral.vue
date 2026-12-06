<script setup>
import { InputText } from 'primevue';
import { useFormsStore } from '@/stores/formsStore';
import { useWorkspaceStore } from '@/stores/workspaceStore';

const formsStore = useFormsStore();
const workspaceStore = useWorkspaceStore();

const workspaceName = ref(formsStore.workspace.name)

const isEditDisabled = computed(()=>{
    return (
        workspaceName.value == formsStore.workspace.name ||
        workspaceName.value.trim() === ''
    )
});

const submit = async () => {
    await workspaceStore.updateWorkspace( formsStore.workspace.id ,{name: workspaceName.value})
}

defineExpose({
    submit,
    isEditDisabled
})
</script>

<template>
    <div>
        <span class="text-lg !font-medium">General</span>
        <div class="pt-2 flex flex-col gap-1">
            <span class="text-sm !font-medium">Name:</span>
            <InputText autofocus v-model="workspaceName" />
        </div>
    </div>
</template>