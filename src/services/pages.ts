import { defineCategory, type Category, type FilterSpec } from "./category"
import { attributeName, withAttributes } from "./heroes"
import type { Item } from "../types"

export interface Page {
    path: string
    file: string
    prefix: string
    title: string
    description: string
    group: "Heroes" | "Game" | "Containers" | "Other"
    filters: FilterSpec[]
    tabs?: string
    // Attributes as the heading, with a second row of heroes
    heroTabs?: boolean
    layout?: "grid" | "sets"
    transform?: (items: Item[]) => Item[] | Promise<Item[]>
}

const heroes: FilterSpec = {
    prop: "heroes",
    name: "Hero",
    from: "fromNestedProperty"
}
const attributes: FilterSpec = {
    prop: "attributes",
    name: "Attribute",
    from: "fromNestedProperty",
    hidden: true
}
const rarity: FilterSpec = {
    prop: "rarity",
    name: "Rarity",
    from: "fromNestedSingleProperty"
}
const itemType: FilterSpec = {
    prop: "item_type",
    name: "Type",
    from: "fromProperty"
}
// There are more than 700, most of them in a single item
const commonTypes: FilterSpec = { ...itemType, minItems: 10 }

export const PAGES: Page[] = [
    {
        path: "heroes",
        file: "heroes",
        prefix: "hero-",
        title: "Heroes",
        description: "Every hero and its sets",
        group: "Heroes",
        tabs: "attribute",
        transform: (items) =>
            items.map((hero) => ({
                ...hero,
                attribute: attributeName(hero.attribute)
            })),
        filters: [
            {
                prop: "attribute",
                name: "Attribute",
                from: "fromProperty",
                hidden: true
            }
        ]
    },
    {
        path: "cosmetics",
        file: "cosmetics",
        prefix: "cosmetic-",
        title: "Cosmetics",
        description: "Everything a hero can wear",
        group: "Heroes",
        heroTabs: true,
        filters: [
            heroes,
            attributes,
            { prop: "slot", name: "Slot", from: "fromNestedSingleProperty" },
            commonTypes,
            rarity
        ]
    },
    {
        path: "sets",
        file: "sets",
        prefix: "set-",
        title: "Sets",
        description: "Pieces that go together",
        group: "Heroes",
        layout: "sets",
        heroTabs: true,
        filters: [heroes, attributes, rarity]
    },
    {
        path: "taunts",
        file: "taunts",
        prefix: "taunt-",
        title: "Taunts",
        description: "Animations a hero can do",
        group: "Heroes",
        filters: [heroes, rarity]
    },
    {
        path: "couriers",
        file: "couriers",
        prefix: "courier-",
        title: "Couriers",
        description: "They carry your items",
        group: "Game",
        filters: [rarity]
    },
    {
        path: "wards",
        file: "wards",
        prefix: "ward-",
        title: "Wards",
        description: "Observer and sentry skins",
        group: "Game",
        filters: [rarity]
    },
    {
        path: "terrains",
        file: "terrains",
        prefix: "terrain-",
        title: "Terrains",
        description: "Skins for the whole map",
        group: "Game",
        filters: [rarity]
    },
    {
        path: "effects",
        file: "effects",
        prefix: "effect-",
        title: "Effects",
        description: "Emblems, teleports and more",
        group: "Game",
        filters: [itemType, rarity]
    },
    {
        path: "treasures",
        file: "treasures",
        prefix: "treasure-",
        title: "Treasures",
        description: "Treasures, caches and what's inside",
        group: "Containers",
        transform: (items) => items.filter((item) => !item.autograph),
        filters: [rarity]
    },
    {
        path: "bundles",
        file: "bundles",
        prefix: "bundle-",
        title: "Bundles",
        description: "Packs of items and sets",
        group: "Containers",
        filters: [rarity]
    },
    {
        path: "loading-screens",
        file: "loading_screens",
        prefix: "loading-screen-",
        title: "Loading screens",
        description: "Shown while a match loads",
        group: "Other",
        filters: [rarity]
    },
    {
        path: "hud-skins",
        file: "hud_skins",
        prefix: "hud-skin-",
        title: "HUD skins",
        description: "Skins for the interface",
        group: "Other",
        filters: [rarity]
    },
    {
        path: "announcers",
        file: "announcers",
        prefix: "announcer-",
        title: "Announcers",
        description: "Voices that narrate the match",
        group: "Other",
        filters: [rarity]
    },
    {
        path: "music",
        file: "music",
        prefix: "music-",
        title: "Music",
        description: "Music packs",
        group: "Other",
        filters: [rarity]
    },
    {
        path: "cursor-packs",
        file: "cursor_packs",
        prefix: "cursor-pack-",
        title: "Cursor packs",
        description: "Skins for the mouse cursor",
        group: "Other",
        filters: [rarity]
    }
]

const services = new Map<string, Category>()

export function serviceOf(page: Page): Category {
    let service = services.get(page.path)
    if (!service) {
        service = defineCategory({
            file: page.file,
            filters: page.filters,
            transform: page.heroTabs ? withAttributes : page.transform
        })
        services.set(page.path, service)
    }
    return service
}

export const pageOfId = (id: string): Page | undefined =>
    PAGES.find((page) => id.startsWith(page.prefix))
