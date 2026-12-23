import axios from "axios"

const api = axios.create({
    baseURL: import.meta.env.VITE_BASE_URL,
    withCredentials: true
})

api.interceptors.request.use(async (config) => {
    try {
        const token = await window.Clerk?.session?.getToken()
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
    } catch (error) {
        console.error("Error in API request interceptor getting client token:", error)
    }
    return config
})

export default api