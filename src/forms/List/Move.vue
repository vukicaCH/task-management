<script setup>
import { axiosTest } from '@/axios'
import { useFormsStore } from '@/stores/formsStore';
import { useSpaceStore } from '@/stores/spaceStore';
import Select from 'primevue/select';
import RadioButton from 'primevue/radiobutton'

const spaceStore = useSpaceStore();
const formsStore = useFormsStore();

const parentType = ref('space')

const selectedFolderId = ref(formsStore.list?.folder?.id ?? null);
const selectedSpaceId = ref(formsStore.list.space.id);

const folderOptions = computed(
    () => spaceStore.spaces.map(space => ({name: space.name, id: space.id, items: spaceStore.folders[space.id]}))
)

const spaceOptions = computed(
    () => spaceStore.spaces.map(space => ({name: space.name, id: space.id}))
)

const moveList = async (e) => {
    e.preventDefault()

    let params = {
        space_id: selectedSpaceId.value,
        folder_id: selectedFolderId.value
    }

    if(parentType.value === 'space'){
        delete params['folder_id']
    }else{
        delete params['space_id']
    }

    axiosTest
        .put(`private/list/${formsStore.list.id}/move`, params)
        .then(res => {
            const oldList = formsStore.list;
            const newList = res.data.list;

            if(oldList.folder){
                spaceStore.removeListFromFolder(oldList);
            }else{
                spaceStore.removeListFromSpace(oldList)
            }

            if(newList.folder){
                spaceStore.addListToFolder(newList);
            }else{
                spaceStore.addListToSpace(newList)
            }


        }).then(() => formsStore.toggleForm());
}
</script>

<template>
    <div>
        <form @submit="(e) => moveList(e)">
            <div class="flex gap-4">
                <div class="flex items-center gap-2">
                    <RadioButton v-model="parentType" input-id="parent-space" name="parentType" value="space" />
                    <label for="parent-space" class="text-sm !font-medium">Space</label>
                </div>
                <div class="flex items-center gap-2">
                    <RadioButton v-model="parentType" input-id="parent-folder" name="parentType" value="folder" />
                    <label for="parent-folder" class="text-sm !font-medium">Folder</label>
                </div>
            </div>

            <div v-if="parentType === 'space'" class="!mt-2 flex flex-col gap-0.5">
                <span class="text-sm !font-medium">Space:</span>
                <Select
                    :default-value="selectedSpaceId"
                    :options="spaceOptions"
                    option-label="name"
                    option-value="id"
                    @value-change="(val) => selectedSpaceId = val"
                    fluid
                />
            </div>
            <div v-else class="!mt-2 flex flex-col gap-0.5">
                <span class="text-sm !font-medium">Folder:</span>
                <Select
                    :default-value="selectedFolderId"
                    :options="folderOptions"
                    option-label="name"
                    option-group-label="name"
                    option-group-children="items"
                    option-value="id"
                    @value-change="(val) => selectedFolderId = val"
                    fluid
                />
            </div>

            <div class="flex justify-end !mt-2">
                <button
                    type="submit"
                    class="bg-gray-600 text-white px-5 py-2 rounded-md !font-medium border border-gray-600 disabled:text-gray-700 hover:text-gray-300 cursor-pointer"
                    :disabled="!selectedSpaceId && !selectedFolderId"
                >
                    Submit
                </button>
            </div>
        </form>
    </div>

</template>