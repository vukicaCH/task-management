<script setup>
import { InputText } from 'primevue';
import { useFormsStore } from '@/stores/formsStore';

const formsStore = useFormsStore();
const workspaceName = ref(formsStore.workspace.name)

const isEditDisabled = computed(()=>{
    return (
        workspaceName.value == formsStore.workspace.name ||
        workspaceName.value.trim() === ''
    )
});

defineExpose({
    workspaceName,
    isValid: isEditDisabled
})
</script>

<template>
    <div>
        <div class="pt-2 flex flex-col gap-1">
            <span class="text-sm !font-medium">Name:</span>
            <InputText autofocus v-model="workspaceName" />
        </div>
    </div>
</template>