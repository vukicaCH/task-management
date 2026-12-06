import PrimeVue from 'primevue/config'
import Lara from '@primeuix/themes/lara';
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './app/App.vue'
import Tooltip from 'primevue/tooltip';
import { router } from './app/router.js';
import { axiosTest } from './axios.js';
import { initializeAppStores } from './appInit.js';
import ToastService from 'primevue/toastservice';
import './assets/main.css'

const initializeApp = () => {
    axiosTest.get('auth/generate-csrf').then((res) => {

        console.log(res);

        const app = createApp(App);

        app
        .use(PrimeVue, {
            theme: {
                preset: Lara,
                options:{
                    darkModeSelector: '.my-app-dark',
                },
                components: {
                    datepicker: {
                        date: {
                            width: '0.75rem',
                            height: '0.75rem'
                        }
                    }
                }
            }
        })
        .use(createPinia())
        .use(router)
        .use(ToastService);

        initializeAppStores();

        app.directive('tooltip', Tooltip);

        app.mount('#app');
    })
}

initializeApp();
