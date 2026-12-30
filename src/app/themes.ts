export type ThemeGroupName = "africa" | "americas" | "asia" | "europe" | "oceania" | "other"

/** The tags in countries.json by where they are shown in the theme picker: continents first, then the smaller regions. */
export const themeGroups: { name: ThemeGroupName, continents: string[], regions: string[] }[] = [
    {
        name: "africa",
        continents: ["Africa"],
        regions: ["Central Africa", "Eastern Africa", "Northern Africa", "Southern Africa", "Western Africa"],
    },
    {
        name: "americas",
        continents: ["North America", "South America"],
        regions: ["Caribbean", "Central America"],
    },
    {
        name: "asia",
        continents: ["Asia"],
        regions: ["Central Asia", "East Asia", "South Asia", "Southeast Asia", "Western Asia"],
    },
    {
        name: "europe",
        continents: ["Europe"],
        regions: ["Eastern Europe", "Northern Europe", "Southern Europe", "Western Europe"],
    },
    {
        name: "oceania",
        continents: ["Oceania"],
        regions: ["Pacific Islands"],
    },
    {
        name: "other",
        continents: [],
        regions: ["Island", "Microstate"],
    },
]
