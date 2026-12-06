/**
 * Applied Mechanics (CV124ES102) Unit II — Complete 16 Assignment Problems Dataset
 * Includes:
 * - Extracted original figures from PDF
 * - Complete analytical equilibrium solvers matching Unit II Assignment PDFs (Q1–Q16)
 * - Contextual suggestions & physics boundary checks
 * - Step-by-step mathematical derivation generators
 * - Annotated SVG Free Body Diagram generators (System + FBD and Isolated FBD modes)
 */
window.APM_PROBLEMS = [
  {
    id: 'q1',
    number: 1,
    title: 'Two Spheres in Horizontal Channel',
    category: 'spheres',
    categoryLabel: 'Spheres & Cylinders',
    image: 'extracted_figures/fig_2_p1_Image17.jpg',
    statement: 'Two spheres P and Q, each weighing 50 N and of radius 100 mm, rest in a horizontal channel of width 360 mm. Determine the reactions at the points of contact A, B and C. [Ans: α = 36.87°, Rc = 66.67 N (←), RA = 66.67 N (→), RB = 100 N (↑), RD = 83.33 N]',
    params: [
      { id: 'W', label: 'Weight of each sphere (W)', value: 50, min: 10, max: 200, step: 5, unit: 'N' },
      { id: 'R', label: 'Radius of each sphere (r)', value: 100, min: 50, max: 250, step: 5, unit: 'mm' },
      { id: 'Width', label: 'Channel Width (W_ch)', value: 360, min: 210, max: 500, step: 5, unit: 'mm' }
    ],
    presets: [
      { label: 'PDF Values', params: { W: 50, R: 100, Width: 360 } },
      { label: 'Heavy Spheres (100N)', params: { W: 100, R: 100, Width: 360 } },
      { label: 'Wider Channel (380mm)', params: { W: 50, R: 100, Width: 380 } }
    ],
    solve: function(p) {
      const { W, R, Width } = p;
      const dx = Width - 2 * R;
      const hyp = 2 * R;
      let cosAlpha = dx / hyp;
      let valid = true;
      let msg = '';

      if (cosAlpha >= 1 || cosAlpha <= 0) {
        valid = false;
        cosAlpha = Math.max(0.1, Math.min(0.99, cosAlpha));
        msg = 'Invalid geometry: channel width must be strictly between 2r and 4r for stable two-sphere contact.';
      }

      const alphaRad = Math.acos(cosAlpha);
      const alphaDeg = (alphaRad * 180) / Math.PI;
      const sinAlpha = Math.sin(alphaRad);

      const RD = W / sinAlpha;
      const Rc = RD * cosAlpha;
      const RA = Rc;
      const RB = 2 * W;

      return {
        valid,
        msg,
        dx,
        hyp,
        alphaDeg,
        RD,
        Rc,
        RA,
        RB,
        directAnswers: [
          { label: 'Inclination Angle (α)', value: `${alphaDeg.toFixed(2)}°` },
          { label: 'Wall Reaction at C (RC)', value: `${Rc.toFixed(2)} N ←` },
          { label: 'Wall Reaction at A (RA)', value: `${RA.toFixed(2)} N →` },
          { label: 'Floor Reaction at B (RB)', value: `${RB.toFixed(2)} N ↑` },
          { label: 'Inter-Sphere Reaction (RD)', value: `${RD.toFixed(2)} N` }
        ]
      };
    },
    getSteps: function(p, sol) {
      const ang1 = (180 - sol.alphaDeg).toFixed(2);
      const ang2 = (90 + sol.alphaDeg).toFixed(2);
      return [
        {
          title: 'Step 1 – Geometry',
          detail: `Horizontal distance between centres $\\Delta x = ${p.Width} - 2(${p.R}) = ${sol.dx}\\text{ mm}$, line of centres $PQ = 2r = ${sol.hyp}\\text{ mm}$.`,
          formula: `\\cos\\alpha = \\frac{${sol.dx}}{${sol.hyp}} = ${(sol.dx / sol.hyp).toFixed(4)} \\implies \\alpha = ${sol.alphaDeg.toFixed(2)}^\\circ`
        },
        {
          title: 'Step 2 – Sphere Q (W, RC horizontal, RD along line of centres) – Lami’s Theorem',
          detail: `Angles between forces: $R_C$–$R_D = ${ang1}^\\circ$, $R_D$–$W = ${ang2}^\\circ$, $W$–$R_C = 90^\\circ$.`,
          formula: `\\frac{R_C}{\\sin(${ang2}^\\circ)} = \\frac{R_D}{\\sin(90^\\circ)} = \\frac{${p.W}}{\\sin(${ang1}^\\circ)} \\implies R_D = ${sol.RD.toFixed(2)}\\text{ N}, \\quad R_C = ${sol.Rc.toFixed(2)}\\text{ N (←)}`
        },
        {
          title: 'Step 3 – Sphere P (W, RA, RB and RD acting down-left)',
          detail: `Applying $\\sum F_x = 0$ and $\\sum F_y = 0$ on lower sphere P:`,
          formula: `\\sum F_x = 0: R_A = R_D \\cos(${sol.alphaDeg.toFixed(2)}^\\circ) = ${sol.RA.toFixed(2)}\\text{ N (→)} \\quad | \\quad \\sum F_y = 0: R_B = ${p.W} + R_D \\sin(${sol.alphaDeg.toFixed(2)}^\\circ) = ${sol.RB.toFixed(2)}\\text{ N (↑)}`
        }
      ];
    },
    getSuggestions: function(p) {
      const tips = [];
      if (p.Width >= 380) {
        tips.push({ type: 'warning', text: 'Wider channel lowers angle α, sharply increasing both inter-sphere force RD and wall reactions RA, RC.' });
      } else {
        tips.push({ type: 'info', text: 'Floor reaction RB always equals the combined weight (2W) regardless of channel width.' });
      }
      return tips;
    },
    renderFBD: function(p, sol, isIsolated) {
      const w = 520, h = 380;
      const scale = 0.65;
      const rVis = Math.min(62, Math.max(42, p.R * scale));
      const wallLeft = 100;
      const wallRight = wallLeft + p.Width * scale;
      const floorY = 325;
      const cxP = wallLeft + rVis;
      const cyP = floorY - rVis;
      const cxQ = wallRight - rVis;
      const dy = Math.sqrt(Math.max(400, Math.pow(2 * rVis, 2) - Math.pow(cxQ - cxP, 2)));
      const cyQ = cyP - dy;

      return `
        <svg width="100%" height="100%" viewBox="0 0 ${w} ${h}">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
            <marker id="arrPurple" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-comp)"/></marker>
          </defs>

          ${!isIsolated ? `
            <rect x="${wallLeft - 14}" y="55" width="14" height="${floorY - 40}" fill="var(--border)" rx="2"/>
            <rect x="${wallRight}" y="55" width="14" height="${floorY - 40}" fill="var(--border)" rx="2"/>
            <rect x="${wallLeft - 14}" y="${floorY}" width="${wallRight - wallLeft + 28}" height="15" fill="var(--border)" rx="2"/>
            <text x="${(wallLeft + wallRight) / 2}" y="${floorY + 34}" fill="var(--text-muted)" font-size="11.5" text-anchor="middle">${p.Width} mm</text>
          ` : ''}

          <!-- Sphere P & Q -->
          <circle cx="${cxP}" cy="${cyP}" r="${rVis}" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2"/>
          <text x="${cxP}" y="${cyP - 6}" fill="var(--text-main)" font-weight="700" font-size="12" text-anchor="middle">P</text>

          <circle cx="${cxQ}" cy="${cyQ}" r="${rVis}" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2"/>
          <text x="${cxQ}" y="${cyQ - 6}" fill="var(--text-main)" font-weight="700" font-size="12" text-anchor="middle">Q</text>

          <!-- Line of centres & angle -->
          <line x1="${cxP}" y1="${cyP}" x2="${cxQ}" y2="${cyQ}" stroke="var(--text-muted)" stroke-dasharray="4,3" stroke-width="1.5"/>
          <line x1="${cxP}" y1="${cyP}" x2="${cxQ}" y2="${cyP}" stroke="var(--text-muted)" stroke-dasharray="3,3" stroke-width="1"/>
          <text x="${cxP + 28}" y="${cyP - 6}" fill="var(--text-muted)" font-size="11">α=${sol.alphaDeg.toFixed(1)}°</text>

          <!-- Weights -->
          <line x1="${cxP}" y1="${cyP}" x2="${cxP}" y2="${cyP + 52}" stroke="var(--svg-load)" stroke-width="2.8" marker-end="url(#arrRed)"/>
          <text x="${cxP + 8}" y="${cyP + 44}" fill="var(--svg-load)" font-weight="700" font-size="11">W=${p.W} N</text>

          <line x1="${cxQ}" y1="${cyQ}" x2="${cxQ}" y2="${cyQ + 52}" stroke="var(--svg-load)" stroke-width="2.8" marker-end="url(#arrRed)"/>
          <text x="${cxQ + 8}" y="${cyQ + 44}" fill="var(--svg-load)" font-weight="700" font-size="11">W=${p.W} N</text>

          <!-- RA (left wall on P) -->
          <line x1="${cxP - rVis - 36}" y1="${cyP}" x2="${cxP - rVis - 4}" y2="${cyP}" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="${cxP - rVis - 40}" y="${cyP - 8}" fill="var(--svg-reaction)" font-weight="700" font-size="11" text-anchor="end">RA=${sol.RA.toFixed(2)} N</text>

          <!-- RB (floor on P) -->
          <line x1="${cxP}" y1="${cyP + rVis + 36}" x2="${cxP}" y2="${cyP + rVis + 4}" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="${cxP + 10}" y="${cyP + rVis + 32}" fill="var(--svg-reaction)" font-weight="700" font-size="11">RB=${sol.RB.toFixed(0)} N</text>

          <!-- RC (right wall on Q) -->
          <line x1="${cxQ + rVis + 36}" y1="${cyQ}" x2="${cxQ + rVis + 4}" y2="${cyQ}" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="${cxQ + rVis + 40}" y="${cyQ - 8}" fill="var(--svg-reaction)" font-weight="700" font-size="11">RC=${sol.Rc.toFixed(2)} N</text>

          <!-- RD (inter-sphere) -->
          <line x1="${(cxP + cxQ)/2 - 18}" y1="${(cyP + cyQ)/2 + 13}" x2="${(cxP + cxQ)/2 + 18}" y2="${(cyP + cyQ)/2 - 13}" stroke="var(--svg-comp)" stroke-width="3" marker-end="url(#arrPurple)"/>
          <text x="${(cxP + cxQ)/2 - 12}" y="${(cyP + cyQ)/2 - 16}" fill="var(--svg-comp)" font-weight="700" font-size="11" text-anchor="end">RD=${sol.RD.toFixed(2)} N</text>
        </svg>
      `;
    }
  },

  {
    id: 'q2',
    number: 2,
    title: 'Two Spheres Suspended by Strings against Wall',
    category: 'spheres',
    categoryLabel: 'Spheres & Cylinders',
    image: 'extracted_figures/fig_3_p1_Image18.png',
    statement: 'Two spheres A and B of diameter 80 mm and 120 mm are held in equilibrium by separate strings. Sphere B rests against a vertical wall. If the masses of A and B are 10 kg and 20 kg, determine the tension in the strings and the reactions at the points of contact. [Ans: TAC = 115.68 N, TBC = 196.2 N, R12 = 61.3 N, R2 = 61.3 N (←)]',
    params: [
      { id: 'mA', label: 'Mass of Sphere A (mA)', value: 10, min: 2, max: 50, step: 1, unit: 'kg' },
      { id: 'mB', label: 'Mass of Sphere B (mB)', value: 20, min: 5, max: 60, step: 1, unit: 'kg' },
      { id: 'dA', label: 'Diameter of Sphere A (dA)', value: 80, min: 40, max: 150, step: 5, unit: 'mm' },
      { id: 'dB', label: 'Diameter of Sphere B (dB)', value: 120, min: 60, max: 200, step: 5, unit: 'mm' }
    ],
    presets: [
      { label: 'PDF Values', params: { mA: 10, mB: 20, dA: 80, dB: 120 } },
      { label: 'Equal Masses (15kg)', params: { mA: 15, mB: 15, dA: 80, dB: 120 } }
    ],
    solve: function(p) {
      const g = 9.81;
      const WA = p.mA * g;
      const WB = p.mB * g;
      const horizDist = p.dA / 2 + p.dB / 2;
      const vertDist = 160; // Height of C above line of centres from PDF
      const alphaRad = Math.atan2(vertDist, horizDist);
      const alphaDeg = (alphaRad * 180) / Math.PI;

      const TAC = WA / Math.sin(alphaRad);
      const R12 = TAC * Math.cos(alphaRad);
      const R2 = R12;
      const TBC = WB;

      return {
        valid: true,
        WA,
        WB,
        horizDist,
        vertDist,
        alphaDeg,
        TAC,
        R12,
        R2,
        TBC,
        directAnswers: [
          { label: 'String Angle (α)', value: `${alphaDeg.toFixed(1)}°` },
          { label: 'Tension in String AC (TAC)', value: `${TAC.toFixed(2)} N` },
          { label: 'Tension in String BC (TBC)', value: `${TBC.toFixed(1)} N` },
          { label: 'Inter-Sphere Reaction (R₁₂)', value: `${R12.toFixed(1)} N` },
          { label: 'Wall Reaction at B (R₂)', value: `${R2.toFixed(1)} N ←` }
        ]
      };
    },
    getSteps: function(p, sol) {
      const a1 = (180 - sol.alphaDeg).toFixed(0);
      const a2 = (90 + sol.alphaDeg).toFixed(0);
      return [
        {
          title: 'Step 1 – Data and Geometry',
          detail: `$W_A = ${p.mA} \\times 9.81 = ${sol.WA.toFixed(1)}\\text{ N}$, $W_B = ${p.mB} \\times 9.81 = ${sol.WB.toFixed(1)}\\text{ N}$.<br/>Horizontal distance between centres $= ${p.dA/2} + ${p.dB/2} = ${sol.horizDist}\\text{ mm}$; vertical height of C above line of centres $= 160\\text{ mm}$.`,
          formula: `\\tan\\alpha = \\frac{160}{${sol.horizDist}} \\implies \\alpha = ${sol.alphaDeg.toFixed(1)}^\\circ`
        },
        {
          title: 'Step 2 – Sphere A (WA, TAC, R₁₂ from B) – Lami’s Theorem',
          detail: `Angles: $T_{AC}$–$R_{12} = ${a1}^\\circ$, $R_{12}$–$W_A = 90^\\circ$, $W_A$–$T_{AC} = ${a2}^\\circ$.`,
          formula: `\\frac{${sol.WA.toFixed(1)}}{\\sin(${a1}^\\circ)} = \\frac{T_{AC}}{\\sin(90^\\circ)} = \\frac{R_{12}}{\\sin(${a2}^\\circ)} \\implies T_{AC} = ${sol.TAC.toFixed(2)}\\text{ N}, \\quad R_{12} = ${sol.R12.toFixed(1)}\\text{ N}`
        },
        {
          title: 'Step 3 – Sphere B (WB, TBC, R₁₂ from A, R₂ from wall)',
          detail: `Applying equilibrium equations on Sphere B:`,
          formula: `\\sum F_x = 0: R_{12} - R_2 = 0 \\implies R_2 = ${sol.R2.toFixed(1)}\\text{ N (←)} \\quad | \\quad \\sum F_y = 0: T_{BC} = W_B = ${sol.TBC.toFixed(1)}\\text{ N}`
        }
      ];
    },
    getSuggestions: function() {
      return [
        { type: 'info', text: 'String BC is vertical, so TBC directly equals WB = mB × g.' },
        { type: 'info', text: 'Horizontal contact R12 between the spheres equals the wall reaction R2.' }
      ];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
            <marker id="arrAmber" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-cable)"/></marker>
          </defs>

          ${!isIsolated ? `
            <rect x="415" y="45" width="16" height="295" fill="var(--border)" rx="2"/>
            <line x1="250" y1="45" x2="415" y2="45" stroke="var(--text-muted)" stroke-width="3"/>
            <text x="348" y="36" fill="var(--text-main)" font-weight="700" font-size="12">C</text>
          ` : ''}

          <!-- String AC & BC -->
          <line x1="220" y1="225" x2="345" y2="45" stroke="var(--svg-cable)" stroke-width="2.8" marker-end="url(#arrAmber)"/>
          <text x="248" y="115" fill="var(--svg-cable)" font-weight="700" font-size="11.5" text-anchor="end">TAC=${sol.TAC.toFixed(2)} N</text>

          <line x1="345" y1="225" x2="345" y2="55" stroke="var(--svg-cable)" stroke-width="2.8" marker-end="url(#arrAmber)"/>
          <text x="354" y="135" fill="var(--svg-cable)" font-weight="700" font-size="11.5">TBC=${sol.TBC.toFixed(1)} N</text>

          <!-- Sphere A & B -->
          <circle cx="220" cy="225" r="46" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2"/>
          <text x="220" y="218" fill="var(--text-main)" font-weight="700" font-size="12" text-anchor="middle">A (${p.mA}kg)</text>

          <circle cx="345" cy="225" r="68" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2"/>
          <text x="345" y="218" fill="var(--text-main)" font-weight="700" font-size="12" text-anchor="middle">B (${p.mB}kg)</text>

          <!-- Line of centres & alpha -->
          <line x1="220" y1="225" x2="345" y2="225" stroke="var(--text-muted)" stroke-dasharray="3,3" stroke-width="1.2"/>
          <text x="255" y="214" fill="var(--text-muted)" font-size="10.5">α=${sol.alphaDeg.toFixed(0)}°</text>

          <!-- Weights -->
          <line x1="220" y1="225" x2="220" y2="310" stroke="var(--svg-load)" stroke-width="2.8" marker-end="url(#arrRed)"/>
          <text x="220" y="326" fill="var(--svg-load)" font-weight="700" font-size="11" text-anchor="middle">WA=${sol.WA.toFixed(1)} N</text>

          <line x1="345" y1="225" x2="345" y2="325" stroke="var(--svg-load)" stroke-width="2.8" marker-end="url(#arrRed)"/>
          <text x="345" y="342" fill="var(--svg-load)" font-weight="700" font-size="11" text-anchor="middle">WB=${sol.WB.toFixed(1)} N</text>

          <!-- R12 & R2 -->
          <line x1="276" y1="225" x2="236" y2="225" stroke="var(--svg-reaction)" stroke-width="2.8" marker-end="url(#arrGreen)"/>
          <text x="275" y="244" fill="var(--svg-reaction)" font-weight="700" font-size="10.5" text-anchor="middle">R₁₂=${sol.R12.toFixed(1)} N</text>

          <line x1="415" y1="225" x2="375" y2="225" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="424" y="216" fill="var(--svg-reaction)" font-weight="700" font-size="11">R₂=${sol.R2.toFixed(1)} N ←</text>
        </svg>
      `;
    }
  },

  {
    id: 'q3',
    number: 3,
    title: 'Sphere on Two Inclined Planes',
    category: 'spheres',
    categoryLabel: 'Spheres & Cylinders',
    image: 'extracted_figures/fig_4_p1_Image19.jpg',
    statement: 'The 20 kg homogeneous smooth sphere rests on the two inclines as shown. Determine the contact forces at A and B. [Ans: RA = 101.56 N (at α = 15° above horizontal), RB = 196.2 N (at θ = 60° above horizontal)]',
    params: [
      { id: 'm', label: 'Mass of Sphere (m)', value: 20, min: 5, max: 100, step: 2, unit: 'kg' },
      { id: 'angPlane1', label: 'Incline A Angle to Horizontal', value: 75, min: 30, max: 85, step: 5, unit: 'deg' },
      { id: 'angPlane2', label: 'Incline B Angle to Horizontal', value: 30, min: 15, max: 70, step: 5, unit: 'deg' }
    ],
    presets: [
      { label: 'PDF Values', params: { m: 20, angPlane1: 75, angPlane2: 30 } },
      { label: 'Symmetric Planes (45°/45°)', params: { m: 20, angPlane1: 45, angPlane2: 45 } }
    ],
    solve: function(p) {
      const W = p.m * 9.81;
      const alphaDeg = 90 - p.angPlane1;
      const thetaDeg = 90 - p.angPlane2;

      const alphaRad = (alphaDeg * Math.PI) / 180;
      const thetaRad = (thetaDeg * Math.PI) / 180;

      const sinSum = Math.sin(alphaRad + thetaRad);
      const RB = (W * Math.cos(alphaRad)) / sinSum;
      const RA = (W * Math.cos(thetaRad)) / sinSum;

      return {
        valid: true,
        W,
        alphaDeg,
        thetaDeg,
        RA,
        RB,
        directAnswers: [
          { label: 'Weight (W)', value: `${W.toFixed(1)} N` },
          { label: 'Contact Reaction RA', value: `${RA.toFixed(2)} N (α=${alphaDeg}°)` },
          { label: 'Contact Reaction RB', value: `${RB.toFixed(2)} N (θ=${thetaDeg}°)` }
        ]
      };
    },
    getSteps: function(p, sol) {
      const angAB = (180 - sol.alphaDeg - sol.thetaDeg).toFixed(0);
      const angBW = (90 + sol.thetaDeg).toFixed(0);
      const angWA = (90 + sol.alphaDeg).toFixed(0);
      return [
        {
          title: 'Step 1 – Directions of Reactions & Weight',
          detail: `Smooth surfaces ⇒ reactions act normal to surfaces through centre.<br/>Incline A is ${p.angPlane1}° ⇒ $R_A$ makes $\\alpha = 90^\\circ - ${p.angPlane1}^\\circ = ${sol.alphaDeg}^\\circ$ above horizontal.<br/>Incline B is ${p.angPlane2}° ⇒ $R_B$ makes $\\theta = 90^\\circ - ${p.angPlane2}^\\circ = ${sol.thetaDeg}^\\circ$ above horizontal.`,
          formula: `W = ${p.m} \\times 9.81 = ${sol.W.toFixed(1)}\\text{ N}, \\quad \\alpha = ${sol.alphaDeg}^\\circ, \\quad \\theta = ${sol.thetaDeg}^\\circ`
        },
        {
          title: 'Step 2 – Lami’s Theorem (Three Concurrent Forces RA, RB, W)',
          detail: `Angles: $R_A$–$R_B = ${angAB}^\\circ$, $R_B$–$W = ${angBW}^\\circ$, $W$–$R_A = ${angWA}^\\circ$.`,
          formula: `\\frac{R_A}{\\sin(${angBW}^\\circ)} = \\frac{R_B}{\\sin(${angWA}^\\circ)} = \\frac{${sol.W.toFixed(1)}}{\\sin(${angAB}^\\circ)} \\implies R_A = ${sol.RA.toFixed(2)}\\text{ N}, \\quad R_B = ${sol.RB.toFixed(2)}\\text{ N}`
        },
        {
          title: 'Step 3 – Equilibrium Check',
          detail: `Verifying $\\sum F_x = 0$ and $\\sum F_y = 0$:`,
          formula: `\\sum F_x = ${sol.RA.toFixed(2)}\\cos(${sol.alphaDeg}^\\circ) - ${sol.RB.toFixed(2)}\\cos(${sol.thetaDeg}^\\circ) = 0 \\quad | \\quad \\sum F_y = ${sol.RA.toFixed(2)}\\sin(${sol.alphaDeg}^\\circ) + ${sol.RB.toFixed(2)}\\sin(${sol.thetaDeg}^\\circ) = ${sol.W.toFixed(1)}\\text{ N}`
        }
      ];
    },
    getSuggestions: function() {
      return [
        { type: 'info', text: 'Steeper incline A bears less vertical load component; flatter incline B carries more of the weight.' },
        { type: 'info', text: 'When inclines are symmetric (45°/45°), RA and RB become equal.' }
      ];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
          </defs>

          ${!isIsolated ? `
            <line x1="130" y1="80" x2="180" y2="310" stroke="var(--border)" stroke-width="8" stroke-linecap="round"/>
            <text x="108" y="210" fill="var(--text-muted)" font-size="11.5">${p.angPlane1}°</text>
            <line x1="180" y1="310" x2="400" y2="185" stroke="var(--border)" stroke-width="8" stroke-linecap="round"/>
            <text x="345" y="260" fill="var(--text-muted)" font-size="11.5">${p.angPlane2}°</text>
          ` : ''}

          <!-- Sphere -->
          <circle cx="235" cy="195" r="64" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
          <text x="235" y="190" fill="var(--text-main)" font-weight="700" font-size="12" text-anchor="middle">${p.m} kg</text>

          <!-- Dashed horizontal reference -->
          <line x1="150" y1="195" x2="320" y2="195" stroke="var(--text-muted)" stroke-dasharray="3,3" stroke-width="1"/>

          <!-- Weight -->
          <line x1="235" y1="195" x2="235" y2="305" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <text x="244" y="298" fill="var(--svg-load)" font-weight="700" font-size="11.5">W = ${sol.W.toFixed(1)} N</text>

          <!-- RA -->
          <line x1="145" y1="220" x2="220" y2="199" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="135" y="236" fill="var(--svg-reaction)" font-weight="700" font-size="11.5" text-anchor="end">RA=${sol.RA.toFixed(2)} N (α=${sol.alphaDeg}°)</text>

          <!-- RB -->
          <line x1="285" y1="280" x2="243" y2="208" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="292" y="275" fill="var(--svg-reaction)" font-weight="700" font-size="11.5">RB=${sol.RB.toFixed(2)} N (θ=${sol.thetaDeg}°)</text>
        </svg>
      `;
    }
  },

  {
    id: 'q4',
    number: 4,
    title: 'Sphere in Wrench (Vertical & 45° Jaw)',
    category: 'spheres',
    categoryLabel: 'Spheres & Cylinders',
    image: 'extracted_figures/fig_5_p2_Image27.jpg',
    statement: 'A sphere weighing 1000 N is placed in a wrench as shown. Find the reactions at the points of contact. [Ans: RB = 1000 N (→), RA = 1414.2 N (at 45° to horizontal)]',
    params: [
      { id: 'W', label: 'Weight of Sphere (W)', value: 1000, min: 200, max: 3000, step: 50, unit: 'N' },
      { id: 'jawAngle', label: 'Inclined Jaw A Angle to Horizontal', value: 45, min: 20, max: 75, step: 5, unit: 'deg' }
    ],
    presets: [
      { label: 'PDF Values (45°)', params: { W: 1000, jawAngle: 45 } },
      { label: 'Steeper Jaw (60°)', params: { W: 1000, jawAngle: 60 } }
    ],
    solve: function(p) {
      const thetaRad = (p.jawAngle * Math.PI) / 180;
      // Normal to inclined jaw A (at jawAngle to horizontal) makes (90 - jawAngle) with horizontal, i.e., jawAngle with vertical!
      // Wait: if jaw A is at 45° to horizontal, its normal RA makes (90 - jawAngle) above horizontal, or jawAngle with vertical.
      // Vertical equilibrium: RA * cos(jawAngle) = W  (since normal to plane at angle theta to horiz makes theta with vertical)
      // Horizontal equilibrium: RB = RA * sin(jawAngle) = W * tan(jawAngle)
      const RA = p.W / Math.cos(thetaRad);
      const RB = p.W * Math.tan(thetaRad);

      return {
        valid: true,
        RA,
        RB,
        directAnswers: [
          { label: 'Vertical Jaw Reaction (RB)', value: `${RB.toFixed(1)} N →` },
          { label: 'Inclined Jaw Reaction (RA)', value: `${RA.toFixed(1)} N` },
          { label: 'Angle of RA to Horizontal', value: `${(90 - p.jawAngle).toFixed(0)}°` }
        ]
      };
    },
    getSteps: function(p, sol) {
      const angVert = p.jawAngle;
      const angHoriz = 90 - p.jawAngle;
      const a1 = 90 + angVert;
      const a2 = 180 - angVert;
      return [
        {
          title: 'Step 1 – Directions of Reactions',
          detail: `Vertical jaw B (smooth) ⇒ $R_B$ is horizontal (→).<br/>Inclined jaw A at $${p.jawAngle}^\\circ$ to horizontal ⇒ $R_A$ is perpendicular to it, i.e. $${angHoriz}^\\circ$ to the horizontal ($${angVert}^\\circ$ with vertical).`,
          formula: `R_B \\text{ horizontal (→)}, \\quad R_A \\text{ at } ${angHoriz}^\\circ \\text{ above horizontal}`
        },
        {
          title: 'Step 2 – Lami’s Theorem',
          detail: `Angles: $R_A$–$R_B = ${a1}^\\circ$, $R_B$–$W = 90^\\circ$, $W$–$R_A = ${a2}^\\circ$.`,
          formula: `\\frac{R_A}{\\sin(90^\\circ)} = \\frac{R_B}{\\sin(${a2}^\\circ)} = \\frac{${p.W}}{\\sin(${a1}^\\circ)} \\implies R_B = ${sol.RB.toFixed(1)}\\text{ N (→)}, \\quad R_A = ${sol.RA.toFixed(1)}\\text{ N}`
        },
        {
          title: 'Step 3 – Check (Equations of Equilibrium)',
          detail: `Verifying $\\sum F_y = 0$ and $\\sum F_x = 0$:`,
          formula: `\\sum F_y: R_A \\sin(${angHoriz}^\\circ) - ${p.W} = 0 \\quad | \\quad \\sum F_x: R_B - R_A \\cos(${angHoriz}^\\circ) = 0`
        }
      ];
    },
    getSuggestions: function() {
      return [
        { type: 'info', text: 'Note that Q4 and Q12 in the Unit II assignment share this exact wrench geometry.' }
      ];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
          </defs>

          ${!isIsolated ? `
            <rect x="145" y="55" width="16" height="275" fill="var(--border)" rx="2"/>
            <line x1="161" y1="320" x2="395" y2="86" stroke="var(--border)" stroke-width="14" stroke-linecap="round"/>
            <text x="142" y="190" fill="var(--text-main)" font-weight="700" font-size="12" text-anchor="end">B</text>
            <text x="295" y="215" fill="var(--text-main)" font-weight="700" font-size="12">A</text>
            <text x="225" y="312" fill="var(--text-muted)" font-size="11.5">${p.jawAngle}°</text>
          ` : ''}

          <!-- Sphere -->
          <circle cx="225" cy="180" r="64" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
          <line x1="225" y1="100" x2="225" y2="260" stroke="var(--text-muted)" stroke-dasharray="3,3" stroke-width="1"/>

          <!-- Weight -->
          <line x1="225" y1="180" x2="225" y2="288" stroke="var(--svg-load)" stroke-width="3.2" marker-end="url(#arrRed)"/>
          <text x="234" y="280" fill="var(--svg-load)" font-weight="700" font-size="12">W = ${p.W} N</text>

          <!-- RB (vertical jaw B -> right) -->
          <line x1="130" y1="180" x2="180" y2="180" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="122" y="172" fill="var(--svg-reaction)" font-weight="700" font-size="12" text-anchor="end">RB = ${sol.RB.toFixed(1)} N</text>

          <!-- RA (inclined jaw A -> up-left) -->
          <line x1="305" y1="260" x2="250" y2="205" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="310" y="255" fill="var(--svg-reaction)" font-weight="700" font-size="12">RA = ${sol.RA.toFixed(1)} N (${90 - p.jawAngle}°)</text>
        </svg>
      `;
    }
  },

  {
    id: 'q5',
    number: 5,
    title: 'Cylinder Raised Over a Stair Step',
    category: 'rollers',
    categoryLabel: 'Rollers & Steps',
    image: 'extracted_figures/fig_6_p2_Image28.jpg',
    statement: 'A cylinder of weight 1000 N rests on the stair as shown (R = 200 mm, step height = 100 mm). Determine the minimum magnitude of force P to raise the cylinder over the step. [Ans: P = 433 N at 60° to horizontal]',
    params: [
      { id: 'W', label: 'Cylinder Weight (W)', value: 1000, min: 200, max: 3000, step: 50, unit: 'N' },
      { id: 'R', label: 'Cylinder Radius (R)', value: 200, min: 100, max: 500, step: 10, unit: 'mm' },
      { id: 'h', label: 'Step Height (h)', value: 100, min: 20, max: 250, step: 5, unit: 'mm' }
    ],
    presets: [
      { label: 'PDF Values', params: { W: 1000, R: 200, h: 100 } },
      { label: 'Lower Step (50mm)', params: { W: 1000, R: 200, h: 50 } }
    ],
    solve: function(p) {
      const { W, R, h } = p;
      if (h >= R) {
        return {
          valid: false,
          msg: 'Step height must be less than cylinder radius R.',
          Pmin: 0,
          dHoriz: 0,
          RB: 0,
          angDeg: 0,
          directAnswers: [{ label: 'Status', value: 'Step too high' }]
        };
      }

      const yVert = R - h;
      const dHoriz = Math.sqrt(R * R - yVert * yVert);
      // Minimum P acts at far end D of diameter BD (lever arm = 2R), perpendicular to BD
      const Pmin = (W * dHoriz) / (2 * R);
      // Angle of BD with horizontal = atan2(yVert, dHoriz), so perpendicular P makes (90 - angleBD) with horizontal
      const angBDRad = Math.atan2(yVert, dHoriz);
      const angPDeg = 90 - (angBDRad * 180) / Math.PI;
      const angPRad = (angPDeg * Math.PI) / 180;
      const RBx = Pmin * Math.cos(angPRad);
      const RBy = W - Pmin * Math.sin(angPRad);
      const RB = Math.sqrt(RBx * RBx + RBy * RBy);

      return {
        valid: true,
        yVert,
        dHoriz,
        Pmin,
        angPDeg,
        RBx,
        RBy,
        RB,
        directAnswers: [
          { label: 'Minimum Force (P)', value: `${Pmin.toFixed(1)} N` },
          { label: 'Direction of P', value: `${angPDeg.toFixed(1)}° to horiz.` },
          { label: 'Horizontal Arm (d)', value: `${dHoriz.toFixed(1)} mm` },
          { label: 'Reaction at B (RB)', value: `${RB.toFixed(1)} N` }
        ]
      };
    },
    getSteps: function(p, sol) {
      return [
        {
          title: 'Step 1 – Geometry',
          detail: `Radius $R = ${p.R}\\text{ mm}$, step height $h = ${p.h}\\text{ mm} \\implies$ centre is $${p.R} - ${p.h} = ${sol.yVert}\\text{ mm}$ above corner B.`,
          formula: `d = \\sqrt{R^2 - (R-h)^2} = \\sqrt{${p.R}^2 - ${sol.yVert}^2} = ${sol.dHoriz.toFixed(1)}\\text{ mm}`
        },
        {
          title: 'Step 2 – Condition for Minimum P',
          detail: `At the instant of lifting, floor reaction is zero and cylinder turns about corner B. Moment of P about B is greatest when P acts at D, the far end of diameter BD ($BD = 2R = ${2 * p.R}\\text{ mm}$), perpendicular to BD (at $${sol.angPDeg.toFixed(1)}^\\circ$ to horizontal).`,
          formula: `\\text{Lever arm of } P = BD = 2R = ${2 * p.R}\\text{ mm}`
        },
        {
          title: 'Step 3 – Moments about B & Reaction at B',
          detail: `Taking $\\sum M_B = 0$:`,
          formula: `P \\times ${2 * p.R} = ${p.W} \\times ${sol.dHoriz.toFixed(1)} \\implies P = ${sol.Pmin.toFixed(1)}\\text{ N} \\quad | \\quad R_B = \\sqrt{R_{Bx}^2 + R_{By}^2} = ${sol.RB.toFixed(1)}\\text{ N}`
        }
      ];
    },
    getSuggestions: function() {
      return [
        { type: 'info', text: 'Applying P perpendicular to diameter BD at the opposite rim D maximizes the lever arm (2R), giving the absolute minimum force.' }
      ];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrPurple" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-comp)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
          </defs>

          ${!isIsolated ? `
            <path d="M 60,310 L 295,310 L 295,260 L 450,260" fill="none" stroke="var(--border)" stroke-width="6"/>
            <text x="305" y="252" fill="var(--text-main)" font-weight="700" font-size="12">B</text>
          ` : ''}

          <!-- Cylinder -->
          <circle cx="215" cy="215" r="95" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
          <line x1="135" y1="168" x2="295" y2="262" stroke="var(--text-muted)" stroke-dasharray="4,3" stroke-width="1.3"/>
          <text x="122" y="168" fill="var(--text-main)" font-weight="700" font-size="12">D</text>

          <!-- Weight -->
          <line x1="215" y1="215" x2="215" y2="302" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <text x="215" y="324" fill="var(--svg-load)" font-weight="700" font-size="11.5" text-anchor="middle">W = ${p.W} N</text>

          <!-- Minimum Force P perpendicular to BD at D -->
          <line x1="135" y1="168" x2="178" y2="94" stroke="var(--svg-comp)" stroke-width="3.2" marker-end="url(#arrPurple)"/>
          <text x="184" y="96" fill="var(--svg-comp)" font-weight="800" font-size="12">P = ${sol.Pmin.toFixed(1)} N (${sol.angPDeg.toFixed(0)}°)</text>

          <!-- Reaction RB at corner B -->
          <line x1="330" y1="315" x2="298" y2="265" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="336" y="316" fill="var(--svg-reaction)" font-weight="700" font-size="11.5">RB = ${sol.RB.toFixed(1)} N</text>
        </svg>
      `;
    }
  },

  {
    id: 'q6',
    number: 6,
    title: 'Two Smooth Pipes on Tractor Forked Tines',
    category: 'spheres',
    categoryLabel: 'Spheres & Cylinders',
    image: 'extracted_figures/fig_7_p2_Image29.jpg',
    statement: 'Two smooth pipes, each of mass 300 kg, are supported by the forked tines of a tractor as shown (right tine at 30°, tines at 90° to each other). Find the reactions at the contact points A, B, C and D. [Ans: RA = 2548.7 N, RB = 2548.7 N, RC = 2943 N, RD = 1471.5 N]',
    params: [
      { id: 'm', label: 'Mass of each pipe (m)', value: 300, min: 100, max: 800, step: 25, unit: 'kg' },
      { id: 'tineAngle', label: 'Right Tine Angle to Horizontal', value: 30, min: 15, max: 60, step: 5, unit: 'deg' }
    ],
    presets: [
      { label: 'PDF Values (30°)', params: { m: 300, tineAngle: 30 } },
      { label: 'Symmetric Tines (45°)', params: { m: 300, tineAngle: 45 } }
    ],
    solve: function(p) {
      const W = p.m * 9.81;
      const thRad = (p.tineAngle * Math.PI) / 180;
      const RD = W * Math.sin(thRad);
      const RA = W * Math.cos(thRad);
      const RB = W * Math.cos(thRad);
      const RC = RD + W * Math.sin(thRad);

      return {
        valid: true,
        W,
        RA,
        RB,
        RC,
        RD,
        directAnswers: [
          { label: 'Weight each (W)', value: `${W.toFixed(1)} N` },
          { label: 'Pipe P – Right Tine (RA)', value: `${RA.toFixed(1)} N` },
          { label: 'Pipe Q – Right Tine (RB)', value: `${RB.toFixed(1)} N` },
          { label: 'Pipe Q – Left Tine (RC)', value: `${RC.toFixed(1)} N` },
          { label: 'Between Pipes (RD)', value: `${RD.toFixed(1)} N` }
        ]
      };
    },
    getSteps: function(p, sol) {
      const compAng = 90 - p.tineAngle;
      return [
        {
          title: 'Step 1 – Data and Geometry',
          detail: `$W = ${p.m} \\times 9.81 = ${sol.W.toFixed(1)}\\text{ N}$ each. Contact points: A (P–right tine), B (Q–right tine), C (Q–left tine), D (between pipes).<br/>Both pipes lie on the ${p.tineAngle}° tine, and the left tine is at 90° to it (${compAng}° to horizontal).`,
          formula: `R_A, R_B \\perp \\text{right tine}, \\quad R_C \\perp \\text{left tine}, \\quad R_D \\parallel \\text{right tine}`
        },
        {
          title: 'Step 2 – Pipe P (W, RA, RD) – Lami’s Theorem',
          detail: `Angles: $R_D$–$R_A = 90^\\circ$, $R_A$–$W = ${180 - p.tineAngle}^\\circ$, $W$–$R_D = ${90 + p.tineAngle}^\\circ$.`,
          formula: `\\frac{${sol.W.toFixed(1)}}{\\sin(90^\\circ)} = \\frac{R_D}{\\sin(${180 - p.tineAngle}^\\circ)} = \\frac{R_A}{\\sin(${90 + p.tineAngle}^\\circ)} \\implies R_D = ${sol.RD.toFixed(1)}\\text{ N}, \\quad R_A = ${sol.RA.toFixed(1)}\\text{ N}`
        },
        {
          title: 'Step 3 – Pipe Q (W, RB, RC, RD) – Axes Along & ⊥ Tine',
          detail: `Resolving forces on lower pipe Q perpendicular and parallel to the ${p.tineAngle}° tine:`,
          formula: `R_B = W\\cos(${p.tineAngle}^\\circ) = ${sol.RB.toFixed(1)}\\text{ N} \\quad | \\quad R_C = R_D + W\\sin(${p.tineAngle}^\\circ) = ${sol.RC.toFixed(1)}\\text{ N}`
        }
      ];
    },
    getSuggestions: function() {
      return [{ type: 'info', text: 'Because both pipes are identical, RA = RB = W cos θ and RC = 2 W sin θ.' }];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
            <marker id="arrPurple" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-comp)"/></marker>
          </defs>

          ${!isIsolated ? `
            <line x1="150" y1="295" x2="410" y2="145" stroke="var(--border)" stroke-width="10" stroke-linecap="round"/>
            <line x1="150" y1="295" x2="70" y2="155" stroke="var(--border)" stroke-width="10" stroke-linecap="round"/>
            <text x="275" y="255" fill="var(--text-muted)" font-size="11.5">${p.tineAngle}°</text>
          ` : ''}

          <!-- Pipe Q & P -->
          <circle cx="176" cy="222" r="52" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2"/>
          <text x="176" y="218" fill="var(--text-main)" font-weight="700" font-size="12" text-anchor="middle">Q</text>

          <circle cx="266" cy="170" r="52" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2"/>
          <text x="266" y="166" fill="var(--text-main)" font-weight="700" font-size="12" text-anchor="middle">P</text>

          <!-- Weights -->
          <line x1="176" y1="222" x2="176" y2="298" stroke="var(--svg-load)" stroke-width="2.6" marker-end="url(#arrRed)"/>
          <line x1="266" y1="170" x2="266" y2="246" stroke="var(--svg-load)" stroke-width="2.6" marker-end="url(#arrRed)"/>
          <text x="276" y="242" fill="var(--svg-load)" font-weight="700" font-size="11">W=${sol.W.toFixed(0)} N</text>

          <!-- Reactions -->
          <line x1="296" y1="222" x2="274" y2="184" stroke="var(--svg-reaction)" stroke-width="2.8" marker-end="url(#arrGreen)"/>
          <text x="304" y="226" fill="var(--svg-reaction)" font-weight="700" font-size="11">RA=${sol.RA.toFixed(1)} N</text>

          <line x1="206" y1="274" x2="184" y2="236" stroke="var(--svg-reaction)" stroke-width="2.8" marker-end="url(#arrGreen)"/>
          <text x="208" y="286" fill="var(--svg-reaction)" font-weight="700" font-size="11">RB=${sol.RB.toFixed(1)} N</text>

          <line x1="120" y1="254" x2="158" y2="232" stroke="var(--svg-reaction)" stroke-width="2.8" marker-end="url(#arrGreen)"/>
          <text x="112" y="266" fill="var(--svg-reaction)" font-weight="700" font-size="11" text-anchor="end">RC=${sol.RC.toFixed(0)} N</text>

          <!-- RD between pipes -->
          <line x1="205" y1="205" x2="237" y2="187" stroke="var(--svg-comp)" stroke-width="2.8" marker-end="url(#arrPurple)"/>
          <text x="202" y="138" fill="var(--svg-comp)" font-weight="700" font-size="11" text-anchor="middle">RD=${sol.RD.toFixed(1)} N</text>
        </svg>
      `;
    }
  },

  {
    id: 'q7',
    number: 7,
    title: 'Suspended Ball with Cables AC and AB',
    category: 'cables',
    categoryLabel: 'Cables & Pulleys',
    image: 'extracted_figures/fig_8_p2_Image30.jpg',
    statement: 'Determine the tension in the cables AC and AB needed to hold the 20 kg ball at D in equilibrium. Take F = 300 N and d = 1 m. [Ans: TAC = 266.5 N, TAB = 98.6 N]',
    params: [
      { id: 'm', label: 'Ball Mass at D (m)', value: 20, min: 5, max: 60, step: 2, unit: 'kg' },
      { id: 'F', label: 'Applied Horizontal Force F', value: 300, min: 50, max: 600, step: 25, unit: 'N' },
      { id: 'd', label: 'Vertical Distance C above A (d)', value: 1.0, min: 0.4, max: 2.5, step: 0.1, unit: 'm' }
    ],
    presets: [
      { label: 'PDF Values (F=300N, d=1m)', params: { m: 20, F: 300, d: 1.0 } },
      { label: 'Larger d (1.5m)', params: { m: 20, F: 300, d: 1.5 } }
    ],
    solve: function(p) {
      const W = p.m * 9.81;
      // Wall is 2 m left of A; B is 1.5 m above C => (1.5 + d) above A
      const alphaRad = Math.atan2(p.d, 2.0);
      const betaRad = Math.atan2(1.5 + p.d, 2.0);
      const alphaDeg = (alphaRad * 180) / Math.PI;
      const betaDeg = (betaRad * 180) / Math.PI;

      // System:
      // cos(alpha)*TAC + cos(beta)*TAB = F
      // sin(alpha)*TAC + sin(beta)*TAB = W
      const det = Math.cos(alphaRad) * Math.sin(betaRad) - Math.sin(alphaRad) * Math.cos(betaRad);
      const TAC = (p.F * Math.sin(betaRad) - W * Math.cos(betaRad)) / det;
      const TAB = (W * Math.cos(alphaRad) - p.F * Math.sin(alphaRad)) / det;
      const valid = TAC >= 0 && TAB >= 0;

      return {
        valid,
        msg: valid ? '' : 'One cable goes slack (negative tension) for these parameters; reduce F or adjust d.',
        W,
        alphaDeg,
        betaDeg,
        TAC,
        TAB,
        directAnswers: [
          { label: 'Ball Weight (TAD = W)', value: `${W.toFixed(1)} N` },
          { label: 'Tension in Cable AC (TAC)', value: `${TAC.toFixed(1)} N` },
          { label: 'Tension in Cable AB (TAB)', value: `${TAB.toFixed(1)} N` },
          { label: 'Angles α / β', value: `${alphaDeg.toFixed(2)}° / ${betaDeg.toFixed(2)}°` }
        ]
      };
    },
    getSteps: function(p, sol) {
      const aRad = (sol.alphaDeg * Math.PI) / 180;
      const bRad = (sol.betaDeg * Math.PI) / 180;
      return [
        {
          title: 'Step 1 – Data and Geometry',
          detail: `Tension in cord $AD = W = ${p.m} \\times 9.81 = ${sol.W.toFixed(1)}\\text{ N}$.<br/>Cable AC: $\\tan\\alpha = ${p.d} / 2 \\implies \\alpha = ${sol.alphaDeg.toFixed(2)}^\\circ$. Cable AB: $\\tan\\beta = (1.5 + ${p.d}) / 2 \\implies \\beta = ${sol.betaDeg.toFixed(2)}^\\circ$.`,
          formula: `\\alpha = ${sol.alphaDeg.toFixed(2)}^\\circ, \\quad \\beta = ${sol.betaDeg.toFixed(2)}^\\circ`
        },
        {
          title: 'Step 2 – Equations of Equilibrium at Joint A',
          detail: `Resolving forces horizontally and vertically at joint A:`,
          formula: `${Math.cos(aRad).toFixed(4)}\\,T_{AC} + ${Math.cos(bRad).toFixed(4)}\\,T_{AB} = ${p.F} \\quad | \\quad ${Math.sin(aRad).toFixed(4)}\\,T_{AC} + ${Math.sin(bRad).toFixed(4)}\\,T_{AB} = ${sol.W.toFixed(1)}`
        },
        {
          title: 'Step 3 – Solving Simultaneous Equations',
          detail: `Solving the two linear equations simultaneously:`,
          formula: `T_{AB} = ${sol.TAB.toFixed(1)}\\text{ N}, \\quad T_{AC} = ${sol.TAC.toFixed(1)}\\text{ N}`
        }
      ];
    },
    getSuggestions: function() {
      return [{ type: 'info', text: 'Joint A is in equilibrium under four concurrent forces: TAC, TAB, horizontal pull F, and downward weight W.' }];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrAmber" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-cable)"/></marker>
            <marker id="arrPurple" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-comp)"/></marker>
          </defs>

          ${!isIsolated ? `
            <rect x="95" y="45" width="16" height="295" fill="var(--border)" rx="2"/>
            <text x="118" y="68" fill="var(--text-main)" font-weight="700" font-size="12">B</text>
            <text x="118" y="156" fill="var(--text-main)" font-weight="700" font-size="12">C</text>
          ` : ''}

          <!-- Joint A -->
          <circle cx="290" cy="230" r="6" fill="var(--text-main)"/>
          <text x="298" y="220" fill="var(--text-main)" font-weight="700" font-size="12">A</text>

          <!-- Dashed horizontal at A -->
          <line x1="170" y1="230" x2="290" y2="230" stroke="var(--text-muted)" stroke-dasharray="3,3" stroke-width="1"/>

          <!-- Cable AB -->
          <line x1="290" y1="230" x2="111" y2="68" stroke="var(--svg-cable)" stroke-width="2.8" marker-end="url(#arrAmber)"/>
          <text x="200" y="112" fill="var(--svg-cable)" font-weight="700" font-size="11.5">TAB = ${sol.TAB.toFixed(1)} N (β=${sol.betaDeg.toFixed(1)}°)</text>

          <!-- Cable AC -->
          <line x1="290" y1="230" x2="111" y2="152" stroke="var(--svg-cable)" stroke-width="2.8" marker-end="url(#arrAmber)"/>
          <text x="135" y="200" fill="var(--svg-cable)" font-weight="700" font-size="11.5">TAC = ${sol.TAC.toFixed(1)} N (α=${sol.alphaDeg.toFixed(1)}°)</text>

          <!-- Force F -->
          <line x1="290" y1="230" x2="415" y2="230" stroke="var(--svg-comp)" stroke-width="3" marker-end="url(#arrPurple)"/>
          <text x="355" y="218" fill="var(--svg-comp)" font-weight="700" font-size="12">F = ${p.F} N</text>

          <!-- Cord AD & Ball D -->
          <line x1="290" y1="230" x2="290" y2="305" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <circle cx="290" cy="328" r="20" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2"/>
          <text x="290" y="332" fill="var(--text-main)" font-weight="700" font-size="11" text-anchor="middle">D</text>
          <text x="302" y="286" fill="var(--svg-load)" font-weight="700" font-size="11.5">W = ${sol.W.toFixed(1)} N</text>
        </svg>
      `;
    }
  },

  {
    id: 'q8',
    number: 8,
    title: 'Winding Motor Cord & Pulley at C',
    category: 'cables',
    categoryLabel: 'Cables & Pulleys',
    image: 'extracted_figures/fig_9_p3_Image33.jpg',
    statement: 'The motor at B winds up the cord attached to the 65 N crate with a constant speed. Determine the force in cord CD supporting the pulley and the angle θ for equilibrium (cord CB slope 12:5). [Ans: TCD = 127.47 N, θ = 78.69°]',
    params: [
      { id: 'W', label: 'Crate Weight (W)', value: 65, min: 20, max: 200, step: 5, unit: 'N' },
      { id: 'run', label: 'Cord CB Horizontal Slope (run)', value: 5, min: 1, max: 12, step: 1, unit: 'parts' },
      { id: 'rise', label: 'Cord CB Vertical Slope (rise)', value: 12, min: 3, max: 15, step: 1, unit: 'parts' }
    ],
    presets: [
      { label: 'PDF Values (12:5)', params: { W: 65, run: 5, rise: 12 } },
      { label: '3:4:5 Slope', params: { W: 65, run: 3, rise: 4 } }
    ],
    solve: function(p) {
      const T = p.W;
      const hyp = Math.sqrt(p.run * p.run + p.rise * p.rise);
      const sinAlpha = p.run / hyp;
      const cosAlpha = p.rise / hyp;
      const alphaDeg = (Math.atan2(p.run, p.rise) * 180) / Math.PI;

      const Fx = T * sinAlpha;
      const Fy = T + T * cosAlpha;
      const TCD = Math.sqrt(Fx * Fx + Fy * Fy);
      const thetaDeg = (Math.atan2(Fy, Fx) * 180) / Math.PI;

      return {
        valid: true,
        T,
        hyp,
        alphaDeg,
        Fx,
        Fy,
        TCD,
        thetaDeg,
        directAnswers: [
          { label: 'Cord Tension (TAC = TBC)', value: `${T.toFixed(1)} N` },
          { label: 'Force in Cord CD (TCD)', value: `${TCD.toFixed(2)} N` },
          { label: 'Angle θ (above horiz.)', value: `${thetaDeg.toFixed(2)}°` }
        ]
      };
    },
    getSteps: function(p, sol) {
      return [
        {
          title: 'Step 1 – Data and Geometry',
          detail: `Constant speed ⇒ equilibrium, so $T_{AC} = T_{BC} = ${p.W}\\text{ N}$.<br/>Cord CB has slope ${p.rise} : ${p.run} (hypotenuse ${sol.hyp.toFixed(2)}), making $\\alpha = ${sol.alphaDeg.toFixed(2)}^\\circ$ with vertical.`,
          formula: `\\sin\\alpha = \\frac{${p.run}}{${sol.hyp.toFixed(2)}}, \\quad \\cos\\alpha = \\frac{${p.rise}}{${sol.hyp.toFixed(2)}}`
        },
        {
          title: 'Step 2 – Equilibrium of Pulley C',
          detail: `Applying $\\sum F_x = 0$ and $\\sum F_y = 0$ at pulley C:`,
          formula: `T_{CD}\\cos\\theta = ${p.W}\\sin(${sol.alphaDeg.toFixed(2)}^\\circ) = ${sol.Fx.toFixed(2)} \\quad | \\quad T_{CD}\\sin\\theta = ${p.W} + ${p.W}\\cos(${sol.alphaDeg.toFixed(2)}^\\circ) = ${sol.Fy.toFixed(2)}`
        },
        {
          title: 'Step 3 – Solving for θ and TCD',
          detail: `Dividing $\\sum F_y$ by $\\sum F_x$ and taking resultant:`,
          formula: `\\tan\\theta = \\frac{${sol.Fy.toFixed(2)}}{${sol.Fx.toFixed(2)}} \\implies \\theta = ${sol.thetaDeg.toFixed(2)}^\\circ, \\quad T_{CD} = \\sqrt{${sol.Fx.toFixed(2)}^2 + ${sol.Fy.toFixed(2)}^2} = ${sol.TCD.toFixed(2)}\\text{ N}`
        }
      ];
    },
    getSuggestions: function() {
      return [{ type: 'info', text: 'A frictionless pulley under constant-speed motion keeps tension identical on both sides of the cord.' }];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrAmber" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-cable)"/></marker>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
          </defs>

          ${!isIsolated ? `
            <line x1="240" y1="45" x2="340" y2="45" stroke="var(--text-muted)" stroke-width="3"/>
            <text x="290" y="36" fill="var(--text-main)" font-weight="700" font-size="12">D</text>
          ` : ''}

          <!-- Pulley C -->
          <circle cx="255" cy="145" r="10" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
          <text x="234" y="142" fill="var(--text-main)" font-weight="700" font-size="12">C</text>
          <line x1="255" y1="145" x2="345" y2="145" stroke="var(--text-muted)" stroke-dasharray="3,3" stroke-width="1"/>

          <!-- Supporting Cord CD -->
          <line x1="255" y1="145" x2="282" y2="45" stroke="var(--svg-cable)" stroke-width="3.2" marker-end="url(#arrAmber)"/>
          <text x="292" y="88" fill="var(--svg-cable)" font-weight="800" font-size="12">TCD = ${sol.TCD.toFixed(2)} N</text>
          <text x="285" y="132" fill="var(--text-muted)" font-size="11">θ=${sol.thetaDeg.toFixed(1)}°</text>

          <!-- Vertical Cord to Crate -->
          <line x1="255" y1="145" x2="255" y2="275" stroke="var(--svg-load)" stroke-width="2.8" marker-end="url(#arrRed)"/>
          <rect x="232" y="278" width="46" height="38" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2"/>
          <text x="255" y="301" fill="var(--text-main)" font-weight="700" font-size="11" text-anchor="middle">${p.W} N</text>
          <text x="266" y="232" fill="var(--svg-load)" font-weight="700" font-size="11">TAC=${p.W} N</text>

          <!-- Cord CB to Motor -->
          <line x1="255" y1="145" x2="188" y2="305" stroke="var(--svg-cable)" stroke-width="2.8" marker-end="url(#arrAmber)"/>
          <circle cx="182" cy="318" r="14" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2"/>
          <text x="182" y="346" fill="var(--text-muted)" font-size="11" text-anchor="middle">B (motor)</text>
          <text x="135" y="248" fill="var(--svg-cable)" font-weight="700" font-size="11">TBC=${p.W} N</text>
        </svg>
      `;
    }
  },

  {
    id: 'q9',
    number: 9,
    title: 'Force P to Pull 80 kg Roller Over Step',
    category: 'rollers',
    categoryLabel: 'Rollers & Steps',
    image: 'extracted_figures/fig_10_p3_Image34.jpg',
    statement: 'Determine the force P needed to pull the 80 kg roller (diameter 600 mm, step 60 mm, P at 45°) over the smooth step as shown. [Ans: P = 475.7 N, RB = 560.6 N]',
    params: [
      { id: 'm', label: 'Roller Mass (m)', value: 80, min: 20, max: 200, step: 5, unit: 'kg' },
      { id: 'R', label: 'Roller Radius (R)', value: 300, min: 150, max: 600, step: 10, unit: 'mm' },
      { id: 'h', label: 'Step Height (h)', value: 60, min: 20, max: 250, step: 5, unit: 'mm' },
      { id: 'pullAngle', label: 'Pull Angle with Horizontal', value: 45, min: 10, max: 80, step: 5, unit: 'deg' }
    ],
    presets: [
      { label: 'PDF Values (45°)', params: { m: 80, R: 300, h: 60, pullAngle: 45 } },
      { label: 'Horizontal Pull (0°)', params: { m: 80, R: 300, h: 60, pullAngle: 0 } }
    ],
    solve: function(p) {
      const W = p.m * 9.81;
      if (p.h >= p.R) {
        return { valid: false, msg: 'Step height must be less than roller radius R.', W, P: 0, RB: 0, directAnswers: [] };
      }
      const yVert = p.R - p.h;
      const dHoriz = Math.sqrt(p.R * p.R - yVert * yVert);
      const sinAlpha = dHoriz / p.R;
      const cosAlpha = yVert / p.R;
      const alphaDeg = (Math.atan2(dHoriz, yVert) * 180) / Math.PI;
      const thRad = (p.pullAngle * Math.PI) / 180;

      // Concurrent equilibrium at O:
      // P cos(th) = RB sin(alpha)  => RB = P cos(th) / sin(alpha)
      // P sin(th) + RB cos(alpha) = W
      // P [sin(th) + cos(th) * cos(alpha) / sin(alpha)] = W
      const P = W / (Math.sin(thRad) + Math.cos(thRad) * (cosAlpha / sinAlpha));
      const RB = (P * Math.cos(thRad)) / sinAlpha;

      return {
        valid: true,
        W,
        yVert,
        dHoriz,
        alphaDeg,
        P,
        RB,
        directAnswers: [
          { label: 'Roller Weight (W)', value: `${W.toFixed(1)} N` },
          { label: 'Required Pull Force (P)', value: `${P.toFixed(1)} N` },
          { label: 'Step Reaction (RB)', value: `${RB.toFixed(1)} N` },
          { label: 'Angle α of RB', value: `${alphaDeg.toFixed(2)}°` }
        ]
      };
    },
    getSteps: function(p, sol) {
      return [
        {
          title: 'Step 1 – Geometry',
          detail: `$W = ${p.m} \\times 9.81 = ${sol.W.toFixed(1)}\\text{ N}$. Height of O above B $= ${p.R} - ${p.h} = ${sol.yVert}\\text{ mm}$. Horizontal distance $= \\sqrt{${p.R}^2 - ${sol.yVert}^2} = ${sol.dHoriz.toFixed(0)}\\text{ mm}$.`,
          formula: `\\sin\\alpha = \\frac{${sol.dHoriz.toFixed(0)}}{${p.R}}, \\quad \\cos\\alpha = \\frac{${sol.yVert}}{${p.R}} \\implies \\alpha = ${sol.alphaDeg.toFixed(2)}^\\circ`
        },
        {
          title: 'Step 2 – Equilibrium of the Roller (Concurrent Forces at O)',
          detail: `At impending motion, floor reaction $= 0$. Applying $\\sum F_x = 0$ and $\\sum F_y = 0$:`,
          formula: `P\\cos(${p.pullAngle}^\\circ) - R_B\\sin(${sol.alphaDeg.toFixed(2)}^\\circ) = 0 \\quad | \\quad P\\sin(${p.pullAngle}^\\circ) + R_B\\cos(${sol.alphaDeg.toFixed(2)}^\\circ) = ${sol.W.toFixed(1)}`
        },
        {
          title: 'Step 3 – Solving for RB and P',
          detail: `Substituting $P$ in terms of $R_B$ gives:`,
          formula: `R_B = ${sol.RB.toFixed(1)}\\text{ N}, \\quad P = ${sol.P.toFixed(1)}\\text{ N}`
        }
      ];
    },
    getSuggestions: function() {
      return [{ type: 'info', text: 'At the instant of climbing, floor contact is lost (N = 0), leaving three concurrent forces at centre O: W, P, and RB.' }];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrPurple" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-comp)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
          </defs>

          ${!isIsolated ? `
            <path d="M 60,310 L 275,310 L 275,270 L 450,270" fill="none" stroke="var(--border)" stroke-width="6"/>
            <text x="284" y="262" fill="var(--text-main)" font-weight="700" font-size="12">B</text>
          ` : ''}

          <!-- Roller -->
          <circle cx="210" cy="205" r="95" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
          <circle cx="210" cy="205" r="4" fill="var(--text-main)"/>
          <text x="194" y="196" fill="var(--text-main)" font-weight="700" font-size="12">O</text>

          <!-- Dashed horizontal at O -->
          <line x1="210" y1="205" x2="315" y2="205" stroke="var(--text-muted)" stroke-dasharray="3,3" stroke-width="1"/>

          <!-- Weight -->
          <line x1="210" y1="205" x2="210" y2="300" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <text x="200" y="294" fill="var(--svg-load)" font-weight="700" font-size="11.5" text-anchor="end">W = ${sol.W.toFixed(1)} N</text>

          <!-- Pull Force P -->
          <line x1="210" y1="205" x2="310" y2="105" stroke="var(--svg-comp)" stroke-width="3.2" marker-end="url(#arrPurple)"/>
          <text x="315" y="102" fill="var(--svg-comp)" font-weight="800" font-size="12">P = ${sol.P.toFixed(1)} N (${p.pullAngle}°)</text>

          <!-- Step Reaction RB along BO -->
          <line x1="275" y1="270" x2="220" y2="215" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="285" y="295" fill="var(--svg-reaction)" font-weight="700" font-size="11.5">RB = ${sol.RB.toFixed(1)} N (α=${sol.alphaDeg.toFixed(1)}°)</text>
        </svg>
      `;
    }
  },

  {
    id: 'q10',
    number: 10,
    title: 'Boom Supporting Two Vertical Loads',
    category: 'booms',
    categoryLabel: 'Booms, Beams & Platforms',
    image: 'extracted_figures/fig_11_p3_Image35.jpg',
    statement: 'The boom AC (4 m long, inclined at 45°) supports two vertical loads F1 = 1200 N at C and F2 = 700 N at midpoint D. Cable CB has slope 3:4:5. Compute Ax, Ay at pin A and tension TCB. [Ans: TCB = 1107.1 N, Ax = 664.3 N (←), Ay = 1014.3 N (↑)]',
    params: [
      { id: 'F1', label: 'Load at Tip C (F1)', value: 1200, min: 200, max: 2500, step: 50, unit: 'N' },
      { id: 'F2', label: 'Load at Midpoint D (F2)', value: 700, min: 100, max: 2000, step: 50, unit: 'N' },
      { id: 'boomAngle', label: 'Boom Angle to Horizontal', value: 45, min: 20, max: 70, step: 5, unit: 'deg' }
    ],
    presets: [
      { label: 'PDF Values', params: { F1: 1200, F2: 700, boomAngle: 45 } }
    ],
    solve: function(p) {
      const L = 4.0;
      const thRad = (p.boomAngle * Math.PI) / 180;
      const xC = L * Math.cos(thRad);
      const yC = L * Math.sin(thRad);
      const xD = (L / 2) * Math.cos(thRad);
      // Cable CB slope 3:4:5 => Tx = 0.6 T (→), Ty = 0.8 T (↑)
      const TCB = (p.F1 * xC + p.F2 * xD) / (0.8 * xC + 0.6 * yC);
      const Tx = 0.6 * TCB;
      const Ty = 0.8 * TCB;
      const Ax = Tx; // pointing left (←)
      const Ay = p.F1 + p.F2 - Ty; // pointing up (↑)
      const RA = Math.sqrt(Ax * Ax + Ay * Ay);

      return {
        valid: true,
        xC,
        yC,
        xD,
        TCB,
        Tx,
        Ty,
        Ax,
        Ay,
        RA,
        directAnswers: [
          { label: 'Cable Tension (TCB)', value: `${TCB.toFixed(1)} N` },
          { label: 'Pin Horizontal (Ax)', value: `${Ax.toFixed(1)} N ←` },
          { label: 'Pin Vertical (Ay)', value: `${Ay.toFixed(1)} N ↑` },
          { label: 'Resultant at A (RA)', value: `${RA.toFixed(1)} N` }
        ]
      };
    },
    getSteps: function(p, sol) {
      return [
        {
          title: 'Step 1 – Geometry & Cable Components',
          detail: `Boom $AC = 4\\text{ m}$ ($AD = DC = 2\\text{ m}$) at $${p.boomAngle}^\\circ$. $x_C = ${sol.xC.toFixed(3)}\\text{ m}$, $y_C = ${sol.yC.toFixed(3)}\\text{ m}$, $x_D = ${sol.xD.toFixed(3)}\\text{ m}$.<br/>Cable CB slope $3:4:5 \\implies T_x = 0.6\\,T$ (→), $T_y = 0.8\\,T$ (↑).`,
          formula: `x_C = ${sol.xC.toFixed(3)}\\text{ m}, \\quad y_C = ${sol.yC.toFixed(3)}\\text{ m}`
        },
        {
          title: 'Step 2 – Moment Equilibrium about Pin A (∑ MA = 0)',
          detail: `Taking anticlockwise moments positive about pin A:`,
          formula: `${p.F1}(${sol.xC.toFixed(3)}) + ${p.F2}(${sol.xD.toFixed(3)}) - 0.8\\,T(${sol.xC.toFixed(3)}) - 0.6\\,T(${sol.yC.toFixed(3)}) = 0 \\implies T_{CB} = ${sol.TCB.toFixed(1)}\\text{ N}`
        },
        {
          title: 'Step 3 – Pin Reactions at A (∑ Fx = 0, ∑ Fy = 0)',
          detail: `Solving horizontal and vertical force equilibrium:`,
          formula: `A_x = 0.6\\,T_{CB} = ${sol.Ax.toFixed(1)}\\text{ N (←)} \\quad | \\quad A_y = ${p.F1} + ${p.F2} - 0.8\\,T_{CB} = ${sol.Ay.toFixed(1)}\\text{ N (↑)}`
        }
      ];
    },
    getSuggestions: function() {
      return [{ type: 'info', text: 'Notice that cable CB pulls C towards the right-hand wall, so Ax acts leftward (←) to balance it.' }];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
            <marker id="arrAmber" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-cable)"/></marker>
          </defs>

          ${!isIsolated ? `
            <rect x="415" y="40" width="18" height="305" fill="var(--border)" rx="2"/>
            <text x="404" y="64" fill="var(--text-main)" font-weight="700" font-size="12">B</text>
          ` : ''}

          <!-- Boom AC (from bottom-right A to top-left C) -->
          <line x1="415" y1="305" x2="180" y2="170" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"/>
          <circle cx="415" cy="305" r="7" fill="var(--text-main)"/>
          <text x="402" y="325" fill="var(--text-main)" font-weight="700" font-size="12">A</text>
          <text x="166" y="168" fill="var(--text-main)" font-weight="700" font-size="12">C</text>
          <text x="296" y="226" fill="var(--text-main)" font-weight="700" font-size="11">D</text>

          <!-- Cable CB -->
          <line x1="180" y1="170" x2="415" y2="62" stroke="var(--svg-cable)" stroke-width="3" marker-end="url(#arrAmber)"/>
          <text x="285" y="96" fill="var(--svg-cable)" font-weight="700" font-size="12">TCB = ${sol.TCB.toFixed(1)} N</text>

          <!-- Applied Loads -->
          <line x1="180" y1="170" x2="180" y2="275" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <text x="172" y="268" fill="var(--svg-load)" font-weight="700" font-size="11.5" text-anchor="end">F1=${p.F1} N</text>

          <line x1="298" y1="238" x2="298" y2="320" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <text x="290" y="315" fill="var(--svg-load)" font-weight="700" font-size="11.5" text-anchor="end">F2=${p.F2} N</text>

          <!-- Pin Reactions at A -->
          <line x1="415" y1="305" x2="345" y2="305" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="345" y="324" fill="var(--svg-reaction)" font-weight="700" font-size="11">Ax=${sol.Ax.toFixed(1)} N ←</text>

          <line x1="415" y1="305" x2="415" y2="235" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="424" y="250" fill="var(--svg-reaction)" font-weight="700" font-size="11">Ay=${sol.Ay.toFixed(1)} N ↑</text>
        </svg>
      `;
    }
  },

  {
    id: 'q11',
    number: 11,
    title: '10 m Boom with Horizontal Cable Supporting 600 kg',
    category: 'booms',
    categoryLabel: 'Booms, Beams & Platforms',
    image: 'extracted_figures/fig_12_p3_Image36.jpg',
    statement: 'A 10 m boom supports a mass M of 600 kg as shown. The cable BC is horizontal and 5 m long. Determine the support reaction at A and the force in cable BC. [Ans: TBC = 3398.3 N, Ax = 3398.3 N (→), Ay = 5886 N (↑), RA = 6796.6 N]',
    params: [
      { id: 'M', label: 'Suspended Mass (M)', value: 600, min: 100, max: 2000, step: 50, unit: 'kg' },
      { id: 'L', label: 'Boom Length (L)', value: 10, min: 6, max: 20, step: 1, unit: 'm' },
      { id: 'cableLen', label: 'Horizontal Cable Length (BC)', value: 5, min: 2, max: 9, step: 0.5, unit: 'm' }
    ],
    presets: [
      { label: 'PDF Values', params: { M: 600, L: 10, cableLen: 5 } }
    ],
    solve: function(p) {
      const W = p.M * 9.81;
      const sinTh = Math.min(0.95, p.cableLen / p.L);
      const thetaRad = Math.asin(sinTh); // angle with vertical wall
      const thetaDeg = (thetaRad * 180) / Math.PI;
      const height = p.L * Math.cos(thetaRad);
      const TBC = (W * p.cableLen) / height;
      const Ax = TBC;
      const Ay = W;
      const RA = Math.sqrt(Ax * Ax + Ay * Ay);
      const phiDeg = 90 - thetaDeg;

      return {
        valid: true,
        W,
        thetaDeg,
        phiDeg,
        height,
        TBC,
        Ax,
        Ay,
        RA,
        directAnswers: [
          { label: 'Suspended Weight (W)', value: `${W.toFixed(0)} N` },
          { label: 'Cable Force (TBC)', value: `${TBC.toFixed(1)} N` },
          { label: 'Pin Horizontal (Ax)', value: `${Ax.toFixed(1)} N →` },
          { label: 'Pin Vertical (Ay)', value: `${Ay.toFixed(0)} N ↑` },
          { label: 'Resultant at A (RA)', value: `${RA.toFixed(1)} N` }
        ]
      };
    },
    getSteps: function(p, sol) {
      return [
        {
          title: 'Step 1 – Geometry & Weight',
          detail: `$W = ${p.M} \\times 9.81 = ${sol.W.toFixed(0)}\\text{ N}$.<br/>Angle between boom and vertical wall: $\\sin\\theta = ${p.cableLen}/${p.L} \\implies \\theta = ${sol.thetaDeg.toFixed(1)}^\\circ$. Height $AB = ${p.L}\\cos(${sol.thetaDeg.toFixed(1)}^\\circ) = ${sol.height.toFixed(3)}\\text{ m}$.`,
          formula: `\\theta = ${sol.thetaDeg.toFixed(1)}^\\circ, \\quad h = ${sol.height.toFixed(3)}\\text{ m}`
        },
        {
          title: 'Step 2 – Moment Equilibrium about A (∑ MA = 0)',
          detail: `Taking moments about pin A:`,
          formula: `T_{BC} \\times ${sol.height.toFixed(3)} - ${sol.W.toFixed(0)} \\times ${p.cableLen} = 0 \\implies T_{BC} = ${sol.TBC.toFixed(1)}\\text{ N}`
        },
        {
          title: 'Step 3 – Reaction at A',
          detail: `$\\sum F_x = A_x - T_{BC} = 0$, $\\sum F_y = A_y - W = 0$:`,
          formula: `A_x = ${sol.Ax.toFixed(1)}\\text{ N (→)}, \\quad A_y = ${sol.Ay.toFixed(0)}\\text{ N (↑)}, \\quad R_A = \\sqrt{A_x^2 + A_y^2} = ${sol.RA.toFixed(1)}\\text{ N at } ${sol.phiDeg.toFixed(1)}^\\circ`
        }
      ];
    },
    getSuggestions: function() {
      return [{ type: 'info', text: 'Because the boom is loaded only at C, it acts as a two-force member so RA is directed along the boom.' }];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
            <marker id="arrAmber" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-cable)"/></marker>
          </defs>

          ${!isIsolated ? `
            <rect x="85" y="45" width="16" height="295" fill="var(--border)" rx="2"/>
            <text x="108" y="88" fill="var(--text-main)" font-weight="700" font-size="12">B</text>
          ` : ''}

          <!-- Boom AC -->
          <line x1="101" y1="295" x2="295" y2="85" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"/>
          <circle cx="101" cy="295" r="7" fill="var(--text-main)"/>
          <text x="114" y="315" fill="var(--text-main)" font-weight="700" font-size="12">A</text>
          <text x="305" y="84" fill="var(--text-main)" font-weight="700" font-size="12">C</text>

          <!-- Cable BC -->
          <line x1="295" y1="85" x2="108" y2="85" stroke="var(--svg-cable)" stroke-width="3" marker-end="url(#arrAmber)"/>
          <text x="200" y="74" fill="var(--svg-cable)" font-weight="700" font-size="12" text-anchor="middle">TBC = ${sol.TBC.toFixed(1)} N ←</text>

          <!-- Weight W -->
          <line x1="295" y1="85" x2="295" y2="215" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <text x="305" y="185" fill="var(--svg-load)" font-weight="700" font-size="12">W = ${sol.W.toFixed(0)} N</text>

          <!-- Reactions at A -->
          <line x1="101" y1="295" x2="175" y2="295" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="182" y="300" fill="var(--svg-reaction)" font-weight="700" font-size="11">Ax=${sol.Ax.toFixed(1)} N</text>

          <line x1="101" y1="295" x2="101" y2="215" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="110" y="226" fill="var(--svg-reaction)" font-weight="700" font-size="11">Ay=${sol.Ay.toFixed(0)} N</text>
        </svg>
      `;
    }
  },

  {
    id: 'q12',
    number: 12,
    title: '1000 N Sphere in a Wrench (45° Jaw)',
    category: 'spheres',
    categoryLabel: 'Spheres & Cylinders',
    image: 'extracted_figures/fig_13_p4_Image27.jpg',
    statement: 'A sphere weighing 1000 N is placed in a wrench as shown. Find the reactions at the points of contact. [Ans: R1 (vertical jaw) = 1000 N (→), R2 (inclined jaw) = 1414.2 N]',
    params: [
      { id: 'W', label: 'Sphere Weight (W)', value: 1000, min: 200, max: 2500, step: 50, unit: 'N' },
      { id: 'jawAngle', label: 'Inclined Jaw Angle to Horizontal', value: 45, min: 20, max: 75, step: 5, unit: 'deg' }
    ],
    presets: [
      { label: 'PDF Values (45°)', params: { W: 1000, jawAngle: 45 } }
    ],
    solve: function(p) {
      const thRad = (p.jawAngle * Math.PI) / 180;
      const R2 = p.W / Math.cos(thRad);
      const R1 = p.W * Math.tan(thRad);
      return {
        valid: true,
        R1,
        R2,
        directAnswers: [
          { label: 'Vertical Jaw Reaction (R₁)', value: `${R1.toFixed(1)} N →` },
          { label: 'Inclined Jaw Reaction (R₂)', value: `${R2.toFixed(1)} N` }
        ]
      };
    },
    getSteps: function(p, sol) {
      return [
        {
          title: 'Step 1 – Reaction Directions',
          detail: `Vertical jaw at A ⇒ $R_1$ is horizontal (→). Inclined jaw at B (${p.jawAngle}° to horizontal) ⇒ $R_2$ is perpendicular to it (${p.jawAngle}° from vertical).`,
          formula: `R_1 \\text{ horizontal}, \\quad R_2 \\text{ at } ${p.jawAngle}^\\circ \\text{ from vertical}`
        },
        {
          title: 'Step 2 – Equations of Equilibrium',
          detail: `Applying $\\sum F_y = 0$ and $\\sum F_x = 0$ on the sphere:`,
          formula: `R_2\\cos(${p.jawAngle}^\\circ) - ${p.W} = 0 \\implies R_2 = ${sol.R2.toFixed(1)}\\text{ N} \\quad | \\quad R_1 = R_2\\sin(${p.jawAngle}^\\circ) = ${sol.R1.toFixed(1)}\\text{ N (→)}`
        }
      ];
    },
    getSuggestions: function() {
      return [{ type: 'info', text: 'Same geometry as Problem 4; solved here directly using ∑Fx = 0 and ∑Fy = 0.' }];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
          </defs>

          ${!isIsolated ? `
            <rect x="145" y="55" width="16" height="275" fill="var(--border)" rx="2"/>
            <line x1="161" y1="320" x2="395" y2="86" stroke="var(--border)" stroke-width="14" stroke-linecap="round"/>
            <text x="140" y="190" fill="var(--text-main)" font-weight="700" font-size="12" text-anchor="end">A</text>
            <text x="295" y="215" fill="var(--text-main)" font-weight="700" font-size="12">B</text>
          ` : ''}

          <circle cx="225" cy="180" r="64" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2.5"/>
          <line x1="225" y1="180" x2="225" y2="288" stroke="var(--svg-load)" stroke-width="3.2" marker-end="url(#arrRed)"/>
          <text x="234" y="280" fill="var(--svg-load)" font-weight="700" font-size="12">W = ${p.W} N</text>

          <line x1="130" y1="180" x2="180" y2="180" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="122" y="172" fill="var(--svg-reaction)" font-weight="700" font-size="12" text-anchor="end">R₁ = ${sol.R1.toFixed(1)} N</text>

          <line x1="305" y1="260" x2="250" y2="205" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="310" y="255" fill="var(--svg-reaction)" font-weight="700" font-size="12">R₂ = ${sol.R2.toFixed(1)} N</text>
        </svg>
      `;
    }
  },

  {
    id: 'q13',
    number: 13,
    title: '540 N Wooden Beam with Cable BC',
    category: 'booms',
    categoryLabel: 'Booms, Beams & Platforms',
    image: 'extracted_figures/fig_14_p4_Image39.jpg',
    statement: 'A 300 mm wooden beam weighing 540 N is supported by a pin and bracket at A and by cable BC (B at 210 mm from A, C on wall 150 mm above A). Find the reaction at A and the tension in cable BC. [Ans: TBC = 663.6 N, Ax = 540 N (→), Ay = 154.3 N (↑)]',
    params: [
      { id: 'W', label: 'Beam Weight (W)', value: 540, min: 100, max: 1500, step: 20, unit: 'N' },
      { id: 'L', label: 'Beam Length (L)', value: 300, min: 220, max: 500, step: 10, unit: 'mm' },
      { id: 'xB', label: 'Cable Attachment Distance (AB)', value: 210, min: 100, max: 300, step: 10, unit: 'mm' },
      { id: 'yC', label: 'Wall Anchor Height (AC)', value: 150, min: 60, max: 300, step: 10, unit: 'mm' }
    ],
    presets: [
      { label: 'PDF Values', params: { W: 540, L: 300, xB: 210, yC: 150 } }
    ],
    solve: function(p) {
      const lenBC = Math.sqrt(p.xB * p.xB + p.yC * p.yC);
      const cosPhi = p.xB / lenBC;
      const sinPhi = p.yC / lenBC;
      // Moments about A: Ty * xB = W * (L/2)
      const Ty = (p.W * (p.L / 2)) / p.xB;
      const Tx = Ty * (p.xB / p.yC);
      const TBC = Math.sqrt(Tx * Tx + Ty * Ty);
      const Ax = Tx;
      const Ay = p.W - Ty;
      const RA = Math.sqrt(Ax * Ax + Ay * Ay);

      return {
        valid: true,
        lenBC,
        cosPhi,
        sinPhi,
        Tx,
        Ty,
        TBC,
        Ax,
        Ay,
        RA,
        directAnswers: [
          { label: 'Cable Tension (TBC)', value: `${TBC.toFixed(1)} N` },
          { label: 'Pin Horizontal (Ax)', value: `${Ax.toFixed(1)} N →` },
          { label: 'Pin Vertical (Ay)', value: `${Ay.toFixed(1)} N ↑` },
          { label: 'Resultant at A (RA)', value: `${RA.toFixed(1)} N` }
        ]
      };
    },
    getSteps: function(p, sol) {
      return [
        {
          title: 'Step 1 – Geometry of the Cable',
          detail: `Weight $W = ${p.W}\\text{ N}$ acts at $L/2 = ${p.L / 2}\\text{ mm}$ from A.<br/>$BC = \\sqrt{${p.xB}^2 + ${p.yC}^2} = ${sol.lenBC.toFixed(2)}\\text{ mm}$.`,
          formula: `\\cos\\varphi = \\frac{${p.xB}}{${sol.lenBC.toFixed(2)}} = ${sol.cosPhi.toFixed(4)}, \\quad \\sin\\varphi = \\frac{${p.yC}}{${sol.lenBC.toFixed(2)}} = ${sol.sinPhi.toFixed(4)}`
        },
        {
          title: 'Step 2 – Moment Equilibrium about A (∑ MA = 0)',
          detail: `$T_x$ passes through A (zero moment). Only $T_y$ creates moment about A:`,
          formula: `T_y \\times ${p.xB} - ${p.W} \\times ${p.L / 2} = 0 \\implies T_y = ${sol.Ty.toFixed(2)}\\text{ N}, \\quad T_x = ${sol.Tx.toFixed(1)}\\text{ N}, \\quad T_{BC} = ${sol.TBC.toFixed(1)}\\text{ N}`
        },
        {
          title: 'Step 3 – Pin Reaction at A (∑ Fx = 0, ∑ Fy = 0)',
          detail: `Resolving horizontal and vertical forces:`,
          formula: `A_x = T_x = ${sol.Ax.toFixed(1)}\\text{ N (→)}, \\quad A_y = ${p.W} - T_y = ${sol.Ay.toFixed(1)}\\text{ N (↑)}, \\quad R_A = ${sol.RA.toFixed(1)}\\text{ N}`
        }
      ];
    },
    getSuggestions: function() {
      return [{ type: 'info', text: 'Because the beam is horizontal, horizontal cable component Tx passes directly through pin A and contributes zero moment.' }];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrAmber" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-cable)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
          </defs>

          ${!isIsolated ? `
            <rect x="85" y="45" width="16" height="295" fill="var(--border)" rx="2"/>
            <text x="108" y="88" fill="var(--text-main)" font-weight="700" font-size="12">C</text>
          ` : ''}

          <!-- Beam -->
          <rect x="101" y="232" width="320" height="16" fill="var(--svg-body)" stroke="var(--svg-stroke)" stroke-width="2"/>
          <circle cx="101" cy="240" r="6" fill="var(--text-main)"/>
          <text x="108" y="264" fill="var(--text-main)" font-weight="700" font-size="12">A</text>
          <text x="322" y="264" fill="var(--text-main)" font-weight="700" font-size="12">B</text>

          <!-- Cable BC -->
          <line x1="325" y1="232" x2="108" y2="85" stroke="var(--svg-cable)" stroke-width="3" marker-end="url(#arrAmber)"/>
          <text x="235" y="135" fill="var(--svg-cable)" font-weight="700" font-size="12">TBC = ${sol.TBC.toFixed(1)} N</text>

          <!-- Weight at mid -->
          <line x1="261" y1="248" x2="261" y2="328" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <text x="270" y="318" fill="var(--svg-load)" font-weight="700" font-size="12">W = ${p.W} N</text>

          <!-- Pin A Reactions -->
          <line x1="101" y1="240" x2="165" y2="240" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="168" y="226" fill="var(--svg-reaction)" font-weight="700" font-size="11">Ax=${sol.Ax.toFixed(1)} N</text>

          <line x1="101" y1="240" x2="101" y2="175" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="110" y="185" fill="var(--svg-reaction)" font-weight="700" font-size="11">Ay=${sol.Ay.toFixed(1)} N</text>
        </svg>
      `;
    }
  },

  {
    id: 'q14',
    number: 14,
    title: '200 kg Platform Suspended on Oil Rig',
    category: 'booms',
    categoryLabel: 'Booms, Beams & Platforms',
    image: 'extracted_figures/fig_15_p4_Image40.jpg',
    statement: 'Find the support reaction at A (hinge) for the unloaded platform (mass 200 kg, G at 1.40 m from A, B at 2.20 m horizontally and 1.0 m above A) and the force in cable BC (70° to horizontal). [Ans: TBC = 1140.1 N, Ax = 389.9 N (→), Ay = 890.7 N (↑)]',
    params: [
      { id: 'm', label: 'Platform Mass (m)', value: 200, min: 50, max: 1000, step: 25, unit: 'kg' },
      { id: 'cableAngle', label: 'Cable BC Angle to Horizontal', value: 70, min: 30, max: 85, step: 5, unit: 'deg' }
    ],
    presets: [
      { label: 'PDF Values (70°)', params: { m: 200, cableAngle: 70 } }
    ],
    solve: function(p) {
      const W = p.m * 9.81;
      const thRad = (p.cableAngle * Math.PI) / 180;
      const cosTh = Math.cos(thRad);
      const sinTh = Math.sin(thRad);
      // B is 2.2 m right of A and 1.0 m above A; G is 1.40 m right of A
      const TBC = (W * 1.4) / (sinTh * 2.2 + cosTh * 1.0);
      const Tx = TBC * cosTh;
      const Ty = TBC * sinTh;
      const Ax = Tx;
      const Ay = W - Ty;
      const RA = Math.sqrt(Ax * Ax + Ay * Ay);

      return {
        valid: true,
        W,
        TBC,
        Tx,
        Ty,
        Ax,
        Ay,
        RA,
        directAnswers: [
          { label: 'Platform Weight (W)', value: `${W.toFixed(0)} N` },
          { label: 'Cable Tension (TBC)', value: `${TBC.toFixed(1)} N` },
          { label: 'Hinge Horizontal (Ax)', value: `${Ax.toFixed(1)} N →` },
          { label: 'Hinge Vertical (Ay)', value: `${Ay.toFixed(1)} N ↑` },
          { label: 'Resultant at A (RA)', value: `${RA.toFixed(1)} N` }
        ]
      };
    },
    getSteps: function(p, sol) {
      const thRad = (p.cableAngle * Math.PI) / 180;
      return [
        {
          title: 'Step 1 – Data & Cable Components',
          detail: `$W = ${p.m} \\times 9.81 = ${sol.W.toFixed(0)}\\text{ N}$ at $G$ ($1.40\\text{ m}$ from A). $B$ is $2.2\\text{ m}$ horizontally from A and $1.0\\text{ m}$ above A.`,
          formula: `T_x = T\\cos(${p.cableAngle}^\\circ) = ${Math.cos(thRad).toFixed(4)}\\,T\\text{ (←)}, \\quad T_y = T\\sin(${p.cableAngle}^\\circ) = ${Math.sin(thRad).toFixed(4)}\\,T\\text{ (↑)}`
        },
        {
          title: 'Step 2 – Moment Equilibrium about A (∑ MA = 0)',
          detail: `Taking anticlockwise moments positive about hinge A:`,
          formula: `T\\sin(${p.cableAngle}^\\circ)(2.2) + T\\cos(${p.cableAngle}^\\circ)(1.0) - ${sol.W.toFixed(0)}(1.40) = 0 \\implies T_{BC} = ${sol.TBC.toFixed(1)}\\text{ N}`
        },
        {
          title: 'Step 3 – Hinge Reaction at A (∑ Fx = 0, ∑ Fy = 0)',
          detail: `$T_x = ${sol.Tx.toFixed(1)}\\text{ N}$, $T_y = ${sol.Ty.toFixed(1)}\\text{ N}$:`,
          formula: `A_x = ${sol.Ax.toFixed(1)}\\text{ N (→)}, \\quad A_y = ${sol.W.toFixed(0)} - ${sol.Ty.toFixed(1)} = ${sol.Ay.toFixed(1)}\\text{ N (↑)}, \\quad R_A = ${sol.RA.toFixed(1)}\\text{ N}`
        }
      ];
    },
    getSuggestions: function() {
      return [{ type: 'info', text: 'Because attachment B is 1.0 m above hinge A, both Tx and Ty create anticlockwise restoring moments about A.' }];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrAmber" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-cable)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
          </defs>

          ${!isIsolated ? `
            <rect x="85" y="170" width="18" height="165" fill="var(--border)" rx="2"/>
          ` : ''}

          <!-- Platform -->
          <path d="M 103,260 L 345,260 L 345,195" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linejoin="round"/>
          <circle cx="103" cy="260" r="6" fill="var(--text-main)"/>
          <text x="108" y="280" fill="var(--text-main)" font-weight="700" font-size="12">A</text>
          <text x="355" y="198" fill="var(--text-main)" font-weight="700" font-size="12">B</text>
          <text x="255" y="248" fill="var(--text-main)" font-weight="700" font-size="12">G</text>

          <!-- Cable BC -->
          <line x1="345" y1="195" x2="302" y2="75" stroke="var(--svg-cable)" stroke-width="3" marker-end="url(#arrAmber)"/>
          <text x="296" y="68" fill="var(--svg-cable)" font-weight="700" font-size="12" text-anchor="end">TBC = ${sol.TBC.toFixed(1)} N (${p.cableAngle}°)</text>

          <!-- Weight W at G -->
          <line x1="258" y1="260" x2="258" y2="345" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <text x="268" y="335" fill="var(--svg-load)" font-weight="700" font-size="12">W = ${sol.W.toFixed(0)} N</text>

          <!-- Hinge A Reactions -->
          <line x1="103" y1="260" x2="165" y2="260" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="135" y="280" fill="var(--svg-reaction)" font-weight="700" font-size="11">Ax=${sol.Ax.toFixed(1)} N</text>

          <line x1="103" y1="260" x2="103" y2="195" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="112" y="205" fill="var(--svg-reaction)" font-weight="700" font-size="11">Ay=${sol.Ay.toFixed(1)} N</text>
        </svg>
      `;
    }
  },

  {
    id: 'q15',
    number: 15,
    title: 'Boom with P1 = 800 N and P2 = 350 N',
    category: 'booms',
    categoryLabel: 'Booms, Beams & Platforms',
    image: 'extracted_figures/fig_16_p4_Image41.jpg',
    statement: 'The boom AB (2.5 m long at 30°) supports vertical loads P1 = 800 N at 1.5 m from A and P2 = 350 N at B. Cable BC has slope 3:4:5 (vertical 3, horizontal 4). Determine tension in cable BC and components of reaction at A. [Ans: TBC = 781.6 N, Ax = 625.3 N (→), Ay = 681.0 N (↑)]',
    params: [
      { id: 'P1', label: 'Load P1 (at 1.5 m)', value: 800, min: 200, max: 2000, step: 50, unit: 'N' },
      { id: 'P2', label: 'Load P2 (at B, 2.5 m)', value: 350, min: 100, max: 1500, step: 25, unit: 'N' },
      { id: 'boomAngle', label: 'Boom Inclination to Horizontal', value: 30, min: 15, max: 60, step: 5, unit: 'deg' }
    ],
    presets: [
      { label: 'PDF Values (30°)', params: { P1: 800, P2: 350, boomAngle: 30 } }
    ],
    solve: function(p) {
      const thRad = (p.boomAngle * Math.PI) / 180;
      const x1 = 1.5 * Math.cos(thRad);
      const xB = 2.5 * Math.cos(thRad);
      const yB = 2.5 * Math.sin(thRad);
      // Cable BC slope 3:4:5 (vertical 3, horizontal 4) => Tx = 0.8 T (←), Ty = 0.6 T (↑)
      const TBC = (p.P1 * x1 + p.P2 * xB) / (0.6 * xB + 0.8 * yB);
      const Tx = 0.8 * TBC;
      const Ty = 0.6 * TBC;
      const Ax = Tx;
      const Ay = p.P1 + p.P2 - Ty;
      const RA = Math.sqrt(Ax * Ax + Ay * Ay);

      return {
        valid: true,
        x1,
        xB,
        yB,
        TBC,
        Tx,
        Ty,
        Ax,
        Ay,
        RA,
        directAnswers: [
          { label: 'Cable Tension (TBC)', value: `${TBC.toFixed(1)} N` },
          { label: 'Pin Horizontal (Ax)', value: `${Ax.toFixed(1)} N →` },
          { label: 'Pin Vertical (Ay)', value: `${Ay.toFixed(1)} N ↑` },
          { label: 'Resultant at A (RA)', value: `${RA.toFixed(1)} N` }
        ]
      };
    },
    getSteps: function(p, sol) {
      return [
        {
          title: 'Step 1 – Geometry & Cable Components',
          detail: `$x_1 = 1.5\\cos(${p.boomAngle}^\\circ) = ${sol.x1.toFixed(3)}\\text{ m}$, $x_B = 2.5\\cos(${p.boomAngle}^\\circ) = ${sol.xB.toFixed(3)}\\text{ m}$, $y_B = 2.5\\sin(${p.boomAngle}^\\circ) = ${sol.yB.toFixed(3)}\\text{ m}$.<br/>Cable BC slope $3:4:5 \\implies T_x = 0.8\\,T$ (←), $T_y = 0.6\\,T$ (↑).`,
          formula: `T_x = 0.8\\,T, \\quad T_y = 0.6\\,T`
        },
        {
          title: 'Step 2 – Moment Equilibrium about A (∑ MA = 0)',
          detail: `Taking anticlockwise moments positive about pin A:`,
          formula: `0.6\\,T(${sol.xB.toFixed(3)}) + 0.8\\,T(${sol.yB.toFixed(3)}) - ${p.P1}(${sol.x1.toFixed(3)}) - ${p.P2}(${sol.xB.toFixed(3)}) = 0 \\implies T_{BC} = ${sol.TBC.toFixed(1)}\\text{ N}`
        },
        {
          title: 'Step 3 – Reaction Components at A',
          detail: `$T_x = ${sol.Tx.toFixed(1)}\\text{ N}$, $T_y = ${sol.Ty.toFixed(1)}\\text{ N}$:`,
          formula: `A_x = ${sol.Ax.toFixed(1)}\\text{ N (→)}, \\quad A_y = ${p.P1 + p.P2} - ${sol.Ty.toFixed(1)} = ${sol.Ay.toFixed(1)}\\text{ N (↑)}, \\quad R_A = ${sol.RA.toFixed(1)}\\text{ N}`
        }
      ];
    },
    getSuggestions: function() {
      return [{ type: 'info', text: 'Note that the 3:4:5 triangle on cable BC has vertical = 3 and horizontal = 4, giving Tx = 0.8 T and Ty = 0.6 T.' }];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
            <marker id="arrAmber" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-cable)"/></marker>
          </defs>

          ${!isIsolated ? `
            <rect x="85" y="45" width="16" height="295" fill="var(--border)" rx="2"/>
            <text x="108" y="64" fill="var(--text-main)" font-weight="700" font-size="12">C</text>
          ` : ''}

          <!-- Boom AB -->
          <line x1="101" y1="290" x2="365" y2="170" stroke="var(--accent)" stroke-width="7" stroke-linecap="round"/>
          <circle cx="101" cy="290" r="6" fill="var(--text-main)"/>
          <text x="110" y="310" fill="var(--text-main)" font-weight="700" font-size="12">A</text>
          <text x="374" y="170" fill="var(--text-main)" font-weight="700" font-size="12">B</text>

          <!-- Cable BC -->
          <line x1="365" y1="170" x2="108" y2="62" stroke="var(--svg-cable)" stroke-width="3" marker-end="url(#arrAmber)"/>
          <text x="255" y="96" fill="var(--svg-cable)" font-weight="700" font-size="12">TBC = ${sol.TBC.toFixed(1)} N</text>

          <!-- Loads P1 and P2 -->
          <line x1="259" y1="218" x2="259" y2="305" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <text x="268" y="295" fill="var(--svg-load)" font-weight="700" font-size="11.5">P1=${p.P1} N</text>

          <line x1="365" y1="170" x2="365" y2="258" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <text x="374" y="248" fill="var(--svg-load)" font-weight="700" font-size="11.5">P2=${p.P2} N</text>

          <!-- Pin A Reactions -->
          <line x1="101" y1="290" x2="172" y2="290" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="176" y="295" fill="var(--svg-reaction)" font-weight="700" font-size="11">Ax=${sol.Ax.toFixed(1)} N</text>

          <line x1="101" y1="290" x2="101" y2="215" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="110" y="226" fill="var(--svg-reaction)" font-weight="700" font-size="11">Ay=${sol.Ay.toFixed(1)} N</text>
        </svg>
      `;
    }
  },

  {
    id: 'q16',
    number: 16,
    title: 'Bent Beam ABD with 150 N at D',
    category: 'booms',
    categoryLabel: 'Booms, Beams & Platforms',
    image: 'extracted_figures/fig_17_p5_Image44.jpg',
    statement: 'A force of 150 N acts on the end D of bent beam ABD as shown (D is 8 m left of B; A is 2 m right and 3 m below B; cable BC rises 1.5 m over 2 m to wall C). Determine the tension in cable BC to maintain equilibrium. [Ans: TBC = 416.7 N]',
    params: [
      { id: 'F', label: 'End Load at D (F)', value: 150, min: 25, max: 600, step: 25, unit: 'N' },
      { id: 'lenDB', label: 'Horizontal Segment DB', value: 8, min: 4, max: 12, step: 1, unit: 'm' }
    ],
    presets: [
      { label: 'PDF Values (F=150N, DB=8m)', params: { F: 150, lenDB: 8 } }
    ],
    solve: function(p) {
      // A is 2 m right of B and 3 m below B => horizontal distance from D to A is lenDB + 2
      const xDA = p.lenDB + 2;
      // Cable BC rises 1.5 m over 2 m => slope 3:4:5 => Tx = 0.8 T (→), Ty = 0.6 T (↑)
      // Moments about A: F * xDA - (0.8 T)(3) - (0.6 T)(2) = 0 => 3.6 T = F * xDA
      const TBC = (p.F * xDA) / 3.6;
      const Ax = 0.8 * TBC; // leftward (←)
      const Ay = p.F - 0.6 * TBC; // if negative, downward (↓)
      const RA = Math.sqrt(Ax * Ax + Ay * Ay);

      return {
        valid: true,
        xDA,
        TBC,
        Ax,
        Ay,
        RA,
        directAnswers: [
          { label: 'Cable Tension (TBC)', value: `${TBC.toFixed(1)} N` },
          { label: 'Pin Horizontal (Ax)', value: `${Ax.toFixed(1)} N ←` },
          { label: 'Pin Vertical (Ay)', value: `${Math.abs(Ay).toFixed(1)} N ${Ay < 0 ? '↓' : '↑'}` },
          { label: 'Resultant at A (RA)', value: `${RA.toFixed(1)} N` }
        ]
      };
    },
    getSteps: function(p, sol) {
      return [
        {
          title: 'Step 1 – Geometry & Cable Components',
          detail: `D is $${p.lenDB}\\text{ m}$ left of B; A is $2\\text{ m}$ right of B and $3\\text{ m}$ below it, so A is $${sol.xDA}\\text{ m}$ horizontally from D.<br/>Cable BC rises $1.5\\text{ m}$ over $2\\text{ m}$ (slope $3:4:5$) $\\implies T_x = 0.8\\,T$ (→), $T_y = 0.6\\,T$ (↑).`,
          formula: `x_{DA} = ${p.lenDB} + 2 = ${sol.xDA}\\text{ m}, \\quad T_x = 0.8\\,T, \\quad T_y = 0.6\\,T`
        },
        {
          title: 'Step 2 – Moment Equilibrium about A (∑ MA = 0)',
          detail: `Taking moments about A eliminates the unknown reaction at A:`,
          formula: `${p.F}(${sol.xDA}) - (0.8\\,T)(3) - (0.6\\,T)(2) = 0 \\implies 3.6\\,T = ${(p.F * sol.xDA).toFixed(0)} \\implies T_{BC} = ${sol.TBC.toFixed(1)}\\text{ N}`
        },
        {
          title: 'Step 3 – Reaction at A (if A is a pin)',
          detail: `Summing forces horizontally and vertically:`,
          formula: `A_x = -0.8\\,T = ${sol.Ax.toFixed(1)}\\text{ N (←)} \\quad | \\quad A_y = ${p.F} - 0.6\\,T = ${Math.abs(sol.Ay).toFixed(1)}\\text{ N (${sol.Ay < 0 ? '↓' : '↑'})}`
        }
      ];
    },
    getSuggestions: function() {
      return [{ type: 'info', text: 'Taking moments about A gives TBC = 416.7 N directly regardless of the support type at A.' }];
    },
    renderFBD: function(p, sol, isIsolated) {
      return `
        <svg width="100%" height="100%" viewBox="0 0 520 380">
          <defs>
            <marker id="arrRed" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-load)"/></marker>
            <marker id="arrGreen" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-reaction)"/></marker>
            <marker id="arrAmber" markerWidth="7" markerHeight="7" refX="5" refY="2.5" orient="auto"><path d="M0,0 L0,5 L7,2.5 z" fill="var(--svg-cable)"/></marker>
          </defs>

          ${!isIsolated ? `
            <rect x="405" y="45" width="16" height="295" fill="var(--border)" rx="2"/>
            <text x="394" y="64" fill="var(--text-main)" font-weight="700" font-size="12">C</text>
          ` : ''}

          <!-- Bent Beam ABD -->
          <path d="M 90,150 L 325,150 L 405,275" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
          <circle cx="405" cy="275" r="6" fill="var(--text-main)"/>
          <text x="90" y="136" fill="var(--text-main)" font-weight="700" font-size="12">D</text>
          <text x="322" y="136" fill="var(--text-main)" font-weight="700" font-size="12">B</text>
          <text x="392" y="294" fill="var(--text-main)" font-weight="700" font-size="12">A</text>

          <!-- End Load 150 N at D -->
          <line x1="90" y1="150" x2="90" y2="235" stroke="var(--svg-load)" stroke-width="3" marker-end="url(#arrRed)"/>
          <text x="100" y="225" fill="var(--svg-load)" font-weight="700" font-size="12">F = ${p.F} N</text>

          <!-- Cable BC -->
          <line x1="325" y1="150" x2="402" y2="75" stroke="var(--svg-cable)" stroke-width="3" marker-end="url(#arrAmber)"/>
          <text x="335" y="88" fill="var(--svg-cable)" font-weight="700" font-size="12" text-anchor="end">TBC = ${sol.TBC.toFixed(1)} N</text>

          <!-- Pin A Reactions -->
          <line x1="405" y1="275" x2="340" y2="275" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="334" y="280" fill="var(--svg-reaction)" font-weight="700" font-size="11" text-anchor="end">Ax=${sol.Ax.toFixed(1)} N</text>

          <line x1="405" y1="275" x2="405" y2="${sol.Ay < 0 ? 335 : 215}" stroke="var(--svg-reaction)" stroke-width="3" marker-end="url(#arrGreen)"/>
          <text x="415" y="${sol.Ay < 0 ? 330 : 225}" fill="var(--svg-reaction)" font-weight="700" font-size="11">Ay=${Math.abs(sol.Ay).toFixed(1)} N</text>
        </svg>
      `;
    }
  }
];
