import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', component: () => import('../views/Dashboard.vue'), name: 'dashboard' },
  { path: '/applications/new', component: () => import('../views/ApplicationForm.vue'), name: 'application-new' },
  { path: '/applications', component: () => import('../views/ApprovalList.vue'), name: 'approvals' },
  { path: '/applications/:id', component: () => import('../views/ApprovalDetail.vue'), name: 'approval-detail', props: true },
  { path: '/ledger', component: () => import('../views/Ledger.vue'), name: 'ledger' },
  { path: '/credentials', component: () => import('../views/Credentials.vue'), name: 'credentials' },
  { path: '/best-practices', component: () => import('../views/BestPractices.vue'), name: 'best-practices' },
  { path: '/anomalies', component: () => import('../views/Anomalies.vue'), name: 'anomalies' },
  { path: '/security/verify', component: () => import('../views/SecurityVerification.vue'), name: 'security-verify' }
]

export default createRouter({
  history: createWebHistory(),
  routes
})
