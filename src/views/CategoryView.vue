<template>
    <BaseItemListView
        v-if="page"
        :key="page.path"
        :query="serviceOf(page).query"
        :title="`${page.title} · Dota 2 items`"
        :label="page.heroTabs || page.tabs ? page.title : undefined"
        :layout="page.layout"
    >
        <template
            v-if="page.heroTabs"
            #heading="{ view }"
        >
            <HeroTabs
                :view="view"
                :service="serviceOf(page)"
            />
        </template>
        <template
            v-else-if="page.tabs"
            #heading="{ view }"
        >
            <TypeTabs
                :view="view"
                :service="serviceOf(page)"
                :prop="page.tabs"
            />
        </template>
    </BaseItemListView>
</template>

<script setup lang="ts">
import { computed } from "vue"
import { useRoute } from "vue-router"
import BaseItemListView from "../components/BaseItemListView.vue"
import HeroTabs from "../components/HeroTabs.vue"
import TypeTabs from "../components/TypeTabs.vue"
import { PAGES, serviceOf } from "../services/pages"

const route = useRoute()
const page = computed(() => PAGES.find((p) => p.path === route.meta.page))
</script>
