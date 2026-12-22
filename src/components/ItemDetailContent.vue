<template>
    <div>
        <div
            :class="
                layout === 'page'
                    ? 'grid items-start gap-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]'
                    : ''
            "
        >
            <!-- Image -->
            <div
                class="relative grid aspect-4/3 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center rounded-xl bg-card p-[8%]"
                :class="{ 'lg:sticky lg:top-[73px]': layout === 'page' }"
            >
                <template v-if="selected.image">
                    <ImageSpinner v-if="imageLoading" />
                    <img
                        :key="selected.id"
                        class="object-contain"
                        :class="[
                            isSvg(selected.image) ? 'size-44' : 'size-full',
                            { 'opacity-0': imageLoading }
                        ]"
                        :src="selected.image"
                        :alt="selected.name"
                        @load="imageLoading = false"
                        @error="imageLoading = false"
                    >
                </template>
            </div>

            <!-- Info -->
            <div
                :class="
                    layout === 'page'
                        ? 'px-2 pb-6 pt-5 lg:px-7 lg:pt-2'
                        : 'px-1 pt-6'
                "
            >
                <h1
                    class="m-0 font-medium leading-[1.05] tracking-[-0.03em]"
                    :class="layout === 'page' ? 'text-4xl' : 'text-[30px]'"
                >
                    {{ selected.name }}
                </h1>
                <p
                    class="mt-2 flex flex-wrap items-center text-[15px] text-mute"
                >
                    <template v-if="hero">
                        {{ hero.summary }}
                    </template>
                    <template v-else-if="raw.rarity">
                        <span
                            class="mr-[7px] inline-block size-[7px] rounded-full"
                            :style="{ background: raw.rarity.color }"
                        />
                        {{ raw.rarity.name }}
                    </template>
                </p>

                <!-- eslint-disable vue/no-v-html -->
                <p
                    v-if="description"
                    class="mt-5 max-w-[48ch] text-sm leading-[1.55] text-body [&_i]:text-mute"
                    v-html="description"
                />
                <!--eslint-enable-->

                <!-- Specs -->
                <div
                    v-if="specs.length"
                    class="mt-8 border-t border-line"
                >
                    <div
                        v-for="row of specs"
                        :key="row.label"
                        class="flex justify-between gap-4 border-b border-line py-2.5"
                    >
                        <span class="shrink-0 text-mute">{{ row.label }}</span>
                        <a
                            v-if="row.link"
                            :href="row.link"
                            class="text-right underline decoration-line underline-offset-[3px] hover:decoration-ink"
                        >{{ row.value }}</a>
                        <span
                            v-else
                            class="text-right"
                        >{{ row.value }}</span>
                    </div>
                </div>

                <!-- Marketplaces -->
                <div
                    v-if="markets.length"
                    class="mt-8"
                >
                    <h4 class="mb-2.5 text-[13px] font-normal text-mute">
                        View on
                    </h4>
                    <div class="flex flex-wrap gap-2">
                        <a
                            v-for="market in markets"
                            :key="market.name"
                            :href="market.url"
                            target="_blank"
                            rel="noopener"
                            class="flex h-10 flex-auto items-center gap-1.5 whitespace-nowrap rounded-full bg-card pl-2 pr-3 text-[13px] font-medium transition-colors hover:bg-press"
                        >
                            <img
                                v-if="market.icon"
                                :src="market.icon"
                                alt=""
                                class="size-5 shrink-0 object-contain"
                            >
                            <span
                                v-else
                                class="grid size-6 place-items-center rounded-full bg-press text-xs"
                            >{{ market.name[0] }}</span>
                            {{ market.name }}
                        </a>
                    </div>
                </div>

                <DebugPanel
                    :selected="selected"
                    :raw-item-data="raw"
                />

                <HeroDetails
                    v-if="hero && layout === 'panel'"
                    :hero="hero"
                    class="mt-8"
                />

                <!-- Related (panel: inside the column, as rows) -->
                <div
                    v-if="layout === 'panel'"
                    class="mt-8 flex flex-col gap-8"
                >
                    <ItemDetailList
                        v-for="list in relatedLists"
                        :key="list.title"
                        v-bind="list"
                    />
                </div>
            </div>
        </div>

        <!-- Related (page: full width below, as a card grid) -->
        <div
            v-if="layout === 'page'"
            class="mt-10 flex flex-col gap-10"
        >
            <HeroDetails
                v-if="hero"
                :hero="hero"
                wide
            />
            <ItemDetailList
                v-for="list in relatedLists"
                :key="list.title"
                v-bind="list"
                variant="grid"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue"
