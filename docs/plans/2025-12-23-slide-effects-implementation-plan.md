# Slide Effects Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add medium‑intensity animations and visual enhancements to every slide in the presentation using ReactBits effects where possible.

**Architecture:** Add a small CSS animation layer in `src/app/presentation/animations.css` and apply per‑slide animation classes/inline delays in `src/app/presentation/page.tsx`. Reuse existing ReactBits components (MagicBento, ChromaGrid, FuzzyText) and add small per‑slide enhancements (staggered text, glow, gradient shift).

**Tech Stack:** Next.js (React), Tailwind CSS, GSAP (already in MagicBento), ReactBits components.

---

### Task 1: Add shared animation utilities

**Files:**
- Create: `src/app/presentation/animations.css`
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No new tests required; visual effects only.

**Step 2: Add animation CSS**

Create `animations.css` with keyframes/classes:
- `fade-up` (opacity + translateY)
- `float-slow` (subtle Y drift)
- `pulse-ring` (icon halo)
- `gradient-shift` (background gradient movement)
- `reveal-stagger` (for list items with `animation-delay`)

**Step 3: Import CSS**

Add `import "./animations.css";` near the top of `src/app/presentation/page.tsx`.

**Step 4: Commit**

```bash
git add src/app/presentation/animations.css src/app/presentation/page.tsx
git commit -m "feat: add shared slide animation styles"
```

---

### Task 2: Slide 1 (Обложка) — FuzzyText + soft reveals

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No tests; visual change.

**Step 2: Apply effects**

Use `FuzzyText` for the subtitle or hero line. Add `fade-up` animation to the prompt and status text. Add `float-slow` on the radial background layer.

**Step 3: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: animate slide 1 with fuzzy text and reveals"
```

---

### Task 3: Slide 2 (Команда) — MagicBento hover + staggered names

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No tests; visual change.

**Step 2: Apply effects**

Wrap photos in `MagicBentoCard` with `enableTilt` + `enableMagnetism` for subtle hover. Add `fade-up` on logo and headings with slight `animation-delay`. Names use a small stagger.

**Step 3: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: add hover and reveal effects to slide 2"
```

---

### Task 4: Slide 3–4 — Staggered list reveal on entry

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No tests; visual change.

**Step 2: Apply effects**

For slide 3 and 4 list items, add `reveal-stagger` class with inline `animationDelay` per item. Keep MagicBento as the base effect.

**Step 3: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: add staggered list reveals to slides 3 and 4"
```

---

### Task 5: Slide 5 (Преимущества) — pulse highlight

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No tests; visual change.

**Step 2: Apply effects**

Add a subtle `pulse-ring` overlay to each card (CSS pseudo element or wrapper div). Use `animation-delay` to create a slow rotating highlight.

**Step 3: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: add pulse highlight to slide 5 cards"
```

---

### Task 6: Slide 6 (Состав системы) — 3D auto‑rotate on entry

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No tests; visual change.

**Step 2: Apply effects**

Control `OrbitControls` with an `autoRotate` state that turns on for 2–3 seconds when slide 6 becomes active, then disables. Keep manual rotate enabled.

**Step 3: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: add intro auto-rotate to slide 6 model"
```

---

### Task 7: Slide 7 (Технологии) — split/reveal text blocks

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No tests; visual change.

**Step 2: Apply effects**

Add `fade-up`/`reveal-stagger` for paragraph blocks. Add micro‑float on any tech icons if present.

**Step 3: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: add text reveal animations to slide 7"
```

---

### Task 8: Slide 8 (Оборудование) — scroll + hover glow

**Files:**
- Modify: `src/app/presentation/page.tsx`
- Modify: `src/components/ChromaGrid.css` (if needed)

**Step 1: Write the failing test**

No tests; visual change.

**Step 2: Apply effects**

Enable scroll snap on the list container. Add hover glow and slight scale to Chroma cards. Add a single “scroll hint” bounce indicator on first entry, then hide.

**Step 3: Commit**

```bash
git add src/app/presentation/page.tsx src/components/ChromaGrid.css
git commit -m "feat: enhance slide 8 scroll and hover effects"
```

---

### Task 9: Slide 9 (Конкуренты) — image parallax + staggered text

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No tests; visual change.

**Step 2: Apply effects**

Add subtle scale/translate on image hover and staggered reveal for the text block. Apply `fade-up` to both panels with delays.

**Step 3: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: add parallax-like image motion on slide 9"
```

---

### Task 10: Slide 10 (Ключевые преимущества) — pulsing icon rings

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No tests; visual change.

**Step 2: Apply effects**

Add a `pulse-ring` class to icon containers. Stagger list item appearance.

**Step 3: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: add pulsing icon rings on slide 10"
```

---

### Task 11: Slide 11 (Экономика) — row sweep + panel reveal

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No tests; visual change.

**Step 2: Apply effects**

Add a `row-sweep` animation for table rows (one-time on entry). Add a small stagger to the subscription list in the side panel.

**Step 3: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: animate slide 11 table and panel list"
```

---

### Task 12: Slide 12 (SWOT) — gradient breathing

**Files:**
- Modify: `src/app/presentation/page.tsx`

**Step 1: Write the failing test**

No tests; visual change.

**Step 2: Apply effects**

Apply `gradient-shift` animation to each SWOT card background and add `fade-up` on entry with stagger.

**Step 3: Commit**

```bash
git add src/app/presentation/page.tsx
git commit -m "feat: animate SWOT cards on slide 12"
```

---

### Task 13: Manual verification

**Files:**
- None

**Step 1: Run dev server**

Run: `npm run dev`

**Step 2: Verify**

- Each slide has a visible entry animation.
- Hover effects feel subtle and not distracting.
- No layout shifts at 1280/1920/2440 widths.

---
