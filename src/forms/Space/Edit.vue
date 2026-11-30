<script setup>
import { axiosTest } from '@/axios'
import { useFormsStore } from '@/stores/formsStore'
import { useSpaceStore } from '@/stores/spaceStore'
import { InputText } from 'primevue';
import ColorPicker from 'primevue/colorpicker';
import ToggleSwitch from 'primevue/toggleswitch';

const spaceStore = useSpaceStore()
const formsStore = useFormsStore()

const spaceName = ref(formsStore.space.name)
const spaceColor = ref(formsStore.space.color);
const isPrivate = ref(formsStore.space.private);

const isEditDisabled = computed(()=>{
    return !(
        spaceName.value !== formsStore.space.name ||
        spaceColor.value !== formsStore.space.color ||
        isPrivate.value !== formsStore.space.private
    );
});

const editSpace = (e) => {
    e.preventDefault()

    axiosTest
        .put(`private/space/${formsStore.space.id}`,{
            space_name: spaceName.value,
            space_color: spaceColor.value,
            is_space_private: isPrivate.value
        }).then((res) => {
            spaceStore.replaceSpace(res.data.space);
        }).then(() => formsStore.toggleForm());


    // axios
    //     .put(`/space/${formsStore.space.id}`, {name: spaceName.value})
    //     .then(res => spaceStore.replaceSpace(res.data))
    //     .then(() => formsStore.toggleForm())
}

//const submitDisabled = computed(() => !spaceName.value || spaceName.value === formsStore.space.name)
</script>

<template>
    <div>
        <form @submit="(e) => editSpace(e)">
            <div class="pt-2 flex flex-col gap-1">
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

            <div class="flex justify-end !mt-2">
                <button
                    type="submit"
                    class="bg-gray-600 text-white px-5 py-2 rounded-md !font-medium border border-gray-600 disabled:text-gray-700 hover:text-gray-300 cursor-pointer"
                    :disabled="isEditDisabled"
                >
                    Submit
                </button>
            </div>
        </form>
    </div>

</template>