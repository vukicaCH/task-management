export const useAuthModalStore = defineStore('AuthModalStore',{
    state: ()=> ({
        isModalOpen: false,
    }),

    actions:{
        reAuth(){
            this.toggleAuthModal();
            console.log('REAUTH SHOW');
        },

        toggleAuthModal(){
            this.isModalOpen = !this.isModalOpen;
        }
    }
}) 