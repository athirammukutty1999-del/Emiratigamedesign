# Emirati Runner 3D

A browser-based 3D endless-runner prototype with three progressive stages, coin collection, lane switching, jumping, sliding, obstacles, score HUD, keyboard controls and mobile touch controls.

## Run locally
Because this project uses JavaScript modules, serve it from a local web server (do not open `index.html` directly).

**Python**
```bash
python -m http.server 8000
```
Then open `http://localhost:8000`.

## Publish on GitHub Pages
1. Create a new GitHub repository.
2. Upload all files in this folder to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Open the published Pages URL after deployment completes.

## Controls
- Desktop: Left/Right arrows or A/D to change lanes; Up/Space/W to jump; Down/S to slide.
- Mobile: use the four on-screen buttons.
- Pause: top-right button.

## Notes
- Three.js is loaded from jsDelivr, so an internet connection is required.
- This is a playable starter game, not a finished commercial game. Art, sound, character animation, collision tuning and level design can be expanded.
