import { createRouter, createWebHistory } from 'vue-router'
import DashboardV1 from '@/views/DashboardV1.vue'
import DashboardV1Color from '@/views/DashboardV1Color.vue'
import DashboardV2 from '@/views/DashboardV2.vue'
import DashboardV3 from '@/views/DashboardV3.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/v1' },
    { path: '/v1', component: DashboardV1 },
    { path: '/v1c', component: DashboardV1Color },
    { path: '/v2', component: DashboardV2 },
    { path: '/v3', component: DashboardV3 },
  ],
})
