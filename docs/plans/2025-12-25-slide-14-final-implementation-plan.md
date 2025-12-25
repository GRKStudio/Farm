# Slide 14 Final Screen Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a final slide with a ReactBits background, a “Спасибо за внимание” callout, and two scannable GitLab QR codes.

**Architecture:** Extend `PresentationPage` with Slide 14 sizing and rendering, reuse existing ReactBits components (ChromaGrid, MagicBentoCard/Spotlight), and render QR codes with `react-qr-code` in two cards.

**Tech Stack:** Next.js, React, ReactBits components, `react-qr-code`.

---

### Task 1: Add QR dependency

**Files:**
- Modify: `package.json`, `package-lock.json`

**Step 1: Install dependency**

Run:
```bash
npm install react-qr-code
```
Expected: dependency added to `package.json` and lockfile.

**Step 2: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add react-qr-code"
```

---

### Task 2: Update presentation test for slide 14

**Files:**
- Modify: `src/__tests__/presentation-page.test.tsx`

**Step 1: Write failing test**

Update expectations to 14 slides and final text:
```tsx
expect(screen.getByText("1 / 14")).toBeInTheDocument();
expect(screen.getByText(/спасибо за внимание/i)).toBeInTheDocument();
```

**Step 2: Run test to verify it fails**

Run:
```bash
npm test -- src/__tests__/presentation-page.test.tsx
```
Expected: FAIL (still 13 slides, no final text).

**Step 3: Commit**

```bash
git add src/__tests__/presentation-page.test.tsx
git commit -m "test: expect slide 14 final screen"
```

---

### Task 3: Add slide 14 sizing and metadata

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Add Slide14Sizing type**

Add after other sizing types:
```ts
type Slide14Sizing = {
  titleFontSizePx: number;
  subtitleFontSizePx: number;
  gridGapPx: number;
  cardRadiusPx: number;
  cardPaddingPx: number;
  qrSizePx: number;
};
```

**Step 2: Add computeSlide14Sizing**

Add width-based values for 1280/1920/2560.

**Step 3: Wire sizing state**

Add state, update resize effect, and destructure values like other slides.

**Step 4: Append slide metadata**

Add a new slide entry at the end of `slides` array:
```ts
{
  title: "Спасибо за внимание",
  subtitle: "GitLab проекта и кода",
  bullets: [],
}
```

**Step 5: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: add slide 14 sizing and metadata"
```

---

### Task 4: Render Slide 14 layout

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Import QR component**

```ts
import QRCode from "react-qr-code";
```

**Step 2: Add slide render block**

Add `if (index === 13)` block:
- Full-size ChromaGrid background (low opacity, pointer-events: none).
- Foreground column with:
  - MagicBentoSpotlight for hover glow.
  - A MagicBentoCard containing title + subtitle (no FuzzyText).
  - Two MagicBentoCard QR tiles with labels “GitLab сайта” and “GitLab фермы”.
- Use temporary URLs:
  - `https://gitlab.com/a-farm/website`
  - `https://gitlab.com/a-farm/farm-code`

**Step 3: Apply sizing variables**

Use Slide14Sizing values for font sizes, padding, gap, QR size.

**Step 4: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: add slide 14 final screen"
```

---

### Task 5: Verification

**Step 1: Run tests**

```bash
npm test
```
Expected: baseline tests pass (or report any unrelated failures).

**Step 2: Manual check**

Run:
```bash
npm run dev
```
Go to `/presentation`, navigate to slide 14, confirm:
- Title card text and subtitle.
- Two QR codes visible and readable.
- ChromaGrid background subtle and non-interactive.
- MagicBento hover effect on cards.

