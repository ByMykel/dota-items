<template>
    <div
        class="flex flex-wrap gap-x-[18px] gap-y-0.5 text-[clamp(22px,2.3vw,32px)] leading-tight tracking-tight"
    >
        <button
            v-for="tab in attributeTabs"
            :key="tab.id"
            type="button"
            class="transition-colors"
            :class="
                tab.id === activeAttribute
                    ? 'text-ink'
                    : 'text-soft hover:text-dim'
            "
            @click="select(tab.id)"
        >
            {{ tab.name
            }}<sup
                class="relative top-[-0.2em] ml-[3px] align-super text-[11px] tracking-normal text-mute"
            >{{ tab.count }}</sup>
        </button>
    </div>

    <div
        v-if="activeAttribute"
        class="mt-[18px] flex flex-wrap gap-x-4 gap-y-1 text-[15px] tracking-[-0.01em]"
    >
        <button
            type="button"
            :class="!activeHero ? 'text-ink' : 'text-soft hover:text-dim'"
            @click="select(activeAttribute)"
        >
            All
        </button>
        <button
            v-for="tab in heroTabs"
            :key="tab.id"
            type="button"
            :class="
                tab.id === activeHero ? 'text-ink' : 'text-soft hover:text-dim'
            "
            @click="select(activeAttribute, tab.id)"
        >
            {{ tab.name
            }}<sup
                class="relative top-[-0.2em] ml-[3px] align-super text-[10px] text-mute"
            >{{ tab.count }}</sup>
        </button>
    </div>
</template>

<script setup lang="ts">
import { computed, shallowRef } from "vue"
import type { ItemListView } from "../composables/useItemListView"
import type { Category } from "../services/category"
import { ATTRIBUTES, getHeroes, heroesOf, type Hero } from "../services/heroes"
import type { Item, Ref } from "../types"

const props = defineProps<{
    view: Pick<ItemListView, "filtersValues" | "replaceFilters">
    service: Category
}>()

const catalog = shallowRef<Item[]>([])
props.service.catalog().then((items) => (catalog.value = items))
const heroes = shallowRef<Hero[]>([])
getHeroes().then((list) => (heroes.value = list))

const attributesOf = (item: Item) =>
    (item.attributes as Ref[] | undefined) ?? []

const attributeTabs = computed(() => [
    { id: "", name: "All", count: catalog.value.length },
    ...ATTRIBUTES.map(({ id, name }) => ({
        id,
        name,
        count: catalog.value.filter((item) =>
            attributesOf(item).some((attribute) => attribute.id === id)
        ).length
    }))
])

const heroCounts = computed(() => {
    const counts = new Map<string, number>()
    for (const item of catalog.value) {
        for (const { id } of heroesOf(item))
            counts.set(id, (counts.get(id) ?? 0) + 1)
    }
    return counts
})

const heroTabs = computed(() =>
    heroes.value
        .filter((hero) => hero.attribute === activeAttribute.value)
        .map(({ id, name }) => ({
            id,
            name,
            count: heroCounts.value.get(id) ?? 0
        }))
        .sort((a, b) => a.name.localeCompare(b.name))
)

const single = (prop: string) => {
    const values = props.view.filtersValues.value[prop] ?? []
    return values.length === 1 ? values[0] : ""
}
const activeHero = computed(() => single("heroes"))
// Links from a hero page only have the hero
const activeAttribute = computed(
    () =>
        single("attributes") ||
        (heroes.value.find((hero) => hero.id === activeHero.value)?.attribute ??
            "")
)

const select = (attribute: string, hero = "") =>
    props.view.replaceFilters({
        attributes: attribute ? [attribute] : [],
        heroes: hero ? [hero] : []
    })
</script>
