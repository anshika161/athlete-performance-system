import axios from 'axios'

// In production (Vercel), VITE_API_URL is set to the Render backend URL.
// In development, requests go to /api which Vite proxies to localhost:8080.
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Unwrap the ApiResponse wrapper automatically
client.interceptors.response.use(
  (res) => res.data,
  (err) => Promise.reject(err.response?.data?.message || 'Something went wrong')
)

export default client
