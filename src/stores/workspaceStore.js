import { axiosTest } from "@/axios";
import { useUsersStore } from "./usersStore";

const WORKSPACE_PERMISSIONS = {
    'workspace.view':   ['owner', 'admin', 'member'],
    'workspace.update': ['owner', 'admin'],
    'workspace.delete': ['owner'],
    'member.view':      ['owner', 'admin', 'member'],
    'member.invite':    ['owner', 'admin'],
    'member.manage':    ['owner', 'admin'],
    'space.create':     ['owner', 'admin', 'member'],
};

export const useWorkspaceStore = defineStore('WorkspaceStore', () => {
    const workspaces = ref([])
    const loading = ref(false)
    const currentWorkspace = ref(null);

    const usersStore = useUsersStore();

    const reset = () => {
        workspaces.value = [];
        loading.value = false;
        currentWorkspace.value = null;
    }

    const hydrateWorkspaces = () => {
        axiosTest.get('private/workspace/').then(res => {
            if(res.data.success){
                workspaces.value = res.data.workspaces;
                currentWorkspace.value = res.data.workspaces[0] ?? null;
            }
        });
    }

    const createWorkspace = async (name) => {
        const res = await axiosTest.post('private/workspace/create', { name })
        const workspace = res.data.workspace

        addWorkspace(workspace)

        currentWorkspace.value = workspace
    }

    const addWorkspace = (workspace) => {
        workspaces.value.push(workspace)
    }

    const updateWorkspace = async (workspaceId, data) => {
        const res = await axiosTest.put(`private/workspace/${workspaceId}/`, data)

        const updatedWorkspace = res.data.workspace;

        replaceWorkspace(updatedWorkspace)
    }

    const replaceWorkspace = async (workspace) => {
        const index = workspaces.value.findIndex((item) => item.id === workspace.id)

        workspaces.value[index] = workspace

        if (currentWorkspace.value?.id === workspace.id) setCurrentWorkspace(workspace.id)
    }

    const deleteWorkspace = async (workspaceId) => {
        const res = await axiosTest.delete(`private/workspace/${workspaceId}/`)

        const deletedWorkspaceId = res.data.id;

        workspaces.value = workspaces.value.filter((w) => w.id !== deletedWorkspaceId)

        if (currentWorkspace.value.id === deletedWorkspaceId) {
            setCurrentWorkspace(workspaces.value[0] ?? null);
        }
    }

    const setCurrentWorkspace = (workspaceId) => {
        currentWorkspace.value = workspaces.value.find((workspace) => workspace.id === workspaceId) ?? null
    }

    const inviteMember = async (workspaceId, email, role = 'member') => {
        const res = await axiosTest.post(`private/workspace/${workspaceId}/member`, { email, role })
        const member = res.data.member

        const workspace = workspaces.value.find((w) => w.id === workspaceId)

        const newMemberInvitedBy = {
            username: usersStore.user.username,
            id: usersStore.user.id
        }

        workspace.members = [{...member, invited_by: newMemberInvitedBy} , ...workspace.members];
    }

    const removeMember = async (workspaceId, userId) => {
        await axiosTest.delete(`private/workspace/${workspaceId}/member/${userId}`)

        const workspace = workspaces.value.find((w) => w.id === workspaceId)

        workspace.members = workspace.members.filter((m) => m.id !== userId)
    }

    const updateMemberRole = async (workspaceId, userId, role) => {
        await axiosTest.put(`private/workspace/${workspaceId}/member/${userId}`, { role })

        // lista se menja tek posle uspešnog odgovora
        const workspace = workspaces.value.find((w) => w.id === workspaceId)
        const member = workspace?.members?.find((m) => m.id === userId)

        if (member) member.role = role
    }

    const leaveWorkspace = async (workspaceId) => {
        await axiosTest.post(`private/workspace/${workspaceId}/leave`)

        workspaces.value = workspaces.value.filter((w) => w.id !== workspaceId)

        // ako je napušten trenutni, prebaci na prvi preostali
        if (currentWorkspace.value.id === workspaceId) {
            setCurrentWorkspace(workspaces.value[0] ?? null);
        }
    }

    const hasPermission = (permission) => {

        console.log(permission)

        return WORKSPACE_PERMISSIONS[permission].includes(currentWorkspace.value.role)
    }

    watch(
        () => usersStore.loggedIn,
        (isLoggedIn) => {
            if (isLoggedIn) hydrateWorkspaces()
            else workspaces.value = []
        },
        { immediate: true }
    )

    return {
        workspaces,
        loading,
        currentWorkspace,
        reset,
        hydrateWorkspaces,
        createWorkspace,
        updateWorkspace,
        replaceWorkspace,
        deleteWorkspace,
        inviteMember,
        removeMember,
        updateMemberRole,
        leaveWorkspace,
        hasPermission
    }
})

