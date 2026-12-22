import { fetchApiFile } from "./api"
import type { Item, Ref } from "../types"

export interface Ability extends Ref {
    description: string
    image: string
    scepter: string | null
    shard: string | null
    is_innate: boolean
    is_ultimate: boolean
    granted_by: "scepter" | "shard" | null
    cooldowns: number[]
    mana_costs: number[]
    values: { name: string; value: string }[]
}

interface Growth {
    base: number
    gain: number
}

export interface HeroStats {
    strength: Growth
    agility: Growth
    intelligence: Growth
    health: number
    health_regen: number
    mana: number
    mana_regen: number
    damage_min: number
    damage_max: number
    armor: number
    magic_resistance: number
    attack_rate: number
    attack_range: number
    projectile_speed: number
    movement_speed: number
    turn_rate: number
    vision_day: number
    vision_night: number
}

export interface Hero extends Item {
    summary: string
    lore: string
    attribute: string
    attack_type: string
    complexity: number
    roles: (Ref & { level: number })[]
    stats: HeroStats
    abilities: Ability[]
    talents: { level: number; options: string[] }[]
    cosmetics: number
    render: string
}

export const isHero = (item: Item): item is Hero => item.id.startsWith("hero-")

export const ATTRIBUTES: Ref[] = [
    { id: "strength", name: "Strength" },
    { id: "agility", name: "Agility" },
    { id: "intelligence", name: "Intelligence" },
    { id: "universal", name: "Universal" }
]

export const attributeName = (id: unknown) =>
    ATTRIBUTES.find((attribute) => attribute.id === id)?.name ?? ""

export const getHeroes = () => fetchApiFile<Hero[]>("heroes")

export const heroesOf = (item: Item): Ref[] =>
    (item.heroes as Ref[] | undefined) ?? []

export async function withAttributes(items: Item[]): Promise<Item[]> {
    const heroes = await getHeroes()
    const attributes = new Map(heroes.map((h) => [h.id, h.attribute]))
    return items.map((item) => ({
        ...item,
        attributes: [
            ...new Set(heroesOf(item).map((h) => attributes.get(h.id)))
        ].map((id) => ({ id, name: attributeName(id) }))
    }))
}
