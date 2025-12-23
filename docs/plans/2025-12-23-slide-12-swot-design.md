# Slide 12: SWOT Analysis — Design

## Context
Slide 12 introduces a SWOT analysis layout with four color-coded cards. The slide follows the existing presentation structure in `src/app/presentation/page.tsx`, keeps the global brand logo pinned in the top-right (not excluded), and scales cleanly at 1280x720, 1920x1080, and 2560x1440.

## Layout
The slide uses a single `article` container with the standard page padding and a centered max-width wrapper (same pattern as slides 6–11). A title row sits at the top-left: "SWOT анализ". The remaining space is a 2x2 grid that fills the available height. Each card has rounded corners and a subtle border to match the existing visual language while relying on its gradient background for identity.

## Content
Each card contains a bold title and three bullet points:
- Сильные стороны (top-left, blue→green)
- Слабые стороны (top-right, blue→orange)
- Возможности (bottom-left, blue→black)
- Угрозы (bottom-right, blue→purple)
The bullet text matches the supplied SWOT statements and uses a consistent list style with balanced line height.

## Styling and Gradients
Card backgrounds are set per-card using inline gradients (Option A). Example gradients:
- Strengths: `linear-gradient(135deg, #0b2b57, #1bbfa4)`
- Weaknesses: `linear-gradient(135deg, #0b2b57, #f08a35)`
- Opportunities: `linear-gradient(135deg, #0b2b57, #0b0f1a)`
- Threats: `linear-gradient(135deg, #0b2b57, #7a3cff)`
Text color stays near-white to preserve contrast across gradients.

## Responsive Sizing
Add a `computeSlide12Sizing` helper to define title size, card gap, card padding, card radius, and body typography for the three target widths. Use these values in inline styles to keep the 2x2 grid legible on all resolutions without overflow.

## Behavior and Error Handling
No interaction is required. The slide renders like other static slides with existing navigation. No extra runtime state or error handling is needed.

## Testing / Verification
Manual check at 1280x720, 1920x1080, and 2560x1440 to confirm:
- grid fills the content height without clipping,
- text remains readable and aligned,
- gradients do not reduce legibility.
