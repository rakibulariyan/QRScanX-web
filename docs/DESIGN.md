# Design System — QR ScanX Pro Website

Aligned with the QR ScanX Pro Android app design identity (`Stitch DESIGN.md` and launcher brand icon).

## Color Palette

### Dark Theme (Default)
| Token | Value | Usage |
| --- | --- | --- |
| `--bg` | `#031525` | Primary page canvas |
| `--surface` | `#102B42` | Elevated cards, generator panels, header/footer |
| `--surface-2` | `#1C3B53` | Secondary containers, chips, inputs, hover fills |
| `--border` | `#254A67` | Hairline 1px borders |
| `--text` | `#D1E5FC` | High-emphasis primary text |
| `--text-muted` | `#AEC4DA` | Secondary text, labels, metadata |
| `--primary` | `#3095DC` | Primary CTAs, active tabs, focus rings |
| `--primary-hover` | `#2582C6` | Primary hover state |
| `--accent` | `#20C997` | Confirmation states, laser scan accents, verified highlights |
| `--warning` | `#F4B740` | Contrast warnings, UPI safety notices |
| `--danger` | `#F06A7E` | Validation errors |

### Light Theme (Refined — Dark Theme Preserved Unchanged)
| Token | Value | Usage |
| --- | --- | --- |
| `--bg` | `#FFFFFF` | Main page canvas |
| `--bg-alt` | `#F3F7FC` | Alternating section backgrounds |
| `--surface` | `#FFFFFF` | Pure white cards, panels, header, accordions |
| `--surface-2` | `#EDF3F9` | Secondary subtle blue-gray chips & tracks |
| `--border` | `#DCE5EF` | Defined hairline card & section borders |
| `--input-bg` | `#F8FAFC` | Inputs, selects, textareas |
| `--input-border` | `#CBD5E1` | Input borders |
| `--text-strong` | `#071B30` | Headings (17.38:1 on white) |
| `--text` | `#334155` | Body text (10.35:1 on white) |
| `--text-muted` | `#52647A` | Secondary text (6.06:1 on white, 5.64:1 on `#F3F7FC`) |
| `--primary` | `#0875D1` | Primary CTAs, focus rings, active tabs (4.69:1 on white) |
| `--primary-hover` | `#055BA8` | Primary hover & active nav text on `#E5F2FF` |
| `--primary-soft` | `#E5F2FF` | Icon & active nav soft backgrounds |
| `--secondary` | `#0F2942` | Deep navy brand contrast |
| `--accent` | `#008C72` | Accent icons, indicators, graphical highlights |
| `--accent-text` | `#00705B` | WCAG AA small accent text (6.05:1 on white, 5.50:1 on `#E6F8F1`) |
| `--accent-soft` | `#E6F8F1` | Success & privacy strip backgrounds |
| `--shadow-card` | `0 2px 4px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.06)` | Light-mode card elevation |
| `--footer-bg` | `#071827` | Deep navy footer retained even in light mode |

#### Light Theme Section Rhythm
Header (`#FFFFFF`, elevated) → Hero (soft blue/cyan/white radial gradient) → QR Generator (`#FFFFFF`) → Free Tools (`#F3F7FC`) → Speed, Privacy & Reliability (`#FFFFFF`) → Android Features (`#F3F7FC`) → Android Screenshots (`#FFFFFF`) → Download CTA (deep navy-blue gradient) → FAQ (`#F3F7FC`) → Footer (`#071827`).

### Theme Switching
- Modes: `dark`, `light`, `system`.
- Stored under `localStorage["qrscanx-theme"]`.
- Applied synchronously via an inline `<head>` script before paint to prevent theme flash.

## Typography
- **Display / Headings:** `Outfit Variable` (self-hosted via `@fontsource-variable/outfit`)
- **Body / UI / Controls:** `Inter Variable` (self-hosted via `@fontsource-variable/inter`)
- **Data / Payload Readouts:** System monospace stack with `tabular-nums`

## Layout & Spacing
- Max content width: `1200px` (`max-w-6xl` / `max-w-7xl` responsive container).
- Compact balanced header height (`64px`), sticky with subtle solid/translucent border.
- Interactive touch targets: minimum `44px–48px` height/width on buttons and toggles.
- Consistent `rounded-xl` / `rounded-2xl` cards and `rounded-full` primary pill CTAs.
- Subtle gradients only — no noisy glassmorphism or heavy animations.
