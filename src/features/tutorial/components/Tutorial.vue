<script setup>
import { ref, computed, watch } from 'vue'
import Dialog from 'primevue/dialog'
import Carousel from 'primevue/carousel'
import Button from 'primevue/button'
import { useUsersStore } from '@/stores/usersStore'
import WorkspaceStep from '@/features/tutorial/components/Workspace.vue'
import SpaceStep from '@/features/tutorial/components/Space.vue'
import FoldersAndListsStep from '@/features/tutorial/components/FoldersAndLists.vue'
import TasksStep from '@/features/tutorial/components/Tasks.vue'
import { axiosTest } from '@/axios'
import { FolderIcon, ListBulletIcon } from '@heroicons/vue/24/solid'

const visible = defineModel('visible', { type: Boolean, default: false })

const usersStore = useUsersStore();

// Umesto ikonice slajd može da ima sliku: image: '/tutorial/board.png'
const slides = [
    {
        title: 'This is your workspace',
        text: 'A Workspace holds everything your team works on. Switch between Workspaces or create a new one from the menu at the top.',
        component: WorkspaceStep,
    },
    {
        title: 'These are your spaces',
        text: 'Use a Space for each team, department or project. Click Add Space in the sidebar to create one.',
        component: SpaceStep,
    },
    {
        title: () => h('div', { class: 'flex items-center gap-2' }, [
            'These are your folders',
            h(FolderIcon, { class: 'w-6 h-6 stroke-2 shrink-0 text-white' }),
            'and lists',
            h(ListBulletIcon, { class: 'w-6 h-6 stroke-2 shrink-0 text-white' })
        ]),
        text: 'Lists hold your tasks, and Folders group related Lists. A List can also live directly in a Space.',
        component: FoldersAndListsStep,
    },
    {
        title: 'These are your tasks',
        text: 'Give each task a status, priority, dates and assignees, and split bigger ones into subtasks. Make tasks depend on each other. Make them related.',
        component: TasksStep,
    },
    {
        title: 'And Done!',
        text: 'You\'re ready to use our application. We hope you enjoy it.',
    }
]

const page = ref(0) // Carousel broji strane od 0

const isLast = computed(() => page.value === slides.length - 1)
const isFirst = computed(() => page.value === 0)

const saveTutorialShown = () => {
    axiosTest.post('auth/save-show-tutorial');
}

// svako otvaranje kreće od prvog slajda
watch(visible, (open) => {
    if (open) page.value = 0
    else saveTutorialShown()
})

const close = () => {
    visible.value = false
}

const previous = () => {
    page.value--;
}

const next = () => {
    if (isLast.value) close()
    else page.value++
}

watch(() => usersStore.user, () => {
    if(usersStore.user?.is_demo && !usersStore.user?.tutorial_shown){
        setTimeout(() => {visible.value = true;}, 1000);
    }
})
</script>

<template>
    <Dialog
        v-model:visible="visible"
        modal
        :header="`Introduction: Page ${page + 1} of ${slides.length}`"
        :draggable="false"
        :style="{ width: page === 3 ? '100rem' : '40rem', maxWidth: '95vw' }"
    >
        <!-- na telefonu nema bočnih strelica, slajdovi se listaju prevlačenjem -->
        <Carousel
            v-model:page="page"
            :value="slides"
            :pt="{
                pcPrevButton: { root: { class: '!hidden' } },
                pcNextButton: { root: { class: '!hidden' } }
            }"
            :dt="{ indicator: { width: '0.625rem', height: '0.625rem', borderRadius: '50%' } }"
        >
            <template #item="{ data }">
                <div class="flex flex-col items-center gap-3 px-2 text-center">
                    <h2 class="!mt-3 text-2xl !font-semibold text-white">
                        <component :is="data.title" v-if="typeof data.title === 'function'" />
                        <template v-else>{{ data.title }}</template>
                    </h2>
                    <p class="max-w-md text-gray-300 text-xs">{{ data.text }}</p>

                    <div
                        class="flex w-full items-center justify-center rounded-xl bg-linear-to-br"
                        :class="[(page >= 2 && page < 4) ? 'h-72' : 'h-16']"
                    >
                        <component :is="data.component" />
                    </div>
                </div>
            </template>
        </Carousel>

        <template #footer>
            <div class="flex w-full justify-between">
                <Button label="Skip Tutorial" severity="secondary" text :class="{ invisible: isLast }" @click="close" />
                <div class="!space-x-2">
                    <Button v-if="!isFirst" label="Back" severity="secondary" autofocus @click="previous" />
                    <Button :label="isLast ? 'Finish' : 'Next'" autofocus @click="next" />
                </div>
            </div>
        </template>
    </Dialog>
</template>
