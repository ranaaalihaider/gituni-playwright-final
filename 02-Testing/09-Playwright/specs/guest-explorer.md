# Guest explorer

Use the local fixture at http://127.0.0.1:41889/ and tests/seed.spec.ts as the Playwright agent seed.

| Case | Input and action | Expected |
| --- | --- | --- |
| G01 / AI01 | Leave the repository field empty, then click Open explorer | The pathname is /explore, the guest heading is visible and no repository is selected |
| G02 | Enter https://github.com/example/course and click Open explorer | The explorer shows the exact repository URL |
| G03 | Enter https://example.org/course and click Open explorer | A validation alert is displayed and navigation stays on the landing page |

Compare the generated AI01 test with G01. Keep the URL, heading and selection assertions when repairing a locator after a label change.
