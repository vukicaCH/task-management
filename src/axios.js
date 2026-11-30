import axios from "axios";
import { requestReauth } from "./composables/useReauth";
import { showError, messageFromError } from "./error";

axios.defaults.xsrfCookieName = 'CSRF-TOKEN';
axios.defaults.xsrfHeaderName = 'X-CSRF-TOKEN';

const axiosIns = axios.create(
    {
        headers:{
            'Accepts': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Authorization': 'pk_150021752_CNRM0LR99ME9TKWDM0X8HTWEIDJW64I9'
        },
        baseURL: 'https://api.clickup.com/api/v2'
    }
)

export const axiosTest = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true, // posalji request sa kolacicima ili authorization headerom
    withXSRFToken: true, // posalji request sa csrf tokenom
    xsrfCookieName: 'CSRF-TOKEN',
    xsrfHeaderName: 'X-CSRF-TOKEN'
})

axiosTest.interceptors.response.use(
    (response) => response,
    async (error) => {
        const {response, config} = error;

        const needsReauth =
            response?.status === 423 && // ako je stats vracen od strane requesta 423
            response.data?.code === 'REAUTH_REQUIRED' // ako je kod vracen od requesta 'REAUTH_REQUIRED'
            !config._retried // zastavica koju postavljamo rucno, da bi se sprecila beskonacna petlja

        if (!needsReauth) {
            return Promise.reject(error)
        }
    
        try {
            await requestReauth();        // čeka da korisnik potvrdi lozinku u modalu
            config._retried = true
            return axiosTest(config)       // ponovi originalni zahtev
        } catch {
            return Promise.reject(error)   // korisnik je kliknuo "Otkaži"
        }
    }
)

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