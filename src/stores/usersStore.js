import { axiosTest } from "@/axios"
import { useWorkspaceStore } from "./workspaceStore";

export const useUsersStore = defineStore('UsersStore',{
    state: ()=> ({
        user: {},
        resetPasswordToken: null,
        loggedIn: false
    }),

    actions:{
        async fetchCurrentUser(){

            console.log(this.loggedIn);

            await axiosTest.get('auth/check_me').then(res => {
                if(res.data.success){
                    this.user = res.data.user;
                    this.loggedIn = true;
                    return true;
                }
            })
        },

        async logUserOut(){
            await axiosTest
                .post('auth/logout')
                .then(res => {
                    if(res.status > 200){
                        this.user = {};
                        this.loggedIn = false;
                    }
                });
        },
    }
})