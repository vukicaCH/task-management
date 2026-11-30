<script setup>
import Sidebar from '@/components/Sidebar.vue';
import Content from '@/components/Content/Content.vue';
import { useWorkspaceStore } from '@/stores/workspaceStore';
import { useFormsStore } from '@/stores/formsStore';

const workspaceStore = useWorkspaceStore();
const formsStore = useFormsStore();

</script>

<template>
    <div class="grid grid-cols-4 gap-5" v-if="workspaceStore.currentWorkspace">
          <Sidebar class="col-span-1"/>
          <Content class="col-span-3"/>
    </div>
    <div v-else>
        <p>Welcome! Start by <span @click="() => formsStore.toggleForm('CreateWorkspace')" class="underline !font-medium cursor-pointer">creating workspace.</span></p>
    </div>
</template>