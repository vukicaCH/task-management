<script setup>
import { Dialog } from 'primevue';
import { useFormsStore } from '@/stores/formsStore';
import CreateSpace from '@/features/spaces/components/CreateSpaceForm.vue';
import EditSpace from '@/features/spaces/components/EditSpaceForm.vue';
import DeleteSpace from '@/features/spaces/components/DeleteSpaceForm.vue';
import CreateFolder from '@/features/folders/components/CreateFolderForm.vue';
import EditFolder from '@/features/folders/components/EditFolderForm.vue';
import DeleteFolder from '@/features/folders/components/DeleteFolderForm.vue';
import CreateList from '@/features/lists/components/CreateListForm.vue';
import EditList from '@/features/lists/components/EditListForm.vue';
import DeleteList from '@/features/lists/components/DeleteListForm.vue';
import MoveList from '@/features/lists/components/MoveListForm.vue';
import EditTask from '@/features/tasks/components/edit/EditTaskForm.vue';
import EditLinkedTasks from '@/features/tasks/components/edit/EditTaskLinkedTasksForm.vue';
import EditDependencies from '@/features/tasks/components/edit/EditTaskDependenciesForm.vue';
import CreateWorkspace from '@/features/workspaces/components/create/CreateWorkspaceForm.vue';
import EditWorkspace from '@/features/workspaces/components/edit/EditWorkspaceForm.vue';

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
    EditTask,
    EditLinkedTasks,
    EditDependencies,
    CreateWorkspace,
    EditWorkspace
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