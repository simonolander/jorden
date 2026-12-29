# Jorden

A geography quiz game where you're shown a map of a country and guess which country it is. Test your geography knowledge and have fun learning about countries around the world!

## Play Live

The game is available online at [jorden.simonolander.org](https://jorden.simonolander.org).

<a href="https://jorden.simonolander.org"><img src="screenshot.jpg"></a>

## Themes

By default the game asks about every country. Choose a theme in the top right corner, such as Africa or Island, to only get questions about those countries. Changing theme starts a new game.

The themes are the `tags` in `src/app/countries.json`. A tag needs at least 6 countries, and its name in the other languages in `tagNames` in `src/app/i18n.tsx`.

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

To add a language, add its messages and tag names to `src/app/i18n.tsx` and the country names to `names` in `src/app/countries.json`.

## Release

New versions are released automatically every commit to master, provided that the tests pass.

Dependencies are updated by Dependabot, which opens pull requests monthly.

## Map Credits

The maps used in this project are sourced from:

- [Wikimedia Commons Grey-green orthographic projections maps](https://commons.wikimedia.org/wiki/Grey%E2%80%93green_orthographic_projections_maps)
- [Observable HQ Draggable SVG World Map](https://observablehq.com/@mikima/draggable-svg-world-map)
- Maps drawn in the same style from public domain [Natural Earth](https://www.naturalearthdata.com/) data
- The zoomed in part of the map of Singapore is drawn from [geoBoundaries](https://www.geoboundaries.org) data (Urban Redevelopment Authority and © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL)
- The zoomed in parts of the maps of some other small countries are also drawn from geoBoundaries data:
  - Comoros, Grenada, Liechtenstein, Marshall Islands, Mauritius, Monaco, Palau, Samoa, San Marino and Tuvalu (© OpenStreetMap contributors, ODbL)
  - Andorra, Malta, Saint Lucia and Vatican City (Wikimedia Commons, public domain), Dominica (Wikimedia Commons, CC BY 2.5) and Mayotte (Copernicus Sentinel-2, CC BY 4.0)
- The French borders around Andorra and Monaco are from [IGN Admin Express](https://github.com/gregoiredavid/france-geojson) (Licence Ouverte), and the Swiss border around Liechtenstein is from [swisstopo](https://www.swisstopo.admin.ch)

The maps are stored in [public/maps](public/maps) and have been optimized with [SVGO](https://svgo.dev/) to make them smaller. Maps that had dark grey land with white borders have been recoloured to light grey land with dark borders, like the others.

Some maps are modified versions of the map of another country, with a different country highlighted:

| Map | Based on |
|---|---|
| Afghanistan | Tajikistan |
| Bangladesh and Nepal | Myanmar |
| Canada | United States of America |
| Serbia | Kosovo |

Each map is credited to its individual author as specified in the Wikimedia Commons pages. The author, license and source page of every map can be found in the project's `src/app/countries.json` file.

The maps aren't covered by the license of this project, but by their own, which also apply to the optimized versions:

| License | Terms |
|---|---|
| Public domain | No restrictions |
| ODbL 1.0 | https://opendatacommons.org/licenses/odbl/1-0/ |
| CC0 | https://creativecommons.org/publicdomain/zero/1.0/ |
| Licence Ouverte 1.0 | https://www.etalab.gouv.fr/licence-ouverte-open-licence |
| CC BY 2.5 | https://creativecommons.org/licenses/by/2.5/ |
| CC BY 3.0 | https://creativecommons.org/licenses/by/3.0/ |
| CC BY 4.0 | https://creativecommons.org/licenses/by/4.0/ |
| CC BY-SA 3.0 | https://creativecommons.org/licenses/by-sa/3.0/ |
| CC BY-SA 4.0 | https://creativecommons.org/licenses/by-sa/4.0/ |
