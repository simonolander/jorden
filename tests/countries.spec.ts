import {expect, test} from "@playwright/test";
import {existsSync} from "node:fs";
import {join} from "node:path";
import countries from "../src/app/countries.json";

const duplicates = (values: string[]) => values.filter((value, index) => values.indexOf(value) !== index);

test("country names are unique", () => {
    expect(duplicates(countries.map(it => it.name))).toEqual([]);
});

for (const language of ["sv", "fr"] as const) {
    test(`every country has a unique name in ${language}`, () => {
        expect(countries.filter(it => !it.names[language]?.trim())).toEqual([]);
        expect(duplicates(countries.map(it => it.names[language]))).toEqual([]);
    });
}

test("maps are unique", () => {
    expect(duplicates(countries.map(it => it.svg))).toEqual([]);
});

test("every country has a name, author, page and at least one tag", () => {
    const incomplete = countries.filter(it => !it.name || !it.author || !it.page || it.tags.length === 0);
    expect(incomplete).toEqual([]);
});

test("every map is either a wikimedia url or an existing file in public", () => {
    const broken = countries
        .map(it => it.svg)
        .filter(svg => !svg.startsWith("https://upload.wikimedia.org/"))
        .filter(svg => !svg.startsWith("/") || !existsSync(join(__dirname, "..", "public", svg)));
    expect(broken).toEqual([]);
});

test("every tag has enough countries to choose options from", () => {
    // With fewer than 6, the game adds random countries, which are easy to rule out
    const tags = new Set(countries.flatMap(it => it.tags));
    const tooSmall = [...tags].filter(tag => countries.filter(it => it.tags.includes(tag)).length < 6);
    expect(tooSmall).toEqual([]);
});
