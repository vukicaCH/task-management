import axios, { axiosTest } from "@/axios";
import { useSpaceStore } from "./spaceStore";
import { useWorkspaceStore } from "./workspaceStore";
import { useFormsStore } from "./formsStore";

export const useTasksStore = defineStore('TasksStore', () => {
    const spaceStore = useSpaceStore();
    const loading = ref(false)
    const listId = ref(null)
    const listEditMode = ref(false)
    const allTasks = ref([])

    const columns = ref(['status', 'assignees', 'dependencies', 'linked', 'due_date', 'date_created', 'priority'])
    const readOnlyFields = ref(['date_done', 'date_updated', 'date_closed', 'date_created', 'creator'])

    const tasks = reactive({
        space: {},
        folder: {},
        list: {},
        team: [],
    })

    const tasksToUpdate = ref([]);
    const updateTimeout = ref(null);

    const relationships = reactive({})

    const workspaceStore = useWorkspaceStore();
    const formsStore = useFormsStore();

    const reset = () => {
        loading.value = false
        listId.value = null
        listEditMode.value = false
        allTasks.value = []

        // reactive objekat se ne može zameniti (const), pa mu se prazne svojstva
        tasks.space = {}
        tasks.folder = {}
        tasks.list = {}
        tasks.team = []

        // otkaži zakazano osvežavanje, da ne stigne posle odjave
        if (updateTimeout.value) clearTimeout(updateTimeout.value)
        updateTimeout.value = null
        tasksToUpdate.value = []

        Object.keys(relationships).forEach((key) => delete relationships[key])
    }

    const hydrateTasks = async (listID) => {
        try {
            const res = await axiosTest.get(`private/list/${listID}/task`)
            tasks.list[listID] = res.data.tasks
        } finally {
            loading.value = false
        }
    }

    const reloadTasksFromCache = (listId) => {
        const current = tasks.list[listId]
        if (!current) return

        tasks.list[listId] = structuredClone(toRaw(current))
    }

    const createTask = async (listId, taskData, taskParentId = null) => {
        
        const res = await axiosTest.post(`private/list/${listId}/task`, { ...taskData, parent_id: taskParentId })

        // const viewsStore = useViewsStore()
        const { list, folder, space } = res.data.task

        const jobs = []

        if (list.id in tasks.list) jobs.push(hydrateTasks(list.id))
        // if (folder.id in tasks.folder) jobs.push(hydrateTasks(viewsStore.views.folder[folder.id]))
        // if (space.id in tasks.space) jobs.push(hydrateTasks(viewsStore.views.space[space.id]))

        await Promise.all(jobs)
    }

    const getAllTasks = async () => {
        const res = await axios.get(`/team/90151303803/task?include_closed=true&subtasks=true`)
        tasks.team = res.data.tasks
    }

    const setTasksUpdater = (updatedTask) => {
        let editedTask = updatedTask;

        if(editedTask.parent){
            editedTask = tasks[spaceStore.currentType][spaceStore.currentTypeId].find(task => task.id === editedTask.parent)
        }

        tasksToUpdate.value.push(editedTask);

        if(updateTimeout.value) clearTimeout(updateTimeout.value)

        updateTimeout.value = setTimeout(() => {
            const listsToUpdate = {
                space: [],
                folder: [],
                list: []
            };

            tasksToUpdate.value.forEach(task => {

                const {list, folder, space} = task;

                //if(list.id in tasks.list && !listsToUpdate.list.includes(list.id)) listsToUpdate.list.push(list.id);
                if(folder !== null && folder.id in tasks.folder && !listsToUpdate.folder.includes(folder.id)) listsToUpdate.folder.push(folder.id);
                if(space.id in tasks.space && !listsToUpdate.space.includes(space.id)) listsToUpdate.space.push(space.id);
            })

            let callbacks = []

            Object.entries(listsToUpdate).forEach(([boardType, boardTypeIds]) => {
                boardTypeIds.map(boardTypeId => {

                    callbacks.push(() => hydrateTasks(boardTypeId))
                })
            })

            Promise.all(callbacks.map(callback => callback()))
        }, 1000)
    }

    const editTask = async (task, payload) => {
        loading.value = true

        return axiosTest
            .put(`private/task/${task.id}`, payload)
            .then(res => setTasksUpdater(res.data.task)) //will be used for later, when we enable editing task from folders, spaces, and workspaces and not just lists
            .catch(e => {
                reloadTasksFromCache(task.list.id)
            })
            .finally(()=>{
                loading.value = false
                listId.value = null
            })
    }

    const attachTag = (taskId, tag) => axios.post(`task/${taskId}/tag/${tag.name}`)

    const removeTag = (taskId, tag) => axios.delete(`task/${taskId}/tag/${tag.name}`)

    const getRelationships = async (taskId, force = false) => {
        if (!force && taskId in relationships) return relationships[taskId]

        const res = await axiosTest.get(`private/task/${taskId}/dependency`)

        relationships[taskId] = {
            dependencies: res.data.dependencies,
            blocking: res.data.blocking ?? [],
            linked: res.data.linked ?? []
        }

        return relationships[taskId]
    }

    // tanki omotači, pa postojeći pozivi (getDependencies) rade bez izmena
    const getDependencies = async (taskId, force = false) =>
        (await getRelationships(taskId, force)).dependencies

    const getBlocking = async (taskId, force = false) =>
        (await getRelationships(taskId, force)).blocking

    // jedna veza menja keš DVA taska: onaj koji čeka i onaj koji blokira
    const invalidateRelationships = (...taskIds) => {
        taskIds.forEach((id) => delete relationships[id])
    }

    // taskId čeka dependsOnId
    const addDependency = async (taskId, dependsOnId) => {
        try {
            return await axiosTest.post(`private/task/${taskId}/dependency`, { depends_on: dependsOnId })
        } finally {
            invalidateRelationships(taskId, dependsOnId)
        }
    }

    const removeDependency = async (taskId, dependsOnId) => {
        try {
            return await axiosTest.delete(`private/task/${taskId}/dependency/${dependsOnId}`)
        } finally {
            invalidateRelationships(taskId, dependsOnId)
        }
    }

    // taskId blokira blockedId, odnosno blockedId čeka taskId
    const addBlocking = async (taskId, blockedId) => {
        try {
            return await axiosTest.post(`private/task/${taskId}/dependency`, { dependency_of: blockedId })
        } finally {
            invalidateRelationships(taskId, blockedId)
        }
    }

    // u bazi je red (task_id = blockedId, depends_on_id = taskId), pa se ruta poziva sa zamenjenim ID-evima
    const removeBlocking = async (taskId, blockedId) => {
        try {
            return await axiosTest.delete(`private/task/${blockedId}/dependency/${taskId}`)
        } finally {
            invalidateRelationships(taskId, blockedId)
        }
    }

    // sažetak taska kakav dolazi i sa servera (index.php)
    const depSummary = (t) => ({
        id: t.id,
        name: t.name,
        archived: !!t.archived,
        status: t.status ? { ...t.status } : null,   // kopija, ne proxy
        list: t.list ? { id: t.list.id, name: t.list.name } : null
    })

    const pushUnique = (task, key, item) => {
        if (!task) return
        task[key] ??= []
        if (!task[key].some((x) => x.id === item.id)) task[key].push(item)
    }

    const removeFrom = (task, key, id) => {
        if (task?.[key]) task[key] = task[key].filter((x) => x.id !== id)
    }

    // Blocked By: taskId čeka other
    const addBlockedBy = async (taskId, other) => {
        return addDependency(taskId, other.id).then(() => {
            const a = findTask(taskId)
            const b = findTask(other.id)

            pushUnique(a, 'dependencies', depSummary(other))
            if (a) pushUnique(b, 'blocking', depSummary(a))
        })
    }

    const removeBlockedBy = async (taskId, otherId) => {
        return removeDependency(taskId, otherId).then(() => {
            removeFrom(findTask(taskId), 'dependencies', otherId)
            removeFrom(findTask(otherId), 'blocking', taskId)
        })
    }

    // Blocks: other čeka taskId
    const addBlocks = async (taskId, other) => {
        await addBlocking(taskId, other.id)

        const a = findTask(taskId)
        const b = findTask(other.id)

        pushUnique(a, 'blocking', depSummary(other))
        if (a) pushUnique(b, 'dependencies', depSummary(a))
    }

    const removeBlocks = async (taskId, otherId) => {
        await removeBlocking(taskId, otherId)

        removeFrom(findTask(taskId), 'blocking', otherId)
        removeFrom(findTask(otherId), 'dependencies', taskId)
    }

    const clearRelationships = () => {
        Object.keys(relationships).forEach((key) => delete relationships[key])
    }

    const getLinked = async (taskId, force = false) =>
        (await getRelationships(taskId, force)).linked

    // taskId je povezan sa linkedId (veza nema smer)
    const addLink = async (taskId, linkedId) => {
        try {
            return await axiosTest.post(`private/task/${taskId}/link`, { link_to: linkedId })
        } finally {
            invalidateRelationships(taskId, linkedId)
        }
    }

    const removeLink = async (taskId, linkedId) => {
        try {
            return await axiosTest.delete(`private/task/${taskId}/link/${linkedId}`)
        } finally {
            invalidateRelationships(taskId, linkedId)
        }
    }

    const linkSummary = (t) => ({
        id: t.id,
        name: t.name,
        archived: !!t.archived,
        list: t.list ? { id: t.list.id, name: t.list.name } : null
    })

    const linkTasks = async (taskId, other) => {
        await addLink(taskId, other.id)

        const a = findTask(taskId)
        const b = findTask(other.id)

        if (a) {
            a.linked ??= []
            if (!a.linked.some((l) => l.id === other.id)) a.linked.push(linkSummary(other))
        }

        if (a && b) {
            b.linked ??= []
            if (!b.linked.some((l) => l.id === a.id)) b.linked.push(linkSummary(a))
        }
    }

    const unlinkTasks = async (taskId, otherId) => {
        return removeLink(taskId, otherId).then(()=>{
            const a = findTask(taskId)
            const b = findTask(otherId)

            if (a?.linked) a.linked = a.linked.filter((l) => l.id !== otherId)
            if (b?.linked) b.linked = b.linked.filter((l) => l.id !== taskId)
        })
    }

    // nađi task (ili subtask) po id-u u učitanim listama
    const findTask = (taskId) => {
        const walk = (list) => {
            for (const t of list) {
                if (t.id === taskId) return t
                const found = walk(t.subtasks ?? [])
                if (found) return found
            }
            return null
        }

        for (const list of Object.values(tasks.list)) {
            const found = walk(list)
            if (found) return found
        }

        return null
    }

    const addAssignee = async (taskId, assignee_id) => {
        return axiosTest
            .post(`private/task/${taskId}/assignee`, { assignee_id: assignee_id })
            .then(() => toggleAssignee(taskId, assignee_id))
    }

    const removeAssignee = async (taskId, userId) => {
        return axiosTest
            .delete(`private/task/${taskId}/assignee/${userId}`)
            .then(() => toggleAssignee(taskId, userId))
    }

    const toggleAssignee = (taskId, userId) => {
        const task = findTask(taskId)

        //console.log(userId);

        if (!task.assignees.some((a) => a.id === userId)) {
            const {id, username, email} = workspaceStore.currentWorkspace.members.find(m => m.id === userId);

            task.assignees.push({id, username, email});
        }else{
            task.assignees = task.assignees.filter((a) => a.id !== userId)
        }

        if(formsStore.task.id === task.id){
            formsStore.task = task;
        }

        //console.log(task.assignees);
    }

    return {
        loading,
        listId,
        listEditMode,
        allTasks,
        columns,
        readOnlyFields,
        tasks,
        relationships,
        reset,
        hydrateTasks,
        createTask,
        getAllTasks,
        editTask,
        attachTag,
        removeTag,
        getRelationships,
        getDependencies,
        getBlocking,
        getLinked,
        addDependency,
        removeDependency,
        addBlocking,
        removeBlocking,
        addBlockedBy,
        removeBlockedBy,
        addBlocks,
        removeBlocks,
        addLink,
        removeLink,
        linkTasks,
        unlinkTasks,
        clearRelationships,
        addAssignee,
        removeAssignee,
        toggleAssignee,
        findTask        
    }
})