import axios from 'axios'
import { BACKEND_ORIGIN } from './config'

const BACKEND_URL = BACKEND_ORIGIN

const instance = axios.create({
    baseURL: BACKEND_URL,
    headers: {
        'X-Requested-With': 'XMLHttpRequest',
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
    withCredentials: true
})

// Add request interceptor to handle CSRF token
instance.interceptors.request.use(async function (config) {
    // Get CSRF token from cookie
    let token = document.cookie
        .split('; ')
        .find(row => row.startsWith('XSRF-TOKEN='))
        ?.split('=')[1]

    // If no token found, fetch it
    if (!token) {
        await axios.get(`${BACKEND_URL}/sanctum/csrf-cookie`)
        token = document.cookie
            .split('; ')
            .find(row => row.startsWith('XSRF-TOKEN='))
            ?.split('=')[1]
    }

    if (token) {
        config.headers['X-XSRF-TOKEN'] = decodeURIComponent(token)
    }

    return config
})

// Set the Bearer auth token.
const setBearerToken = token => {
    instance.defaults.headers.common['Authorization'] = `Bearer ${token}`
}

export { instance as axios, setBearerToken }