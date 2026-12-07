import axios, { axiosTest } from "@/axios";
import { useViewsStore } from "./viewsStore";
import { useWorkspaceStore } from "./workspaceStore";

export const useSpaceStore = defineStore('SpaceStore', () => {
    const spaces = ref([])
    const currentSpace = ref(null)
    const currentFolder = ref(null)
    const currentList = ref(null)
    const currentType = ref(null)
    const currentTypeId = ref(null)
    const loading = ref(false)
    const ready = ref(false)

    const folders = ref({})
    const lists = ref({
        space: {},
        folder: {}
    })
    const views = reactive({
        space: {}
    })
    const tags = reactive({})

    const workspaceStore = useWorkspaceStore();

    const reset = () => {
        spaces.value = []
        currentSpace.value = null
        currentFolder.value = null
        currentList.value = null
        currentType.value = null
        currentTypeId.value = null
        loading.value = false
        ready.value = false

        // folders i lists su ref, pa se zamenjuju celi
        folders.value = {}
        lists.value = { space: {}, folder: {} }

        // views i tags su reactive, pa im se prazne svojstva
        views.space = {}
        Object.keys(tags).forEach((key) => delete tags[key])
    }

    // ---------- hydrate ----------

    const hydrateFolders = async (spaceId) => {
        const res = await axiosTest.get(`private/space/${spaceId}/folders`)
        folders.value[spaceId] = res.data.folders
    }

    const claimLists = (incoming, type, key) => { //temporary, until we start to use WebSocket
        const ids = new Set(incoming.map((l) => l.id))

        for (const t of ['space', 'folder']) {
            for (const k of Object.keys(lists.value[t])) {
                if (t === type && String(k) === String(key)) continue
                lists.value[t][k] = lists.value[t][k].filter((l) => !ids.has(l.id))
            }
        }

        const fresh = incoming.find((l) => l.id === currentList.value?.id)
        if (fresh) currentList.value = fresh
    }

    const hydrateLists = async (spaceId) => {
        const res = await axiosTest.get(`private/space/${spaceId}/lists`)
        claimLists(res.data.lists, 'space', spaceId)
        lists.value.space[spaceId] = res.data.lists
    }

    const hydrateFolderLists = async (folderId) => {
        const res = await axiosTest.get(`private/folder/${folderId}/lists`)
        claimLists(res.data.lists, 'folder', folderId)
        lists.value.folder[Number(folderId)] = res.data.lists
    }

    const hydrateSpaceItems = (spaceId) =>
        Promise.allSettled([hydrateFolders(spaceId), hydrateLists(spaceId)])

    const hydrateSpaces = async (workspace_id) => {
        loading.value = true

        try {
            const res = await axiosTest.get(`private/workspace/${workspace_id}/space`)
            spaces.value = res.data.spaces

            await Promise.allSettled(spaces.value.map((space) => hydrateSpaceItems(space.id)))

            if (spaces.value.length) setCurrentSpace(spaces.value[0].id)

            ready.value = true
        } finally {
            loading.value = false
        }
    }

    // ---------- current ----------

    const setCurrentSpace = (spaceId, deleteCurrentFolderAndList = false) => {
        currentSpace.value = spaces.value.find((space) => space.id === spaceId) ?? null

        currentType.value = 'space'
        currentTypeId.value = spaceId

        if (deleteCurrentFolderAndList) {
            currentFolder.value = null
            currentList.value = null
        }
    }

    const setCurrentFolder = async (folder, deleteCurrentList = false) => {
        currentFolder.value = folder
        setCurrentSpace(folder.space.id)

        currentType.value = 'folder'
        currentTypeId.value = folder.id

        if(!(folder.id in lists.value.folder)) hydrateFolderLists(folder.id)

        if (deleteCurrentList) currentList.value = null
    }

    const setCurrentList = (list) => {
        currentList.value = list
        setCurrentSpace(list.space.id)

        // unutar funkcije, da ne nastane kružni import između store-ova
        const viewsStore = useViewsStore()

        if (viewsStore.currentViewTab === 'overview') viewsStore.currentViewTab = 'list'

        if (!list.folder) {
            currentFolder.value = null
        } else {
            currentFolder.value = folders.value[list.space.id]?.find((folder) => folder.id === list.folder.id) ?? null
        }

        currentType.value = 'list'
        currentTypeId.value = list.id
    }

    // ---------- lists ----------

    const addListToFolder = (list) => {
        const folderId = list.folder.id

        if (folderId in lists.value.folder) lists.value.folder[folderId].push(list)
        else lists.value.folder[folderId] = [list]
    }

    const addListToSpace = (list) => {
        const spaceId = list.space.id

        if (spaceId in lists.value.space) lists.value.space[spaceId].push(list)
        else lists.value.space[spaceId] = [list]
    }

    const removeListFromSpace = (list) => {
        const { id, space } = list

        lists.value.space[space.id] = lists.value.space[space.id].filter((item) => item.id !== id)

        if (currentList.value?.id === id) currentList.value = null
    }

    const removeListFromFolder = (list) => {
        const { id, folder } = list

        lists.value.folder[folder.id] = lists.value.folder[folder.id].filter((item) => item.id !== id)

        if (currentList.value?.id === id) currentList.value = null
    }

    // ---------- folders ----------

    const addFolder = (folder) => {
        const spaceId = folder.space.id

        if (spaceId in folders.value) folders.value[spaceId].push(folder)
        else folders.value[spaceId] = [folder]

        lists.value.folder[folder.id] = []
    }

    const removeFolder = (folder) => {
        folders.value[folder.space.id] = folders.value[folder.space.id].filter((item) => item.id !== folder.id)

        delete lists.value.folder[folder.id]

        if (currentFolder.value?.id === folder.id) currentFolder.value = null
        if (currentList.value?.folder?.id === folder.id) currentList.value = null
    }

    const replaceFolder = (folder) => {
        const spaceId = currentSpace.value.id
        const index = folders.value[spaceId].findIndex((item) => item.id === folder.id)

        folders.value[spaceId][index] = folder

        if (folder?.lists?.length) {
            if (currentList.value?.folder?.id === folder.id) currentList.value.folder = { ...folder }
            return hydrateFolderLists(folder.id)
        }
    }

    // ---------- spaces ----------

    const addSpace = (space) => {
        spaces.value.push(space)

        folders.value[space.id] = []
        lists.value.space[space.id] = []
    }

    const removeSpace = (spaceId) => {
        spaces.value = spaces.value.filter((space) => space.id !== spaceId)

        if (currentSpace.value?.id === spaceId) currentSpace.value = null
    }

    const replaceSpace = async (space) => {
        const index = spaces.value.findIndex((item) => item.id === space.id)

        spaces.value[index] = space

        if (currentSpace.value?.id === space.id) setCurrentSpace(space.id)

        return hydrateSpaceItems(space.id)
    }

    // ---------- tags (još uvek stari ClickUp API) ----------

    const hydrateSpaceTags = async (spaceId) => {
        const res = await axios.get(`space/${spaceId}/tag`)
        tags[spaceId] = res.data.tags
    }

    const deleteSpaceTag = async (spaceId, tagName) => {
        await axios.delete(`space/${spaceId}/tag/${tagName}`)
        tags[spaceId] = tags[spaceId].filter((tag) => tag.name !== tagName)
    }

    // ---------- getters ----------

    const getFolders = computed(() => folders.value[currentSpace.value?.id] ?? [])

    const getFolderlessLists = computed(() => {
        return lists.value.space[currentSpace.value?.id] ?? []
    })

    const getLists = computed(() => {
        if (currentList.value) return [currentList.value]
        if (currentFolder.value) return lists.value.folder[currentFolder.value.id] ?? []

        const folderLists = getFolders.value.flatMap((folder) => {
            return lists.value.folder[folder.id] ?? []
        })

        return [...folderLists, ...getFolderlessLists.value]
    })

    // ---------- watchers ----------

    watch(() => workspaceStore.currentWorkspace, (workspace)=> {
        currentSpace.value = null;
        folders.value = {};
        lists.value = {space:{}, folder:{}}

        if(workspace) hydrateSpaces(workspace.id)
        else ready.value = true;
    },{immediate: true});

    return {
        spaces,
        currentSpace,
        currentFolder,
        currentList,
        currentType,
        currentTypeId,
        folders,
        lists,
        loading,
        ready,
        views,
        tags,

        reset,
        hydrateSpaces,
        hydrateFolders,
        hydrateLists,
        hydrateFolderLists,
        hydrateSpaceItems,
        setCurrentSpace,
        setCurrentFolder,
        setCurrentList,
        addListToFolder,
        addListToSpace,
        removeListFromSpace,
        removeListFromFolder,
        addFolder,
        removeFolder,
        replaceFolder,
        addSpace,
        removeSpace,
        replaceSpace,
        hydrateSpaceTags,
        deleteSpaceTag,

        getFolders,
        getLists,
        getFolderlessLists
    }
})