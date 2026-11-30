# Emirati Runner 3D — Coin Quest

A browser-playable 3D runner featuring an Emirati student character in a white kandura and ghutra, animated running limbs, UAE-inspired environments, coin collection, obstacles, jumping, sliding, and three coin-gated levels.

## Exact level conditions
- Level 1: collect **10 coins** to unlock Level 2.
- Level 2: collect **20 coins** to unlock Level 3.
- Level 3: collect **30 coins** to win the game.

The level coin counter resets when a new level begins. Total coins remain visible.

## Run locally
The game loads Three.js from jsDelivr, so an internet connection is required.
Run a local web server in this folder:
```bash
python -m http.server 8000
```
Open `http://localhost:8000`.

## Publish on GitHub Pages
1. Create a GitHub repository.
2. Extract this ZIP and upload `index.html`, `style.css`, `game.js`, and `README.md` to the repository root.
3. Go to **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Open the GitHub Pages URL after deployment.

## Controls
- Left / Right arrows or A / D: change lanes
- Up / Space / W: jump
- Down / S: slide
- Mobile: use on-screen arrow and action buttons
- Pause: top-right button

## Important
This is an original playable 3D browser-game starter project. The student character is assembled from animated 3D meshes rather than a flat image or a licensed scanned character model. It is not a photorealistic AAA game; higher-fidelity custom character models, sound, voice, and professionally authored level art can be added in future versions.
