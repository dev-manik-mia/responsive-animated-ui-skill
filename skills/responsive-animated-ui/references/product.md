# Product experiences

For shops, product pages and launches: let the object's own behaviour become the interface. A watch comes apart, ticks and glows. A ring catches light and has a size. A shoe turns over. If the same effect would fit any other product, it is the wrong one.

## The bar

A product page is judged on how the product looks before anything it does. Pick the source for the main product in this order:

1. **The user's photos or 3D model.** Ask first.
2. **Real-time 3D built for the job**, when the object is made of simple solids: watches, jewellery, bottles, cans, speakers, phones, lamps.
3. **Cut-out or generated product images**, for soft or organic things (food, fabric, shoes) that code cannot model well.

A flat vector drawing, CSS shapes or a placeholder box is a wireframe. Never deliver one as the finished product. If none of the three is possible, say so and ask for pictures.

## Find the interactions

Write this table for the product before choosing effects. One row per question a buyer asks.

| Buyer asks | Object's behaviour | Interaction |
|---|---|---|
| What does it look like in my colour? | has finishes | mood swap: product and page recolour together |
| What am I paying for? | has parts, layers or ingredients | exploded view on scroll |
| How good is the detail? | has texture | lens, or a pinned zoom |
| What does the side look like? | is solid | drag to turn |
| Will it fit? | has a size | product scales with the choice, size dial |
| How does it behave in use? | glows, folds, pours, sounds | a switch that shows it |
| Can it be mine? | takes options or words | configurator, live engraving, running price |
| When do I get it? | ships | bag with delivery choices and arrival dates |

Then pick one **signature** (the thing people would describe to a friend) and give each later section one interaction from the table. Three to six in all. A section whose interaction answers no question stays still.

## One 3D product, many poses

The strongest version keeps one object on a fixed canvas and moves it from section to section: large beside the headline, gone for the colour cards, apart, close on its insides, glowing in the dark, then in the buyer's hands. `assets/stage3d.js` does the lighting, scroll blending, pointer tilt, card snapshots and reduced motion. It needs `npm i three esbuild`; bundle to one classic script (`--format=iife`) so the page also opens from disk. You write the model and one pose per section. A worked example is in the repository under `demo/watch/`.

```js
import { createStage } from './stage3d.js';
const stage = createStage({ canvas, model, poses: {
  hero:   (p, narrow) => ({ x: narrow ? .5 : .7, y: narrow ? .34 : .54, h: narrow ? .5 : .93, units: 3.5, rx: -.12, ry: -.45, rz: 0, night: 0 }),
  layers: (p, narrow) => ({ x: .66, y: .5, h: .9, units: 3.5 + p * 1.5, rx: -1.1 * p, ry: 0, rz: .28 * p, night: 0 }),
}, onFrame(pose) { /* move parts, fade lume, by pose numbers */ } });
```

Every pose returns the same keys. Keep a still picture in the HTML for no script and no WebGL, hidden once the canvas has drawn (`html.gl`).

What makes it read as real, not as a toy:
- Metal needs something to reflect: softboxes plus dark strips. An even white room turns steel into grey plastic.
- Bevel every edge. Turn round parts with `LatheGeometry`.
- Vary finishes: polished and brushed side by side.
- Print surfaces with canvas textures (dial, labels, engraving), so words and colours change live.
- Keep glass nearly invisible. Too much reflection washes out the colour under it.
- Small true details sell it: real time on the hands, moving gears, a date that is today's.
- For glow use emissive paint plus additive sprites.

## Stage it
- Product large, on a plain ground that takes its colour from the chosen variant (`--wash`, `--accent`).
- Short headline beside it that says what the interaction does: "Scroll, and it comes apart."
- The product name may sit huge behind the product (`.bigword`). The real `h1` still reads as text.
- A material backdrop from the product's world (strands, grain, fabric) may react to the pointer. Never loop on its own.
- Phone: product first at full width, choices as a row under it, price and add button within thumb reach.

Promo videos of such sites add captions, laptop mockups and props around the screen. That is the video, not the page.

## Ideas by category

Starting points. The product table above decides.

| Category | Signature | Also | Backdrop |
|---|---|---|---|
| Watch | layers part on scroll | dial mood swap, lights off with glowing markers, real-time hands, case back engraving | flat colour from the dial |
| Jewellery | lens and light sweep over the stones | metal swap, size on the piece, ring size dial | hair, silk or velvet (`data-strands`) |
| Sneakers | drag to turn, sole lifts off | colourway repaints the page, size picker | track lines, tread pattern |
| Perfume, cosmetics | bottle parts into notes or ingredients | shade swap on a skin swatch | liquid, soft gradient from the shade |
| Audio | headphones or speaker come apart | noise cancel switch that stills the backdrop | waveform that follows the pointer |
| Furniture | fabric and wood swap | lamp on and off (lights off), dimensions drawn on scroll | room colour, wall and floor |
| Food, drink | ingredients assemble on scroll | flavour repaints the page | ingredient colour field |
| Fashion | fabric lens | colour swap, size guide dial | weave |
| Phones, gadgets | exploded internals | finish swap, screen on and off | dark stage with a torch |

