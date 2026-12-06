<script setup>
import Sidebar from '@/layout/sidebar/Sidebar.vue';
import Content from '@/layout/content/Content.vue';
import { useWorkspaceStore } from '@/stores/workspaceStore';
import { useFormsStore } from '@/stores/formsStore';
import Header from '@/layout/header/Header.vue';

const workspaceStore = useWorkspaceStore();
const formsStore = useFormsStore();

</script>

<template>
    <Header />
    <div class="grid grid-cols-4 gap-5" v-if="workspaceStore.currentWorkspace">
          <Sidebar class="col-span-1"/>
          <Content class="col-span-3"/>
    </div>
    <div v-else>
        <p>Welcome! Start by <span @click="() => formsStore.toggleForm('CreateWorkspace')" class="underline !font-medium cursor-pointer">creating workspace.</span></p>
    </div>
</template>