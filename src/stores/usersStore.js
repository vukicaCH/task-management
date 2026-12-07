import { axiosTest } from "@/axios"
import { useWorkspaceStore } from "./workspaceStore";
import { router } from "@/app/router";
import { useSpaceStore } from "./spaceStore";
import { useTasksStore } from "./tasksStore";

export const useUsersStore = defineStore('UsersStore',{
    state: ()=> ({
        user: {},
        resetPasswordToken: null,
        loggedIn: false
    }),

    actions:{
        async fetchCurrentUser(){
            await axiosTest.get('auth/check_me').then(res => {
                if(res.data.success){
                    this.user = res.data.user;
                    this.loggedIn = true;
                    return true;
                }
            })
        },

        logUserOut(){
            axiosTest
                .post('auth/logout')
                .then(res => {
                    if(res.data.success){
                        this.user = {};
                        this.loggedIn = false;
                    }
                    router.push('/login')
                    useWorkspaceStore().reset?.()
                    useSpaceStore().reset?.()
                    useTasksStore().reset?.()
                });
        },

        async startDemo() {
            const res = await axiosTest.post('auth/demo')

            this.user = res.data.user
            this.loggedIn = true

            router.push('/')
        },
    }
})