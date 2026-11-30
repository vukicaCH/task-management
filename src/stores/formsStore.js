export const useFormsStore = defineStore('FormsStore',{
    state: ()=> ({
        currentForm: null,
        formVisible: false,
        workspace: null,
        space: null,
        folder: null,
        list: null,
        task: {},
        tag:{},
    }),

    actions:{
        toggleForm(currentForm = null){
            this.currentForm = currentForm;
            this.formVisible = !this.formVisible

            if(!currentForm){
                this.space = null;
                this.folder = null;
                this.list = null;
            }
        },

        setFormWorkspace(workspace){
            this.workspace = workspace;
        },

        setFormSpace(space){
            this.space = space;
        },

        setFormFolder(folder){
            this.folder = folder;
        },

        setFormList(list){
            this.list = list;
        },

        setFormTask(task){
            this.task = task;
        },
    }
}) 