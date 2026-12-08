# upuractice

Self-paced bilingual (Japanese / English) hands-on labs hosted on GitHub Pages at `https://upura.github.io/upuractice/`.

## Directory Structure

```text
upuractice/
├── index.html                 # Portal page (https://upura.github.io/upuractice/)
├── labs.js                    # Lab catalog metadata (add 1 entry per new lab)
├── assets/
│   ├── style.css              # Shared minimalist Codelab & Portal CSS
│   ├── portal.js              # Portal filtering, search, and JP/EN toggle
│   └── codelab.js             # Shared Codelab step engine (sidebar, progress, copy, JP/EN)
└── agent-skills-intro/        # https://upura.github.io/upuractice/agent-skills-intro/
    ├── index.html             # Minimal reusable shell
    └── lab-data.js            # Bilingual step content for this lab
```

## Publishing on GitHub Pages

1. Create a GitHub repository named `upuractice` under `upura`.
2. Push this directory to `main`:
   ```bash
   git init -b main
   git remote add origin https://github.com/upura/upuractice.git
   git add .
   git commit -m "Initial upuractice portal and Agent Skills intro lab"
   git push -u origin main
   ```
3. In GitHub repository **Settings → Pages**:
   - **Source**: Deploy from a branch
   - **Branch**: `main` / `/ (root)`
4. Within ~1 minute, the site goes live at:
   - Portal: `https://upura.github.io/upuractice/`
   - Lab: `https://upura.github.io/upuractice/agent-skills-intro/`

## Adding a New Hands-On Lab

No build tools required:

1. Copy `agent-skills-intro/` to `<new-hands-on-slug>/`.
2. Edit `<new-hands-on-slug>/lab-data.js` with your bilingual (`ja` / `en`) steps.
3. Add one metadata object to `labs.js`.
4. Commit and push to `main` — your new lab is immediately live at `https://upura.github.io/upuractice/<new-hands-on-slug>/`.
