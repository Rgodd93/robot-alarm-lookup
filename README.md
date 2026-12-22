# Robot Alarm Lookup

**[Open the app](https://rgodd93.github.io/robot-alarm-lookup/)**

A static installable web app for the big Yellow and Blue alarm references. No backend, dependencies, API key, or build command.

## How to use it

1. Enter an alarm code like `SRVO-294`, a code and subcode like `0020 50`, or a keyword like `encoder`.
2. Search both brands or narrow the results between brands.
3. Open a result to see the alarm message, possible cause, and recommended remedy, when available.

## Use it on your phone

Open the app in your browser or add it to your home screen. Let the alarm list load once while online so you can look up alarms offline later.

*Use this as a reference. Verify the remedy in the manual for your controller and follow your site’s safety procedures.*

## Data contract

The import is a JSON object with `schema: 1` and a `rows` array. Each row is an array of nine strings: controller ID, code, type, message, contents, subcode, subcode meaning, cause, remedy. Use empty strings for unavailable fields and preserve leading zeros in codes. Importing replaces the previous pack on that browser.



## To-do list

1. Update json with Blue's nx series pdf.
2. Add json to repo.
3. Establish key/password gate.
4. Fix alarms 46xx (not specified).