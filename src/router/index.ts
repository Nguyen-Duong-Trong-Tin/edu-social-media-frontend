import { createRouter, createWebHistory } from 'vue-router'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import RegisterView from '@/views/register/RegisterView.vue'
import LoginView from '@/views/login/LoginView.vue'
import HomeView from '@/views/home/HomeView.vue'
import ProfileView from '@/views/profile/ProfileView.vue'
import UserProfileView from '@/views/profile/UserProfileView.vue'
import FriendsView from '@/views/friends/FriendsView.vue'
import SearchView from '@/views/search/SearchView.vue'
import MeetView from '@/views/meet/MeetView.vue'
import { getAccessToken, getSafeRedirect, isPublicPath, LOGIN_PATH } from '@/utils/session'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: (to, from, savedPosition) => {
    if (savedPosition) return savedPosition
    return to.path === from.path ? false : { top: 0 }
  },
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
    },
    {
      path: '/',
      component: DefaultLayout,
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'home',
          component: HomeView,
        },
        {
          path: 'profile',
          name: 'profile',
          component: ProfileView,
        },
        {
          path: 'profile/:slug',
          name: 'user-profile',
          component: UserProfileView,
        },
        {
          path: 'friends',
          name: 'friends',
          component: FriendsView,
        },
        {
          path: 'search',
          name: 'search',
          component: SearchView,
        },
        {
          path: 'meet',
          name: 'meet',
          component: MeetView,
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  if (to.meta.requiresAuth && !getAccessToken()) {
    return { path: LOGIN_PATH, query: { redirect: to.fullPath }, replace: true }
  }
  if (isPublicPath(to.path) && getAccessToken()) {
    return { path: getSafeRedirect(to.query.redirect), replace: true }
  }
})

export default router
