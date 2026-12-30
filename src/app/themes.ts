export type ThemeGroupName = "africa" | "americas" | "asia" | "europe" | "oceania" | "other"

/** The tags in countries.json, in the order they are shown in the theme picker. */
export const themeGroups: { name: ThemeGroupName, tags: string[] }[] = [
    {
        name: "africa",
        tags: ["Africa", "Central Africa", "Eastern Africa", "Northern Africa", "Southern Africa", "Western Africa"],
    },
    {
        name: "americas",
        tags: ["North America", "South America", "Caribbean", "Central America"],
    },
    {
        name: "asia",
        tags: ["Asia", "Central Asia", "East Asia", "South Asia", "Southeast Asia", "Western Asia"],
    },
    {
        name: "europe",
        tags: ["Europe", "Eastern Europe", "Northern Europe", "Southern Europe", "Western Europe"],
    },
    {
        name: "oceania",
        tags: ["Oceania", "Pacific Islands"],
    },
    {
        name: "other",
        tags: ["Island", "Microstate"],
    },
]
