# Deploy RealtyBridge

The app is a static Vite build. `dist/` is ready and `realtybridge-site.zip` contains
the same files (with `index.html` at the root).

## Option A — GitHub Pages (from your terminal)

Run this yourself so the device code appears when you are ready:

```powershell
gh auth login --hostname github.com --git-protocol https --web
```

Enter the code at https://github.com/login/device and approve. Then tell the agent
"done" and it will run:

```powershell
gh repo create realtybridge --public --source=. --remote=origin --push
gh api --method POST /repos/{owner}/realtybridge/pages -f build_type=workflow
```

The workflow in `.github/workflows/deploy.yml` publishes `dist/` on every push to `main`.
Live URL: `https://<your-username>.github.io/realtybridge/`

## Option B — Netlify Drop (fastest, no CLI)

1. Open https://app.netlify.com/drop
2. Drag `realtybridge-site.zip` (or the `dist` folder) onto the page.
3. Netlify returns a live URL immediately.

## Local preview

```powershell
npm run dev
```

Open http://localhost:5190

## Demo access

On the sign-in page use the **Demo access** panel — Broker, Developer or Admin.
No password required.
