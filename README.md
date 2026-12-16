# A little something for you

## Customise
- **Letter text, captions, signature:** `src/content.js`
- **Drawings:** drop images into `public/drawings/` and match the names in `src/content.js`
  (add/remove entries freely). Tip: resize to ~1200px wide and save as `.webp` or `.jpg` (≤ 300 KB each) so it loads fast.
- **Colours / fonts:** top of `src/styles.css`

## Run locally
    npm install
    npm run dev

## Publish on GitHub Pages
1. Create a GitHub repo and push this folder to the `main` branch.
2. Repo → **Settings → Pages → Source: GitHub Actions**.
3. Push again (or run the workflow). Your site goes live at `https://<username>.github.io/<repo>/`.
