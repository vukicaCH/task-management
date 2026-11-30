<script setup>
import { InputText } from 'primevue';
import ColorPicker from 'primevue/colorpicker';
import ToggleSwitch from 'primevue/toggleswitch';
import axios, { axiosTest } from '@/axios'
import { useSpaceStore } from '@/stores/spaceStore';
import { useFormsStore } from '@/stores/formsStore';
import { useWorkspaceStore } from '@/stores/workspaceStore';

const workspaceStore = useWorkspaceStore();

const spaceStore = useSpaceStore();
const formsStore = useFormsStore();

const spaceName = ref('');
const spaceColor = ref(null);
const isPrivate = ref(false);

const createSpace = (e) => {
    e.preventDefault();

    axiosTest
        .post(`private/workspace/${workspaceStore.currentWorkspace.id}/space`,
            {
                space_name: spaceName.value,
                space_color: spaceColor.value,
                is_space_private: isPrivate.value
            }
        )
        .then((res)=>{
            console.log(res);
            spaceStore.addSpace(res.data.space)
            spaceStore.currentSpace = res.data.space;
            formsStore.toggleForm()
        })
}
</script>

<template>
    <div>
        <p class="text-surface-500 dark:text-surface-400 text-sm">
            A Space represents teams, departments, or groups, each with its own Lists, workflows, and settings.
        </p>

        <form @submit="(e) => createSpace(e)">
            <div class="pt-8 flex flex-col gap-1">
                <span class="text-sm !font-medium">Name:</span>
                <div class="flex w-full gap-1">
                    <InputText class="flex-8 !py-1 !text-sm" autofocus v-model="spaceName" />

                    <div class="flex-1">
                        <ColorPicker
                            class="w-full h-full"
                            v-model="spaceColor"
                            default-color="#34D399"
                            :class="{'outline-1 outline-white/25 rounded-lg' : !spaceColor}"
                            :pt="{
                                root: { class: '!w-full !h-full' },
                                preview: {
                                    class: '!w-full !h-full !rounded-lg'
                                }
                            }"
                        />
                    </div>
                </div>
            </div>

            <div class="flex items-center gap-1 !mt-5">
                <label for="mode" class="text-sm !font-medium">Private?</label>
                <ToggleSwitch v-model="isPrivate" inputId="mode" />
            </div>

            <div class="flex justify-end !mt-5">
                <button
                    type="submit"
                    class="bg-gray-600 text-white px-5 py-2 rounded-md !font-medium border border-gray-600 disabled:text-gray-700 hover:text-gray-300 cursor-pointer"
                    :disabled="!spaceName"
                >
                    Submit
                </button>
            </div>
        </form>
    </div>
</template>