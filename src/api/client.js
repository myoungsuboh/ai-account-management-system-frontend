import axios from 'axios'

const client = axios.create({
  baseURL: '/api/v1',
  timeout: 10000
})

client.interceptors.response.use(
  (resp) => resp.data,
  (err) => {
    const msg = err?.response?.data?.message || err.message || 'Unknown error'
    return Promise.reject(new Error(msg))
  }
)

export default client
