<script setup>
import { ref } from 'vue'
import Card from 'primevue/card'
import Button from 'primevue/button'
import Message from 'primevue/message'
import InputText from 'primevue/inputtext'
import InputGroup from 'primevue/inputgroup'
import { ExclamationTriangleIcon, ClipboardDocumentIcon, CheckIcon } from '@heroicons/vue/24/outline'

const appUrl = window.location.href.split('#')[0]
const copied = ref(false)

const ua = navigator.userAgent
const isChrome = /Chrome\//.test(ua) && !/Edg\/|OPR\/|Brave/.test(ua) && !!window.chrome

// dodatni savet zavisno od pregledača
const hint = isChrome
    ? 'It looks like you are using Chrome in Incognito mode or with third-party cookies blocked. Open the app in a regular Chrome window.'
    : 'Your browser blocks cookies between different sites (for example Safari or Brave), so you cannot sign in from it.'

const copyLink = async () => {
    try {
        await navigator.clipboard.writeText(appUrl)
        copied.value = true
        setTimeout(() => (copied.value = false), 2000)
    } catch(e) {
        console.log(e)
        copied.value = false
    }
}
</script>

<template>
    <div class="min-h-screen flex items-center justify-center p-4" translate="no">
        <Card class="w-full max-w-md">
            <template #title>
                <div class="flex items-center gap-2">
                    <ExclamationTriangleIcon class="size-6 text-yellow-400 shrink-0" />
                    Please open this app in Google Chrome
                </div>
            </template>

            <template #subtitle>
                This app needs cookies to keep you signed in, and the current browser does not send them to our server.
            </template>

            <template #content>
                <div class="flex flex-col gap-4">
                    <Message severity="warn" size="small">{{ hint }}</Message>

                    <div class="flex flex-col gap-2">
                        <label for="app-url">App link</label>
                        <InputGroup>
                            <InputText id="app-url" :model-value="appUrl" readonly fluid />
                            <Button
                                :label="copied ? 'Copied!' : 'Copy'"
                                :severity="copied ? 'success' : undefined"
                                @click="copyLink"
                            >
                                <template #icon>
                                    <CheckIcon v-if="copied" class="size-4" />
                                    <ClipboardDocumentIcon v-else class="size-4" />
                                </template>
                            </Button>
                        </InputGroup>
                    </div>
                </div>
            </template>
        </Card>
    </div>
</template>
