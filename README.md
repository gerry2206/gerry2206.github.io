# ☁️ Countdown to Meghalaya

A static countdown site for our trip: arriving **24 Jan 2027, 5:10 AM IST**.

- The hero sky goes from night to dawn as the date gets closer, and the sun rises over the hills.
- Live countdown plus "sleeps / weekends / cups of chai" stats
- Photo gallery from Wikimedia Commons with a lightbox (keyboard and swipe)
- Culture (Khasi, Jaintia, Garo), festivals, food and Khasi/Garo word flashcards
- A packing checklist saved in your browser, plus an **Add to calendar** (.ics) button
- Easter eggs: press **R** for Sohra rain, type **khublei** for confetti

No build step, no dependencies. Plain HTML, CSS and JS.

## Deploy on GitHub Pages

```bash
git init
git add .
git commit -m "Meghalaya countdown"
git branch -M main
git remote add origin https://github.com/<your-username>/meghalaya-countdown.git
git push -u origin main
```

Then on GitHub go to **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)` → Save**.
After about a minute the site is live at `https://<your-username>.github.io/meghalaya-countdown/`.

> `.nojekyll` tells GitHub Pages to serve the files as they are, without running Jekyll.

## Run locally

Open `index.html` directly, or for a proper local server (VS Code: the **Live Server** extension, or):

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Customise

All settings are at the top of `assets/js/main.js`:

| What | Where |
|---|---|
| Arrival date/time | `CONFIG.arrival` (keep the `+05:30` offset!) |
| Start of the "night → dawn" bar | `CONFIG.countingSince` |
| Gallery photos | `PLACES` array: any Wikimedia Commons file name works |
| Default packing list | `DEFAULT_PACK` |

To use your **own photos**, put them in `assets/img/` and change the `<img src>` (or the `commons()` helper) to point at them. Self-hosting is also the most reliable option, since hot-linked images depend on Wikimedia staying up.

## Credits

Photos: Wikimedia Commons contributors. Each photo in the lightbox links to its page with author and license.
Fonts: Fraunces and Manrope (Google Fonts).
