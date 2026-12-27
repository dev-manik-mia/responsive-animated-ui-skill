---
name: responsive-animated-ui
description: Use when building, redesigning or reviewing a web page, shop, product page, landing page or UI that should work from phone to desktop, have scroll animations, transitions or hover effects, or stop looking AI-generated. Triggers include responsive, mobile layout, animation, motion, parallax, reveal on scroll, hover effect, page loader, ecommerce, product showcase, configurator, variant picker, 360 view, exploded view, eye-catching, unique design, unslop, AI slop, looks generic, looks vibecoded.
---

# Responsive animated UI

Three things have to hold at once: the page works at every width, it looks designed for this one product, and its motion helps the reader. Work in the order below, because motion added to a broken or generic layout only makes it slower to fix.

## Steps

1. **Look.** For an existing page, open it and screenshot it first: `node scripts/check.mjs <file or url> --out before`. Keep its content, features, section order and stack.
2. **Direction.** Write five lines: product, character, world, moments, signature (defined in [references/unslop/UNSLOP.md](references/unslop/UNSLOP.md)). Show them and wait, unless the user already said to just build. If the page sells or launches an object (shop, product page, showcase), read [references/product.md](references/product.md) first: its buyer question table decides the signature and the interactions.
3. **Layout, phone first.** Follow [references/responsive.md](references/responsive.md).
4. **Unslop.** Read [references/unslop/signs.md](references/unslop/signs.md), list what the page shows, then run the passes in [references/unslop/UNSLOP.md](references/unslop/UNSLOP.md). Exact values are in [references/unslop/tokens.md](references/unslop/tokens.md).
5. **Motion.** Choose effects from [references/motion.md](references/motion.md). Copy `assets/motion.css` and `assets/motion.js` into the project, plus `assets/product.css` and `assets/product.js` for product pages, and `assets/stage3d.js` when the product is shown in 3D. Do not rewrite them from memory.
6. **Check.** `node scripts/check.mjs <file or url>` must print ALL PASSED. Then read the screenshots at 375, 768 and 1280: passing does not mean it looks right.
7. **Report** the direction, what changed, which effects were used and where, and anything not checked.

## Rules that decide arguments

- Motion stays if it explains content or answers the visitor (scroll, hover, click). Decorative loops go.
- Every page must be fully readable with reduced motion on and with scripts off.
- One or two large effects per page. More than that and none of them reads. Product pages: one signature for the page and at most one interaction per section, each answering a buyer's question.
- A product page shows the product as a photo, render or lit 3D model. A flat drawing is a wireframe, never the finished page.
- The product's behaviour picks the effect. A watch page and a perfume page should not be swappable.
- No invented claims, names, numbers or testimonials presented as real.
- Use the user's photos, or CC0 and public domain ones with the source recorded. Never copy code, photos or text from a reference site.

## Common mistakes

| Mistake | Do instead |
|---|---|
| Animating `width`, `height`, `top` | Animate `transform`, `opacity`, `clip-path` |
| Hover as the only way to see something | Show it on touch and keyboard too |
| Pinned or sideways scene on a short screen | Let it fall back to normal flow (the kit does) |
| Own class named `dim`, `lit`, `lens`, `glint`, `pick`, `dark` on product pages | Pick another name, the product kit styles these |
| Own class named `in`, `on`, `past`, `box`, `bar`, `acc`, `scene`, `pin`, `rail`, `track`, `slides`, `zoom`, `frame`, `peek`, `solid`, `away`, `stack` | Pick another name, the kit styles these |
| Reporting a page as done because the checker passed | Look at the screenshots and compare them with the bar in product.md |
| Same fade-ups and card hovers on a product page | Build from the object: parts, finishes, size, light |
| Fixed `100vh` hero on phones | `min-height: 100svh` |
| React or Vue: kit runs before the component renders | Load it once after mount, or port only the CSS and the pattern |
