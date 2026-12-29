# HaNi — Hari Pranesh & Nishithraa

A cinematic single-page wedding reception invitation built with HTML, CSS and vanilla JavaScript.

## Event
- Couple: Hari Pranesh & Nishithraa
- Occasion: Wedding Reception
- Date: 27 February 2027
- Venue: Vel Arangam
- Location: Namakkal, Tamil Nadu, India

## Project files
- index.html — invitation content and page structure
- styles.css — responsive cinematic styling
- script.js — countdown, navigation, gallery lightbox and music controls
- ASSET_MANIFEST.md — expected local media inventory
- ASSET_CREDITS.md — user-provided and AI-generated asset notes
- AUDIO_LICENSES.md — audio source and permission record
- assets/README.md — required media paths

## Media status
The optimized media files are included in the project ZIP handoff, but the binary photographs and audio have not yet been uploaded to this repository. The website must not be published until those files have been added under the paths listed in ASSET_MANIFEST.md; otherwise image and audio requests will fail.

## Run locally
Open index.html in a modern browser after copying the media library into the matching assets/ paths.

## GitHub Pages
After all media files have been uploaded and checked:
1. Open repository Settings → Pages.
2. Select Deploy from a branch.
3. Select branch main and folder /(root).
4. Save, then check the Actions deployment result and inspect the published URL.

## Rights and provenance
- The four couple photographs were supplied by the user.
- The landscapes and cultural visuals are AI-generated interpretations, not documentary photographs of named locations.
- The selected flute MP3 was supplied by the user. The user states permission is confirmed, but the creator's licence and public redistribution terms have not been independently verified. Resolve this before public publication.

## Accessibility and behavior
- Audio starts only after visitor interaction; sound is never forced on.
- The countdown targets 00:00 India Standard Time on 27 February 2027 because no reception time was supplied.
- Navigation and animations include reduced-motion handling.
- Typography currently uses system serif and sans-serif fallbacks; there are no external font requests.
