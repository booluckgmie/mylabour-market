# Design notes

One number first, one accent colour, and the simplest chart that answers each question.

## Layout by breakpoint

| Screen | Desktop (1024px and up, 640px tall or more) | Tablet (640-1023px) | Phone (under 640px) |
|---|---|---|---|
| All | One window, no page scroll; long panels scroll inside | Page scrolls | Page scrolls, tab bar at the bottom |
| Today | Dial and years left; factors and score line right | Dial first, then the rest | Same as tablet |
| My pay, Method | Two panels | Stacked under 840px | Stacked, one field per row |
| States | Map left; detail and ranking right | Map, detail, ranking | Same as tablet |
| Trends | Three cards per row from 1280px, two below | Two, then one under 840px | One per row |

## Which chart for which question

| Question | Form | Where |
|---|---|---|
| How good is the market now? | Dial with three named zones | Today, Method |
| How has it changed? | Line | Score, salary index, monthly survey, ratios |
| Is pay beating prices? | Two lines, inflation dashed | Trends, Pay |
| How many? | Columns | Vacancies, jobs created |
| Optimistic or pessimistic? | Columns above and below zero | Business confidence |
| Which is bigger? | Ranked bars | Industries, jobs, states |
| How far apart are two values? | Two dots joined by a line | Wage gap |
| What moved the score? | Shaded table | Trends, Summary |

Every yearly and monthly chart has a "Show numbers" table. Charts with many points label the high, the low and the latest, and show each value on touch or hover.

## Components

| Component | File | Spec |
|---|---|---|
| Charts | `components/Charts.jsx` | LineChart, ColumnChart, Bars, Dumbbell, Dial, Numbers. SVG drawn at the measured pixel size |
| Scene | `components/Scene.jsx` | SVG city behind Today. Sun at 70+, clouds at 50-69, rain below 50. Share of lit windows equals the score |
| Glass card | `.glass` | 24px radius and padding, 24px blur, 1px edge, soft ambient glow |
| Tour | `components/Tutorial.jsx` | Four steps with a spotlight, Skip and Escape, shown once, replayed with `?` |

## Tokens (`src/styles.css`)

| Group | Values |
|---|---|
| Spacing | 8, 16, 24, 32, 48, 64, 96px |
| Radius | 16, 24px |
| Type | headline figure 40-64px, heading 24px, body 16px, micro 12px; tabular numerals |
| Neutrals | `--ink`, `--ink-2`, `--bg`, `--glass`, `--edge`, `--track`, `--line` (data colour), set per theme |
| Alert | `--alert`: `#ff7a1a` dark, `#c2540a` light (darker for text contrast) |

Orange marks one thing per screen: the weakest factor, pay below the minimum wage, or the state with the highest unemployment.

## Motion

Theme change spreads from the toggle button and view changes cross-fade (View Transitions API, instant where unsupported). Cards rise in, the dial needle swings with a slight overshoot, the train and clouds loop. `prefers-reduced-motion` turns all of it off.
