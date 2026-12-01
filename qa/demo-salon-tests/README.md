# Demo Salon — your website checks

This folder holds the automatic checks for the Demo Salon website (a made-up demo business).
The checks open your website in a real browser, click through it like a customer would, and tell you what works and what doesn't.
The list of checks, in plain English, is in `TEST-CASES.md`.

## Run the checks in 3 steps

1. **Install Node.js** (free): go to https://nodejs.org, download the "LTS" version and install it.
2. **Open a terminal in this folder** (Mac: right-click the folder > New Terminal at Folder; Windows: open the folder, type `cmd` in the address bar and press Enter), then type:
   ```
   npm install
   npx playwright install chromium
   ```
   (Only needed the first time.)
3. **Run the checks:**
   ```
   npm test
   ```
   Each check shows ✓ (passed) or ✘ (failed). It takes a minute or two.

To check a different address (for example your live website), put it in front:
`BASE_URL=https://your-site.co.uk npm test` (Mac) or `set BASE_URL=https://your-site.co.uk && npm test` (Windows).

## Watch it happen

```
npm run test:watch
```
This opens the browser on your screen so you can watch every click.

## See the full report

```
npm run report
```
This opens a report in your browser with every check, screenshots and a video of each one.
Videos and screenshots are also saved in the `test-results` folder.

## Notes
- The checks never send real messages: the booking form on the demo is not connected to anything.
- Questions? Message Bilal.
