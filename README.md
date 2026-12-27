# Jorden

A geography quiz game where you're shown a map of a country and guess which country it is. Test your geography knowledge and have fun learning about countries around the world!

## Play Live

The game is available online at [jorden.simonolander.org](https://jorden.simonolander.org).

<a href="https://jorden.simonolander.org"><img src="screenshot.jpg"></a>

## Getting Started

### Prerequisites

- Node.js (version 22 or higher recommended)
- npm (comes with Node.js)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/simonolander/jorden.git
   cd jorden
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Build

To build the application for production:

```bash
npm run build
```

You will find the artifacts in [out](out).

## Test

The tests run in Firefox and Chromium against the production build:

```bash
npx playwright install firefox chromium # only needed the first time, and after updating Playwright
npm run build
npm test
```

## Languages

The game is available in English, Swedish and French. It uses the first of the browser's preferred languages that is supported, and falls back to English.

To add a language, add its messages to `src/app/i18n.tsx` and the country names to `names` in `src/app/countries.json`.

## Release

New versions are released automatically every commit to master, provided that the tests pass.

Dependencies are updated by Dependabot, which opens pull requests monthly.

## Map Credits

The maps used in this project are sourced from:

- [Wikimedia Commons Grey-green orthographic projections maps](https://commons.wikimedia.org/wiki/Grey%E2%80%93green_orthographic_projections_maps)
- [Observable HQ Draggable SVG World Map](https://observablehq.com/@mikima/draggable-svg-world-map)
- The maps in [public/maps](public/maps), drawn in the same style from public domain [Natural Earth](https://www.naturalearthdata.com/) data

Each map is credited to its individual author as specified in the Wikimedia Commons pages. The full list of authors can be found in the project's `src/app/countries.json` file.
