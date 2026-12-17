import './assets/main.css'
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
import UnsupportedBrowser from './pages/UnsupportedBrowser.vue';

const primeVueConfig = {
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
        }

const initializeApp = async () => {
    await axiosTest.get('auth/generate-csrf').then(async (res) => {

        const cookiesSupported = await axiosTest.get('auth/check-cookie').then(res => res.data.cookies);

        if(!cookiesSupported){
            createApp(UnsupportedBrowser).use(PrimeVue, {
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
        }).mount('#app');
            return;
        }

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
