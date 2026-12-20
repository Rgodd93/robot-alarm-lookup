# Robot Alarm Lookup

A static installable web app for industrial robot alarm codes. No backend, dependencies, API key, or build command.


## Search

- Try `SRVO-023`, `SRVO023`, `0020`, `0020 20`, or words from a message, cause, or remedy.
- Use the controller filters to narrow the results. Expand an alarm to see its matching entries. Duplicate source entries and distinct subcodes are preserved.
- FANUC severity is displayed only where the source manual specifies it. Missing values are not inferred.
- The data remains in browser storage for the site. Import it once per device/browser profile. Clearing browser data removes the imported lists. Keep a copy of the JSON.
- This is a lookup reference, not a substitute for the official documentation and your site’s safety procedures.


## Data contract

The import is a JSON object with `schema: 1` and a `rows` array. Each row is an array of nine strings: controller ID (`fanuc` or `dx100`), code, type, message, contents, subcode, subcode meaning, cause, remedy. Use empty strings for unavailable fields and preserve leading zeros in codes. Importing replaces the previous pack on that browser.
