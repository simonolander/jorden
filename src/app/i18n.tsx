import {type ReactNode, useSyncExternalStore} from "react";
import type {ThemeGroupName} from "./themes"

export type Language = "en" | "sv" | "fr"

interface Messages {
    mapAlt: string
    sourceCode: string
    theme: string
    allCountries: string
    themeGroups: Record<ThemeGroupName, string>
    correct: (country: ReactNode) => ReactNode
    incorrect: (answer: ReactNode, country: ReactNode) => ReactNode
    playAgain: string
    startOver: string
    score: (score: number, total: number) => ReactNode
}

// Country names are inserted without articles, so phrase the messages to work without them.
// French puts a non-breaking space (\u00a0) before colons, exclamation and question marks.
export const messages: Record<Language, Messages> = {
    en: {
        mapAlt: "A map with a region highlighted in green",
        sourceCode: "Source code",
        theme: "Theme",
        allCountries: "All countries",
        themeGroups: {
            africa: "Africa",
            americas: "Americas",
            asia: "Asia",
            europe: "Europe",
            oceania: "Oceania",
            other: "Other",
        },
        correct: country => <>{country}, nice!</>,
        incorrect: (answer, country) => <>Not {answer}, but {country}!</>,
        playAgain: "Again!",
        startOver: "Finished! Start over?",
        score: (score, total) => <>You've answered <strong>{score} out of {total}</strong> correctly!</>,
    },
    sv: {
        mapAlt: "En karta med ett område markerat i grönt",
        sourceCode: "Källkod",
        theme: "Tema",
        allCountries: "Alla länder",
        themeGroups: {
            africa: "Afrika",
            americas: "Amerika",
            asia: "Asien",
            europe: "Europa",
            oceania: "Oceanien",
            other: "Övrigt",
        },
        correct: country => <>{country}, snyggt!</>,
        incorrect: (answer, country) => <>Inte {answer}, utan {country}!</>,
        playAgain: "Igen!",
        startOver: "Klart! Börja om?",
        score: (score, total) => <>Du har svarat rätt på <strong>{score} av {total}</strong>!</>,
    },
    fr: {
        mapAlt: "Une carte avec une région colorée en vert",
        sourceCode: "Code source",
        theme: "Thème",
        allCountries: "Tous les pays",
        themeGroups: {
            africa: "Afrique",
            americas: "Amériques",
            asia: "Asie",
            europe: "Europe",
            oceania: "Océanie",
            other: "Autres",
        },
        correct: country => <>{country}, bravo{"\u00a0"}!</>,
        incorrect: (answer, country) => <>{answer}{"\u00a0"}? Non, {country}{"\u00a0"}!</>,
        playAgain: "Encore\u00a0!",
        startOver: "Terminé\u00a0! Recommencer\u00a0?",
        score: (score, total) => <>Bonnes réponses{"\u00a0"}: <strong>{score} sur {total}</strong></>,
    },
}

// The tags in countries.json are in English, so only the other languages are listed here.
export const tagNames: Record<string, Record<Exclude<Language, "en">, string>> = {
    "Africa": {sv: "Afrika", fr: "Afrique"},
    "Asia": {sv: "Asien", fr: "Asie"},
    "Caribbean": {sv: "Karibien", fr: "Caraïbes"},
    "Central Africa": {sv: "Centralafrika", fr: "Afrique centrale"},
    "Central America": {sv: "Centralamerika", fr: "Amérique centrale"},
    "Central Asia": {sv: "Centralasien", fr: "Asie centrale"},
    "East Asia": {sv: "Östasien", fr: "Asie de l'Est"},
    "Eastern Africa": {sv: "Östafrika", fr: "Afrique de l'Est"},
    "Eastern Europe": {sv: "Östeuropa", fr: "Europe de l'Est"},
    "Europe": {sv: "Europa", fr: "Europe"},
    "Island": {sv: "Öar", fr: "Îles"},
    "Microstate": {sv: "Mikrostater", fr: "Micro-États"},
    "North America": {sv: "Nordamerika", fr: "Amérique du Nord"},
    "Northern Africa": {sv: "Nordafrika", fr: "Afrique du Nord"},
    "Northern Europe": {sv: "Nordeuropa", fr: "Europe du Nord"},
    "Oceania": {sv: "Oceanien", fr: "Océanie"},
    "Pacific Islands": {sv: "Stillahavsöarna", fr: "Îles du Pacifique"},
    "South America": {sv: "Sydamerika", fr: "Amérique du Sud"},
    "South Asia": {sv: "Sydasien", fr: "Asie du Sud"},
    "Southeast Asia": {sv: "Sydostasien", fr: "Asie du Sud-Est"},
    "Southern Africa": {sv: "Södra Afrika", fr: "Afrique australe"},
    "Southern Europe": {sv: "Sydeuropa", fr: "Europe du Sud"},
    "Western Africa": {sv: "Västafrika", fr: "Afrique de l'Ouest"},
    "Western Asia": {sv: "Västasien", fr: "Asie de l'Ouest"},
    "Western Europe": {sv: "Västeuropa", fr: "Europe de l'Ouest"},
}

/** The first of the user's preferred languages that is supported, otherwise English. */
function getLanguage(): Language {
    for (const locale of navigator.languages) {
        const language = locale.split("-")[0].toLowerCase()
        if (Object.hasOwn(messages, language)) {
            return language as Language
        }
    }
    return "en"
}

function subscribe(onChange: () => void) {
    window.addEventListener("languagechange", onChange)
    return () => window.removeEventListener("languagechange", onChange)
}

/** The user's language, or undefined when prerendering, since it's only known in the browser. */
export function useLanguage(): Language | undefined {
    return useSyncExternalStore(subscribe, getLanguage, () => undefined)
}
