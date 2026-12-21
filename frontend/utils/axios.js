import axios from "axios"

// Feature modules already prefix their paths with /api. Strip that suffix from
// the configured server URL so requests never become /api/api/... in production.
// With no variable set, requests stay same-origin and Vite's dev proxy handles
// /api in local development.
const serverUrl = import.meta.env.VITE_SERVER_URL || ""
const baseURL = serverUrl.replace(/\/api\/?$/, "")

const api = axios.create({
    baseURL,
    withCredentials: true
})

export default api