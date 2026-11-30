import { useUsersStore } from "./stores/usersStore";
import { useWorkspaceStore } from "./stores/workspaceStore";
import { useSpaceStore } from "./stores/spaceStore";

export const initializeAppStores = () => {
    useUsersStore();
    useWorkspaceStore();
    useSpaceStore();
}