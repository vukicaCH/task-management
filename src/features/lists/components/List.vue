<script setup>
import { ListBulletIcon } from '@heroicons/vue/24/solid';
import { useSpaceStore } from '@/stores/spaceStore';
import ListMenu from './ListMenu.vue';

const {list} = defineProps({
    list:{
        type: Object,
        required: true,
    },
})

const spaceStore = useSpaceStore();

</script>

<template>
    <div class="flex items-center justify-between gap-2 min-w-0">
        <div class="flex items-center gap-2 min-w-0">
            <ListBulletIcon class="w-4 h-4 stroke-2 shrink-0 text-gray-400" />
            <span class="text-sm truncate flex-1">{{ list.name }}</span>
        </div>

        <div class="opacity-0 group-hover:opacity-100 flex items-center" @click.stop>
            <ListMenu :list="list" />
        </div>
    </div>
</template>