<template>
    <div class="flex flex-col gap-10">
        <HeroStats
            :hero="hero"
            :wide="wide"
        />

        <section>
            <h4 :class="heading">
                Abilities
            </h4>
            <div
                class="grid gap-2"
                :class="{ 'md:grid-cols-2': wide }"
            >
                <article
                    v-for="ability in hero.abilities"
                    :key="ability.id"
                    class="flex flex-col rounded-xl bg-card p-4"
                >
                    <div class="flex items-center gap-3">
                        <img
                            :src="ability.image"
                            alt=""
                            loading="lazy"
                            class="size-12 rounded-md"
                        >
                        <div>
                            <h5 class="font-medium">
                                {{ ability.name }}
                            </h5>
                            <p
                                v-if="tag(ability)"
                                class="text-[13px] text-mute"
                            >
                                {{ tag(ability) }}
                            </p>
                        </div>
                    </div>
                    <p class="mt-3 whitespace-pre-line text-sm text-body">
                        {{ ability.description }}
                    </p>
                    <dl
                        v-if="numbers(ability).length"
                        class="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[13px]"
                    >
                        <template
                            v-for="row in numbers(ability)"
                            :key="row.name"
                        >
                            <dt class="text-mute">
                                {{ row.name }}
                            </dt>
                            <dd class="text-right">
                                {{ row.value }}
                            </dd>
                        </template>
                    </dl>
                    <div
                        v-for="upgrade in upgrades(ability)"
                        :key="upgrade.name"
                        class="mt-3 border-t border-line pt-3 text-[13px]"
                    >
                        <span class="font-medium">{{ upgrade.name }}</span>
                        <p class="mt-1 whitespace-pre-line text-body">
                            {{ upgrade.text }}
                        </p>
                    </div>
                </article>
            </div>
        </section>

        <div
            class="grid gap-10"
            :class="{ 'lg:grid-cols-2 lg:gap-7': wide }"
        >
            <section>
                <h4 :class="heading">
                    Talents
                </h4>
                <div class="border-t border-line">
                    <div
                        v-for="talent in talents"
                        :key="talent.level"
                        class="grid grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-line py-2.5"
                    >
                        <span class="text-right">{{ talent.options[1] }}</span>
                        <span class="w-6 text-center text-mute">{{
                            talent.level
                        }}</span>
                        <span>{{ talent.options[0] }}</span>
                    </div>
                </div>
            </section>

            <section>
                <h4 :class="heading">
                    Lore
                </h4>
                <p
                    class="max-w-[75ch] whitespace-pre-line text-sm leading-[1.55] text-body"
                >
                    {{ hero.lore }}
                </p>
            </section>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from "vue"
import HeroStats from "./HeroStats.vue"
import type { Ability, Hero } from "../services/heroes"

const props = defineProps<{
    hero: Hero
    wide?: boolean
}>()

const heading = "mb-2.5 text-[13px] font-normal text-mute"

const tag = (ability: Ability) => {
    if (ability.is_innate) return "Innate"
    if (ability.granted_by === "scepter") return "From Aghanim's Scepter"
    if (ability.granted_by === "shard") return "From Aghanim's Shard"
    return ability.is_ultimate ? "Ultimate" : ""
}

// The game writes them in capitals
const sentenceCase = (text: string) =>
    text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()

const perLevel = (values: number[]) => [...new Set(values)].join("/")

const numbers = (ability: Ability) => {
    const rows = ability.values.map(({ name, value }) => ({
        name: sentenceCase(name),
        value
    }))
    if (ability.cooldowns.length)
        rows.push({ name: "Cooldown", value: perLevel(ability.cooldowns) })
    if (ability.mana_costs.length)
        rows.push({ name: "Mana cost", value: perLevel(ability.mana_costs) })
    return rows
}

const upgrades = (ability: Ability) =>
    [
        { name: "Aghanim's Scepter", text: ability.scepter },
        { name: "Aghanim's Shard", text: ability.shard }
    ].filter((upgrade) => upgrade.text)

// Level 25 on top, like in the game
const talents = computed(() => [...props.hero.talents].reverse())
</script>
