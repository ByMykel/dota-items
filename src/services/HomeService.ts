import { filterItems, shuffleArrayWithSeed } from "../utils/index"
import { getOrBuild } from "../utils/processedCache"
import { fetchApiFile } from "./api"
import { pageOfId } from "./pages"
import type { Item, Filter, ListQuery, ListResult } from "../types"

// Autographed treasures are left out, like in the treasures page
async function build() {
    const all = await fetchApiFile<Record<string, Item>>("all")

    const items = Object.values(all)
        .filter((item) => pageOfId(item.id) && !item.autograph)
        .map((item): Item => ({
            ...item,
            image_domain: imageDomain(item.image)
        }))
    const domains = [
        ...new Set(items.map((item) => String(item.image_domain)))
    ].sort()
    const filters: Filter[] = [
        {
            prop: "marketable",
            name: "Marketable",
            type: "multi-select",
            options: [
                { id: "true", name: "Yes" },
                { id: "false", name: "No" }
            ]
        },
        {
            prop: "image_domain",
            name: "Image domain",
            type: "multi-select",
            options: domains.map((domain) => ({ id: domain, name: domain }))
        }
    ]
    return { items, filters }
}

function imageDomain(image?: string | null): string {
    if (!image) return "unknown"
    try {
        return new URL(image, location.href).hostname
    } catch {
        return "unknown"
    }
}

async function query({ search, filters }: ListQuery): Promise<ListResult> {
    const built = await getOrBuild("home", build)
    if (search || Object.keys(filters).length) {
        return {
            items: filterItems(built.items, search, filters),
            filters: built.filters
        }
    }
    // Nothing typed yet: a daily shuffle. Copy first, the shuffle mutates
    // and built.items is the shared cached array.
    const today = new Date().toISOString().slice(0, 10)
    return {
        items: shuffleArrayWithSeed([...built.items], today),
        filters: built.filters
    }
}

export default { query }
