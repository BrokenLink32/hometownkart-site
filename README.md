# hometownkart.bitscience.ai

The website of Hometown Kart, served by GitHub Pages at https://hometownkart.bitscience.ai (a CNAME record at
GoDaddy points the subdomain at `brokenlink32.github.io`).

- `index.html` – the landing page.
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
  - `assets/link.css` their shared style.
- Every page carries the road-safety line: keep the racing in the game.

The legal pages (privacy policy, support, account deletion) stay at
https://brokenlink32.github.io/dev404system-legal/hometown-kart/.
