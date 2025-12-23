# Slide 12 SWOT Analysis Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a 12th slide that renders a 2x2 SWOT analysis grid with four gradient cards and responsive sizing.

**Architecture:** Extend `src/app/presentation/page.tsx` with a new sizing helper (`computeSlide12Sizing`), a new `Slide12Sizing` state, and a dedicated render block for slide index 11. Add a new slide metadata entry to the `slides` array so navigation shows 12 slides. Card gradients are defined inline per card for fast visual tuning.

**Tech Stack:** Next.js (React), Tailwind CSS, TypeScript.

---

### Task 1: Update slide metadata to 12 slides

**Files:**
- Modify: `src/app/presentation/page.tsx`
- Test: `src/__tests__/presentation-page.test.tsx`

**Step 1: Write the failing test**

Update the test to expect `1 / 12` and `2 / 12` instead of `1 / 8` and `2 / 8`:

```tsx
expect(screen.getByText("1 / 12")).toBeInTheDocument();
// ...
expect(screen.getByText("2 / 12")).toBeInTheDocument();
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/__tests__/presentation-page.test.tsx`

Expected: FAIL (currently the slide count is still 11, and this file already fails in baseline due to an unrelated render error).

**Step 3: Update slide metadata**

Append a new slide entry to the `slides` array (title: `SWOT анализ`, subtitle: `Сильные и слабые стороны`, bullets can be short placeholders).

**Step 4: Run test to verify it passes**

Run: `npm test -- src/__tests__/presentation-page.test.tsx`

Expected: Still FAIL due to the existing render issue in baseline; visually verify the slide counter in the UI instead.

**Step 5: Commit**

```bash
git add src/app/presentation/page.tsx src/__tests__/presentation-page.test.tsx
git commit -m "feat: add slide 12 metadata and update slide count test"
```

---

### Task 2: Add sizing model for slide 12

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No new test required; sizing is UI-only. Skip to implementation.

**Step 2: Add sizing type and compute function**

Add a `Slide12Sizing` type and `computeSlide12Sizing(screenWidth)` helper near existing sizing helpers, returning sizes for 1280/1920/2440.

**Step 3: Wire state and resize**

Create `slide12Sizing` state with default 1280 sizing, and update the resize handler to call `setSlide12Sizing`.

**Step 4: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: add slide 12 sizing model"
```

---

### Task 3: Render slide 12 SWOT grid

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

Add a minimal expectation for the title in the presentation test:

```tsx
expect(screen.getByRole("heading", { name: /swot анализ/i })).toBeInTheDocument();
```

**Step 2: Run test to verify it fails**

Run: `npm test -- src/__tests__/presentation-page.test.tsx`

Expected: FAIL (title not present yet, plus existing baseline render error).

**Step 3: Implement render block**

Add an `if (index === 11)` branch in the slide render switch. Use a full-height 2x2 grid with four cards, each with:
- `rounded-[...]` radius
- `border border-white/10`
- Inline gradient background (blue→green, blue→orange, blue→black, blue→purple)
- Title + bullet list text supplied by the user

Apply `slide12Sizing` to title size, padding, gap, and body text.

**Step 4: Run test to verify it passes**

Run: `npm test -- src/__tests__/presentation-page.test.tsx`

Expected: Still FAIL due to baseline; visually validate in the browser.

**Step 5: Commit**

```bash
git add src/app/presentation/page.tsx src/__tests__/presentation-page.test.tsx
git commit -m "feat: add SWOT slide layout"
```

---

### Task 4: Manual UI verification

**Files:**
- None

**Step 1: Run dev server**

Run: `npm run dev`

**Step 2: Verify**

- Slide counter shows 12 slides.
- Slide 12 displays four gradient cards in a 2x2 grid.
- Text is readable at 1280, 1920, and 2440 widths.

**Step 3: (Optional) Commit verification notes**

No commit required.
