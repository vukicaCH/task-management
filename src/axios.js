import axios from "axios";
import { requestReauth } from "./composables/useReauth";
import { showError } from "./error";

const axiosIns = axios.create({
    headers: {
        'Accepts': 'application/json',
        'Authorization': '*********'
    },
    baseURL: 'https://api.clickup.com/api/v2'
})

// CSRF token iz odgovora servera (generate-csrf, logout), čuva se samo u memoriji
let csrfToken = null

export const setCsrfToken = (token) => {
    csrfToken = token
}

export const axiosTest = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true // šalji kolačiće (sesija, remember_me)
})

// svaki zahtev nosi token u zaglavlju
axiosTest.interceptors.request.use((config) => {
    if (csrfToken) config.headers['X-CSRF-TOKEN'] = csrfToken
    return config
})

// odgovor koji donosi nov token ga osvežava
axiosTest.interceptors.response.use((response) => {
    if (response.data?.csrf_token) csrfToken = response.data.csrf_token
    return response
})

// ponovna potvrda lozinke (423 REAUTH_REQUIRED)
axiosTest.interceptors.response.use(
    (response) => response,
    async (error) => {
        const { response, config } = error

        const needsReauth =
            response?.status === 423 &&
            response.data?.code === 'REAUTH_REQUIRED' &&
            !config._retried // sprečava beskonačnu petlju

        if (!needsReauth) {
            return Promise.reject(error)
        }

        try {
            await requestReauth()      // čeka da korisnik potvrdi lozinku u modalu
            config._retried = true
            return axiosTest(config)   // ponovi originalni zahtev
        } catch {
            return Promise.reject(error) // korisnik je kliknuo "Otkaži"
        }
    }
)

// globalni Toast za greške
axiosTest.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status

        if (status !== 401 && !axios.isCancel(error)) {
            showError(error)
        }

        return Promise.reject(error) // komponenta i dalje može da uradi rollback
    }
)

export const axiosTest2 = axios.create({
    baseURL: import.meta.env.VITE_API_URL
})

export default axiosIns