# hometownkart.bitscience.ai

The website of Hometown Kart, served by GitHub Pages at https://hometownkart.bitscience.ai (a CNAME record at
GoDaddy points the subdomain at `brokenlink32.github.io`).

- `index.html` – the home page (redesigned 2026-12-18, mobile first): a silent race loop behind BULLI / IS NOW A / KART
  TRACK; a kart driving laps of Bulli on its own over the 3D map (its first lap draws the line and pops the places;
  it runs only while the map is on screen); Bulli's locals (swipe cards with threat ratings); the drag-to-spin garage for the four drivers; a chat that shows
  how one link gets your mates into the race; the two tracks; the features; the three shorts; the store badges; a store
  button docked at the bottom of a phone's screen. `assets/site.css` and `assets/site.js` (no libraries).
  - On phones (under 900 px wide) every section is one screen and snaps: one swipe moves exactly one section
    (`.page`, `scroll-snap-type: y mandatory` with `scroll-snap-stop: always`). Each section is sized to fit; very short
    phones drop a few secondary lines. The map's lap holds still while a finger is on the screen, so swipes never wait on it.
  - The store buttons (`assets/stores.js`, unchanged): the App Store on an iPhone or iPad, Google Play on Android (with
    the visit's utm tags in Play's install referrer, as before), both on a computer. The official badges load from Apple
    and Google. No analytics.
  - The media is made from the game's own art and footage by `Tools/site_assets.py` in the game's repo: `assets/fonts/`
    (Lilita One, SIL OFL), `assets/brand/`, `assets/img/` (the map still, the drivers' turntable sheets, the locals'
    cards), `assets/map.json` (the lap and the pins over the map still), `assets/video/` (the hero loops, the track loops,
    the shorts), `assets/og.jpg` (the link preview, also used by `/r/`, `/f/` and `/t/bulli/`).
  - `assets/hero.png` and `assets/shots/` are the old page's pictures; nothing links them any more.
- `404.html` – any other address.
- The game's 1.3.0 links (each page opens the game, or offers Google Play with the link in the install referrer, so a
  new player lands in the race after installing):
  - `/r/?c=CODE&i=INVITE&s=channel` a race invite (WhatsApp, the share sheet, a push), `/f/?t=TOKEN` a friend link,
    `/friends/` the Friends page, `/t/bulli/` the track, `/t/seacliff/` the Sea Cliff Bridge Run (1.4.0 on: the game opens
    its Play page on the track; the Play button's referrer `t=seacliff` takes a new player there after installing;
    `assets/seacliff.jpg` is its link preview).
  - `/reset/` the password reset page: the game's Forgot password sends Supabase's email, whose link lands here with a
    one-time sign-in; the new password goes straight to Supabase (`PUT /auth/v1/user`, the publishable key). Supabase's
    Redirect URLs must list `https://hometownkart.bitscience.ai/reset/`.
  - `/.well-known/assetlinks.json` Android App Links: the upload key's SHA-256 now; add the Play App Signing key's
    (Play Console > Test and release > App integrity) so links open the game installed from Google Play.
  - `assets/link.css` their shared style (the home page's look since 2026-12-18; their markup and scripts unchanged).
- Every page carries the road-safety line: keep the racing in the game.

The legal pages (privacy policy, support, account deletion) stay at
https://brokenlink32.github.io/dev404system-legal/hometown-kart/.