import ItemDetailList from "./ItemDetailList.vue"
import ImageSpinner from "./ImageSpinner.vue"
import HeroDetails from "./HeroDetails.vue"
import DebugPanel from "./DebugPanel.vue"
import steamIcon from "../assets/markets/steam.png"
import skinportIcon from "../assets/markets/skinport.png"
import liquipediaIcon from "../assets/markets/liquipedia.png"
import { attributeName, heroesOf, isHero } from "../services/heroes"
import type { Item, ItemDetail, Ref } from "../types"
import { isSvg } from "../utils/isSvg"

const props = withDefaults(
    defineProps<{
        selected: ItemDetail
        raw: Item
        layout?: "panel" | "page"
    }>(),
    { layout: "panel" }
)

const imageLoading = ref(true)
watch(
    () => props.selected.image,
    () => (imageLoading.value = true)
)

const raw = computed(() => props.raw)

const hero = computed(() => (isHero(props.raw) ? props.raw : null))
const isSet = computed(() => props.selected.id.startsWith("set-"))

// The markets only have a search by name. Liquipedia has a page for most items, with the
// English name and underscores instead of spaces
const markets = computed(() => {
    const liquipedia = {
        name: "Liquipedia",
        icon: liquipediaIcon,
        url: `https://liquipedia.net/dota2/${encodeURIComponent(raw.value.name.replace(/ /g, "_"))}`
    }
    if (hero.value || raw.value.marketable === false) return [liquipedia]
    const name = encodeURIComponent(
        raw.value.market_hash_name ?? raw.value.name
    )
    return [
        {
            name: "Steam",
            icon: steamIcon,
            url: `https://steamcommunity.com/market/search?appid=570&q=${name}`
        },
        {
            name: "Skinport",
            icon: skinportIcon,
            url: `https://skinport.com/dota2/market?search=${name}`
        },
        liquipedia
    ]
})

// Related items; the panel shows them as rows, the page as a card grid.
const relatedLists = computed(() => {
    const s = props.selected
    return [
        { title: hero.value ? "Sets" : "Part of", items: s.sets, limit: 12 },
        {
            title: isSet.value ? "Pieces" : "Contains",
            items: s.contains,
            limit: 12,
            showAllUpTo: 40
        },
        { title: "Rare drops", items: s.contains_rare, limit: 12 },
        { title: "Found in", items: s.treasures, limit: 8 }
    ]
})

const description = computed(() => (props.selected.description ?? "").trim())

const yesNo = (value?: boolean) =>
    value === undefined ? null : value ? "Yes" : "No"

// Specifications built from the raw item data.
const specs = computed(() => {
    const r = raw.value
    const rows: { label: string; value: string; link?: string }[] = []
    const add = (label: string, value: unknown, link?: string) => {
        if (value != null && value !== "")
            rows.push({ label, value: String(value), link })
    }

    if (hero.value) {
        const h = hero.value
        add("Attribute", attributeName(h.attribute))
        add("Attack", h.attack_type === "melee" ? "Melee" : "Ranged")
        add("Complexity", `${h.complexity} of 3`)
        add("Cosmetics", h.cosmetics, `#/cosmetics?heroes=${h.id}`)
        return rows
    }
    const heroes = heroesOf(r)
    if (heroes.length === 1)
        add("Hero", heroes[0].name, `#/item/${heroes[0].id}`)
    else add("Heroes", heroes.map((hero) => hero.name).join(", "))
    add("Slot", (r.slot as Ref | undefined)?.name)
    add("Type", r.item_type)
    add("Styles", ((r.styles as string[] | undefined) ?? []).join(", "))
    add("Marketable", yesNo(r.marketable))
    add("Created", r.created_at)
    add("Def index", r.def_index)
    return rows
})
</script>
