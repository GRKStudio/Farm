# Slide 13 "Results and Features" Design

## Summary
Add a new Slide 13 that communicates project results and a differentiating feature. The slide is split into three unequal vertical zones: a short title area on top, a 3x2 center grid that alternates image placeholders with text blocks, and a bottom feature block with a blue-to-azure gradient background.

## Layout
- Top zone: single line title, left-aligned, with extra breathing room above and below.
- Middle zone: 3x2 grid that fills the majority of the slide height.
  - Row 1 order: K T K
  - Row 2 order: T K T
  - K = image placeholder tile, T = text tile.
  - All tiles share equal width and height for clean alignment.
- Bottom zone: a wide rounded block spanning the slide width, with a gradient background and a paragraph describing the project feature.

## Copy
- Use the Russian copy provided in the requirements:
  - Title line (top zone).
  - Three results statements (one per text tile).
  - Feature paragraph (bottom zone).
- Image placeholder tiles should display the label "In progress" (in Russian, as provided), centered in the tile.

## Visual Style
- Title: bold, slightly larger than body, with subtle tracking for readability.
- Text tiles: small heading (e.g., "Result 1/2/3") and body text beneath; align top-left.
- Image tiles: thin border, soft inner gradient, centered placeholder label.
- Bottom feature block: stronger contrast, rounded corners, blue-to-azure gradient, comfortable padding.

## Responsive Sizing
- Add a Slide 13 sizing object (similar to other slides) with width-based scaling for 1280, 1920, 2560 widths.
- Variables to include: title font size, body font size, tile padding, grid gap, tile radius, bottom block padding, and placeholder font size.
- Compute grid height as a function of slide width to keep the grid proportionate across resolutions.

## Animation
- Title: fade-up on slide entry.
- Grid tiles: staggered reveal with a subtle upward motion.
- Image placeholders: gentle shimmer or pulse for the placeholder frame.
- Bottom block: slow gradient shift.
- All animations must be gated by the active slide class so they trigger when the slide becomes active.

## Acceptance Criteria
- Slide 13 is added to the deck after Slide 12.
- Three-zone layout is visually balanced and consistent across 1280/1920/2560 widths.
- The K/T pattern is correct (K T K / T K T).
- Placeholder tiles show the "In progress" label in the correct language.
- Animations replay on slide entry and do not trigger when the slide is inactive.
