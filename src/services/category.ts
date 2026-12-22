import { filterItems, generateOptionsBatch, type OptionConfig } from "../utils"
import { getOrBuild } from "../utils/processedCache"
import { fetchApiFile } from "./api"
import type {
    Item,
    Filter,
    FilterOption,
    ListQuery,
    ListResult
} from "../types"

/**
 * How one filter gets its options:
 * - `from`: collected from the items (`OptionConfig["type"]`), optionally
 *   followed by `extra` options, and without the ones that fewer than
 *   `minItems` items have (only for props with a single text);
 * - `options`: a fixed list (e.g. yes/no).
 */
export type FilterSpec = { prop: string; name: string; hidden?: boolean } & (
    | {
          from: OptionConfig["type"]
          extra?: FilterOption[]
          minItems?: number
          options?: never
      }
    | { options: FilterOption[]; from?: never; extra?: never; minItems?: never }
)

export const YES_NO: FilterOption[] = [
    { id: "true", name: "Yes" },
    { id: "false", name: "No" }
]

export const yesNo = (prop: string, name: string): FilterSpec => ({
    prop,
    name,
    options: YES_NO
})

interface CategoryConfig {
    /** Cache key; defaults to `file`. */
    key?: string
    /** API file name without `.json`, e.g. "cosmetics". */
    file: string
    filters: FilterSpec[]
    /** Post-process the raw API list once (add derived fields, …). */
    transform?: (items: Item[]) => Item[] | Promise<Item[]>
}

export interface Category {
    query: (query: ListQuery) => Promise<ListResult>
    /** Every item of the category, unfiltered. */
    catalog: () => Promise<Item[]>
}

function withEnoughItems(
    items: Item[],
    { prop, minItems }: FilterSpec,
    options: FilterOption[]
): FilterOption[] {
    if (!minItems) return options
    const counts = new Map<string, number>()
    for (const item of items) {
        const id = String(item[prop])
        counts.set(id, (counts.get(id) ?? 0) + 1)
    }
    return options.filter(({ id }) => (counts.get(String(id)) ?? 0) >= minItems)
}

function buildFilters(items: Item[], specs: FilterSpec[]): Filter[] {
    const dynamic = specs.filter((spec) => spec.from)
    const generated = generateOptionsBatch(
        items,
        dynamic.map((spec) => ({ type: spec.from!, property: spec.prop }))
    )
    return specs.map((spec) => ({
        prop: spec.prop,
        name: spec.name,
        type: "multi-select",
        hidden: spec.hidden,
        options: spec.options ?? [
            ...withEnoughItems(items, spec, generated[dynamic.indexOf(spec)]),
            ...(spec.extra ?? [])
        ]
    }))
}

/**
 * A list page's data source: fetches the API file once, builds its filter
 * options once (memoized for the session) and filters/searches in memory.
 */
export function defineCategory(config: CategoryConfig): Category {
    const key = config.key ?? config.file

    const built = () =>
        getOrBuild(key, async () => {
            const raw = await fetchApiFile<Item[]>(config.file)
            const items = config.transform ? await config.transform(raw) : raw
            return { items, filters: buildFilters(items, config.filters) }
        })

    return {
        async query({ search, filters }) {
            const { items, filters: options } = await built()
            return {
                items: filterItems(items, search, filters),
                filters: options
            }
        },
        async catalog() {
            return (await built()).items
        }
    }
}
