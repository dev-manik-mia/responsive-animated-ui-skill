# Responsive rules

Write the phone layout as the default, then add space with `min-width` queries.

## Page
- `<meta name="viewport" content="width=device-width,initial-scale=1">`. Never disable zoom.
- Container: `width: min(1200px, 100% - 32px); margin-inline: auto`.
- `main, footer { overflow-x: clip }` as a safety net, not as the fix for a wide element.

## Layout
- Break where the content breaks, not at device names. Usual points: 640, 840, 1024.
- Grids: `repeat(auto-fit, minmax(min(280px, 100%), 1fr))`. Text columns use `minmax(0, 1fr)` so long words cannot push the page wide.
- Component width decides component layout: `container-type: inline-size` and `@container`.
- Wide things (tables, plans, timelines) scroll inside their own box with `tabindex="0"` and a label.

## Type and space
- Fluid display type: `font-size: clamp(36px, 8vw, 96px)`. Body text stays 16px or more, nothing under 12px.
- Line length 45 to 75 characters: `max-width: 65ch`.
- Spacing on a 4px scale. Section padding `clamp(48px, 8vw, 128px)`.

## Touch and input
- Targets 44x44px or more, including icon buttons and footer links.
- Inputs 16px or more, or iOS zooms on focus. Use the right `type` and `autocomplete`.
- Guard hover styling with `@media (hover: hover)` when it would stick after a tap.
- Visible `:focus-visible` on everything that can be used.

## Images
- Always `width`, `height` and `alt`, with `img { max-width: 100%; height: auto }` so the attributes do not stretch the picture. `loading="lazy"` below the first screen, never on the hero.
- `srcset` and `sizes` for large photos. Crop with `object-fit: cover` and set `object-position` on purpose.

## Small screens are not a shrunken desktop
- Navigation collapses to one menu button that closes on Escape and on choosing a link.
- Stack in reading order: headline, action, visual.
- Test a phone held sideways: little height, so no full screen scenes.
