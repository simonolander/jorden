import {expect, test} from "@playwright/test";
import {readdirSync, readFileSync} from "node:fs";
import {join} from "node:path";
import countries from "../src/app/countries.json";
import {tagNames} from "../src/app/i18n";
import {themeGroups} from "../src/app/themes";

const duplicates = (values: string[]) => values.filter((value, index) => values.indexOf(value) !== index);

test("country names are unique", () => {
    expect(duplicates(countries.map(it => it.name))).toEqual([]);
});

for (const language of ["sv", "fr"] as const) {
    test(`every country has a unique name in ${language}`, () => {
        expect(countries.filter(it => !it.names[language]?.trim())).toEqual([]);
        expect(duplicates(countries.map(it => it.names[language]))).toEqual([]);
    });

    test(`every tag has a unique name in ${language}`, () => {
        const tags = [...new Set(countries.flatMap(it => it.tags))];
        expect(tags.filter(it => !tagNames[it]?.[language].trim())).toEqual([]);
        expect(duplicates(tags.map(it => tagNames[it][language]))).toEqual([]);
    });
}

test("maps are unique", () => {
    expect(duplicates(countries.map(it => it.svg))).toEqual([]);
});

test("every country has a name, author, license, page and at least one tag", () => {
    const incomplete = countries.filter(it => !it.name || !it.author || !it.license || !it.page || it.tags.length === 0);
    expect(incomplete).toEqual([]);
});

test("the maps are exactly the files in public/maps", () => {
    const files = readdirSync(join(__dirname, "..", "public", "maps")).map(it => `/maps/${it}`);
    expect(countries.map(it => it.svg).sort()).toEqual(files.sort());
});

test("every license is described in the README", () => {
    const readme = readFileSync(join(__dirname, "..", "README.md"), "utf8");
    const licenses = new Set(countries.map(it => it.license));
    expect([...licenses].filter(it => !readme.includes(`| ${it} |`))).toEqual([]);
});

test("every tag is in exactly one theme group", () => {
    const tags = [...new Set(countries.flatMap(it => it.tags))];
    const grouped = themeGroups.flatMap(it => [...it.continents, ...it.regions]);
    expect(grouped.sort()).toEqual(tags.sort());
});

test("every tag has enough countries to choose options from", () => {
    // With fewer than 6, the game adds random countries, which are easy to rule out
    const tags = new Set(countries.flatMap(it => it.tags));
    const tooSmall = [...tags].filter(tag => countries.filter(it => it.tags.includes(tag)).length < 6);
    expect(tooSmall).toEqual([]);
});
