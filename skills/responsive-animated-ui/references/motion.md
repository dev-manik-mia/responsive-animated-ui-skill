# Motion kit

No libraries. Put both files in the project:

```html
<link rel="stylesheet" href="motion.css">
<script src="motion.js" defer></script>
```

Set `--bg --ink --line --accent` on your own `:root`, after `motion.css`. Everything is opt in. Reduced motion and short landscape screens get a still page automatically.

Selling an object? Start with [product.md](product.md); these are the supporting effects.

## Pick by what the content says

| Content | Effect | Markup |
|---|---|---|
| Headline arriving | word or letter reveal | `data-split="words\|chars"`, `data-how="turn\|fade\|drop"` |
| Block entering | rise, fade, blur, left, right, grow, settle, flip, page | `data-fx="rise" data-delay="200"` |
| List entering | stagger | parent `data-stagger="rise" data-gap="90"` |
| Photo uncovering | up, down, wipe, wipe-r, doors, iris, slant | `<figure class="frame" data-fx="iris"><img ...></figure>` |
| Depth in one photo | slow drift | `<figure class="frame"><img data-par=".16"></figure>` |
| Progress, journey | line that draws | `<div data-scrub="mid"><svg><path data-draw ...></svg></div>` |
| Anything tied to scroll | `--p` from 0 to 1 | `data-scrub="in\|mid\|view"`, then `calc(var(--p) * ...)` in CSS |
| Story in stages | pinned scene | see below |
| Gallery or range | sideways rail | `<section class="rail"><div class="pin"><div class="track">` |
| Steps or plans | stacked cards | `<div class="stack">` with solid background children, `--stack-top` under a fixed header |
| A real quantity | counter | `<span data-count="48" data-pre="" data-post=" seats">48 seats</span>` |
| Text link | underline draws | `class="u-link"` |
| Secondary action | fill from bottom | `class="btn-fill"`, set `--fill --fill-ink` |
| First visit | loader with counter | `<div data-loader><p data-loader-count>0</p><i></i></div>` as first child of body |
| Questions | smooth accordion | `<div data-one><details class="acc"><summary>..</summary><div class="in-acc"><p>..</p></div></details></div>` |
| Views of one thing | tabs | `data-tabs` with `role=tablist/tab/tabpanel` |
| Carousel | drag and swipe | `data-slider` with `.slides`, `[data-prev]`, `[data-next]`, `[data-at]` |
| Photo set | viewer | `data-gallery` with `<button class="zoom"><img></button>` |
| Before and after | compare | `data-compare` with `style="--x:50%"` and a range input |
| Calendar, address | buttons | `data-ics="title\|20270306T100000\|20270306T130000\|place"`, `data-copy="text"` |
| Pointer extras | tilt, photo following a list | `data-tilt="6"`, `data-peek` with `data-img` rows |
| Header | hides on scroll down | `<body data-nav="float">` with `.nav` |
| Reading position | top progress line | `<div class="bar"></div>` |

Wrap the first screen in `data-now` so it plays on load. `style="--fx:2s"` changes a duration.

## Pinned scene

```html
<section class="scene" style="--len:300vh"><div class="pin">
  <p data-step="0">First</p><p data-step="1">Second</p>
</div></section>
```

The kit adds `on` to the current step and `past` to earlier ones. You write the look, and it must still read when the scene is flattened:

```css
html.js:not(.calm) .scene .pin{display:grid;place-items:center}
html.js:not(.calm) .scene [data-step]{grid-area:1/1;opacity:0}
html.js:not(.calm) .scene [data-step].on{opacity:1}
```

The same pattern with `--p` gives a hero that changes as the visitor scrolls: scale a photo, fade a headline.

## Timing
Feedback 0.3s, entrances 0.6 to 1.1s, easing `cubic-bezier(.22,1,.36,1)` or `(.16,1,.3,1)`. Move a few pixels on hover, not more. Keep native scrolling: smooth scroll libraries break anchors, keyboard scrolling and find in page.

## Limits
- `data-split` rebuilds the heading. Put links and `<br>` inside it freely, but no other controls.
- Arabic, Bangla and Devanagari split by word only, so letters stay joined.
- The loader costs the visitor time. Use it for a brand or portfolio site, not a shop or an app.
