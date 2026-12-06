<script setup>
import { FolderIcon } from '@heroicons/vue/24/solid';
import FolderMenu from './FolderMenu.vue';

const {folder} = defineProps({
    folder:{
        type: Object,
        required: true,
    }
})
</script>

<template>
    <div class="flex items-center justify-between gap-2 min-w-0">
        <div class="flex items-center gap-2 min-w-0">
            <FolderIcon class="w-4 h-4 stroke-2 shrink-0 text-gray-400" />
            <span class="text-sm truncate flex-1">{{ folder.name }}</span>
        </div>

        <div class="opacity-0 group-hover:opacity-100 flex items-center" @click.stop>
            <FolderMenu :folder="folder" />
        </div>
    </div>
</template>