<script setup>
import Tabs from 'primevue/tabs'
import TabList from 'primevue/tablist'
import Tab from 'primevue/tab'
import TabPanels from 'primevue/tabpanels'
import TabPanel from 'primevue/tabpanel'
import { useTasksStore } from '@/stores/tasksStore'
import { useFormsStore } from '@/stores/formsStore'
import EditDetails from './EditDetails.vue'
import EditRelationships from './EditRelationships.vue'
import TaskTableAssignees from '@/components/Content/List/TaskTablePartials/TaskTableAssignees.vue'

const tasksStore = useTasksStore()
const formsStore = useFormsStore()

const activeTab = ref('details') // 'details' | 'relationships'

const detailsRef = useTemplateRef('detailsRef')
const relationshipsRef = useTemplateRef('relationshipsRef')

const error = ref('')
const saving = ref(false)

const canSave = computed(
    () =>
        !saving.value &&
        !!detailsRef.value?.isValid
)

const taskForDet = computed(()=> tasksStore.findTask(formsStore.task.id))

const onSave = async () => {
    if (!canSave.value) return

    error.value = ''
    saving.value = true

    try {
        await detailsRef.value.submit()

        await tasksStore.hydrateTasks(formsStore.task.list.id)
        formsStore.toggleForm()
    } catch (e) {
        error.value = e.response?.data?.message ?? 'Something went wrong. Please try again.'
    } finally {
        saving.value = false
    }
}

const archive = async () => {
    error.value = ''

    saving.value = true;

    try {
        await tasksStore.editTask(formsStore.task, { archived: true })
        await tasksStore.hydrateTasks(formsStore.task.list.id)
        saving.value = false;
        formsStore.toggleForm()
    } catch (e) {
        error.value = e.response?.data?.message ?? 'Could not archive the task.'
    }
}

onMounted(() => {
    tasksStore.listEditMode = true
})

onUnmounted(() => {
    tasksStore.listEditMode = false
})
</script>

<template>
    <div>
        <Tabs
            v-model:value="activeTab"
            :dt="{
                tablist: { background: 'transparent' },
                tab: {
                    padding: '0.5rem 0.875rem',
                    fontWeight: '500',
                    background: 'transparent',
                    hoverBackground: 'transparent'
                },
                tabpanel: {
                    background: 'transparent',
                    padding: '1rem 0 0 0'
                },
                activeBar: { height: '2px' }
            }"
        >
            <TabList>
                <Tab value="details" class="!text-sm">Details</Tab>
                <Tab value="relationships" class="!text-sm">Relationships</Tab>
            </TabList>

            <TabPanels>
                <TabPanel value="details">
                    <EditDetails ref="detailsRef" :task="taskForDet" />
                </TabPanel>

                <TabPanel value="relationships">
                    <EditRelationships ref="relationshipsRef" :task="formsStore.task" />
                </TabPanel>
            </TabPanels>
        </Tabs>
        <small v-if="error" class="text-red-500">{{ error }}</small>
        <div class="flex justify-between !mt-5">
            <button
                type="button"
                class="bg-gray-800 text-white px-5 py-2 rounded-md !font-medium border disabled:text-gray-700 hover:text-gray-300 cursor-pointer"
                @click="archive"
            >
                Archive
            </button>

            <div class="flex gap-2">
                <button
                    type="button"
                    class="text-white px-5 py-2 rounded-md !font-medium border disabled:text-gray-700 hover:text-gray-300 cursor-pointer"
                    @click="onSave"
                    :disabled="!canSave"
                >
                    Save
                </button>
                <button
                    type="button"
                    class="bg-gray-600 text-white px-5 py-2 rounded-md !font-medium border border-gray-600 hover:text-gray-300 cursor-pointer"
                    @click="formsStore.toggleForm()"
                >
                    Cancel
                </button>
            </div>
        </div>
    </div>
</template>