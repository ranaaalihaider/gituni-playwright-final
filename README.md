# GitUni Playwright

Automated Software Testing final lab project. The native Playwright suite checks the supplied test dashboard and a controlled GitUni fixture.

Run from `02-Testing/09-Playwright` with Node.js 24:

```sh
npm ci
npx playwright install chromium firefox webkit
npm test
npm run report
```

The GitHub Actions workflow runs the portable tests on Ubuntu and uploads the HTML report, screenshots, and videos. The committed screenshot baseline is specific to Windows Chromium. On Linux, use `npm test -- --grep-invert "@visual"` for the same selection as CI.

See [the Playwright suite README](02-Testing/09-Playwright/README.md) for the browser projects, test fixtures, and agent evidence.
