import {type ReactNode, useSyncExternalStore} from "react";

export type Language = "en" | "sv" | "fr"

interface Messages {
    mapAlt: string
    sourceCode: string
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
        correct: country => <>{country}, nice!</>,
        incorrect: (answer, country) => <>Not {answer}, but {country}!</>,
        playAgain: "Again!",
        startOver: "Finished! Start over?",
        score: (score, total) => <>You've answered <strong>{score} out of {total}</strong> correctly!</>,
    },
    sv: {
        mapAlt: "En karta med ett område markerat i grönt",
        sourceCode: "Källkod",
        correct: country => <>{country}, snyggt!</>,
        incorrect: (answer, country) => <>Inte {answer}, utan {country}!</>,
        playAgain: "Igen!",
        startOver: "Klart! Börja om?",
        score: (score, total) => <>Du har svarat rätt på <strong>{score} av {total}</strong>!</>,
    },
    fr: {
        mapAlt: "Une carte avec une région colorée en vert",
        sourceCode: "Code source",
        correct: country => <>{country}, bravo{"\u00a0"}!</>,
        incorrect: (answer, country) => <>{answer}{"\u00a0"}? Non, {country}{"\u00a0"}!</>,
        playAgain: "Encore\u00a0!",
        startOver: "Terminé\u00a0! Recommencer\u00a0?",
        score: (score, total) => <>Bonnes réponses{"\u00a0"}: <strong>{score} sur {total}</strong></>,
    },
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
