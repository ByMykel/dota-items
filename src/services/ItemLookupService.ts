import { apiUrl, fetchApiFile } from "./api"
import { heroesOf, isHero } from "./heroes"
import { pageOfId } from "./pages"
import type { Item, ItemDetail, RelatedItem } from "../types"

export function apiFileUrl(id: string): string | null {
    const page = pageOfId(id)
    return page ? apiUrl(page.file) : null
}

const indexes = new Map<string, Promise<Map<string, Item>>>()

function loadIndex(file: string): Promise<Map<string, Item>> {
    let index = indexes.get(file)
    if (!index) {
        index = fetchApiFile<Item[]>(file).then(
            (list) => new Map(list.map((item) => [item.id, item]))
        )
        index.catch(() => indexes.delete(file))
        indexes.set(file, index)
    }
    return index
}

// Full items for a list of refs, so they can be shown as normal cards
export async function lookupItems(refs: RelatedItem[]): Promise<Item[]> {
    return Promise.all(
        refs.map(async (ref) => {
            const page = pageOfId(ref.id)
            const index = page ? await loadIndex(page.file) : null
            return index?.get(ref.id) ?? (ref as Item)
        })
    )
}

interface ItemLookup {
    selected: ItemDetail
    raw: Item
}

export async function lookupItem(id: string): Promise<ItemLookup | null> {
    const page = pageOfId(id)
    if (!page) return null
    const item = (await loadIndex(page.file)).get(id)
    if (!item) return null
    return { raw: item, selected: await toDetail(item) }
}

const refs = (list: unknown): RelatedItem[] =>
    Array.isArray(list) ? (list as RelatedItem[]) : []

async function setsOfHero(id: string): Promise<RelatedItem[]> {
    const sets = await loadIndex("sets")
    return [...sets.values()].filter((set) =>
        heroesOf(set).some((hero) => hero.id === id)
    ) as RelatedItem[]
}

async function toDetail(item: Item): Promise<ItemDetail> {
    return {
        id: item.id,
        name: item.name,
        description: (item.description ?? "").replace(/\n/g, "<br>"),
        sets: isHero(item) ? await setsOfHero(item.id) : refs(item.sets),
        treasures: refs(item.treasures),
        contains: refs(item.items ?? item.contains),
        contains_rare: refs(item.contains_rare),
        image: (isHero(item) ? item.render : item.image) ?? "",
        image_inventory: item.original?.image_inventory ?? ""
    }
}
