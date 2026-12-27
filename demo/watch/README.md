# Watch demo

Open `index.html`. It works from disk, with no server.

The watch is built in code (`src/watch.js`) and shown on the skill's 3D stage (`assets/stage3d.js`). `watch.bundle.js` is the built file. To rebuild, from the repository root:

```bash
npm i --no-save three esbuild
npx esbuild demo/watch/src/main.js --bundle --minify --format=iife --legal-comments=eof --outfile=demo/watch/watch.bundle.js
```

Three.js is MIT and Archivo is SIL OFL. Their licences are in `vendor/`. Aster is an invented brand.
