# Angel's Dollhouse

A dollhouse you can build, decorate and live in. Made for a Lenovo Idea Tab Pro Gen 2, and it runs on any Android 10+ tablet or phone. It works offline and collects nothing.

**[Download the latest app](https://github.com/Beefnasty96/Angels-dollhouse/releases/latest/download/AngelsDollhouse.apk)**, open it on the tablet, and allow installs from the browser when Android asks. Installing a newer version over the old one keeps the saved houses.

## Working on it

```
npm install
npm run dev     # play it at http://localhost:8080
npm test        # house rules and path-finding
npm run build   # bundle, and copy into the Android app
```

Every push to `main` builds the app and publishes it as a release.

| File | What it holds |
| --- | --- |
| `src/catalog.js` | Furniture, what dolls can do with it, and colours |
| `src/styles.js`, `src/extras.js` | Matching furniture collections (10 styles) and one-off pieces |
| `src/patterns.js` | The wallpaper, floor and fabric designs |
| `src/clothes.js` | Everything dolls can wear, and upgrading dolls saved by the first version |
| `src/textures.js` | Drawing patterns and faces |
| `src/state.js` | The house, the rules for what fits, and saving |
| `src/house.js` | Building the 3D house |
| `src/doll.js`, `src/sim.js`, `src/nav.js` | Dolls and pets: looks, behaviour, walking |
| `src/edit.js`, `src/main.js`, `src/ui.js` | Moving things, touch, menus |
| `android/` | The Android wrapper |

`android/dollhouse.keystore` is public, so it only proves that a build can update this app, not who made it. Install builds from this repository's releases only. Use a private key before putting the app in a store.

Built with [three.js](https://threejs.org) (MIT) and the [Fredoka](https://fonts.google.com/specimen/Fredoka) font (OFL).
