import { useUserStore } from '@/features/chat/store/user'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/features/chat/views/HomeView.vue'),
    },
    {
      path: '/room',
      name: 'room',
      component: () => import('@/features/chat/views/RoomView.vue'),
      meta: {
        requiresAuth: true,
      },
    },
    {
      path: '/chat',
      name: 'chat',
      component: () => import('@/features/chat/views/ChatView.vue'),
    },
  ],
})

router.beforeEach((to) => {
  const user = useUserStore()
  if (user.id === null) user.hydrate()

  console.log(user.isLogged)
  if (to.meta.requiresAuth && !user.isLogged) {
    return '/'
  }
  // if (to.name === 'home') {
  //   return '/room'
  // }
})
export default router
