# Design notes

One number first, one accent colour, gauges you can read without a chart legend.

## Layout by breakpoint

| Area | Desktop (1024px and up) | Tablet (640-1023px) | Phone (under 640px) |
|---|---|---|---|
| Navigation | Top pill, centred | Top pill, left | Bottom tab bar |
| Today hero | Score card left, tall tank right, years below | Same, smaller tank | Score card, then a wide short tank, then years |
| Today lists | Factors left, past years right | Side by side | Stacked |
| My pay | Checker left, typical pay right | Stacked under 840px | Stacked, one field per row |
| States | Detail right (sticky), ranking left | Detail on top (sticky) under 840px | Detail on top (sticky) |

The `.reverse` split puts the detail panel first in the markup, so it sits on top when stacked. At 840px and above it takes the left column.

## Components

| Component | File | Spec |
|---|---|---|
| Hero metric | `views/Today.jsx` `.readout` | Display size, counts up in 800ms, followed by a weather word, one plain sentence and the change on the year |
| Scene | `components/Scene.jsx` | SVG city. Sun at 70+, clouds at 50-69, rain below 50. Share of lit windows equals the score |
| Tank | `components/Tank.jsx` | `role="meter"`, liquid height equals the level, dashed threshold marks, `alert` turns it orange |
| Level | `components/Tank.jsx` | 8px horizontal fill used in lists |
| Glass card | `.glass` | 24px radius and padding, 24px blur, 1px edge, soft ambient glow |
| Current and history lists | `.split` | Left is the selected year's factors, right is every year as a button |
| Tour | `components/Tutorial.jsx` | Four steps with a spotlight, Skip and Escape, shown once, replayed with `?` |

## Tokens (`src/styles.css`)

| Group | Values |
|---|---|
| Spacing | 8, 16, 24, 32, 48, 64, 96px |
| Radius | 16, 24px |
| Type | display `clamp(64px, 14vw, 160px)`, heading 24px, body 16px, micro 12px; tabular numerals. Figures beside a tank use a smaller display, 48-64px |
| Neutrals | `--ink`, `--ink-2`, `--bg`, `--glass`, `--edge`, `--track`, `--liquid`, set per theme |
| Alert | `--alert`: `#ff7a1a` dark, `#c2540a` light (darker for text contrast) |

Orange marks one thing per screen: the weakest factor, pay below the minimum wage, or the state with the highest unemployment.

## Motion

Theme change spreads from the toggle button and view changes cross-fade (View Transitions API, instant where unsupported). Cards rise in, tanks fill with a slight overshoot, the train and clouds loop. `prefers-reduced-motion` turns all of it off.
