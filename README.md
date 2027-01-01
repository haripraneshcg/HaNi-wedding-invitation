# HaNi — Hari Pranesh & Nishithraa

A bilingual Tamil–English, cinematic wedding invitation built with HTML, CSS and vanilla JavaScript.

## Events
- Muhurtham: Friday, 26 February 2027 · 6:00 AM–7:30 AM IST · location to be shared
- Wedding Reception: Saturday, 27 February 2027 · Vel Arangam, Namakkal, Tamil Nadu, India

## V2 design direction
- Compact dot-only section navigation; labels appear on hover/focus.
- EN / தமிழ் language switch.
- Opening temple scene with separate animated 2.5D bride and groom character layers.
- Existing real couple photographs remain in the story and reception chapters, not as the opening hero.
- Eight symbolic milestones for the eight-year journey.
- Dedicated Muhurtham chapter with dawn atmosphere, CSS mandapam composition, kolam reveal, interactive decorative-detail cards, soft optional bell chime and a live 6:00 AM IST countdown.
- Separate reception countdown, venue details and Google Maps link.
- User-controlled flute playback; bell chime only plays after the visitor chooses music.

## Development
The V2 work is on branch `v2-development`. The stable live design remains on `main`, and the earlier restore point is `base-v1`.

## Required V2 asset upload
Before previewing V2, upload the files from `HaNi-V2-new-assets.zip` into the root of the `v2-development` branch, preserving their paths:
- `assets/characters/groom-walk.webp`
- `assets/characters/bride-walk.webp`
- `assets/decor/kolam.svg`

The old main branch and current live website are not changed by this development branch.

## Rights and provenance
- Couple photographs were supplied by the user.
- Landscape and cultural atmosphere images are AI-generated interpretations, not documentary photographs of named temples or real locations.
- The separate 2.5D groom illustration and bride illustration are AI-generated design assets.
- The selected flute MP3 was supplied by the user. The user states permission is confirmed; public redistribution terms have not been independently verified. Confirm those terms before public launch.

## GitHub Pages
The live site still publishes from `main`. After V2 is reviewed and approved, merge the completed V2 branch into `main` to publish it.

## Opening scene (hero.js / hero.css)
- The temple picture is split into sky, temple and foreground layers in `assets/hero/` (rebuild with `python3 tools/build_layers.py`).
- The couple currently uses temporary stand-in frames in `assets/characters/film/`.
- To replace them with green-screen video clips (needs ffmpeg, numpy, opencv-python):
  - `python3 tools/key_clip.py groom walk clip.mp4 --start S --end E` (one full walk cycle)
  - `python3 tools/key_clip.py groom welcome clip.mp4`
  - Use `bride` for the bride's clips.
