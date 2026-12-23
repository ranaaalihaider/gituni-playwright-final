GitUni test runner for Windows

1. Install Node.js 24 and Microsoft Edge. Use 06-Tools/Setup.bat for Playwright and video support.
2. Double-click Run/Start-Testing.bat and keep its console open.
3. Open Settings. Choose Browse or paste the trusted GitUni project root. Validate project and Save configuration. Local runs require that project's installed dependencies.
4. No checkout? Select Live only and save. Functional and Automated use https://www.gituni.online directly. F02 is a signed-out smoke check. Open Live access for account defaults.
5. The saved folder is stored in 06-Tools/settings.local.json. The distributed ZIP excludes machine-specific settings. A neighboring Gituni checkout is detected by default.
6. Use Overlay for progress. Drag its header to move it. Space or minus/plus toggles compact mode. Escape closes it.

See 07-Documentation for the guide, results and traceability matrix.

Saved results
Open Reports/Execution summary.html to see the verified total from the two full runs. To rebuild it from this Testing folder, run node Reports/summary.cjs. To use other full runs, pass the local run folder name followed by the live run folder name. This reads saved results only. Start new tests through Run/Start-Testing.bat.

Original evidence
08-Original-Test-Evidence preserves the 70 original checks and their terminal screenshot. These checks already count toward the 117 dashboard tests. From the Testing folder, run the following command with your GitUni project path and a fresh output folder.

node 08-Original-Test-Evidence/verify.cjs "D:\path\to\Gituni" run-next

Windows account storage
Functional and Automated use saved credentials automatically for F04-F06 (user) and F07 (admin). F01-F03 and F08 do not sign in. Select Live access and enter both fields for any account you want to change. Save defaults keeps that account encrypted with Windows DPAPI under %LOCALAPPDATA%/GitUniTesting. Saved fields stay locked until you choose Change user account or Change admin account. Replacing a saved account requires confirmation. A typed account overrides its saved default for one execution unless saved. Forget saved accounts clears both roles.

Both testing folders share the same saved defaults on this Windows profile. Refresh open dashboard tabs after changing credentials. A different Windows profile needs its own accounts. Only use a dedicated Windows profile you trust, as anyone using that profile can run the saved accounts. F06 needs a completed saved analysis.

Closing GitUni testing
Click the red power button at the top right and confirm Stop and close. Completed results are retained. Checks interrupted or still waiting are marked Skipped. The overlay and local server close. If the browser keeps the tab open, close it manually. Use Stop during a run to keep the dashboard open instead.

Session exports
A session starts when the local server starts. Refreshing a tab or switching suites keeps the session. The current session option combines all completed runs, including repeats and stopped attempts. CSV and PDF download the whole session even if a filter is active. Use the history list to select a previous session or one run. The case inspector shows the last run in a selected group. Export after the active run finishes or is stopped.

The CSV contains one row per attempt. Filter latest to Yes for the most recent observation per ID. The PDF counts all attempts and the latest results separately, then lists each run. PDF generation uses Edge and Playwright locally. No login is required for exports. The supplied GitUni Session files preserve five runs and 242 attempts. The latest 117 distinct automated cases passed.

Case register
The workbook has two statuses, Executed and Planned. It includes 117 dashboard checks and six team-reported manual workflows, all passed. The 87 planned cases cover Modules 6–12. Supporting quality, decision and integration criteria do not add independent cases. The browser runner displays the 117 executable cases and the 87 planned cases. Team reviews are available in the workbook.


AST final project
Open 07-Documentation/Final Project Document.docx for the submission report.
The native Playwright Test suite is in 09-Playwright. See its README for install and run commands.
Reports/Playwright/html/index.html contains the native run and its evidence.
