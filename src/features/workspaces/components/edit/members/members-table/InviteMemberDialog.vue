<script setup>
import { ref, computed, watch } from 'vue'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Button from 'primevue/button'
import { UserIcon, ShieldCheckIcon, ChevronDownIcon } from '@heroicons/vue/24/outline'
import { useWorkspaceStore } from '@/stores/workspaceStore'

const visible = defineModel('visible', { type: Boolean, default: false })

const workspaceStore = useWorkspaceStore()

const emailsInput = ref('')
const role = ref('member')
const sending = ref(false)
const errors = ref([]) // [{ email, message }]

const allRoles = [
    {
        value: 'member',
        label: 'Member',
        description: 'Can access all public items in your Workspace.',
        icon: UserIcon
    },
    {
        value: 'admin',
        label: 'Admin',
        description: 'Can manage members and Workspace settings.',
        icon: ShieldCheckIcon
    }
]

// admin sme da poziva samo member-e (isto pravilo kao na serveru)
const roleOptions = computed(() =>
    workspaceStore.currentWorkspace?.role === 'owner'
        ? allRoles
        : allRoles.filter((r) => r.value === 'member')
)

const selectedRole = computed(() => allRoles.find((r) => r.value === role.value))

// "a@x.com, b@x.com c@x.com" -> ['a@x.com', 'b@x.com', 'c@x.com'], bez duplikata
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const emails = computed(() => [
    ...new Set(
        emailsInput.value
            .split(/[\s,;]+/)
            .map((e) => e.trim().toLowerCase())
            .filter(Boolean)
    )
])

const invalidEmails = computed(() => emails.value.filter((e) => !EMAIL_RE.test(e)))

const canSend = computed(
    () => emails.value.length > 0 && invalidEmails.value.length === 0 && !sending.value
)

const sendLabel = computed(() =>
    emails.value.length > 1 ? `Send ${emails.value.length} invites` : 'Send invite'
)

// svako otvaranje kreće od praznog formulara
watch(visible, (open) => {
    if (open) {
        emailsInput.value = ''
        role.value = 'member'
        errors.value = []
    }
})

const send = async () => {
    if (!canSend.value) return

    sending.value = true
    errors.value = []

    const workspaceId = workspaceStore.currentWorkspace.id
    const list = emails.value

    // backend prima jedan email po zahtevu
    const results = await Promise.allSettled(
        list.map((email) => workspaceStore.inviteMember(workspaceId, email, role.value))
    )

    const failed = results
        .map((r, i) => ({ r, email: list[i] }))
        .filter(({ r }) => r.status === 'rejected')
        .map(({ r, email }) => ({
            email,
            message: r.reason?.response?.data?.message ?? 'Could not invite.'
        }))

    sending.value = false

    if (!failed.length) {
        visible.value = false
        return
    }

    // u polju ostaju samo neuspešni, da se mogu ispraviti i poslati ponovo
    errors.value = failed
    emailsInput.value = failed.map((f) => f.email).join(', ')
}
</script>

<template>
    <Dialog
        v-model:visible="visible"
        modal
        header="Invite people"
        :draggable="false"
        :style="{ width: '34rem', maxWidth: '95vw' }"
    >
        <div class="flex flex-col gap-5">
            <!-- Email -->
            <div class="flex flex-col gap-1.5">
                <label for="invite-emails" class="text-sm !font-medium">Email</label>
                <InputText
                    id="invite-emails"
                    v-model="emailsInput"
                    placeholder="Enter email, comma or space separated"
                    :invalid="invalidEmails.length > 0"
                    autofocus
                    fluid
                    @keyup.enter="send"
                />
                <small v-if="invalidEmails.length" class="text-red-500">
                    Invalid: {{ invalidEmails.join(', ') }}
                </small>
            </div>

            <!-- Invite as -->
            <div class="flex flex-col gap-1.5">
                <span class="text-sm !font-medium">Invite as</span>

                <Select
                    v-model="role"
                    :options="roleOptions"
                    option-label="label"
                    option-value="value"
                    :pt="{
                        root: { class: '!border-0 !shadow-none !bg-transparent !w-fit' },
                        label: { class: '!p-0' },
                        dropdown: { class: '!hidden' }
                    }"
                >
                    <template #value>
                        <div class="flex items-center gap-3 cursor-pointer">
                            <div class="w-11 h-11 rounded-lg bg-gray-700 flex items-center justify-center shrink-0">
                                <component :is="selectedRole.icon" class="w-5 h-5 stroke-2" />
                            </div>
                            <div class="flex flex-col">
                                <span class="flex items-center gap-1 !font-medium">
                                    {{ selectedRole.label }}
                                    <ChevronDownIcon class="w-3.5 h-3.5 stroke-2" />
                                </span>
                                <span class="text-xs text-gray-400">{{ selectedRole.description }}</span>
                            </div>
                        </div>
                    </template>

                    <template #option="{ option }">
                        <div class="flex items-center gap-3">
                            <component :is="option.icon" class="w-4 h-4 stroke-2 shrink-0" />
                            <div class="flex flex-col">
                                <span class="text-sm !font-medium">{{ option.label }}</span>
                                <span class="text-xs text-gray-400">{{ option.description }}</span>
                            </div>
                        </div>
                    </template>
                </Select>
            </div>

            <!-- greške sa servera, po email-u -->
            <ul v-if="errors.length" class="flex flex-col gap-1">
                <li v-for="err in errors" :key="err.email" class="text-sm text-red-500">
                    {{ err.email }}: {{ err.message }}
                </li>
            </ul>
        </div>

        <template #footer>
            <Button label="Cancel" severity="secondary" text @click="visible = false" />
            <Button :label="sendLabel" :disabled="!canSend" :loading="sending" @click="send" />
        </template>
    </Dialog>
</template>