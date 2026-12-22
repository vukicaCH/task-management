<script setup>
import { computed } from 'vue'
import { useSpaceStore } from '@/stores/spaceStore'
import SidebarTree from '@/layout/sidebar/SidebarTree.vue'

const spaceStore = useSpaceStore()

const customNodes = computed(() =>
    spaceStore.spaces
        .map((space) => ({
            key: `space-${space.id}`,
            type: 'space',
            data: space,
            leaf: false
        }))
)
</script>

<template>
    <SidebarTree :custom-nodes="customNodes"/>  
</template>