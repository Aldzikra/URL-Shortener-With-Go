# Docs — snip (URL Shortener)

Design canvas: https://claude.ai/artifact/74sgfnHs2gsPQT2EkFoMMf

## Assets

```
assets/
├── favicon.svg              # app icon (dark mark)
├── logo/
│   ├── logo-mark-dark.svg   # mark on dark tile — for light backgrounds
│   ├── logo-mark-light.svg  # mark on white tile — for dark backgrounds
│   ├── logo-full-dark.svg   # mark + "snip" wordmark, dark text
│   └── logo-full-light.svg  # mark + wordmark, white text (dark backgrounds)
└── icons/                   # 24×24, stroke 2, stroke="currentColor"
    link · check · copy · edit · trash · search · close · clock
```

Icons use `currentColor`, so they take the text color of their parent:

```tsx
<span className="text-neutral-500"><img src="/icons/copy.svg" alt="" /></span>
```

For Next.js, copy the files you need into `web/public/` (or import them as React components with SVGR).
The wordmark uses Inter 700 — load Inter in the app, or outline the text for use outside the app.

## Design tokens

| Token | Value | Use |
|---|---|---|
| ink | `#121212` | text, dark panels |
| ground | `#F6F6F3` | page background |
| surface | `#FFFFFF` | cards, inputs |
| border | `#E4E4DF` | dividers, card borders |
| muted | `#55554F` / `#6A6A63` | secondary text |
| accent | `#3B3BF5` | primary buttons |
| link | `#2F2FE0` | short codes, links |
| success | `#E7F6EC` / `#166534` | Active badge |
| neutral | `#EFEFEA` / `#55554F` | Paused badge |
| danger | `#FDECEA` / `#9F1C12`, `#B42318` | Expired badge, delete |

**Type:** Inter 400/500/600/700 for UI · JetBrains Mono 500/600 for short codes.
**Radius:** 8px buttons · 10px inputs · 12px cards · 16px panels · 999px badges.
**Touch targets:** min 44px. Mobile inputs 16px font (prevents iOS zoom).
