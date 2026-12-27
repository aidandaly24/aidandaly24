# Commit Heights

A year of GitHub activity seen from New York Harbor. Jersey City and Hoboken sit across the Hudson. The Brooklyn Bridge crosses the East River in front of Lower Manhattan.

[![New York harbor and its contribution skyline](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/city.svg)](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/city.svg)

[Open the full skyline](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/city.svg) · [Still version](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/still.svg) · [Refresh in Actions](https://github.com/aidandaly24/aidandaly24/actions/workflows/city.yml)

## Reading the city

Each of the past 365 days gets a building. The busiest days cluster near the Financial District and Midtown. A day with no activity gets a low roof. Heights follow a logarithmic curve so you can still see differences between days when one day has a huge spike.

The skyline is a compressed illustration. The six landmark towers, the New Jersey shore and the bridge stay fixed as the calendar rolls forward. Look for 99 Hudson and the stepped silhouette of Jersey City Urby on the left, One World Trade Center above the Battery and the Empire State and Chrysler buildings farther uptown.

Open the SVG on its own and hover over a building for its date and contribution count. GitHub embeds it as an image, so the hover labels work best in the standalone SVG. Look for the fox crossing the bridge.

| Day | Twilight in the rain | Snow after dark |
| --- | --- | --- |
| ![Daylight](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/noon.png) | ![Rain](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/rain.png) | ![Snow](https://raw.githubusercontent.com/aidandaly24/aidandaly24/city/snow.png) |

These three studies use the same calendar and simulated weather. GitHub Actions requests a refresh at 23 minutes past each hour. The weather and lighting show the last successful render. The image omits the clock because refreshes can be delayed. Lighting follows local sunrise and sunset, with dawn and dusk for 45 minutes on either side of each transition. Traffic and boats move between refreshes.

## Use it on your profile

Copy this directory, [city.config.json](../city.config.json) and the [workflow](../.github/workflows/city.yml) to your public profile repository. Run **Commit Heights** from the Actions tab. The workflow uses the repository owner's calendar automatically. The image sits on its own `city` branch.

Replace both instances of `USER/USER` with your profile repository in this snippet.

```html
<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/USER/USER/city/still.svg">
  <img width="100%" src="https://raw.githubusercontent.com/USER/USER/city/city.svg" alt="My last 365 days of GitHub contributions as a city">
</picture>
```

Change the location label, coordinates, IANA timezone and temperature unit (`fahrenheit` or `celsius`) in the config to use your local weather. The view stays on New York Harbor. For locations outside the New York station area, include [Weather by Open-Meteo](https://open-meteo.com/) beside the image to credit the source. The SVG includes the date and count for each day that GitHub returns to the workflow. Keep the default repository token to draw the public calendar.

## How it works

- [data.mjs](data.mjs) validates 365 consecutive dates and looks up current conditions. Missing weather hides the temperature and condition. A missing or incomplete calendar leaves the last successful image intact.
- [render.mjs](render.mjs) projects streets, towers and boats into SVG. The [Hudson waterfront](jersey.mjs), [six landmarks](landmarks.mjs) and [Brooklyn Bridge](bridge.mjs) have their own drawing routines. No JavaScript runs in the image. The still version skips every animation.
- [test.mjs](test.mjs) covers calendar gaps, a leap day, an empty year, daylight saving time, weather fallbacks and SVG references. Run `node --test commit-heights/test.mjs` with Node 22 or newer.
- The render job has read access. A separate publisher writes the resulting images to the `city` branch. The workflow refreshes the browser screenshots on renderer changes. Select **previews** to update those screenshots during a manual run.

Calendar data from [GitHub](https://docs.github.com/en/graphql). New York weather comes from [National Weather Service](https://www.weather.gov/documentation/services-web-api) stations in Central Park, LaGuardia and Newark. Other locations use [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The renderer maps observations to short condition labels, colors and animation.

Inspired by [Yoshi's 3D calendar](https://github.com/yoshi389111/github-profile-3d-contrib) and [Thomas Guibert's weather README](https://github.com/thmsgbrt). Original artwork and code, [MIT licensed](LICENSE).
