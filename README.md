# Robot Alarm Lookup

**[Open the app](https://robot-alarm-crew-pilot.rgodd93.workers.dev)**

A static installable web app for the big Yellow and Blue alarm references. No backend, dependencies, API key, or build command.

## How to use it

1. Enter an alarm code like `SRVO-294`, a code and subcode like `0020 50`, or a keyword like `encoder`.
2. Select All, Yellow boys, DX or NX for Blue boys. Identical alarm codes on different controllers stay separate.
3. Open a result to see the alarm message, possible cause, and recommended remedy, when available.

## Use it on your phone

Open the app in your browser or add it to your home screen. Let the alarm list load once while online so you can look up alarms offline later.

*Use this as a reference. Verify the remedy in the manual for your controller and follow your site’s safety procedures.*

## Data contract

The import is a JSON object with `schema: 2` and a `rows` array. Each row is an array of nine strings: controller ID, code, type, message, contents, subcode, subcode meaning, cause, remedy. Controller IDs: `fanuc`, `dx100`, or `nx100`. Legacy schema 1 files (including the older `yaskawa` ID for DX100) remain supported. Use empty strings for unavailable fields and preserve leading zeros in codes. Importing replaces the previous pack on that browser.



## To-do list

- [x] Extract Yellow and Blue NX DX alarm data
- [x] Combine all alarm datasets into JSON
- [x] Build searchable PWA with offline functionality
- [x] Optimize desktop and mobile layouts
- [x] Add All, Yellow, NX and DX filters
- [x] Separate alarms by controller and subcode
- [x] Fix incomplete DX 46xx alarms
- [x] Deploy app to Cloudflare
- [x] Establish crew-code authentication
- [x] Configure 90-day access sessions
- [x] Host JSON behind authentication
- [x] Remove manual import and download buttons
- [x] Verify protection of alarm data
- [x] Verify mobile functionality


### Remaining
- [ ] Test search accuracy on the spot
- [ ] Test on multiple mobile devices
- [ ] Test offline functionality in field
- [ ] Test authentication expiration and code rotation
- [ ] Gather feedback

