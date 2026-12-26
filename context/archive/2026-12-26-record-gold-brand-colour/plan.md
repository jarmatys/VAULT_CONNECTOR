# Plan: record-gold-brand-colour

## Findings

- No icon exists: no tracked `svg`, `png`, `ico` or `webp` file outside dependencies, no web app manifest, no `icons` in
  the metadata of `src/app/layout.tsx`. `DESIGN.md` lists "Logo and favicon" as open.
- No competing brand colour: `DESIGN.md` says the product has no brand accent of its own. Its `primary` blue is the
  theme's action colour, not a brand.
- WCAG contrast: white on `#CA8A04` 2.94:1 (fails the 4.5:1 the issue asks for); `#1C1917` on `#CA8A04` 5.95:1;
  `#FACC15` on `#1C1917` 11.42:1.

## Decisions (auto)

- Dark glyph on gold in the light scheme, `#FACC15` glyph on a dark background in the dark scheme: the contrast above.
- The colour is for the icon and the brand only. Screens keep the theme's tokens, and the sidebar's "V" mark stays.

## Phases

### Phase 1: record the colour

- `DESIGN.md`: the brand colour under "Identity", the sentence that denied a brand accent, the "Open" entry.
- Done when: the lint (with the language gate), typecheck and unit suite are green and the doctor exits 0.

## Progress

### Phase 1: record the colour

#### Automated

- [x] 1.1 `DESIGN.md` records the colour; the gates and the doctor are green — ad4e5e2 (verified by agent: typecheck and lint exit 0, 871 of 871 unit tests, doctor exit 0)
