import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from './stores/auth'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('./views/Login.vue')
  },
  {
    path: '/',
    component: () => import('./views/Layout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('./views/Dashboard.vue')
      },
      {
        path: 'documents',
        name: 'Documents',
        component: () => import('./views/Documents.vue')
      },
      {
        path: 'documents/create',
        name: 'DocumentCreate',
        component: () => import('./views/DocumentEdit.vue')
      },
      {
        path: 'documents/:id',
        name: 'DocumentView',
        component: () => import('./views/DocumentView.vue')
      },
      {
        path: 'documents/:id/edit',
        name: 'DocumentEdit',
        component: () => import('./views/DocumentEdit.vue')
      },
      {
        path: 'files',
        name: 'Files',
        component: () => import('./views/Files.vue')
      },
      {
        path: 'search',
        name: 'Search',
        component: () => import('./views/Search.vue')
      },
      {
        path: 'notes',
        name: 'Notes',
        component: () => import('./views/Notes.vue')
      },
      {
        path: 'my-notes',
        name: 'MyNotes',
        component: () => import('./views/Notes.vue')
      },
      {
        path: 'my-files',
        name: 'MyFiles',
        component: () => import('./views/Files.vue')
      },
      {
        path: 'notes/create',
        name: 'NoteCreate',
        component: () => import('./views/DocumentEdit.vue')
      },
      {
        path: 'notes/:id/edit',
        name: 'NoteEdit',
        component: () => import('./views/DocumentEdit.vue')
      },
      {
        path: 'tools',
        name: 'Tools',
        component: () => import('./views/Tools.vue')
      },
      {
        path: 'archive',
        name: 'Archive',
        component: () => import('./views/Archive.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.path === '/login' && authStore.isAuthenticated) {
    next('/')
  } else {
    next()
  }
})

export default router
