# Commit Heights

A year of GitHub activity drawn as a little Manhattan. Each date gets a building. The more contributions that day, the taller the building.

[![New York harbor and its contribution skyline](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/city.svg)](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/city.svg)

[Open the full skyline](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/city.svg) · [Still version](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/still.svg) · [Refresh in Actions](https://github.com/aidandaly24/aidandaly24/actions/workflows/city.yml)

## Reading the city

The newest day sits on the little point at the left. Move toward the right to go back in time, two weeks per block. The first seven days in a block run from the far shore to the central avenue. The next seven run from the avenue to the near shore. A single floor marks a quiet day. Heights use a logarithmic scale relative to the busiest day so a big spike still leaves room to see smaller differences.

Open the SVG on its own and hover over a building for its date and contribution count. GitHub embeds it as an image, so the hover labels work best in the standalone SVG. Look for the fox crossing the bridge.

| Day | Twilight in the rain | Snow after dark |
| --- | --- | --- |
| ![Daylight](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/noon.png) | ![Rain](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/rain.png) | ![Snow](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/snow.png) |

These three studies use the same calendar and simulated weather. The main scene shows the time and conditions at the last successful render. Traffic and boats move between refreshes.

## Use it on your profile

Copy this directory, [city.config.json](../city.config.json) and the [workflow](../.github/workflows/city.yml) to your public profile repository. Run **Commit Heights** from the Actions tab. The workflow uses the repository owner's calendar automatically. The image sits on its own `city` branch.

Replace both instances of `USER/USER` with your profile repository in this snippet.

```html
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/USER/USER/city/still.svg">
  <img width="100%" src="https://raw.githubusercontent.com/USER/USER/city/city.svg" alt="My last 365 days of GitHub contributions as a city">
</picture>
```

Change the location label, coordinates, IANA timezone and temperature unit (`fahrenheit` or `celsius`) in the config to use your local weather. The architecture stays New York. The SVG includes the date and count for each day that GitHub returns to the workflow. Keep the default repository token to draw the public calendar.

## How it works

- [data.mjs](data.mjs) validates 365 consecutive dates and looks up current conditions. Missing weather hides the temperature and condition. A missing or incomplete calendar leaves the last successful image intact.
- [render.mjs](render.mjs) projects streets, towers and boats into SVG. No JavaScript runs in the image. The still version skips every animation.
- [test.mjs](test.mjs) covers calendar gaps, a leap day, an empty year, daylight saving time, weather fallbacks and SVG references. Run `node --test commit-heights/test.mjs` with Node 22 or newer.
- The render job has read access. A separate publisher writes the resulting images to the `city` branch. Select **previews** on a manual run to regenerate the browser screenshots as well.

Calendar data from [GitHub](https://docs.github.com/en/graphql). Weather data from [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with [National Weather Service](https://www.weather.gov/documentation/services-web-api) station observations as a fallback for New York. The renderer maps observations to short condition labels, colors and animation.

Inspired by [Yoshi's 3D calendar](https://github.com/yoshi389111/github-profile-3d-contrib) and [Thomas Guibert's weather README](https://github.com/thmsgbrt). Original artwork and code, [MIT licensed](LICENSE).
