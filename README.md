<p align="center">
  <img src="assets/training.webp" alt="Original faceless fitness photography" width="100%">
</p>

# Health Lab

**An open-source, privacy-first fitness and strength planner.**

A responsive, browser-based dashboard for estimating energy needs, setting realistic fitness goals and tracking training. No account, backend, database, API key or third-party tracking service required.

## Features

- **Fitness calculator:** BMI, resting energy expenditure (Mifflin–St Jeor), and approximate total daily energy expenditure based on usual activity.
- **Goal planning:** optional goal weight and distance from that goal; cautious intake estimates for eligible adults. Maintenance and strength-focused planning are supported.
- **Body composition:** optional measured body-fat percentage, fat mass and fat-free mass. Fat-free mass is not skeletal muscle mass.
- **Activity estimate:** approximate session energy expenditure, separated into gross and above-rest energy; never a required exercise or compensation quota.
- **Original push / pull / legs routine:** 15 exercises across three weekly sessions, sets, rep ranges, rests, technique cues and daily completion tracking.
- **Progress dashboard:** dated check-ins, weight history chart, recent average, measured waist/body-fat logs, strength-set history and CSV exports.
- **Private by design:** data is stored on the device in browser local storage; no personal measurements are committed or uploaded.

## Run locally

Requires Python 3 for the demo server; Node.js 20+ is needed only for tests.

```sh
git clone https://github.com/hassamiqbal/health-lab.git
cd health-lab
python3 -m http.server 8000
```

Open **http://localhost:8000**. Use a local HTTP server rather than opening index.html directly, because the app uses standard JavaScript modules.

```sh
npm test
```

No package installation is necessary for the unit tests. The optional end-to-end browser test uses Playwright:

```sh
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
node tests/browser-smoke.cjs
```

GitHub Actions runs the unit and browser smoke tests.

## Deploy with GitHub Pages

1. Open the repository's **Settings → Pages**.
2. Under Build and deployment, select **Deploy from a branch**.
3. Select the **main** branch and **/ (root)**, then click Save.
4. Wait for GitHub to finish deployment. The expected URL is `https://hassamiqbal.github.io/health-lab/`.

All paths are relative, so this also works on another static web host.

## Architecture

| File | Purpose |
|---|---|
| `index.html` | Accessible dashboard |
| `style.css` | Responsive visual design |
| `calculations.js` | Pure energy and body-composition functions |
| `workouts.js` | Original training data |
| `app.js` | UI, validation, local storage, chart and exports |
| `assets/training.webp` | Original generated, faceless workout photography |
| `tests/calculations.test.js` | Unit tests and safety boundary checks |
| `tests/browser-smoke.cjs` | End-to-end browser interaction and mobile overflow tests |
| `METHODS.md` | Formulas, sources and limitations |

## Safety and scope

Health Lab is educational software and has not been clinically validated. It is not intended for children, pregnancy or breastfeeding, people with eating-disorder history or symptoms, unexpected weight change or health conditions/medications that change energy needs. A conservative eligibility check restricts automated calorie targets. Input bounds are implementation limits rather than a declaration of health.

Calories are estimates, not limits. The app does not prescribe an exercise calorie target, predict muscle gain from body weight, enforce a loss timeline, or recommend rapid dieting. Consider a qualified clinician, dietitian or exercise professional for individualized guidance.

The workout is a general introductory template, not medical or physiotherapy advice. Photos are original AI-generated editorial illustrations with obscured faces; they are not demonstrations of verified technique.

See [Methods and limitations](METHODS.md) for details.

## License

MIT licensed source code. Original training descriptions and generated artwork are included with the project.
