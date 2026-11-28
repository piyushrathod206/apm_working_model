# Applied Mechanics Interactive Lab — Complete Roadmap

**Course Alignment:** Applied Mechanics (CV124ES102) — Unit II: Equilibrium, Free Body Diagrams, Coplanar Forces, Lami's Theorem & Supports  
**Reference Inspiration:** PhET Interactive Simulations & MechSimulator  
**Target Stack:** Zero-Build Static Web App (HTML5, CSS3, Modular Vanilla JS, Custom 3D Canvas Engine, Dynamic SVG FBD Engine) — runs directly via `index.html` or any local/static web server.

---

## Phase 1: Foundation, Theme System & Landing 3D Experience
- **Dual Theme Engine (`css/styles.css`, `js/theme.js`)**
  - *Dark Mode ("Blueprint Lab")* and *Light Mode ("Engineering Paper")* persisted across pages via `localStorage`.
- **Interactive 3D Mechanics Hero (`js/hero3d.js`)**
  - Real-time interactive 3D HTML5 Canvas visualizer (mouse drag to orbit, zoom, auto-rotate toggle).
  - Switchable 3D models:
    1. *3D Force Vector Triad & Resultant* (3D equilibrium / parallelogram visualization)
    2. *3D Sphere in Inclined V-Channel* (normal contact reactions in 3D)
    3. *3D Wall-Mounted Jib Boom & Cable* (tension & pin reactions)

## Phase 2: Core Mechanics Simulators (PhET & MechSimulator Style)
- **Parallelogram Law of Forces Lab (`js/laws-sim.js`)**
  - Live controls for $F_1$, $F_2$, and angle $\theta$; real-time parallelogram construction, diagonal resultant $R$, angle $\alpha$, and equilibrant.
- **Newton's Laws & Lami's Theorem Explorer**
  - Interactive 3-force equilibrium & Lami's Theorem ($F_1/\sin\alpha = F_2/\sin\beta = F_3/\sin\gamma$) plus interactive Newton's 1st, 2nd ($F=ma$), and 3rd Law (contact reaction pairs) demonstrations.
- **FBD Support & Constraint Cheat Sheet**
  - Visual reference converting physical contacts (smooth surface, wall, roller, cable, pin/hinge) into unknown reaction forces.

## Phase 3: PDF Object Catalog & Physics Solvers (Q1–Q16)
- **All 16 Unit-II Assignment Objects (`js/problems-data.js`)**
  - Custom SVG mechanical thumbnails with object names, problem numbers, and category filters (*All*, *Spheres & Cylinders*, *Rollers & Steps*, *Cables & Pulleys*, *Booms & Beams*).
  - Clicking any object card redirects to `solver.html?id=<problem_id>`.
- **Exact Equilibrium Solvers & Geometry Validation**
  - Every object computes reactions ($R_A, R_B, R_C, A_x, A_y$), tensions ($T_{BC}, T_{AC}, T_{CD}$), minimum pull forces ($P$), and contact angles ($\alpha, \theta$) dynamically as the user edits forces, masses, angles, or dimensions.

## Phase 4: Dedicated FBD Solver Page (`solver.html`, `js/solver-page.js`)
- **Live Annotated Free Body Diagram (SVG)**
  - Toggle between *System View* and *Isolated FBD View*.
  - Displays all known loads, dimensions, angle arcs, force components ($F\cos\theta, F\sin\theta$), and calculated reaction values directly on the diagram.
- **Direct Force Manipulation + Smart Suggestions**
  - Paired sliders and numeric inputs for instant "what-if" exploration.
  - Contextual physics suggestions (e.g., boundary warnings when channel width is too narrow/wide, equilibrium tips, and one-click preset scenarios).
- **Instruction-Driven Answer Mode**
  - **Default:** Shows clean, direct calculated answers updating live.
  - **User Instruction / Toggle:** Typing instructions like *"show full steps"*, *"step by step"*, *"explain"*, or clicking **Show Full Steps** reveals the complete step-by-step derivation ($\sum F_x = 0$, $\sum F_y = 0$, $\sum M_A = 0$) using the user's current modified values.

---

## Suggested Enhancements (Included & Future Ideas)
1. **Direct Answer vs. Step-by-Step Instruction Parser (Implemented):** Students can practice solving first with only the direct answer visible, then type `"full steps"` or `"why"` when they want the full derivation.
2. **Physics Boundary Guards & Smart Tips (Implemented):** Automatic detection of impossible geometries (e.g., sphere wider than channel, step higher than roller radius) with helpful suggestions.
3. **Export / Print Lab Sheet (Included):** Print-friendly layout on `solver.html` so students can export their modified FBD and step-by-step assignment solution to PDF.
4. **Future Phase Ideas:**
   - *Friction (Unit III) & Truss Method of Joints (Unit IV)* expansion modules.
   - *Student Quiz / Practice Mode* where reaction values are hidden so students enter answers to check accuracy.
