import client from './client'

export const applicationApi = {
  create: (payload) => client.post('/applications', payload),
  list: () => client.get('/applications'),
  get: (id) => client.get(`/applications/${id}`),
  updateStatus: (id, payload) => client.patch(`/applications/${id}/status`, payload)
}

export const pledgeApi = {
  submit: (payload) => client.post('/security/pledges', payload)
}

export const dashboardApi = {
  stats: (params) => client.get('/dashboard/stats', { params })
}

export const credentialApi = {
  create: (payload) => client.post('/credentials', payload),
  list: () => client.get('/credentials')
}

export const bestPracticeApi = {
  create: (payload) => client.post('/best-practices', payload),
  list: (params) => client.get('/best-practices', { params })
}

export const toolApi = {
  list: () => client.get('/tools'),
  authFields: (toolType) => client.get(`/tools/${toolType}/auth-fields`)
}

export const verificationApi = {
  upload: (form) => client.post('/security/verifications', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  list: (applicationId) => client.get('/security/verifications', { params: { applicationId } }),
  verify: (id, note) => client.patch(`/security/verifications/${id}/verify`, { note })
}

export const monitoringApi = {
  anomalies: (params) => client.get('/monitoring/anomalies', { params })
}

export const ledgerApi = {
  search: (params) => client.get('/admin/management-ledger', { params })
}
