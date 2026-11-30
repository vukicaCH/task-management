<script setup>
import { Dialog } from 'primevue';
import { useFormsStore } from '@/stores/formsStore';
import CreateSpace from './Space/Create.vue';
import EditSpace from './Space/Edit.vue';
import DeleteSpace from './Space/Delete.vue';
import CreateFolder from './Folder/Create.vue';
import EditFolder from './Folder/Edit.vue';
import DeleteFolder from './Folder/Delete.vue';
import CreateList from './List/Create.vue';
import EditList from './List/Edit.vue';
import DeleteList from './List/Delete.vue';
import MoveList from './List/Move.vue';
import EditTask from './Task/Edit.vue';
import EditLinkedTasks from '@/components/Task/EditLinkedTasks.vue';
import CreateWorkspace from './Workspace/Create.vue';
import EditWorkspace from './Workspace/Edit.vue';
import CreateWorkspaceMember from './WorkspaceMembers/Create.vue';
import CreateDocument from './Document/Create.vue';
import ComingUpNext from './ComingUpNext.vue';
import EditDependencies from '@/components/Task/EditDependencies.vue';

const formsStore = useFormsStore()

const forms = {
    CreateSpace,
    EditSpace,
    DeleteSpace,
    CreateFolder,
    EditFolder,
    DeleteFolder,
    CreateList,
    EditList,
    DeleteList,
    MoveList,
    CreateDocument,
    EditTask,
    EditLinkedTasks,
    EditDependencies,
    CreateWorkspace,
    EditWorkspace,
    CreateWorkspaceMember,    
    ComingUpNext,
}

const xlForms = {
    EditTask,
    EditLinkedTasks,
    EditDependencies
}

const xxlForms = {
    EditWorkspace
}

const isXLForm = (formName) => Object.keys(xlForms).includes(formName)

const isXXLForm = (formName) => Object.keys(xxlForms).includes(formName)

const getClassFormWidth = (formName) => {
    if(isXLForm(formName)) return 'w-[600px]'
    else if(isXXLForm(formName)) return 'w-full h-full'
    else return 'w-[350px]'
}
 
const formsHeader = (formName) => formName?.replace(/([A-Z])/g, ' $1')

</script>

<template>
    <Dialog
        v-model:visible="formsStore.formVisible"
        modal
        :header="formsHeader(formsStore.currentForm)"
        :class="getClassFormWidth(formsStore.currentForm)"
    >
        <component :is="forms[formsStore.currentForm]" />
    </Dialog>
</template>