# Level 0: backrooms party horror
TV shows the game, phones are controllers (1-4 players).

## Publish on GitHub Pages
1. Create a repo and upload these files to its root.
2. Settings > Pages > Deploy from a branch > `main` / `(root)`.
3. Open the `https://USER.github.io/REPO/` link on the TV browser, scan the QR.

## Play
Collect 5 fuses, then all standing players meet at the green door.
Running is faster but louder. Get close to a downed friend (green light) for 1 s to revive.

## Controls
Phone held sideways: left stick moves, right pad looks around, Run button toggles sprint. The TV is split into one first-person view per player.

## Notes
- Needs internet: PeerJS public server pairs phones with the TV. Some strict Wi-Fi networks block it.
- Models are in `models.js`; view them at `gallery.html`.

## Realistic models (Mixamo, free Adobe account)
1. On mixamo.com pick a character (monsters: try "Mutant", "Warrok", "Parasite"; zombies for more).
2. Pick a walk animation, tick "In Place", download as FBX Binary, With Skin.
3. Rename to lanky.fbx or grinner.fbx (players: hazmat, explorer, clerk, miner) and put it in `assets/`.
Keep each file small (under 25 MB for GitHub web upload). Check Adobe's terms before putting raw files in a public repo.
