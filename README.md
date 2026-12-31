# One Little Yes — Skyblox New Year Gift

A responsive, single-page romantic gift website built around the three supplied Roblox date images.

## What's included

- A gift-box opening screen. Scrolling is locked until the visitor clicks or taps the gift.
- A complete paper letter that slides up from the gift and can be read inside the paper panel.
- A continue button that leads into the scroll-controlled binary-code heart sequence.
- A café memory feature using `skyblox-cafe-date.webp`.
- A two-image memory gallery using the supplied Roblox collages.
- Three heart-themed story chapters and a New Year greeting for her family.
- Click-to-enlarge photo viewer, reveal transitions, and a small heart celebration.
- Mobile-responsive layout and reduced-motion support.
- GitHub Pages deployment workflow.

## Preview locally

Keep the folder structure intact. Open `index.html` in a browser. For the most reliable local preview, run a small static server from this folder, for example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Publish with GitHub Pages

1. Upload the contents of this folder to the root of your GitHub repository. `index.html` must be at the repository root.
2. Keep all three `.webp` images beside `index.html`, and keep `.github/workflows` in its current location.
3. In GitHub, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.
4. Push to the `main` branch. The included workflow will deploy the site.

If your default branch is named `master`, update `branches: ["main"]` in `.github/workflows/pages.yml` to `master`.

## Replace the images later

Replace the three `.webp` image files in the same folder as `index.html`, keeping the same filenames:

- `skyblox-cafe-date.webp`
- `calm-roblox-date-collage.webp`
- `three-romantic-roblox-dates.webp`

The corresponding image elements and enlarged photo viewer use these same paths.

## Main project files

- `index.html` — page structure and text
- `styles.css` — visual design and animations
- `script.js` — gift interaction, binary heart, reveals, photo viewer, and celebration
- `*.webp` — the three supplied Roblox date pictures, placed beside `index.html` so GitHub uploads include them easily
- `.github/workflows/pages.yml` — deployment automation
