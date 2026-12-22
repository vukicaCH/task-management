<script setup>
import { ref, computed, watch } from 'vue'
import Tree from 'primevue/tree'
import { useSpaceStore } from '@/stores/spaceStore'
import SpaceAddMenu from '@/features/spaces/components/SpaceAddMenu.vue'
import FolderAddMenu from '@/features/folders/components/FolderAddMenu.vue'
import List from '@/features/lists/components/List.vue'
import Folder from '@/features/folders/components/Folder.vue'
import Space from '@/features/spaces/components/Space.vue'

const {customNodes, expandByDefault} = defineProps({
    customNodes: {
        type: Array,
        required: false
    },
    expandByDefault: {
        type: Boolean,
        default: false
    }
})

const spaceStore = useSpaceStore()

// ključevi moraju biti jedinstveni kroz sve vrste čvorova
const keyOf = (type, id) => `${type}-${id}`

const loadingFolders = ref(new Set())

const emptyNode = (type, parent) => ({
    key: `${type}-${parent.id}`,
    type,
    data: parent,
    leaf: true,
    selectable: false
})

const listNode = (list) => ({
    key: keyOf('list', list.id),
    type: 'list',
    data: list,
    leaf: true
})

const folderNode = (folder) => {
    const lists = spaceStore.lists.folder[folder.id] // undefined = još nisu učitane

    // "prazno" tek kad su liste učitane, a nema ih
    const children = lists === undefined
        ? []
        : lists.length
            ? lists.map(listNode)
            : [emptyNode('empty-folder', folder)]

    return {
        key: keyOf('folder', folder.id),
        type: 'folder',
        data: folder,
        leaf: false,
        loading: loadingFolders.value.has(folder.id),
        children
    }
}

const nodes = computed(() =>
    spaceStore.spaces.map((space) => {
        const children = [
            ...(spaceStore.folders[space.id] ?? []).map(folderNode),
            ...(spaceStore.lists.space[space.id] ?? []).map(listNode)
        ]

        return {
            key: keyOf('space', space.id),
            type: 'space',
            data: space,
            leaf: false,
            children: children.length ? children : [emptyNode('empty-space', space)]
        }
    })
)

// ---------- otvoreni čvorovi ----------

const expandedKeys = ref({})

watch(() => customNodes, () => {
    if(customNodes){
        expandedKeys.value = Object.fromEntries((customNodes ?? []).map((node) => [node.key, true]))
    }
})

// liste foldera se učitavaju tek kad se folder prvi put otvori
const onNodeExpand = async (node) => {
    if (node.type !== 'folder') return

    const folderId = node.data.id
    if (folderId in spaceStore.lists.folder || loadingFolders.value.has(folderId)) return

    loadingFolders.value.add(folderId)
    try {
        await spaceStore.hydrateFolderLists(folderId)
    } finally {
        loadingFolders.value.delete(folderId)
    }
}

// ---------- izbor ----------

// izbor prati store, pa se stablo slaže i kad se lista izabere van sidebara
const selectionKeys = computed(() =>
    spaceStore.currentType && spaceStore.currentTypeId != null
        ? { [keyOf(spaceStore.currentType, spaceStore.currentTypeId)]: true }
        : {}
)

const onNodeSelect = (node) => {
    if(customNodes) return;
    if (node.type === 'space') spaceStore.setCurrentSpace(node.data.id, true)
    else if (node.type === 'folder') spaceStore.setCurrentFolder(node.data, true)
    else spaceStore.setCurrentList(node.data)
}

// otvori putanju do trenutno izabrane stavke (npr. posle osvežavanja stranice)
watch(
    () => [spaceStore.currentSpace?.id, spaceStore.currentFolder?.id],
    ([spaceId, folderId]) => {
        const next = { ...expandedKeys.value }
        if (spaceId != null) next[keyOf('space', spaceId)] = true
        if (folderId != null) next[keyOf('folder', folderId)] = true
        expandedKeys.value = next
    },
    { immediate: true }
)

const treeNodes = computed(() => customNodes ?? nodes.value)

// svaki čvor se automatski otvara samo jednom, pa ostaje zatvoren ako ga korisnik zatvori
const autoExpanded = new Set()

watch(
    treeNodes,
    (list) => {
        if (!expandByDefault) return

        const next = { ...expandedKeys.value }

        const open = (node) => {
            if (node.leaf) return

            if (!autoExpanded.has(node.key)) {
                autoExpanded.add(node.key)
                next[node.key] = true
                // programsko otvaranje ne okida @node-expand, pa liste foldera učitavamo ovde
                if (!node.children?.length) onNodeExpand(node)
            }

            node.children?.forEach(open)
        }

        list.forEach(open)
        expandedKeys.value = next
    },
    { immediate: true }
)
</script>

<template>
    <Tree
        :value="treeNodes"
        v-model:expanded-keys="expandedKeys"
        :selection-keys="selectionKeys"
        selection-mode="single"
        :meta-key-selection="false"
        class="!p-0 !bg-transparent"
        :pt="{
            nodeContent: { class: '!py-1 !px-1.5 !rounded-md group' },
            nodeLabel: { class: 'flex-1 min-w-0' },
            nodeToggleButton: { class: '!w-5 !h-5' }
        }"
        @node-expand="onNodeExpand"
        @node-select="onNodeSelect"
    >
        <template #space="{ node }">
            <Space :space="node.data" />
        </template>

        <template #folder="{ node }">
            <Folder :folder="node.data" />
        </template>

        <template #list="{ node }">
            <List :list="node.data" />
        </template>

        <template #empty-space="{ node }">
            <SpaceAddMenu :space="node.data" />
        </template>

        <template #empty-folder="{ node }">
            <FolderAddMenu :folder="node.data"/>
        </template>
    </Tree>
</template>