# Applied Mechanics Interactive Lab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an interactive Applied Mechanics web simulator for DYPCOE Unit-II Equilibrium & Free Body Diagrams, featuring a 3D interactive hero with dark/light themes, PhET-style laws simulators, an image catalog of all 16 PDF assignment objects, and a dedicated FBD solver page with real-time force manipulation, smart suggestions, and instruction-driven step-by-step solutions.

**Architecture:** Zero-build static web application (HTML5, modern CSS3 variables for blueprint/paper themes, vanilla ES6 modular JS, pure HTML5 3D Canvas visualizer, and dynamic annotated SVG Free Body Diagram engine).

**Tech Stack:** HTML5, CSS3, Vanilla JavaScript (ES6+), HTML5 Canvas 2D/3D Context, Dynamic SVG, LocalStorage.

**Spec:** Roadmapped in `ROADMAP.md` and user requirements from `APM_Assignment UNIT II_2026-27 SEM I.pdf`.

## Global Constraints
- Runs directly via `index.html` and `solver.html` in any modern web browser with zero external npm dependencies or bundlers required.
- Persist Dark ("Blueprint Lab") and Light ("Engineering Paper") themes across page transitions via `localStorage`.
- All 16 assignment problems from the PDF must be accurately indexed with extracted figures, original PDF numerical values, and exact equilibrium answers.
- FBD must display all values clearly annotated (loads, reactions, angles, dimensions) and update dynamically as forces/dimensions change.

---

### Task 1: Styling System & Dual-Theme Engine (`css/styles.css`, `js/theme.js`)
- [ ] Create `css/styles.css` with CSS custom properties for dark (`#0c121e`, `#162032`, `#38bdf8`) and light (`#f8fafc`, `#ffffff`, `#0284c7`) themes, blueprint/paper grid patterns, responsive cards, and FBD vector colors.
- [ ] Create `js/theme.js` to manage `data-theme` on `<html>`, toggle buttons, and `localStorage` persistence.

### Task 2: Interactive 3D Mechanics Hero Engine (`js/hero3d.js`)
- [ ] Build pure HTML5 3D projection engine in `js/hero3d.js` supporting rotation, zoom, auto-orbit, and theme-adaptive lighting.
- [ ] Implement 3 switchable 3D models: 3D Force Vector Triad with Resultant, 3D Spheres in V-Channel, and 3D Jib Boom with Cable.

### Task 3: PhET-Style Core Mechanics Simulators (`js/laws-sim.js`)
- [ ] Implement Parallelogram Law simulator with draggable/slider forces and real-time diagonal resultant + equilibrant calculation.
- [ ] Implement Lami's Theorem simulator verifying 3 concurrent forces in equilibrium ($\frac{F_1}{\sin\alpha} = \frac{F_2}{\sin\beta} = \frac{F_3}{\sin\gamma}$).
- [ ] Implement Newton's Laws (1st, 2nd, 3rd) and FBD Support Constraint guide.

### Task 4: Complete 16 PDF Objects Dataset & Solvers (`js/problems-data.js`)
- [ ] Implement all 16 problems extracted from `APM_Assignment UNIT II_2026-27 SEM I.pdf` with metadata, figure image paths (`extracted_figures/fig_...`), original parameters, and dynamic analytical equilibrium math functions.
- [ ] Implement step-by-step derivation generators for each problem.

### Task 5: Landing Page Gallery & Simulator Integration (`index.html`, `js/landing.js`)
- [ ] Implement `js/landing.js` to render the 16 object cards with search, filter tabs, and direct links to `solver.html?id=...`.
- [ ] Verify `index.html` structure connects to `css/styles.css`, `js/theme.js`, `js/hero3d.js`, `js/laws-sim.js`, `js/problems-data.js`, and `js/landing.js`.

### Task 6: Dedicated FBD Solver Page & Dynamic SVG Engine (`solver.html`, `js/solver-page.js`)
- [ ] Implement `js/solver-page.js` to render live annotated SVG Free Body Diagrams with isolated FBD vs. system views.
- [ ] Implement real-time force/geometry parameter controls with instant recalculation.
- [ ] Implement contextual physics suggestions and boundary warnings.
- [ ] Implement instruction parser (e.g. "show full steps", "direct answer only") and toggle button.

### Task 7: Verification, End-to-End Testing & Polish
- [ ] Test all 16 problems against the PDF answers.
- [ ] Verify theme switching and responsiveness across both pages.
- [ ] Ensure all diagrams, images, and formulas render cleanly.
