<template>
    <div
        class="grid gap-2"
        :class="{ 'md:grid-cols-2 xl:grid-cols-3': wide }"
    >
        <section :class="card">
            <h4 :class="heading">
                Attributes at level 1
            </h4>
            <div class="flex flex-col gap-2.5">
                <div
                    v-for="row in attributes"
                    :key="row.id"
                    class="flex items-center gap-2.5"
                >
                    <img
                        :src="`${ICONS}/icons/hero_${row.id}.png`"
                        alt=""
                        class="size-6"
                    >
                    <span class="flex-1">
                        {{ row.name }}
                        <span
                            v-if="row.id === hero.attribute"
                            class="text-mute"
                        >· main</span>
                    </span>
                    <span class="font-medium">{{ row.base }}</span>
                    <span class="w-20 text-right text-mute">+{{ row.gain }} / level</span>
                </div>
            </div>
            <div class="mt-4 flex flex-col gap-1.5">
                <div
                    v-for="bar in bars"
                    :key="bar.name"
                    class="flex justify-between rounded-md px-2.5 py-1.5 text-white"
                    :class="bar.color"
                >
                    <span>{{ bar.name }}</span>
                    <span>
                        <span class="font-medium">{{ bar.value }}</span>
                        +{{ bar.regen }} / s
                    </span>
                </div>
            </div>
        </section>

        <section :class="card">
            <h4 :class="heading">
                Roles
            </h4>
            <div class="grid grid-cols-2 gap-x-5 gap-y-4 sm:grid-cols-3">
                <div
                    v-for="role in hero.roles"
                    :key="role.id"
                    role="img"
                    :aria-label="`${role.name}: ${role.level} of ${MAX_ROLE_LEVEL}`"
                >
                    <span :class="{ 'text-mute': !role.level }">{{
                        role.name
                    }}</span>
                    <div class="mt-1.5 flex gap-0.5">
                        <span
                            v-for="level in MAX_ROLE_LEVEL"
                            :key="level"
                            class="h-1 flex-1 rounded-full"
                            :class="level <= role.level ? 'bg-ink' : 'bg-line'"
                        />
                    </div>
                </div>
            </div>
        </section>

        <section :class="[card, { 'md:col-span-2 xl:col-span-1': wide }]">
            <h4 :class="heading">
                Stats at level 1
            </h4>
            <div class="flex flex-col gap-2">
                <div
                    v-for="row in stats"
                    :key="row.name"
                    class="flex items-center gap-2.5"
                >
                    <img
                        :src="`${ICONS}/heroes/stats/icon_${row.icon}.png`"
                        alt=""
                        class="size-5 object-contain invert dark:invert-0"
                    >
                    <span class="flex-1 text-mute">{{ row.name }}</span>
                    <span class="text-right">{{ row.value }}</span>
                </div>
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { ATTRIBUTES, type Hero } from "../services/heroes"

const ICONS =
    "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react"
const MAX_ROLE_LEVEL = 3

const props = defineProps<{
    hero: Hero
    wide?: boolean
}>()

const card = "rounded-xl bg-card p-4"
const heading = "mb-4 text-[13px] font-normal text-mute"

const attributes = computed(() => {
    const { strength, agility, intelligence } = props.hero.stats
    return [strength, agility, intelligence].map((growth, index) => ({
        ...ATTRIBUTES[index],
        ...growth
    }))
})

const bars = computed(() => {
    const s = props.hero.stats
    return [
        {
            name: "Health",
            value: s.health,
            regen: s.health_regen,
            color: "bg-green-700"
        },
        {
            name: "Mana",
            value: s.mana,
            regen: s.mana_regen,
            color: "bg-blue-700"
        }
    ]
})

const stats = computed(() => {
    const s = props.hero.stats
    // Only for Universal heroes the data leaves out the attribute bonus
    const bonus =
        props.hero.attribute === "universal" ? " + attribute bonus" : ""
    const damage = `${s.damage_min}–${s.damage_max}${bonus}`
    const vision = `${s.vision_day} day, ${s.vision_night} night`
    const rows = [
        { icon: "damage", name: "Damage", value: damage },
        {
            icon: "attack_time",
            name: "Time between attacks",
            value: `${s.attack_rate} s`
        },
        { icon: "attack_range", name: "Attack range", value: s.attack_range },
        {
            icon: "projectile_speed",
            name: "Projectile speed",
            value: s.projectile_speed
        },
        { icon: "armor", name: "Armor", value: s.armor },
        {
            icon: "magic_resist",
            name: "Magic resistance",
            value: `${s.magic_resistance}%`
        },
        {
            icon: "movement_speed",
            name: "Movement speed",
            value: s.movement_speed
        },
        { icon: "turn_rate", name: "Turn rate", value: s.turn_rate },
        { icon: "vision", name: "Vision", value: vision }
    ]
    // Melee heroes have a projectile speed too, but it isn't used
    return props.hero.attack_type === "melee"
        ? rows.filter((row) => row.icon !== "projectile_speed")
        : rows
})
</script>
