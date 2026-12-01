# Demo Salon — your website checks

This folder holds the automatic checks for the Demo Salon website. Demo Salon is a made-up business, and its website comes in this folder (`demo-site/`), so you can try everything on your own computer.
The checks open the website in a real browser, click through it like a customer would, and tell you what works and what doesn't.
The list of checks, in plain English, is in `TEST-CASES.md`.

**Which website is checked?** By default: the Demo Salon site from this folder, at `http://127.0.0.1:4100`. (In a real client's pack, this is your live website, for example `https://your-site.co.uk`.)

## Run the checks

1. **Install Node.js** (free): go to https://nodejs.org, download the "LTS" version and install it.
2. **Open a terminal in this folder.**
   - Mac: open the Terminal app, type `cd ` (with a space after it), drag this folder into the Terminal window, and press Enter.
   - Windows: open the folder, click the address bar, type `cmd` and press Enter.
3. **Install** (first time only, takes a minute; it also downloads the test browser):
   ```
   npm install
   ```
4. **Start the demo website.** In the same terminal type:
   ```
   npm run demo-site
   ```
   Leave this window open. It says `Demo site on http://127.0.0.1:4100`.
5. **Run the checks.** Open a **second** terminal in this folder (same as step 2) and type:
   ```
   npm test
   ```
   Each check shows ✓ (passed) or ✘ (failed). It takes about a minute.

To check a different address, put it in front:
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
- The checks never send real messages: the demo booking form is not connected to anything.
- When you're done, press Ctrl+C in the demo website window to stop it.
- Questions? Message Bilal.
