import {defineConfig, devices} from "@playwright/test";

// The tests run against the static export in out/, i.e. exactly what gets deployed.
// Run `npm run build` first.
export default defineConfig({
    testDir: "./tests",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    reporter: process.env.CI ? [["github"], ["html", {open: "never"}]] : "list",
    use: {
        baseURL: "http://localhost:4173",
        trace: "retain-on-failure",
    },
    projects: [
        {name: "firefox", use: {...devices["Desktop Firefox"]}},
        {name: "chromium", use: {...devices["Desktop Chrome"]}},
    ],
    webServer: {
        command: "node tests/serve.mjs",
        url: "http://localhost:4173",
        reuseExistingServer: false,
    },
});
