# Robot Alarm Lookup

A static installable web app for the FANUC R-30iB / R-30iB Mate and Yaskawa DX100 alarm references. No backend, dependencies, API key, or build command.

## Publish on GitHub Pages

1. Create or choose a GitHub repository. Upload **the contents of this ZIP**, preserving the assets folder, to the repository's root on its default branch. Include the empty `.nojekyll` file.
2. In the repository’s **Settings → Pages**, choose **Deploy from a branch**. Select the default branch and **/(root)**, then save.
3. Open the published Pages URL. Under **Set up on this device**, select **Choose alarm file** and choose the separately supplied `robot-alarms-data.json`. Do **not** commit or upload that data file to GitHub. The hosted site does not need it.
4. To use the PWA, install it through the browser’s Install app button or menu when available. On iPhone, use Safari’s Share menu and Add to Home Screen. Open the app online at least once and import the data before using it offline.

[GitHub's publishing-source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Update an existing deployment

Upload the updated files to the same repository and branch, preserving the folder structure. Keep the same Pages URL so the app can reuse the existing browser data. After Pages deploys, reload online; an installed app may need to be closed and reopened for the new icon.

## Search

- Try `SRVO-023`, `SRVO023`, `0020`, `0020 20`, or words from a message, cause, or remedy.
- Use the controller filters to narrow the results. Expand an alarm to see its matching entries. Duplicate source entries and distinct subcodes are preserved.
- FANUC severity is displayed only where the source manual specifies it. Missing values are not inferred.
- The data remains in browser storage for the site. Import it once per device/browser profile. Once set up, use **Device settings** at the bottom to replace or remove the local copy. Clearing browser data also removes the lists. Keep a copy of the JSON.
- This is a lookup reference, not a substitute for the official documentation and your site’s safety procedures.

## Local test

From the unzipped folder, run `python -m http.server 8000` and open `http://localhost:8000`. Use localhost rather than opening `index.html` from disk so offline caching and browser storage work. No need to copy the JSON into the web server folder; use the setup screen.

## Data contract

The import is a JSON object with `schema: 1` and a `rows` array. Each row is an array of nine strings: controller ID (`fanuc` or `dx100`), code, type, message, contents, subcode, subcode meaning, cause, remedy. Use empty strings for unavailable fields and preserve leading zeros in codes. Importing replaces the previous pack on that browser.
