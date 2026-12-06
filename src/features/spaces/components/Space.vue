<script setup>
import SpaceMenu from './SpaceMenu.vue';

const {space} = defineProps({
    space:{
        type: Object,
        required: true,
    }
})
</script>

<template>
    <div class="flex items-center gap-2 min-w-0">
        <div
            class="w-5 h-5 rounded flex items-center justify-center text-[10px] !font-bold text-white shrink-0"
            :style="{ backgroundColor: space.color || '#6b7280' }"
        >
            {{ space.name.charAt(0).toUpperCase() }}
        </div>
        <div class="text-sm !font-medium truncate flex-1">{{ space.name }}</div>

        <!-- .stop: klik na meni ne bira čvor -->
        <div class="opacity-0 group-hover:opacity-100 flex items-center" @click.stop>
            <SpaceMenu :space="space" />
        </div>
    </div>
</template>