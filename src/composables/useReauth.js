// src/composables/useReauth.js
import { useUsersStore } from '@/stores/usersStore'
import { ref } from 'vue'

// Deljeno stanje (jedan modal za celu aplikaciju)
export const isReauthOpen = ref(false)

let pending = null // { resolve, reject }

/**
 * Otvara modal i vraća Promise.
 * Resolve  -> korisnik je potvrdio lozinku
 * Reject   -> korisnik je odustao
 */
export function requestReauth() {
  // Ako je modal već otvoren (više zahteva odjednom), svi čekaju isti Promise
  if (pending) return pending.promise

  let resolve, reject

  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  }) // pravimo promise i cekamo da se fulfiluje

  pending = { promise, resolve, reject }
  isReauthOpen.value = true
  return promise
}

export function reauthSuccess() {
  isReauthOpen.value = false
  pending?.resolve() // ovo razresava promise sa linije 21!!!!!
  pending = null
}

export function reauthCancel() {
  isReauthOpen.value = false
  pending?.reject(new Error('REAUTH_CANCELLED')) // ovo razresava promise sa linije 21!!!!!
  pending = null
}