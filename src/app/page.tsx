'use client'

import buildInfo from "./build.json"
import countries from "./countries.json"
import {type Language, messages, tagNames, useLanguage} from "./i18n"
import {themeGroups} from "./themes"
import {useEffect, useState} from "react";

const buildDate = new Date(buildInfo.buildTime).toLocaleDateString("sv-SE")
const buildDateTime = new Date(buildInfo.buildTime).toLocaleString("sv-SE")

interface Country {
    name: string // In English, also identifies the country
    names: Record<Exclude<Language, "en">, string>
    svg: string
    tags: string[]
}

interface AnsweredQuestion {
    question: Question
    answer: Country
}

interface Question {
    country: Country
    options: Country[]
}

type History = AnsweredQuestion[]

const countryCountByTag = new Map<string, number>()
for (const tag of countries.flatMap(it => it.tags)) {
    countryCountByTag.set(tag, (countryCountByTag.get(tag) ?? 0) + 1)
}

function getCountryName(country: Country, language: Language): string {
    return language === "en" ? country.name : country.names[language]
}

function getTagName(tag: string, language: Language): string {
    return language === "en" ? tag : tagNames[tag][language]
}

/** Chooses among the countries that haven't been guessed correctly yet. There must be at least one. */
function chooseRandomCountry(countries: Country[], history: History): Country {
    const guessedCountries = new Set(
        history
            .filter(it => it.answer.name === it.question.country.name)
            .map(it => it.answer.name)
    )
    const remainingCountries = countries.filter(it => !guessedCountries.has(it.name))
    return remainingCountries[Math.floor(Math.random() * remainingCountries.length)]
}

function shuffle<T>(array: T[]) {
    for (let i = 0; i < array.length - 1; i += 1) {
        const j = i + Math.floor(Math.random() * (array.length - i))
        const temp = array[i]
        array[i] = array[j]
        array[j] = temp
    }
}

/** Both the country and the other options are chosen among the given countries. There must be at least 6. */
function createRandomQuestion(countries: Country[], history: History): Question {
    const country = chooseRandomCountry(countries, history)
    const tag = country.tags[Math.floor(Math.random() * country.tags.length)]
    const options = [country]
    const candidates = countries.filter(it => it.tags.includes(tag))
    while (candidates.length < 6) {
        const candidate = countries[Math.floor(Math.random() * countries.length)]
        if (candidates.some(it => it.name === candidate.name)) {
            continue
        }
        candidates.push(candidate)
    }
    while (options.length < 4) {
        let option = candidates[Math.floor(Math.random() * candidates.length)];
        if (options.some(it => it.name === option.name)) {
            continue
        }
        options.push(option)
    }
    shuffle(options);

    return {country, options}
}

export default function Home() {
    const language = useLanguage()
    const [theme, setTheme] = useState("") // A tag, or empty for all countries

    useEffect(() => {
        if (language) {
            document.documentElement.lang = language
        }
    }, [language])

    // The language and the random question differ between visitors, so the game can't be prerendered.
    return language && (
        <>
            <ThemePicker language={language} theme={theme} onChange={setTheme}/>
            {/* The key starts a new game when the theme changes */}
            <Game
                key={theme}
                language={language}
                countries={theme ? countries.filter(it => it.tags.includes(theme)) : countries}
            />
        </>
    )
}

function ThemePicker({language, theme, onChange}: {
    language: Language
    theme: string
    onChange: (theme: string) => void
}) {
    const text = messages[language]
    const getThemes = (tags: string[]) => tags
        .map(tag => ({tag, count: countryCountByTag.get(tag), name: getTagName(tag, language)}))
        .sort((a, b) => a.name.localeCompare(b.name, language))

    return (
        <div className="theme-picker">
            {/* Invisible on top of the label, since a select is as wide as its widest option */}
            <select
                aria-label={text.theme}
                value={theme}
                onChange={event => onChange(event.target.value)}
            >
                <option value="">{text.allCountries} ({countries.length})</option>
                {themeGroups.map(group => (
                    <optgroup key={group.name} label={text.themeGroups[group.name]}>
                        {[...getThemes(group.continents), ...getThemes(group.regions)].map(({tag, count, name}) => (
                            <option key={tag} value={tag}>{name} ({count})</option>
                        ))}
                    </optgroup>
                ))}
            </select>
            <span className="theme-label" aria-hidden="true">
                {theme ? getTagName(theme, language) : text.allCountries}
            </span>
        </div>
    )
}

function Game({language, countries}: {language: Language, countries: Country[]}) {
    const text = messages[language]
    const [history, setHistory] = useState<History>([])
    const [question, setQuestion] = useState(() => createRandomQuestion(countries, history))
    const [score, setScore] = useState(0)
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)
    const [answer, setAnswer] = useState<Country>()
    const {country, options} = question
    const finished = score === countries.length // Every country is guessed correctly at most once
    const correctCountryName = <span className="correct-country-name">{getCountryName(country, language)}</span>

    const submitAnswer = (answer: Country) => {
        setHistory(it => [...it, {question, answer}])
        setAnswer(answer)
        setTotal(it => it + 1)
        if (answer === country) {
            setScore(it => it + 1)
        }
    }

    const onNewGameClick = function () {
        const nextHistory = finished ? [] : history
        const nextQuestion = createRandomQuestion(countries, nextHistory);
        if (finished) {
            setHistory(nextHistory)
            setScore(0)
            setTotal(0)
        }
        setQuestion(nextQuestion)
        setAnswer(undefined)
        setLoading(nextQuestion.country.name !== question.country.name)
    }

    return (
        <div className="root">
            <a className="github-link" href="https://github.com/simonolander/jorden">
                <img src="/github-logo.svg" alt={text.sourceCode}/>
            </a>
            <div className="container">
                <img
                    className={`map ${loading ? 'loading' : ''}`}
                    onLoad={() => setLoading(false)}
                    src={country.svg}
                    alt={text.mapAlt}
                />
                <div className="options">
                    {answer
                        ? (
                            <>
                                {
                                    answer === country
                                        ? (
                                            <p className="success-message">
                                                {text.correct(correctCountryName)}
                                            </p>
                                        )
                                        : (
                                            <p className="error-message">
                                                {text.incorrect(getCountryName(answer, language), correctCountryName)}
                                            </p>
                                        )
                                }
                                <button className={`new-game ${finished ? 'finished' : ''}`} onClick={() => onNewGameClick()} autoFocus>{finished ? text.startOver : text.playAgain}</button>
                                <p className="score">{text.score(score, total)}</p>
                            </>
                        )
                        : (
                            options.map((option, i) => (
                                <button key={i} onClick={() => submitAnswer(option)}>{getCountryName(option, language)}</button>
                            ))
                        )
                    }
                </div>
                <div className="build-info">
                    <p className="commit"><a href="https://github.com/simonolander/jorden">{buildInfo.version}</a></p>
                    <p title={buildDateTime}>{buildDate}</p>
                </div>
            </div>
        </div>
  )
}
