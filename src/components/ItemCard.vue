<template>
    <RouterLink
        :to="{ name: 'item', params: { id: item.id } }"
        class="group relative flex flex-col overflow-hidden rounded-xl bg-card px-4 pt-4 aspect-[1/1.02] transition-colors duration-200 hover:bg-card-hover focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-ink"
    >
        <h3 class="truncate text-[13px] font-medium">
            {{ item.name }}
        </h3>
        <p class="mt-0.5 truncate text-xs text-mute">
            <template
                v-for="(part, index) in subParts"
                :key="index"
            >
                <span
                    v-if="index > 0"
                    class="mx-[5px] text-soft"
                >·</span>{{ part }}
            </template>
        </p>

        <div
            class="relative grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center px-[10%] pb-[14%] pt-[8%]"
        >
            <template v-if="item.image">
                <ImageSpinner v-if="isLoading" />
                <img
                    class="object-contain transition-opacity duration-300"
                    :class="[
                        isSvg(item.image) ? 'size-44' : 'size-full',
                        { 'opacity-0': isLoading }
                    ]"
                    :src="item.image"
                    :alt="item.name"
                    loading="lazy"
                    @load="isLoading = false"
                    @error="isLoading = false"
                >
            </template>
        </div>

        <span
            v-if="tag"
            class="absolute bottom-3 right-3.5 text-xs text-mute transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0"
        >
            {{ tag }}
        </span>
        <div
            class="absolute bottom-3 left-4 right-4 flex justify-between text-xs text-mute opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
            <span>{{ footer }}</span>
            <span class="flex items-center gap-1 text-ink">View<ArrowRightIcon class="size-3.5" /></span>
        </div>
    </RouterLink>
</template>

<script setup lang="ts">
import { computed, ref } from "vue"
import { RouterLink } from "vue-router"
import { ArrowRightIcon } from "@heroicons/vue/20/solid"
import { useDebug } from "../composables/useDebug"
import ImageSpinner from "./ImageSpinner.vue"
import type { Item, Ref } from "../types"
import { attributeName, heroesOf } from "../services/heroes"
import { isSvg } from "../utils/isSvg"

const props = defineProps<{
    item: Item
}>()

const { isDebugMode } = useDebug()

const isLoading = ref(true)

const subParts = computed(() => {
    const { rarity, slot, item_type: type, attribute, items } = props.item
    if (typeof attribute === "string")
        return [attributeName(attribute) || attribute]
    const parts: string[] = []
    if (rarity) parts.push(rarity.name)
    if (slot) parts.push((slot as Ref).name)
    else if (Array.isArray(items)) parts.push(`${items.length} pieces`)
    else if (type) parts.push(type)
    return parts
})

const tag = computed(() =>
    // Debug: image comes from the GitHub fallback, not Valve's CDN
    isDebugMode.value && props.item.image?.includes("githubusercontent")
        ? "GitHub image"
        : ""
)

const footer = computed(() => {
    if (typeof props.item.cosmetics === "number")
        return `${props.item.cosmetics} cosmetics`
    const heroes = heroesOf(props.item)
    if (heroes.length > 2) return `${heroes.length} heroes`
    return heroes.map((hero) => hero.name).join(", ")
})
</script>
