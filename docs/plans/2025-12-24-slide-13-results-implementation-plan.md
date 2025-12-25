# Slide 13 Results and Features Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add Slide 13 ("Результаты и особенность") with a 3-zone layout, placeholder image tiles, and slide-activated animations.

**Architecture:** Extend the sizing system in `src/app/presentation/page.tsx` with a new Slide 13 sizing object, add a dedicated render block for slide index 12, and add a small placeholder shimmer animation in `src/app/presentation/animations.css`.

**Tech Stack:** Next.js (app router), React, Tailwind utilities, custom CSS animations.

> **Note:** Baseline tests currently fail (`maintenance-page` and `presentation-page`). Record failures and proceed only with approval.

---

### Task 1: Update presentation test expectations for the new slide

**Files:**
- Modify: `src/__tests__/presentation-page.test.tsx`

**Step 1: Write the failing test**

Update the slide count and add an expectation for the new slide title:

```tsx
expect(screen.getByText("SWOT анализ")).toBeInTheDocument();
expect(screen.getByText("Результаты и особенность")).toBeInTheDocument();
expect(screen.getByText(/1\s*\/\s*13/i)).toBeInTheDocument();
```

**Step 2: Run test to verify it fails**

Run:
```bash
npm test -- src/__tests__/presentation-page.test.tsx
```
Expected: FAIL (baseline error: invalid component type in `PresentationPage`).

**Step 3: Commit**

```bash
git add src/__tests__/presentation-page.test.tsx
git commit -m "test: expect slide 13 in presentation"
```

---

### Task 2: Add Slide 13 sizing and slide metadata

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Extend sizing types**

Add a new type near other sizing types:

```ts
type Slide13Sizing = {
  titleFontSizePx: number;
  bodyFontSizePx: number;
  gridGapPx: number;
  tileRadiusPx: number;
  tilePaddingPx: number;
  placeholderFontSizePx: number;
  bottomPaddingPx: number;
  bottomTitleFontSizePx: number;
  bottomBodyFontSizePx: number;
};
```

**Step 2: Add computeSlide13Sizing**

Add a width-based helper similar to other slides (use 1280/1920/2560 breakpoints).

**Step 3: Wire state + resize**

Create state + update `useEffect` to compute `slide13Sizing`, then destructure values.

**Step 4: Add slide metadata**

Append Slide 13 to the `slides` array:

```ts
{
  title: "Результаты и особенность",
  subtitle: "Ключевые итоги и отличие проекта",
  bullets: [],
}
```

**Step 5: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: add slide 13 sizing and metadata"
```

---

### Task 3: Render Slide 13 layout

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Add slide render block**

Add a new `if (index === 12)` block with:
- Top title line: "Результатами проекта являются:".
- 3x2 grid with K/T alternation (K T K / T K T).
- Placeholder tiles labeled "В процессе создания".
- Bottom gradient block with "Особенности" and the provided paragraph.

**Step 2: Apply sizing variables**

Use `slide13Sizing` values for fonts, gaps, radius, and padding.

**Step 3: Add animation classes**

Use `fade-up`, `reveal-stagger`, and a new placeholder shimmer class on K tiles.

**Step 4: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: render slide 13 results layout"
```

---

### Task 4: Add placeholder shimmer animation

**Files:**
- Modify: `src/app/presentation/animations.css`

**Step 1: Add class + keyframes**

```css
.placeholder-shimmer {
  position: relative;
  overflow: hidden;
}

.placeholder-shimmer::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translateX(-120%);
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent);
  pointer-events: none;
}

.slide-animate .placeholder-shimmer::after {
  animation: placeholderSweep 2.8s ease-in-out infinite;
}

@keyframes placeholderSweep {
  from {
    transform: translateX(-120%);
  }
  to {
    transform: translateX(120%);
  }
}
```

**Step 2: Commit**

```bash
git add src/app/presentation/animations.css
git commit -m "feat: add placeholder shimmer animation"
```

---

### Task 5: Verification

**Step 1: Run tests**

```bash
npm test
```
Expected: FAIL (known baseline issues in `maintenance-page` and `presentation-page`). Capture output in the final report.

**Step 2: Manual check**

Run:
```bash
npm run dev
```
Open `/presentation`, go to slide 13 and confirm:
- 3-zone layout.
- Correct K/T pattern.
- Placeholder labels.
- Bottom gradient block with text.
- Animations replay on entry.

**Step 3: Commit verification notes**

No commit needed for verification.
