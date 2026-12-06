import { createWebHashHistory, createRouter } from 'vue-router'

import Login from '../pages/Login.vue'
import Main from '../pages/Main.vue'
import ResetPassword from '../pages/ResetPassword.vue'
import ForgotPassword from '../pages/ForgotPassword.vue'
import ChangePassword from '../pages/ChangePassword.vue'
import { useUsersStore } from '../stores/usersStore.js'
import { requestReauth } from '../composables/useReauth.js'

const routes = [
  { path: '/login', component: Login, meta: {requiresGuest: true} },
  { path: '/forgot-password', component: ForgotPassword, meta: {requiresGuest: true}},
  { path: '/change-password', component: ChangePassword, meta: {requiresFreshAuth: true}},
  { path: '/', component: Main, meta: {requiresAuth: true}},
  { path: '/reset-password', component: ResetPassword, meta: {requiresGuest: true}},
];

export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to, from, next) => {
    const usersStore = useUsersStore();

    if(!usersStore.loggedIn){
        await usersStore.fetchCurrentUser();
    }

    if (to.meta.requiresAuth && !usersStore.loggedIn) {
        next('/login');
    } else if(to.meta.requiresFreshAuth && !usersStore.user.fresh){
       try{
            await requestReauth();
            next(to.path);
       }catch(e){
            next('/');
       }
    } else if(to.meta.requiresGuest && usersStore.loggedIn){
        next('/');
    }else {
        next();
    }
});