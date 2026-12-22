import type { Item } from "../types"

/*
 * The newest items, grouped by the month they were created. Prepared by
 * scripts/latest-items.mjs into public/updates/ (small files, so the home page
 * doesn't need the big API files):
 *   index.json        every month, newest first
 *   <yyyy-mm>.json    the items of one month
 */

export interface UpdateSummary {
    month: string
    counts: { type: string; label: string; count: number }[]
}

export interface UpdateGroup {
    type: string
    label: string
    items: Item[]
}

export interface GameUpdate extends Omit<UpdateSummary, "counts"> {
    groups: UpdateGroup[]
}

const base = `${import.meta.env.BASE_URL}updates/`
const requests = new Map<string, Promise<unknown>>()

function load<T>(file: string): Promise<T> {
    let request = requests.get(file)
    if (!request) {
        request = fetch(base + file).then((res) => {
            if (!res.ok) throw new Error(`${res.status} ${file}`)
            return res.json()
        })
        request.catch(() => requests.delete(file))
        requests.set(file, request)
    }
    return request as Promise<T>
}

export const getUpdateIndex = () => load<UpdateSummary[]>("index.json")

export const getUpdate = (month: string) => load<GameUpdate>(`${month}.json`)
