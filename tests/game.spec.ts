import {expect, type Page, test} from "@playwright/test";
import countries from "../src/app/countries.json";
import {tagNames} from "../src/app/i18n";

const nameBySvg = new Map(countries.map(it => [it.svg, it.name]));

const map = (page: Page) => page.locator("img.map");
const options = (page: Page) => page.locator(".options button");
const themePicker = (page: Page) => page.locator(".theme-picker select");

async function currentCountry(page: Page): Promise<string> {
    const src = await map(page).getAttribute("src");
    const name = nameBySvg.get(src!);
    expect(name, `no country has the map ${src}`).toBeDefined();
    return name!;
}

async function answer(page: Page, correctly: boolean): Promise<{country: string, guess: string}> {
    await expect(options(page)).toHaveCount(4);
    const country = await currentCountry(page);
    const names = await options(page).allTextContents();
    expect(new Set(names).size).toBe(4);
    expect(names).toContain(country);
    const guess = correctly ? country : names.find(it => it !== country)!;
    await page.getByRole("button", {name: guess, exact: true}).click();
    return {country, guess};
}

let errors: string[];

test.beforeEach(async ({page}) => {
    errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
        if (message.type() === "error") errors.push(message.text());
    });

    await page.goto("/");
    // The loading class is removed by React, so this also waits for the page to become interactive.
    await expect(map(page)).not.toHaveClass(/loading/);
});

test.afterEach(() => {
    expect(errors).toEqual([]);
});

