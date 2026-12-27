import {expect, type Page, test} from "@playwright/test";
import countries from "../src/app/countries.json";

const nameBySvg = new Map(countries.map(it => [it.svg, it.name]));

const map = (page: Page) => page.getByAltText("A map with a region highlighted in green");
const options = (page: Page) => page.locator(".options button");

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

// The first question is chosen at random both at build time and in the browser, so React reports a
// hydration mismatch (#418) and re-renders. Remove this once that is fixed.
const isKnownError = (message: string) => message.includes("Minified React error #418");

let errors: string[];

test.beforeEach(async ({page}) => {
    errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
        if (message.type() === "error") errors.push(message.text());
    });

    // Most maps are hosted by wikimedia. Stub them, so the tests don't depend on the network.
    await page.route("https://upload.wikimedia.org/**", route => route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>',
    }));

    await page.goto("/");
    // The loading class is removed by React, so this also waits for the page to become interactive.
    await expect(map(page)).not.toHaveClass(/loading/);
});

test.afterEach(() => {
    expect(errors.filter(it => !isKnownError(it))).toEqual([]);
});

test("shows a map that has loaded", async ({page}) => {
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
