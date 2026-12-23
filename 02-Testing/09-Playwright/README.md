# GitUni Playwright Test framework

Run from 02-Testing/09-Playwright with Node.js 24.

```text
npm ci
npx playwright install chromium firefox webkit
npm test
npm run report
```

The runner starts the existing testing dashboard on port 41779 and a synthetic GitUni fixture on port 41889. The dashboard test reads the case catalog. The fixture supplies isolated test data, demo login, mockable analysis summaries and disposable CRUD records. The existing dashboard's live and local suites remain available through Run/Start-Testing.bat. They keep their original prerequisites.

The Chromium project runs the functional, session, API, dashboard and screenshot checks. Firefox and WebKit repeat the guest cases. Mobile Chromium uses the Pixel 7 profile. The Codegen project replays the recorded interaction. The visual baseline is versioned for Windows Chromium. On Linux, run `npm test -- --grep-invert "@visual"` or create and review a Linux baseline with `npx playwright test --grep "@visual" --update-snapshots`. GitHub Actions runs the portable tests and uploads evidence. The workflow belongs at the repository root.

Run `npm run test:live` to check the deployed GitUni guest explorer and signed-out routing without credentials. This suite needs access to www.gituni.online. It saves its own HTML report and browser evidence to ../Reports/Playwright-Live.

## Evidence

- HTML, JSON, screenshots and videos are written to ../Reports/Playwright. Each run replaces the previous Test runner report.
- For the original live and local evidence, open ../Reports/Execution summary.html.
- Run `npm run fixture` in a separate terminal before `npm run codegen` or `node evidence/mcp-demo.cjs`.
- `npm run codegen` opens the Playwright Inspector and writes the recording to evidence/codegen-recording.spec.ts.
- `npm run agents` regenerates definitions for the Planner, Generator and Healer. The seed is tests/seed.spec.ts and the example plan is specs/guest-explorer.md. The supplied profiles use playwright.agents.config.cjs so agent sessions keep separate output. Keep these workflows limited to test-authoring and the local fixture.
- Compare the AI-generated AI01 in tests/ai-guest.spec.cjs with G01 in tests/guest.spec.cjs. Both verify guest navigation and the selected repository. G01 also reuses page objects and runs against the same input table as G02.
