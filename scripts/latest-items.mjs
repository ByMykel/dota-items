// Builds the files the home page reads, from the date each item was created:
//   public/updates/index.json        the months, with how many items of each type
//   public/updates/<yyyy-mm>.json    the items of one month
//
// npm run latest-items                    last 12 months
// npm run latest-items -- --months <n>
// npm run latest-items -- --repo <path>   dota-api clone (default ../dota-api)
import fs from "node:fs"
import path from "node:path"

const OUT_DIR = new URL("../public/updates/", import.meta.url)

// API file → label shown on the page, in display order
const FILES = {
    treasures: "Treasures",
    sets: "Sets",
    cosmetics: "Cosmetics",
    couriers: "Couriers",
    wards: "Wards",
    taunts: "Taunts",
    loading_screens: "Loading screens",
    hud_skins: "HUD skins",
    announcers: "Announcers",
    music: "Music",
    cursor_packs: "Cursor packs",
    terrains: "Terrains",
    effects: "Effects",
    bundles: "Bundles"
}

const args = process.argv.slice(2)
const arg = (name) => {
    const i = args.indexOf(`--${name}`)
    return i >= 0 ? args[i + 1] : undefined
}
const repo = path.resolve(arg("repo") ?? "../dota-api")
const months = Number(arg("months")) || 12

const card = ({ id, name, image, rarity, item_type, slot, heroes, items }) => ({
    id,
    name,
    image,
    rarity,
    item_type,
    slot,
    heroes,
    // The card only shows how many pieces a set has
    items: items?.map((item) => item.id)
})

const byMonth = new Map()
for (const [type, label] of Object.entries(FILES)) {
    const file = path.join(repo, `public/api/en/${type}.json`)
    for (const item of JSON.parse(fs.readFileSync(file, "utf8"))) {
        const month = item.created_at?.slice(0, 7)
        if (!month || item.autograph) continue
        if (!byMonth.has(month)) byMonth.set(month, new Map())
        const groups = byMonth.get(month)
        if (!groups.has(type)) groups.set(type, { type, label, items: [] })
        groups.get(type).items.push(card(item))
    }
}

fs.rmSync(OUT_DIR, { recursive: true, force: true })
fs.mkdirSync(OUT_DIR, { recursive: true })

const save = (name, data) =>
    fs.writeFileSync(new URL(name, OUT_DIR), JSON.stringify(data))

const index = [...byMonth.keys()]
    .sort()
    .reverse()
    .slice(0, months)
    .map((month) => {
        const groups = [...byMonth.get(month).values()]
        save(`${month}.json`, { month, groups })
        const counts = groups.map(({ type, label, items }) => ({
            type,
            label,
            count: items.length
        }))
        console.log(
            month,
            counts.map((g) => `${g.count} ${g.label.toLowerCase()}`).join(", ")
        )
        return { month, counts }
    })
save("index.json", index)
