/** Selected values per filter prop, e.g. `{ weapon: ["weapon_ak47"] }`. */
export type FilterValues = Record<string, string[]>

export interface FilterOption {
    id: string | null
    name: string
}

export interface Filter {
    prop: string
    name: string
    type: "multi-select"
    options: FilterOption[]
    // Set by tabs only, not shown in the panel or as a chip
    hidden?: boolean
}

export interface ListQuery {
    search: string
    filters: FilterValues
}

export interface ListResult {
    items: Item[]
    filters: Filter[]
}

export type QueryFunction = (query: ListQuery) => Promise<ListResult>

export interface Ref {
    id: string
    name: string
}

export interface Rarity extends Ref {
    color: string
}

/** Reference shown in a list. Images and rarity are missing on some. */
export interface RelatedItem extends Ref {
    image?: string | null
    rarity?: Rarity | null
}

/**
 * An item from dota-api. The API returns many item shapes (heroes, cosmetics,
 * sets, …); the fields the UI reads are typed here. Anything else stays
 * `unknown` and must be narrowed before use, the generic filter code reads
 * arbitrary props by name.
 */
export interface Item {
    id: string
    name: string
    description?: string | null
    image?: string | null
    rarity?: Rarity | null
    item_type?: string | null
    created_at?: string | null
    marketable?: boolean
    market_hash_name?: string | null
    // Only on treasures signed by a caster or player
    autograph?: { name: string; treasure: Ref | null } | null
    def_index?: string | number | null
    original?: { item_name?: string; image_inventory?: string | null } | null
    [key: string]: unknown
}

/** What the detail view renders, built from an Item. */
export interface ItemDetail {
    id: string
    name: string
    description: string
    sets: RelatedItem[]
    treasures: RelatedItem[]
    contains: RelatedItem[]
    contains_rare: RelatedItem[]
    image: string
    image_inventory: string
}
