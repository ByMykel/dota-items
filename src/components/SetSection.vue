<template>
    <section
        class="grid border-t border-line lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"
    >
        <div class="px-4 pb-3 pt-6 sm:px-7 lg:pb-6">
            <RouterLink
                :to="{ name: 'item', params: { id: set.id } }"
                class="text-[17px] decoration-1 underline-offset-[3px] hover:underline"
            >
                {{ set.name }}
            </RouterLink>
            <p
                class="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[13px] text-mute"
            >
                <template v-if="set.rarity">
                    <span
                        class="size-1.5 rounded-full"
                        :style="{ background: set.rarity.color }"
                    />
                    {{ set.rarity.name }}
                    <span class="text-soft">·</span>
                </template>
                {{ heroes }}
            </p>
        </div>
        <div class="grid grid-cols-2 content-start gap-2 p-2 md:grid-cols-3">
            <ItemCard
                v-for="item in items"
                :key="item.id"
                :item="item"
            />
        </div>
    </section>
</template>

<script setup lang="ts">
import { computed, shallowRef, watchEffect } from "vue"
import { RouterLink } from "vue-router"
import ItemCard from "./ItemCard.vue"
import { lookupItems } from "../services/ItemLookupService"
import { heroesOf } from "../services/heroes"
import type { Item, RelatedItem } from "../types"

const props = defineProps<{
    set: Item
}>()

const heroes = computed(() =>
    heroesOf(props.set)
        .map((hero) => hero.name)
        .join(", ")
)

const refs = computed(
    () => (props.set.items as RelatedItem[] | undefined) ?? []
)

// Starts with the refs (name and image), then swaps in the full items
const items = shallowRef<Item[]>([])
watchEffect(() => {
    const list = refs.value
    items.value = list as Item[]
    lookupItems(list).then((full) => {
        if (refs.value === list) items.value = full
    })
})
</script>
