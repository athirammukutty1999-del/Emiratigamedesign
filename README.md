# Emirati City Quest 3D

Third-person, Dubai-inspired city runner with a behind-the-player camera, Emirati-style student avatar fallback, city blocks, roads, palms, street lamps, coin missions, obstacles and mobile controls.

## Mission progression
- Mission 1 / Desert District: collect 10 coins.
- Mission 2 / Old Dubai: collect 20 coins.
- Mission 3 / Downtown UAE: collect 30 coins.
Collecting the target unlocks the next mission. Complete mission 3 to win.

## Run
Requires internet for Three.js CDN:
```bash
python -m http.server 8000
```
Open http://localhost:8000

## GitHub Pages
Upload the files to the repository root, then Settings → Pages → Deploy from a branch → `main` → `/ (root)`.

## Controls
WASD or arrow keys to steer/move, Space to jump, Shift to sprint. Touch controls are included.

## Asset and realism note
The included Emirati outfit is a procedural 3D fallback, not a photorealistic scanned character. For a truly realistic character and animation, add a properly licensed GLB/FBX Emirati student model with a rigged run cycle. The included avatar is a procedural placeholder, not a photorealistic human model. This is a playable prototype, not a finished AAA open-world game.
