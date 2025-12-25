# Slide 14 Final Screen Design

## Summary
Create a final slide that thanks the audience and provides two scannable QR codes (GitLab site + GitLab farm code). Use ReactBits effects: ChromaGrid for ambient background, MagicBento for text and QR cards.

## Layout
- Full-slide ChromaGrid as a soft background layer (low opacity, pointer-events disabled).
- Foreground content stacked vertically:
  1) Title card: "Спасибо за внимание" with a short subtitle.
  2) Two QR cards side-by-side: "GitLab сайта" and "GitLab фермы".
- Keep the top-right logo visible as per other slides.

## Visual Style
- Title card uses MagicBento (glow/spotlight), minimal content for clarity.
- QR cards are MagicBentoCard containers with square QR area and caption underneath.
- Use a soft neon palette matching existing slides; avoid fuzzy text.

## Responsive Sizing
Add Slide14Sizing based on width (1280/1920/2560). Include:
- titleFontSizePx
- subtitleFontSizePx
- cardPaddingPx
- cardRadiusPx
- qrSizePx
- gridGapPx

## Animation
- Use fade-up for title and subtitle.
- Stagger QR cards with reveal-stagger delays.
- MagicBentoSpotlight enabled for the foreground cards.
- Background ChromaGrid remains subtle and static.

## QR Rendering
- Use `react-qr-code` with temporary URLs:
  - https://gitlab.com/a-farm/website
  - https://gitlab.com/a-farm/farm-code
- QR containers keep 1:1 aspect ratio.

## Acceptance Criteria
- Slide 14 appears after Slide 13.
- Title + subtitle appear above the two QR cards.
- QR codes are scannable and sized appropriately at 1280/1920/2560.
- ReactBits effects visible but not overwhelming.
