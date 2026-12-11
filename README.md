# MMM-AsteroidWatch

A MagicMirror² module displaying upcoming near-Earth asteroid encounters using NASA/JPL close-approach data. No API key or external npm dependencies required.

![screenshot](MMM-AsteroidWatch.png)

## Installation

Requires MagicMirror² running Node.js 18 or newer. No API key or additional npm dependencies are required.

### Install using Git

```bash
cd ~/MagicMirror/modules
git clone https://github.com/TouaregWarrior/MMM-AsteroidWatch.git
```

Alternatively, extract the release ZIP into `~/MagicMirror/modules/` so that `MMM-AsteroidWatch/MMM-AsteroidWatch.js` exists.

## Configuration

Open `~/MagicMirror/config/config.js` and add the following entry to the existing `modules` array. Do not replace the entire configuration file.

### Config example (minimal)

```javascript
{
    module: "MMM-AsteroidWatch",
    position: "top_right",
    header: "Asteroid Watch",
    config: {}
},
```

Restart MagicMirror to apply the configuration. For PM2 installations, use `pm2 restart MagicMirror` (adjust the process name if needed).

### Full configuration

```javascript
{
    module: "MMM-AsteroidWatch",
    position: "top_right",
    header: "Asteroid Watch",
    config: {
        daysAhead: 7,
        maxDistanceLD: 20,
        maxAsteroids: 3,
        sortBy: 'date',
        updateInterval: 3600000,
        rotateInterval: 30000,
        showDiameter: true,
        showSpeed: true,
        showDistance: true,
        showLunarDistance: true,
        showApproachTime: true,
        showFetchTime: true,
        showCountdown: false,
        showLegend: true,
        speedUnit: 'kmh',
        distanceUnit: 'km',
        colourHighlight: true,
        closeApproachLD: 5,
        veryCloseApproachLD: 1,
        compactMode: false,
        showClosest: false,
        showLargest: false,
        showDistanceBar: false,
    }
},
```

## Configuration options

| Option | Default | Description |
|---|---|---|
| `daysAhead` | `7` | Forecast days (1–60) |
| `maxDistanceLD` | `20` | Maximum lunar distance (0.01–100) |
| `maxAsteroids` | `3` | Entries per page (1–20) |
| `sortBy` | `'date'` | date, distance or size |
| `updateInterval` | `3600000` | Fetch interval in ms (minimum 300000) |
| `rotateInterval` | `30000` | Page rotation in ms; 0 disables rotation |
| `showDiameter` | `true` | Show diameter |
| `showSpeed` | `true` | Show relative speed |
| `showDistance` | `true` | Show physical distance |
| `showLunarDistance` | `true` | Show lunar distance |
| `showApproachTime` | `true` | Show approximate local approach time |
| `showFetchTime` | `true` | Show last successful fetch in header |
| `showCountdown` | `false` | Show time remaining |
| `showLegend` | `true` | Show lunar distance legend |
| `speedUnit` | `'kmh'` | kmh or mph |
| `distanceUnit` | `'km'` | km or mi |
| `colourHighlight` | `true` | Enable proximity colours |
| `closeApproachLD` | `5` | Amber threshold in LD |
| `veryCloseApproachLD` | `1` | Red threshold in LD |
| `compactMode` | `false` | Reduce row spacing |
| `showClosest` | `false` | Show closest encounter summary |
| `showLargest` | `false` | Show largest estimated encounter summary |
| `showDistanceBar` | `false` | Show distance bar scaled to configured maximum |

## Data and interpretation

[JPL Close Approach API](https://ssd-api.jpl.nasa.gov/doc/cad.html). Distance is nominal geocentric distance; 1 LD = 384,400 km. Speed is relative encounter velocity. Published diameters are used when available; otherwise a magnitude-based range assumes albedo 0.05–0.25 and is marked with ~. Approach times are approximate local times converted from TDB using a 69-second offset. Predictions may change. Colours indicate proximity only, not impact risk. No hazard classification is inferred. The distance bar is linear from zero to the configured maximum LD.

The helper caches successful responses in `.cache/`; cached results are labelled on failure and past encounters are removed. Refreshes occur hourly by default. No API attribution footer is displayed.

## Updating

For Git installations:

```bash
cd ~/MagicMirror/modules/MMM-AsteroidWatch
git pull
```

For ZIP installations, replace module files with the new release, preserving your MagicMirror configuration. Restart MagicMirror. For PM2 installations: `pm2 restart MagicMirror` (adjust process name if needed).

## Developer commands

`npm test` runs syntax and parser checks. Internal socket notifications: `AW_REQUEST` and `AW_RESULT`, scoped by module identifier. No external notifications required.

## Licence and changes

[MIT](LICENSE) · [Changelog](CHANGELOG.md)

## Contributing

Bug reports and pull requests are welcome. Please follow our [Code of Conduct](CODE_OF_CONDUCT.md).
