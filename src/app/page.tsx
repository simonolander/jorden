'use client'

import buildInfo from "./build.json"
import countries from "./countries.json"
import {type Language, messages, useLanguage} from "./i18n"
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

function getCountryName(country: Country, language: Language): string {
    return language === "en" ? country.name : country.names[language]
}

/** Chooses among the countries that haven't been guessed correctly yet. There must be at least one. */
function chooseRandomCountry(history: History): Country {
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

function createRandomQuestion(history: History): Question {
    const country = chooseRandomCountry(history)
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

    useEffect(() => {
        if (language) {
            document.documentElement.lang = language
        }
    }, [language])

    // The language and the random question differ between visitors, so the game can't be prerendered.
    return language && <Game language={language}/>
}

function Game({language}: {language: Language}) {
    const text = messages[language]
    const [history, setHistory] = useState<History>([])
    const [question, setQuestion] = useState(() => createRandomQuestion(history))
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
        const nextQuestion = createRandomQuestion(nextHistory);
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
                                <button className="new-game" onClick={() => onNewGameClick()} autoFocus>{finished ? text.startOver : text.playAgain}</button>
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
