import PrimeVue from 'primevue/config'
import Lara from '@primeuix/themes/lara';
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import Tooltip from 'primevue/tooltip';
import { router } from './router.js';
import { axiosTest } from './axios.js';
import { initializeAppStores } from './appInit.js';
import ToastService from 'primevue/toastservice';

const initializeApp = () => {
    axiosTest.get('auth/generate-csrf').then((res) => {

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