test("shows a map that has loaded", async ({page}) => {
    await expect(map(page)).toHaveAttribute("alt", "A map with a region highlighted in green");
    await expect(page).toHaveTitle("Jorden");
    await expect(map(page)).toBeVisible();
    expect(await map(page).evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("applies the stylesheet", async ({page}) => {
    await expect(page.locator(".github-link")).toHaveCSS("position", "absolute");
});

test("a correct answer scores a point", async ({page}) => {
    const {country} = await answer(page, true);
    await expect(page.locator(".success-message")).toHaveText(`${country}, nice!`);
    await expect(page.locator(".score")).toContainText("1 out of 1");
});

test("a wrong answer reveals the country and scores nothing", async ({page}) => {
    const {country, guess} = await answer(page, false);
    await expect(page.locator(".error-message")).toHaveText(`Not ${guess}, but ${country}!`);
    await expect(page.locator(".score")).toContainText("0 out of 1");
});

test("keeps score over many rounds", async ({page}) => {
    let score = 0;
    for (let round = 1; round <= 30; round++) {
        const correctly = round % 3 !== 0;
        await answer(page, correctly);
        if (correctly) score++;
        await expect(page.locator(".score")).toContainText(`${score} out of ${round}`);

        const again = page.getByRole("button", {name: "Again!"});
        await expect(again).toBeFocused();
        await again.click();
        await expect(map(page)).not.toHaveClass(/loading/);
    }
});

/**
 * Plays inside the page, since clicking through every country from the outside is slow.
 * Answers the first question wrong and the rest correctly, until the button no longer says "Again!".
 * Returns the maps in the order they were shown.
 */
async function playUntilFinished(page: Page): Promise<string[]> {
    return page.evaluate(async ({names, maxRounds}) => {
        const buttons = () => [...document.querySelectorAll<HTMLButtonElement>(".options button")];
        const render = () => new Promise(resolve => setTimeout(resolve));
        const shown: string[] = [];
        while (shown.length < maxRounds) {
            const svg = document.querySelector("img.map")!.getAttribute("src")!;
            const correctly = shown.length > 0;
            shown.push(svg);
            buttons().find(it => (it.textContent === names[svg]) === correctly)!.click();
            await render();
            const [again] = buttons();
            if (again.textContent !== "Again!") break;
            again.click();
            await render();
        }
        return shown;
    }, {names: Object.fromEntries(nameBySvg), maxRounds: countries.length + 10});
}

test("shows every country until it's guessed correctly, and can then start over", async ({page}) => {
    const shown = await playUntilFinished(page);

    // The first country was answered wrong, so it's shown once more. The others are shown only once.
    expect(shown).toHaveLength(countries.length + 1);
    expect(new Set(shown).size).toBe(countries.length);
    expect(shown.slice(1)).toContain(shown[0]);
    await expect(page.locator(".score")).toContainText(`${countries.length} out of ${countries.length + 1}`);

    await page.getByRole("button", {name: "Finished! Start over?"}).click();
    await answer(page, true);
    await expect(page.locator(".score")).toContainText("1 out of 1");
    await expect(page.getByRole("button", {name: "Again!"})).toBeVisible();
});

test("a theme only asks about its own countries, and keeps going after starting over", async ({page}) => {
    const theme = "Microstate";
    const names = countries.filter(it => it.tags.includes(theme)).map(it => it.name);
    await page.getByRole("combobox", {name: "Theme"}).selectOption(theme);

    const shown = new Set<string>();
    for (let round = 1; round <= names.length; round++) {
        await expect(options(page)).toHaveCount(4);
        expect(names).toEqual(expect.arrayContaining(await options(page).allTextContents()));
        shown.add((await answer(page, true)).country);
        await expect(page.locator(".score")).toContainText(`${round} out of ${round}`);
        if (round < names.length) {
            const again = page.getByRole("button", {name: "Again!"});
            await expect(again).not.toHaveClass(/finished/);
            await again.click();
        }
    }
    expect([...shown].sort()).toEqual([...names].sort());

    const startOver = page.getByRole("button", {name: "Finished! Start over?"});
    // The button may appear under the mouse, which would give it the hover color.
    await page.mouse.move(0, 0);
    await expect(startOver).toHaveCSS("background-color", "rgb(39, 174, 96)");
    await startOver.click();
    await expect(themePicker(page)).toHaveValue(theme);
    await expect(options(page)).toHaveCount(4);
    expect(names).toEqual(expect.arrayContaining(await options(page).allTextContents()));
    await answer(page, true);
    await expect(page.locator(".score")).toContainText("1 out of 1");
});

test("changing theme starts a new game", async ({page}) => {
    await expect(themePicker(page)).toHaveValue("");
    await answer(page, true);
    await expect(page.locator(".score")).toContainText("1 out of 1");

    await themePicker(page).selectOption("Africa");
    await answer(page, false);
    await expect(page.locator(".score")).toContainText("0 out of 1");

    await themePicker(page).selectOption("");
    await answer(page, true);
    await expect(page.locator(".score")).toContainText("1 out of 1");
});

test("the theme picker is only as wide as the chosen theme, and shows no count", async ({page}) => {
    const label = page.locator(".theme-label");
    await expect(label).toHaveText("All countries");
    await themePicker(page).selectOption("Southeast Asia");
    await expect(label).toHaveText("Southeast Asia");
    const wide = (await themePicker(page).boundingBox())!.width;
    await themePicker(page).selectOption("Asia");
    await expect(label).toHaveText("Asia");
    expect((await themePicker(page).boundingBox())!.width).toBeLessThan(wide);
});

test("the themes are grouped by continent with their number of countries", async ({page}) => {
    const themes = await themePicker(page).locator("option").allTextContents();
    expect(themes[0]).toBe(`All countries (${countries.length})`);
    expect(themes).toHaveLength(1 + new Set(countries.flatMap(it => it.tags)).size);
    expect(themes).toContain(`Africa (${countries.filter(it => it.tags.includes("Africa")).length})`);

    const groups = themePicker(page).locator("optgroup");
    expect(await groups.evaluateAll(all => all.map(it => (it as HTMLOptGroupElement).label)))
        .toEqual(["Africa", "Americas", "Asia", "Europe", "Oceania", "Other"]);
    // Continents first, then regions, both in alphabetical order
    const americas = await groups.nth(1).locator("option").evaluateAll(all => all.map(it => (it as HTMLOptionElement).value));
    expect(americas).toEqual(["North America", "South America", "Caribbean", "Central America"]);
});

const translations = [
    {
        locale: "sv-SE",
        lang: "sv",
        theme: "Tema",
        allCountries: "Alla länder",
        groups: ["Afrika", "Amerika", "Asien", "Europa", "Oceanien", "Övrigt"],
        alt: "En karta med ett område markerat i grönt",
        correct: (country: string) => `${country}, snyggt!`,
        incorrect: (guess: string, country: string) => `Inte ${guess}, utan ${country}!`,
        score: "1 av 2",
        again: "Igen!",
    },
    {
        locale: "fr-CA",
        lang: "fr",
        theme: "Thème",
        allCountries: "Tous les pays",
        groups: ["Afrique", "Amériques", "Asie", "Europe", "Océanie", "Autres"],
        alt: "Une carte avec une région colorée en vert",
        correct: (country: string) => `${country}, bravo !`,
        incorrect: (guess: string, country: string) => `${guess} ? Non, ${country} !`,
        score: "1 sur 2",
        again: "Encore !",
    },
] as const;

for (const {locale, lang, theme, allCountries, groups, alt, correct, incorrect, score, again} of translations) {
    test.describe(locale, () => {
        test.use({locale});

        test("the game is translated", async ({page}) => {
            const translate = (name: string) => countries.find(it => it.name === name)!.names[lang];
            await expect(page.locator("html")).toHaveAttribute("lang", lang);
            await expect(map(page)).toHaveAttribute("alt", alt);

            const picker = page.getByRole("combobox", {name: theme});
            await expect(picker.locator("option").first()).toHaveText(`${allCountries} (${countries.length})`);
            await expect(picker.locator("option[value=Africa]")).toContainText(tagNames.Africa[lang]);
            expect(await picker.locator("optgroup").evaluateAll(all => all.map(it => (it as HTMLOptGroupElement).label)))
                .toEqual(groups);

            const country = translate(await currentCountry(page));
            await options(page).getByText(country, {exact: true}).click();
            await expect(page.locator(".success-message")).toHaveText(correct(country));
            await page.getByRole("button", {name: again}).click();
            await expect(options(page)).toHaveCount(4);

            const nextCountry = translate(await currentCountry(page));
            const names = await options(page).allTextContents();
            expect(names).toContain(nextCountry);
            expect(countries.map(it => it.names[lang])).toEqual(expect.arrayContaining(names));
            const guess = names.find(it => it !== nextCountry)!;
            await options(page).getByText(guess, {exact: true}).click();
            await expect(page.locator(".error-message")).toHaveText(incorrect(guess, nextCountry));
            await expect(page.locator(".score")).toContainText(score);
        });
    });
}

test.describe("de-DE", () => {
    test.use({locale: "de-DE"});

    test("an unsupported language falls back to English", async ({page}) => {
        await expect(page.locator("html")).toHaveAttribute("lang", "en");
        await answer(page, true);
        await expect(page.getByRole("button", {name: "Again!"})).toBeVisible();
    });
});

test("uses the first preferred language that is supported", async ({page}) => {
    await page.addInitScript(() => {
        Object.defineProperty(navigator, "languages", {get: () => ["de-DE", "sv", "fr", "en"]});
    });
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "sv");
});

for (const [name, width, height] of [
    ["an unfolded Samsung Fold", 805, 786],
    ["a phone", 390, 844],
    ["a phone in landscape", 844, 390],
    ["a small phone in landscape", 667, 320],
] as const) {
    test(`fits on ${name}`, async ({page}) => {
        await page.setViewportSize({width, height});
        await expect(options(page)).toHaveCount(4);
        await expect(themePicker(page)).toBeInViewport({ratio: 1});
        const picker = (await themePicker(page).boundingBox())!;
        for (const element of [map(page), ...await options(page).all()]) {
            await expect(element).toBeInViewport({ratio: 1});
            const box = (await element.boundingBox())!;
            const overlaps = box.x < picker.x + picker.width && picker.x < box.x + box.width
                && box.y < picker.y + picker.height && picker.y < box.y + box.height;
            expect(overlaps, "the theme picker covers the game").toBe(false);
        }
    });
}

for (const [name, width, height] of [
    ["a phone", 390, 844],
    ["a small phone", 360, 560],
    ["a phone in landscape", 844, 390],
] as const) {
    test(`the map stays put after answering on ${name}`, async ({page}) => {
        await page.setViewportSize({width, height});
        await expect(options(page)).toHaveCount(4);
        const before = await map(page).boundingBox();
        await answer(page, false);
        await expect(page.locator(".error-message")).toBeVisible();
        expect(await map(page).boundingBox()).toEqual(before);
    });
}

test("the map stays put after answering when a long name wraps", async ({page}) => {
    const theme = "Caribbean";
    const longName = "Saint Vincent and the Grenadines";
    const names = countries.filter(it => it.tags.includes(theme)).map(it => it.name);
    expect(names).toContain(longName);
    await page.setViewportSize({width: 320, height: 568});

    // The first random number of a new game chooses the country, so make it choose the long name.
    await page.evaluate(first => {
        let calls = 0;
        Math.random = () => calls++ === 0 ? first : (calls * 0.618) % 1;
    }, (names.indexOf(longName) + 0.5) / names.length);
    await themePicker(page).selectOption(theme);

    const longOption = options(page).getByText(longName, {exact: true});
    await expect(longOption).toBeVisible();
    expect((await longOption.boundingBox())!.height, "the long name should wrap").toBeGreaterThan(44);
    await expect(map(page)).not.toHaveClass(/loading/);

    const before = await map(page).boundingBox();
    await answer(page, false);
    await expect(page.locator(".error-message")).toBeVisible();
    expect(await map(page).boundingBox()).toEqual(before);
});