## What the pictures allow

Say which level the user has before promising an effect, and ask for better assets when the signature needs them.

| Assets | You can do | You cannot |
|---|---|---|
| One photo | mood backdrop, lens, light sweep, tilt, pinned zoom, giant name | turn, come apart, recolour the product itself |
| A photo per variant | real colour swap (`data-show="dial:ink"`) | turn |
| 24 to 36 photos around the object | drag to turn (`data-frame`) | free 3D |
| Cut-out layers (PNG, WebP) or SVG | exploded view, lume layer, engraving | free 3D |
| 3D model (GLB) | everything, with `<model-viewer>` or Three.js | works without a fallback photo |

Never fake a level: no CSS-filter "gold version" of a silver product presented as real stock. A drawn SVG product is a mockup, so say so.

## Look before you report

Screenshot every section at desktop and phone width, and each choice changed. Passing `check.mjs` says nothing about beauty. Fix until every answer is yes:

- Would someone believe this is a photo or a render of a real object at first glance?
- Is the product the largest thing on screen, with nothing covering it or cut off by accident?
- Does each section show something the others do not?
- On a phone, are headline and product both clear, not on top of each other?
- Does a mood change repaint the whole page?
- Is mirrored text (backs, insides) the right way round?

## Kit

Load after the motion files.

```html
<link rel="stylesheet" href="motion.css"><link rel="stylesheet" href="product.css">
<script src="motion.js" defer></script><script src="product.js" defer></script>
```

**Mood swap and configurator.** One form drives both. `data-reveal` on a group opens the change as a circle from the control.

```html
<form data-config data-base="480">
  <fieldset class="picks" data-reveal><legend>Dial</legend>
    <label class="pick"><input type="radio" name="dial" value="teal" data-label="Teal" data-vars="--dial:#127c86;--wash:#e2eeee" checked><i style="--sw:#127c86"></i>Teal</label>
    <label class="pick"><input type="radio" name="dial" value="rust" data-label="Rust" data-vars="--dial:#b4531c;--wash:#f4e6da" data-price="20"><i style="--sw:#b4531c"></i>Rust</label>
  </fieldset>
  <img class="sized" data-show="dial:teal" src="teal.webp" alt="Teal dial">
  <img class="sized" data-show="dial:rust" src="rust.webp" alt="Rust dial" hidden>
  <label>Words for the back <input type="text" name="back" maxlength="18"></label>
  <p data-out="back" data-empty="Your words here"></p>
  <p data-out="total">$480</p>
  <button type="button" class="btn-fill" data-add data-name="Meridian">Add to bag</button>
</form>
```

A size choice adds `data-vars="--size:.9"`. For engraving round a case back, put `data-out="back"` on an SVG `<textPath>`.

**Exploded view.** Inside a pinned scene. `--n` orders the layers from top (negative) to bottom. With reduced motion it shows already apart. Keep the stack on screen: `--spread` times the distance between the highest and lowest `--n` should stay under about 40svh, with layers about 27svh wide.

```html
<section class="scene" style="--len:320vh"><div class="pin" data-parts>
  <div data-explode style="--spread:8svh">
    <img data-layer="glass" style="--n:-2" src="glass.webp" alt="Crystal">
    <img data-layer="dial" style="--n:0" src="dial.webp" alt="Dial">
    <img data-layer="case" style="--n:2" src="case.webp" alt="Case">
  </div>
  <div class="picks"><button type="button" class="pick" data-part="dial" aria-pressed="false">Dial</button></div>
  <p data-note="">Point at a part.</p><p data-note="dial" hidden>What the dial is made of.</p>
</div></section>
```

**The rest**

| Effect | Markup |
|---|---|
| Drag to turn | `<div data-spin aria-label="Turn the watch">` holding `img data-frame` per angle, or one `.turning` child (a shallow tilt, not 3D) |
| Lights off | `[data-night]` around `<button data-lights aria-pressed="false">` and the product; glowing layer gets `class="lit"` |
| Magnifier | `<figure data-lens="2.4"><img ...></figure>` |
| Light sweep card | `class="glint"` on the card, image as a direct child |
| Filter that dims | `[data-filter]` with `button data-only="ears"` (empty shows all) and `data-cat="ears"` cards |
| Combed backdrop | `<canvas data-strands>` as first child of a `position:relative` section |
| Live hands | SVG groups with `data-hand="h\|m\|s"`, drawn at 12, `transform-origin` at the centre |
| Size dial | `data-dialer data-table="US 5,49 EU,15.7 mm\|..."` holding a labelled range input and `[data-dial-out]` |
| Bag | `<dialog data-bag>` with `ul[data-bag-list]`, `[data-bag-total]`, `[data-bag-close]`, delivery radios `data-days data-price` with a `[data-arrives]` span; open with `data-bag-open`, count in `data-bag-count` |

Events for your own code: `config` (`detail.total`, `detail.summary`) and `dial`. The bag is a front end only: connect checkout to the real shop, and take prices, stock and delivery times from the user.
