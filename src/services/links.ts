export const quickLinks = [
    { name: "Latest", path: "/" },
    { name: "Heroes", path: "/heroes" },
    { name: "Cosmetics", path: "/cosmetics" },
    { name: "Sets", path: "/sets" },
    { name: "Treasures", path: "/treasures" }
]

export const sites = [
    {
        name: "Counter-Strike Items",
        game: "Counter-Strike 2",
        url: "https://bymykel.com/counter-strike-items/",
        icon: "https://bymykel.com/counter-strike-items/favicon.svg",
        current: false
    },
    {
        name: "Team Fortress Items",
        game: "Team Fortress 2",
        url: "https://bymykel.com/team-fortress-items/",
        icon: "https://bymykel.com/team-fortress-items/favicon.svg",
        current: false
    },
    {
        name: "Dota Items",
        game: "Dota 2",
        url: "https://bymykel.com/dota-items/",
        icon: `${import.meta.env.BASE_URL}favicon.svg`,
        current: true
    }
]

export const currentSite = sites.find((site) => site.current) ?? sites[0]
