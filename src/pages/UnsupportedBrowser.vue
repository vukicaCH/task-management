<script setup>
import { ref } from 'vue'

const appUrl = window.location.href.split('#')[0]
const copied = ref(false)

const ua = navigator.userAgent
const isChrome = /Chrome\//.test(ua) && !/Edg\/|OPR\/|Brave/.test(ua) && !!window.chrome

// dodatni savet zavisno od pregledača
const hint = isChrome
    ? 'It looks like you are using Chrome in Incognito mode or with third-party cookies blocked. Open the app in a regular Chrome window.'
    : 'Your browser blocks cookies between different sites (for example Safari, Firefox or Brave), so you cannot sign in from it.'

const copyLink = async () => {
    try {
        await navigator.clipboard.writeText(appUrl)
        copied.value = true
        setTimeout(() => (copied.value = false), 2000)
    } catch {
        copied.value = false
    }
}
</script>

<template>
    <div class="min-h-screen w-full flex items-center justify-center bg-neutral-900 p-6 text-neutral-100">
        <div class="max-w-md w-full rounded-xl border border-neutral-700 bg-neutral-800 p-8 text-center shadow-lg">
            <h1 class="text-2xl font-semibold mb-3">Please open this app in Google Chrome</h1>

            <p class="text-neutral-300 mb-2">
                This app needs cookies to keep you signed in, and the current browser does not send them to our server.
            </p>

            <p class="text-neutral-400 text-sm mb-6">{{ hint }}</p>

            <div class="flex items-center gap-2 rounded-lg bg-neutral-900 border border-neutral-700 p-2 mb-4">
                <span class="flex-1 truncate text-left text-sm text-neutral-300">{{ appUrl }}</span>
                <button
                    type="button"
                    class="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium hover:bg-blue-500 cursor-pointer"
                    @click="copyLink"
                >
                    {{ copied ? 'Copied!' : 'Copy link' }}
                </button>
            </div>

            <a
                href="https://www.google.com/chrome/"
                target="_blank"
                rel="noopener"
                class="text-sm text-blue-400 hover:underline"
            >
                Don't have Chrome? Download it here
            </a>
        </div>
    </div>
</template>