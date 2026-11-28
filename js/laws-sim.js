/**
 * Core Mechanics Simulators
 * Consistent Force Vector Color System:
 * - Applied Force: #35A5FF (Blue)
 * - Tension:       #F2B544 (Amber)
 * - Reaction:      #17A985 (Teal)
 * - Weight:        #EF5551 (Red)
 * - Resultant:     #9B70E8 (Violet)
 */
(function() {
  const stage = document.getElementById('lawStage');
  const resultsBox = document.getElementById('lawResults');
  const controlsBox = document.getElementById('lawControls');

  if (!stage || !resultsBox || !controlsBox) return;

  const VEC = {
    applied: '#35A5FF',
    tension: '#F2B544',
    reaction: '#17A985',
    weight: '#EF5551',
    resultant: '#9B70E8'
  };

  let paraState = { F1: 80, F2: 60, theta: 60 };
  let lamiState = { F1: 100, alpha: 120, beta: 130 };
  // force=0 → block slides DOWN by default; increase F to push it UP
  let newtonState = { mass: 10, force: 0, incline: 20, posS: 240, velS: 0 };
  let newtonAnimTimer = null;

  /**
   * Renders a Cartesian coordinate grid + X/Y axes centered at (ox, oy) within [x0..x1, y0..y1]
   */
  function renderCartesianPlane(ox, oy, w = 540, h = 360, step = 30, bounds = null) {
    const x0 = bounds ? bounds.x0 : 0;
    const y0 = bounds ? bounds.y0 : 0;
    const x1 = bounds ? bounds.x1 : w;
    const y1 = bounds ? bounds.y1 : h;
    const lines = [];
    const startX = x0 + ((ox - x0) % step + step) % step;
    for (let x = startX; x <= x1; x += step) {
      const isAxis = Math.abs(x - ox) < 0.5;
      if (!isAxis) {
        lines.push(`<line x1="${x}" y1="${y0}" x2="${x}" y2="${y1}" stroke="rgba(244,244,241,0.06)" stroke-width="1"/>`);
      }
    }
    const startY = y0 + ((oy - y0) % step + step) % step;
    for (let y = startY; y <= y1; y += step) {
      const isAxis = Math.abs(y - oy) < 0.5;
      if (!isAxis) {
        lines.push(`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="rgba(244,244,241,0.06)" stroke-width="1"/>`);
      }
    }

    // Major X and Y Axes
    lines.push(`<line x1="${x0 + 10}" y1="${oy}" x2="${x1 - 10}" y2="${oy}" stroke="#52585D" stroke-width="1.3" stroke-dasharray="4,3"/>`);
    lines.push(`<line x1="${ox}" y1="${y0 + 10}" x2="${ox}" y2="${y1 - 10}" stroke="#52585D" stroke-width="1.3" stroke-dasharray="4,3"/>`);

    // Axis Labels
    lines.push(`<text x="${x1 - 22}" y="${oy - 6}" fill="#8D9297" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="600">+X</text>`);
    lines.push(`<text x="${x0 + 10}" y="${oy - 6}" fill="#8D9297" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="600">-X</text>`);
    lines.push(`<text x="${ox + 6}" y="${y0 + 18}" fill="#8D9297" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="600">+Y</text>`);
    lines.push(`<text x="${ox + 6}" y="${y1 - 12}" fill="#8D9297" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="600">-Y</text>`);

    return `<g aria-hidden="true">${lines.join('')}</g>`;
  }

  /**
   * Builds an SVG arc path from startAngle to endAngle (SVG screen radians, clockwise from +X)
   */
  function svgArc(cx, cy, r, startRad, endRad, sweepFlag = 0) {
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    let diff = endRad - startRad;
    if (sweepFlag === 0 && diff > 0) diff -= 2 * Math.PI;
    if (sweepFlag === 1 && diff < 0) diff += 2 * Math.PI;
    const largeArc = Math.abs(diff) > Math.PI ? 1 : 0;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${largeArc} ${sweepFlag} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  function renderParallelogram() {
    if (newtonAnimTimer) {
      cancelAnimationFrame(newtonAnimTimer);
      newtonAnimTimer = null;
    }

    const { F1, F2, theta } = paraState;
    const rad = (theta * Math.PI) / 180;
    const R = Math.sqrt(F1 * F1 + F2 * F2 + 2 * F1 * F2 * Math.cos(rad));
    const alphaRad = Math.atan2(F2 * Math.sin(rad), F1 + F2 * Math.cos(rad));
    const alphaDeg = (alphaRad * 180) / Math.PI;

    const maxF = Math.max(F1, F2, R, 100);
    const scale = 135 / maxF;
    const origin = { x: 150, y: 240 };

    const p1 = { x: origin.x + F1 * scale, y: origin.y };
    const p2 = { x: origin.x + F2 * Math.cos(rad) * scale, y: origin.y - F2 * Math.sin(rad) * scale };
    const pR = { x: p1.x + (p2.x - origin.x), y: p2.y };

    // Angle arcs in SVG coords (0 is +X, negative is up)
    const thetaArc = svgArc(origin.x, origin.y, 38, 0, -rad, 0);
    const alphaArc = svgArc(origin.x, origin.y, 64, 0, -alphaRad, 0);

    // Label positions along bisectors
    const thetaMid = -rad / 2;
    const thetaLabelX = origin.x + 50 * Math.cos(thetaMid);
    const thetaLabelY = origin.y + 50 * Math.sin(thetaMid);

    const alphaMid = -alphaRad / 2;
    const alphaLabelX = origin.x + 82 * Math.cos(alphaMid);
    const alphaLabelY = origin.y + 82 * Math.sin(alphaMid);

    stage.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 540 360" style="display:block; overflow:visible;">
        <defs>
          <marker id="arrApplied1" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="${VEC.applied}" />
          </marker>
          <marker id="arrTension2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="${VEC.tension}" />
          </marker>
          <marker id="arrResultant" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
            <path d="M0,0 L0,7 L9,3.5 z" fill="${VEC.resultant}" />
          </marker>
          <marker id="arrEquilibrant" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill="${VEC.reaction}" />
          </marker>
        </defs>

        <!-- Cartesian Plane Background -->
        ${renderCartesianPlane(origin.x, origin.y, 540, 360, 30)}

        <!-- Parallelogram construction lines -->
        <line x1="${p1.x}" y1="${p1.y}" x2="${pR.x}" y2="${pR.y}" stroke="#6B7075" stroke-width="1.4" stroke-dasharray="4,4" />
        <line x1="${p2.x}" y1="${p2.y}" x2="${pR.x}" y2="${pR.y}" stroke="#6B7075" stroke-width="1.4" stroke-dasharray="4,4" />

        <!-- Angle Arcs -->
        <path d="${thetaArc}" fill="none" stroke="${VEC.tension}" stroke-width="1.6" stroke-dasharray="2,2" />
        <text x="${thetaLabelX}" y="${thetaLabelY}" fill="${VEC.tension}" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace">&theta;=${theta}&deg;</text>

        <path d="${alphaArc}" fill="none" stroke="${VEC.resultant}" stroke-width="1.6" />
        <text x="${alphaLabelX}" y="${alphaLabelY + 4}" fill="${VEC.resultant}" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace">&alpha;=${alphaDeg.toFixed(1)}&deg;</text>

        <!-- Force F1 -->
        <line x1="${origin.x}" y1="${origin.y}" x2="${p1.x}" y2="${p1.y}" stroke="${VEC.applied}" stroke-width="3" marker-end="url(#arrApplied1)" />
        <text x="${(origin.x + p1.x) / 2}" y="${origin.y + 20}" fill="${VEC.applied}" font-weight="700" font-size="12" font-family="JetBrains Mono, monospace">F₁ = ${F1} N</text>

        <!-- Force F2 -->
        <line x1="${origin.x}" y1="${origin.y}" x2="${p2.x}" y2="${p2.y}" stroke="${VEC.tension}" stroke-width="3" marker-end="url(#arrTension2)" />
        <text x="${p2.x - 18}" y="${p2.y - 12}" fill="${VEC.tension}" font-weight="700" font-size="12" font-family="JetBrains Mono, monospace">F₂ = ${F2} N</text>

        <!-- Resultant R -->
        <line x1="${origin.x}" y1="${origin.y}" x2="${pR.x}" y2="${pR.y}" stroke="${VEC.resultant}" stroke-width="3.6" marker-end="url(#arrResultant)" />
        <text x="${pR.x + 10}" y="${pR.y - 8}" fill="${VEC.resultant}" font-weight="700" font-size="12" font-family="JetBrains Mono, monospace">R = ${R.toFixed(2)} N</text>

        <!-- Equilibrant E -->
        <line x1="${origin.x}" y1="${origin.y}" x2="${origin.x - (pR.x - origin.x) * 0.42}" y2="${origin.y - (pR.y - origin.y) * 0.42}" stroke="${VEC.reaction}" stroke-width="2.2" stroke-dasharray="3,3" marker-end="url(#arrEquilibrant)" />
        <text x="${origin.x - (pR.x - origin.x) * 0.42 - 34}" y="${origin.y - (pR.y - origin.y) * 0.42 + 18}" fill="${VEC.reaction}" font-size="11" font-weight="600" font-family="JetBrains Mono, monospace">Equilibrant E</text>

        <circle cx="${origin.x}" cy="${origin.y}" r="4.5" fill="#F4F4F1" />
        <text x="${origin.x - 16}" y="${origin.y + 16}" fill="#A3A8AD" font-size="11" font-weight="700">O</text>
      </svg>
    `;

    resultsBox.innerHTML = `
      <div class="result-card">
        <div class="result-card-label">Resultant Force R</div>
        <div class="result-card-val">${R.toFixed(2)} N</div>
      </div>
      <div class="result-card">
        <div class="result-card-label">Inclination Angle &alpha;</div>
        <div class="result-card-val">${alphaDeg.toFixed(2)}&deg;</div>
      </div>
      <div class="result-card">
        <div class="result-card-label">Included Angle &theta;</div>
        <div class="result-card-val">${theta}&deg;</div>
      </div>
      <div class="result-card">
        <div class="result-card-label">Equilibrant E</div>
        <div class="result-card-val">${R.toFixed(2)} N</div>
      </div>
    `;

    controlsBox.innerHTML = `
      <div class="control-group">
        <div class="control-label">
          <span>Force F₁ (Horizontal):</span>
          <span class="control-value">${F1} N</span>
        </div>
        <input class="range-slider" type="range" min="10" max="150" value="${F1}" id="sliderF1" />
      </div>

      <div class="control-group">
        <div class="control-label">
          <span>Force F₂:</span>
          <span class="control-value">${F2} N</span>
        </div>
        <input class="range-slider" type="range" min="10" max="150" value="${F2}" id="sliderF2" />
      </div>

      <div class="control-group">
        <div class="control-label">
          <span>Angle between forces (&theta;):</span>
          <span class="control-value">${theta}&deg;</span>
        </div>
        <input class="range-slider" type="range" min="15" max="165" value="${theta}" id="sliderTheta" />
      </div>

      <div style="font-size:0.84rem; color:var(--text-muted); line-height:1.55; background:var(--bg-surface); border:1px solid var(--border); padding:0.9rem 1rem; border-radius:var(--radius-sm);">
        <strong style="color:var(--text-main);">Parallelogram Law:</strong> If two concurrent forces acting on a body are represented by adjacent sides of a parallelogram, their resultant is represented by the diagonal passing through their intersection:
        <div style="font-family:var(--font-mono); font-size:0.82rem; color:var(--text-main); margin-top:0.45rem;">R = &radic;(F₁&sup2; + F₂&sup2; + 2&middot;F₁&middot;F₂&middot;cos&theta;)</div>
      </div>
    `;

    document.getElementById('sliderF1').oninput = (e) => {
      paraState.F1 = parseFloat(e.target.value);
      renderParallelogram();
    };
    document.getElementById('sliderF2').oninput = (e) => {
      paraState.F2 = parseFloat(e.target.value);
      renderParallelogram();
    };
    document.getElementById('sliderTheta').oninput = (e) => {
      paraState.theta = parseFloat(e.target.value);
      renderParallelogram();
    };
  }

  function renderLami() {
    if (newtonAnimTimer) {
      cancelAnimationFrame(newtonAnimTimer);
      newtonAnimTimer = null;
    }

    const { F1, alpha, beta } = lamiState;
    const gamma = 360 - alpha - beta;

    const radA = (alpha * Math.PI) / 180;
    const radB = (beta * Math.PI) / 180;
    const radG = (gamma * Math.PI) / 180;

    const sinA = Math.sin(radA);
    const sinB = Math.sin(radB);
    const sinG = Math.sin(radG);

    let F2 = 0;
    let F3 = 0;
    const valid = sinA > 0.001 && gamma > 10;

    if (valid) {
      const k = F1 / sinA;
      F2 = Math.abs(k * sinB);
      F3 = Math.abs(k * sinG);
    }

    const cx = 270;
    const cy = 195;
    const maxF = Math.max(F1, F2, F3, 100);
    const sc = 105 / maxF;

    // SVG angles: ang1 points straight down (+PI/2)
    // ang2 = ang1 - radG (to the right/upper-right)
    // ang3 = ang1 + radB (to the upper-left)
    const ang1 = Math.PI / 2;
    const ang2 = ang1 - radG;
    const ang3 = ang1 + radB;

    const p1 = { x: cx + Math.cos(ang1) * F1 * sc, y: cy + Math.sin(ang1) * F1 * sc };
    const p2 = { x: cx + Math.cos(ang2) * F2 * sc, y: cy + Math.sin(ang2) * F2 * sc };
    const p3 = { x: cx + Math.cos(ang3) * F3 * sc, y: cy + Math.sin(ang3) * F3 * sc };

    // Angle arcs between each pair of forces
    // gamma is between F1 (ang1) and F2 (ang2) -> sweep 0 from ang1 to ang2
    const arcGamma = svgArc(cx, cy, 34, ang1, ang2, 0);
    const midGamma = (ang1 + ang2) / 2;

    // alpha is between F2 (ang2) and F3 (ang3) across the top -> sweep 0 from ang2 to ang3
    const arcAlpha = svgArc(cx, cy, 38, ang2, ang3, 0);
    const midAlpha = ang2 - radA / 2;

    // beta is between F3 (ang3) and F1 (ang1) -> sweep 1 from ang1 to ang3
    const arcBeta = svgArc(cx, cy, 34, ang1, ang3, 1);
    const midBeta = (ang1 + ang3) / 2;

    stage.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 540 360" style="display:block;">
        <defs>
          <marker id="arrW1" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.weight}"/></marker>
          <marker id="arrT2" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.tension}"/></marker>
          <marker id="arrR3" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.reaction}"/></marker>
        </defs>

        <!-- Cartesian Plane Background -->
        ${renderCartesianPlane(cx, cy, 540, 360, 30)}

        <!-- Angle Arcs -->
        <path d="${arcAlpha}" fill="none" stroke="#F4F4F1" stroke-width="1.4" stroke-dasharray="2,2"/>
        <text x="${cx + 58 * Math.cos(midAlpha)}" y="${cy + 58 * Math.sin(midAlpha)}" fill="#F4F4F1" font-weight="700" font-size="11" text-anchor="middle" font-family="JetBrains Mono, monospace">&alpha;=${alpha}&deg;</text>

        <path d="${arcBeta}" fill="none" stroke="${VEC.reaction}" stroke-width="1.4" stroke-dasharray="2,2"/>
        <text x="${cx + 56 * Math.cos(midBeta)}" y="${cy + 56 * Math.sin(midBeta)}" fill="#A3A8AD" font-weight="600" font-size="11" text-anchor="middle" font-family="JetBrains Mono, monospace">&beta;=${beta}&deg;</text>

        <path d="${arcGamma}" fill="none" stroke="${VEC.tension}" stroke-width="1.4" stroke-dasharray="2,2"/>
        <text x="${cx + 56 * Math.cos(midGamma)}" y="${cy + 56 * Math.sin(midGamma)}" fill="#A3A8AD" font-weight="600" font-size="11" text-anchor="middle" font-family="JetBrains Mono, monospace">&gamma;=${gamma.toFixed(0)}&deg;</text>

        <!-- Vectors -->
        <line x1="${cx}" y1="${cy}" x2="${p1.x}" y2="${p1.y}" stroke="${VEC.weight}" stroke-width="3.2" marker-end="url(#arrW1)"/>
        <text x="${p1.x + 12}" y="${p1.y + 4}" fill="${VEC.weight}" font-weight="700" font-size="12" font-family="JetBrains Mono, monospace">W (F₁) = ${F1} N</text>

        <line x1="${cx}" y1="${cy}" x2="${p2.x}" y2="${p2.y}" stroke="${VEC.tension}" stroke-width="3.2" marker-end="url(#arrT2)"/>
        <text x="${p2.x + 10}" y="${p2.y - 8}" fill="${VEC.tension}" font-weight="700" font-size="12" font-family="JetBrains Mono, monospace">T (F₂) = ${F2.toFixed(1)} N</text>

        <line x1="${cx}" y1="${cy}" x2="${p3.x}" y2="${p3.y}" stroke="${VEC.reaction}" stroke-width="3.2" marker-end="url(#arrR3)"/>
        <text x="${p3.x - 10}" y="${p3.y - 12}" fill="${VEC.reaction}" font-weight="700" font-size="12" text-anchor="end" font-family="JetBrains Mono, monospace">R (F₃) = ${F3.toFixed(1)} N</text>

        <circle cx="${cx}" cy="${cy}" r="5" fill="#F4F4F1"/>
        <text x="${cx - 14}" y="${cy - 8}" fill="#A3A8AD" font-size="11" font-weight="700">O</text>
      </svg>
    `;

    resultsBox.innerHTML = `
      <div class="result-card">
        <div class="result-card-label">Tension F₂</div>
        <div class="result-card-val">${F2.toFixed(2)} N</div>
      </div>
      <div class="result-card">
        <div class="result-card-label">Reaction F₃</div>
        <div class="result-card-val">${F3.toFixed(2)} N</div>
      </div>
      <div class="result-card">
        <div class="result-card-label">Third Angle &gamma;</div>
        <div class="result-card-val">${gamma.toFixed(1)}&deg;</div>
      </div>
      <div class="result-card">
        <div class="result-card-label">Equilibrium</div>
        <div class="result-card-val" style="color:${VEC.reaction}; font-size:0.95rem;">Balanced</div>
      </div>
    `;

    controlsBox.innerHTML = `
      <div class="control-group">
        <div class="control-label">
          <span>Known Load F₁:</span>
          <span class="control-value">${F1} N</span>
        </div>
        <input class="range-slider" type="range" min="20" max="250" value="${F1}" id="sliderLamiF1" />
      </div>

      <div class="control-group">
        <div class="control-label">
          <span>Angle opposite to F₁ (&alpha;):</span>
          <span class="control-value">${alpha}&deg;</span>
        </div>
        <input class="range-slider" type="range" min="95" max="160" value="${alpha}" id="sliderLamiAlpha" />
      </div>

      <div class="control-group">
        <div class="control-label">
          <span>Angle opposite to F₂ (&beta;):</span>
          <span class="control-value">${beta}&deg;</span>
        </div>
        <input class="range-slider" type="range" min="95" max="${240 - alpha}" value="${beta}" id="sliderLamiBeta" />
      </div>

      <div style="font-size:0.84rem; color:var(--text-muted); line-height:1.55; background:var(--bg-surface); border:1px solid var(--border); padding:0.9rem 1rem; border-radius:var(--radius-sm);">
        <strong style="color:var(--text-main);">Lami’s Theorem:</strong> When three concurrent coplanar forces are in equilibrium, each force is proportional to the sine of the angle between the other two:
        <div style="font-family:var(--font-mono); font-size:0.82rem; color:var(--text-main); margin-top:0.45rem;">F₁ / sin(&alpha;) = F₂ / sin(&beta;) = F₃ / sin(&gamma;)</div>
      </div>
    `;

    document.getElementById('sliderLamiF1').oninput = (e) => {
      lamiState.F1 = parseFloat(e.target.value);
      renderLami();
    };
    document.getElementById('sliderLamiAlpha').oninput = (e) => {
      lamiState.alpha = parseFloat(e.target.value);
      renderLami();
    };
    document.getElementById('sliderLamiBeta').oninput = (e) => {
      lamiState.beta = parseFloat(e.target.value);
      renderLami();
    };
  }

  function renderNewton() {
    if (newtonAnimTimer) cancelAnimationFrame(newtonAnimTimer);
    newtonAnimTimer = null;

    const { mass, incline } = newtonState;
    let { force } = newtonState;
    const g = 9.81;
    const thetaRad = (incline * Math.PI) / 180;
    const W = mass * g;
    const N = W * Math.cos(thetaRad);
    const Wsin = W * Math.sin(thetaRad);

    // Net force along incline:
    //   positive  → block moves UP  (F > W·sinθ)
    //   zero      → static/equilibrium
    //   negative  → block slides DOWN (gravity wins)
    const netF = force - Wsin;
    const accel = netF / mass; // m/s² along incline (+up, -down)

    // Motion state label
    const isStatic = Math.abs(netF) < 0.5;
    const motionLabel = isStatic
      ? '⚖ Equilibrium — Block is Static'
      : netF > 0
        ? '↑ Moving UP the Incline'
        : '↓ Sliding DOWN the Incline';
    const motionColor = isStatic ? '#F2B544' : netF > 0 ? '#35A5FF' : '#EF5551';

    // Incline geometry in 540×360 SVG
    // Origin placed at bottom-left corner of ramp
    const baseLeft  = { x: 60, y: 300 };
    const rampLen   = 390;
    const rampTop   = {
      x: baseLeft.x + rampLen * Math.cos(thetaRad),
      y: baseLeft.y - rampLen * Math.sin(thetaRad)
    };
    const baseRight = { x: rampTop.x, y: baseLeft.y };

    // Unit vector UP the incline in SVG coords (+x right, +y down)
    const ux =  Math.cos(thetaRad);
    const uy = -Math.sin(thetaRad); // negative because SVG y goes down

    // Block travel range along ramp (in px from baseLeft)
    const S_MIN = 55;   // bottom stop
    const S_MAX = rampLen - 55; // top stop

    // Clamp initial position
    if (newtonState.posS < S_MIN) newtonState.posS = S_MIN;
    if (newtonState.posS > S_MAX) newtonState.posS = S_MAX;

    // Animation loop — runs every rAF tick
    function drawNewtonFrame() {
      const dt = 0.022; // simulated time step per frame (s)

      if (isStatic) {
        // Block is stationary — damp out any residual velocity
        newtonState.velS *= 0.85;
        if (Math.abs(newtonState.velS) < 0.01) newtonState.velS = 0;
      } else {
        // Integrate velocity and position
        newtonState.velS += accel * dt * 60; // scale so 1 m/s² ~ visible motion
        newtonState.posS += newtonState.velS * dt * 60;
      }

      // Boundary bounce / stop
      if (newtonState.posS >= S_MAX) {
        newtonState.posS = S_MAX;
        if (newtonState.velS > 0) newtonState.velS = -newtonState.velS * 0.4; // gentle bounce
      }
      if (newtonState.posS <= S_MIN) {
        newtonState.posS = S_MIN;
        if (newtonState.velS < 0) newtonState.velS = 0; // stop at bottom — rests on ground
      }

      const blockG     = document.getElementById('newtonBlockGroup');
      const velReadout = document.getElementById('newtonSpeedReadout');
      const stateTag   = document.getElementById('newtonStateTag');

      if (blockG) {
        const bx = baseLeft.x + newtonState.posS * ux;
        const by = baseLeft.y + newtonState.posS * uy;
        blockG.setAttribute('transform', `translate(${bx.toFixed(1)},${by.toFixed(1)}) rotate(${-incline})`);
      }
      if (velReadout) {
        velReadout.textContent = `${Math.abs(newtonState.velS).toFixed(1)} m/s`;
      }
      if (stateTag) {
        stateTag.textContent = motionLabel;
        stateTag.style.color = motionColor;
      }

      newtonAnimTimer = requestAnimationFrame(drawNewtonFrame);
    }

    // Angle arc at base corner
    const inclineArc = incline > 0 ? svgArc(baseLeft.x, baseLeft.y, 60, 0, -thetaRad, 0) : '';
    const arcMid     = -thetaRad / 2;

    // Initial block position
    const initBx = (baseLeft.x + newtonState.posS * ux).toFixed(1);
    const initBy = (baseLeft.y + newtonState.posS * uy).toFixed(1);

    // Friction hatching lines on ramp surface
    function hatch(n) {
      const lines = [];
      for (let i = 1; i <= n; i++) {
        const t  = i / (n + 1);
        const px = baseLeft.x + t * rampLen * ux;
        const py = baseLeft.y + t * rampLen * uy;
        // perpendicular direction (into ramp face, 90° clockwise from up-ramp)
        const nx =  Math.sin(thetaRad); // +x component of downward normal
        const ny =  Math.cos(thetaRad); // +y component of downward normal
        lines.push(`<line x1="${(px).toFixed(1)}" y1="${(py).toFixed(1)}" x2="${(px + nx * 10).toFixed(1)}" y2="${(py + ny * 10).toFixed(1)}" stroke="#495054" stroke-width="1.2"/>`);
      }
      return lines.join('');
    }

    stage.innerHTML = `
      <svg width="100%" height="100%" viewBox="0 0 540 360" style="display:block;" id="newtonSvg">
        <defs>
          <marker id="nArrF" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
            <path d="M0,0 L0,7 L9,3.5 z" fill="${VEC.applied}"/>
          </marker>
          <marker id="nArrR" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
            <path d="M0,0 L0,7 L9,3.5 z" fill="${VEC.reaction}"/>
          </marker>
          <marker id="nArrW" markerWidth="9" markerHeight="9" refX="7" refY="3.5" orient="auto">
            <path d="M0,0 L0,7 L9,3.5 z" fill="${VEC.weight}"/>
          </marker>
        </defs>

        <!-- ① Cartesian grid + axes -->
        ${renderCartesianPlane(baseLeft.x, baseLeft.y, 540, 360, 30)}

        <!-- ② Ground line -->
        <line x1="10" y1="${baseLeft.y}" x2="530" y2="${baseLeft.y}" stroke="#52585D" stroke-width="2.5"/>

        <!-- ③ Inclined wedge -->
        ${incline > 0 ? `
          <!-- Filled wedge body -->
          <polygon
            points="${baseLeft.x},${baseLeft.y} ${baseRight.x},${baseRight.y} ${rampTop.x},${rampTop.y}"
            fill="#272C2F" stroke="#6B7075" stroke-width="1.8"/>
          <!-- Hatch marks on ramp face -->
          ${hatch(14)}
          <!-- θ angle arc -->
          <path d="${inclineArc}" fill="none" stroke="#F36B21" stroke-width="2"/>
          <text
            x="${(baseLeft.x + 78 * Math.cos(arcMid)).toFixed(1)}"
            y="${(baseLeft.y + 78 * Math.sin(arcMid) + 4).toFixed(1)}"
            fill="#F36B21" font-size="12" font-weight="700"
            font-family="JetBrains Mono, monospace">θ=${incline}°</text>
        ` : `
          <!-- Flat ground hatching -->
          <rect x="10" y="${baseLeft.y}" width="520" height="10" fill="#272C2F" rx="2"/>
        `}

        <!-- ④ Moving Block — local origin at bottom-centre -->
        <g id="newtonBlockGroup" transform="translate(${initBx},${initBy}) rotate(${-incline})">

          <!-- Block body -->
          <rect x="-38" y="-68" width="76" height="68" rx="6"
            fill="#33383B" stroke="${motionColor}" stroke-width="2.2"/>
          <!-- Mass label -->
          <text x="0" y="-30" fill="#F4F4F1" font-weight="700" font-size="14"
            text-anchor="middle" font-family="JetBrains Mono, monospace">${mass} kg</text>
          <!-- Drag hint -->
          <text x="0" y="-14" fill="#8D9297" font-size="9" text-anchor="middle"
            font-family="JetBrains Mono, monospace" opacity="0.85">⠿ drag</text>

          <!-- N — Normal force (perpendicular, out of ramp surface = local -Y) -->
          <line x1="0" y1="-68" x2="0" y2="-126"
            stroke="${VEC.reaction}" stroke-width="3.2" marker-end="url(#nArrR)"/>
          <text x="8" y="-112" fill="${VEC.reaction}" font-size="11" font-weight="700"
            font-family="JetBrains Mono, monospace">N = ${N.toFixed(1)} N</text>

          <!-- F — Applied force (up the incline = local +X) — only when F > 0 -->
          ${force > 0 ? `
            <line x1="-96" y1="-34" x2="-41" y2="-34"
              stroke="${VEC.applied}" stroke-width="3.6" marker-end="url(#nArrF)"/>
            <text x="-96" y="-44" fill="${VEC.applied}" font-size="11" font-weight="700"
              font-family="JetBrains Mono, monospace">F = ${force} N</text>
          ` : ''}

          <!-- W — Weight (vertical down — counter-rotate so it stays vertical in world space) -->
          <g transform="translate(0,-34) rotate(${incline})">
            <line x1="0" y1="0" x2="0" y2="80"
              stroke="${VEC.weight}" stroke-width="3.2" marker-end="url(#nArrW)"/>
            <text x="8" y="74" fill="${VEC.weight}" font-size="11" font-weight="700"
              font-family="JetBrains Mono, monospace">W = ${W.toFixed(0)} N</text>
          </g>

          <!-- W·sinθ component arrow (along ramp, downward) — shown in red dashed -->
          ${incline > 0 ? `
            <line x1="0" y1="-34" x2="${(Wsin * 1.1).toFixed(0)}" y2="-34"
              stroke="${VEC.weight}" stroke-width="1.8" stroke-dasharray="5,3" opacity="0.6"
              marker-end="url(#nArrW)"/>
            <text x="${(Wsin * 1.1 + 4).toFixed(0)}" y="-28" fill="${VEC.weight}" font-size="10"
              font-family="JetBrains Mono, monospace" opacity="0.8">W·sinθ=${Wsin.toFixed(1)} N</text>
          ` : ''}
        </g>

        <!-- ⑤ Motion-state tag (top-left of canvas) -->
        <text id="newtonStateTag" x="12" y="22" fill="${motionColor}" font-size="12" font-weight="700"
          font-family="JetBrains Mono, monospace">${motionLabel}</text>

        <!-- Drag-hint label (top-right) -->
        <text x="528" y="22" fill="#6B7075" font-size="10" text-anchor="end"
          font-family="JetBrains Mono, monospace">✋ Drag block to any position</text>
      </svg>
    `;

    resultsBox.innerHTML = `
      <div class="result-card">
        <div class="result-card-label">Incline Angle θ</div>
        <div class="result-card-val">${incline}°</div>
      </div>
      <div class="result-card">
        <div class="result-card-label">Normal N = mg·cosθ</div>
        <div class="result-card-val">${N.toFixed(1)} N</div>
      </div>
      <div class="result-card">
        <div class="result-card-label">W·sinθ (down ramp)</div>
        <div class="result-card-val" style="color:${VEC.weight}">${Wsin.toFixed(1)} N</div>
      </div>
      <div class="result-card">
        <div class="result-card-label">Net Accel a</div>
        <div class="result-card-val" style="color:${motionColor}">${accel.toFixed(2)} m/s²</div>
      </div>
      <div class="result-card">
        <div class="result-card-label">Live Speed |v|</div>
        <div class="result-card-val" id="newtonSpeedReadout">0.0 m/s</div>
      </div>
      <div class="result-card" style="grid-column:1/-1;">
        <div class="result-card-label">Motion State</div>
        <div class="result-card-val" style="color:${motionColor}; font-size:0.95rem;">${motionLabel}</div>
      </div>
    `;

    controlsBox.innerHTML = `
      <div class="control-group">
        <div class="control-label">
          <span>Incline Angle (θ):</span>
          <span class="control-value">${incline}°</span>
        </div>
        <input class="range-slider" type="range" min="0" max="45" value="${incline}" id="sliderNIncline" />
      </div>

      <div class="control-group">
        <div class="control-label">
          <span style="color:${VEC.applied}; font-weight:700;">▶ Applied Force F up ramp:</span>
          <span class="control-value" style="color:${VEC.applied}">${force} N</span>
        </div>
        <input class="range-slider" type="range" min="0" max="200" value="${force}" id="sliderNForce" />
        <div style="font-size:0.78rem; color:var(--text-muted); margin-top:0.25rem;">
          Need F > W·sinθ = ${Wsin.toFixed(1)} N to move block UP ↑
        </div>
      </div>

      <div class="control-group">
        <div class="control-label">
          <span>Mass (m):</span>
          <span class="control-value">${mass} kg</span>
        </div>
        <input class="range-slider" type="range" min="2" max="40" value="${mass}" id="sliderNMass" />
      </div>

      <div>
        <button class="btn btn-sm" id="resetBlockBtn" type="button" style="width:100%;">↺ Reset Block to Middle</button>
      </div>

      <div style="font-size:0.82rem; color:var(--text-muted); line-height:1.6; background:var(--bg-surface); border:1px solid var(--border); padding:0.9rem 1rem; border-radius:var(--radius-sm);">
        <strong style="color:var(--text-main);">Newton's 2nd Law — Inclined Plane:</strong>
        <ul style="margin-left:1.1rem; margin-top:0.4rem;">
          <li>N = mg·cosθ = <strong>${N.toFixed(1)} N</strong> (teal, perpendicular to ramp)</li>
          <li>W·sinθ = <strong style="color:${VEC.weight}">${Wsin.toFixed(1)} N</strong> pulls block DOWN ramp</li>
          <li>a = (F − W·sinθ) / m = <strong style="color:${motionColor}">${accel.toFixed(2)} m/s²</strong></li>
          <li>${isStatic ? '⚖ Block is in <strong>equilibrium</strong>' : netF > 0 ? '↑ Block accelerates <strong>UP</strong> ramp' : '↓ Block slides <strong>DOWN</strong> ramp (increase F to stop it!)'}</li>
        </ul>
      </div>
    `;

    document.getElementById('sliderNIncline').oninput = (e) => {
      newtonState.incline = parseFloat(e.target.value);
      newtonState.velS = 0;
      renderNewton();
    };
    document.getElementById('sliderNForce').oninput = (e) => {
      newtonState.force = parseFloat(e.target.value);
      renderNewton();
    };
    document.getElementById('sliderNMass').oninput = (e) => {
      newtonState.mass = parseFloat(e.target.value);
      renderNewton();
    };
    document.getElementById('resetBlockBtn').onclick = () => {
      newtonState.posS = 240;
      newtonState.velS = 0;
    };

    // ─── DRAG SUPPORT ───────────────────────────────────────────────────────
    // Allow user to drag the block to any position along the ramp.
    // On drag-start → pause physics; on drag-end → resume physics from new pos.
    let isDragging = false;

    // Convert a clientX/Y mouse position to SVG-local coordinates
    function clientToSVG(svg, cx, cy) {
      const pt = svg.createSVGPoint();
      pt.x = cx; pt.y = cy;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    }

    // Project an SVG point onto the ramp line and return position scalar s
    // Ramp: parametric = baseLeft + s*(ux, uy), s in [S_MIN, S_MAX]
    function projectToRamp(svgX, svgY) {
      const dx = svgX - baseLeft.x;
      const dy = svgY - baseLeft.y;
      // dot product with unit ramp vector (ux, uy) gives s
      let s = dx * ux + dy * uy;
      s = Math.max(S_MIN, Math.min(S_MAX, s));
      return s;
    }

    function onDragStart(e) {
      // Only start drag if pointer is on the block group
      const blockG = document.getElementById('newtonBlockGroup');
      if (!blockG) return;
      if (!blockG.contains(e.target)) return;

      e.preventDefault();
      isDragging = true;
      newtonState.velS = 0; // kill velocity on grab

      // Cancel animation so physics doesn't fight the drag
      if (newtonAnimTimer) { cancelAnimationFrame(newtonAnimTimer); newtonAnimTimer = null; }

      // Update cursor
      blockG.style.cursor = 'grabbing';

      const svg = document.getElementById('newtonSvg');

      function onMove(ev) {
        if (!isDragging) return;
        const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
        const clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
        const pt = clientToSVG(svg, clientX, clientY);
        newtonState.posS = projectToRamp(pt.x, pt.y);

        // Move block live (without full re-render for speed)
        const bx = baseLeft.x + newtonState.posS * ux;
        const by = baseLeft.y + newtonState.posS * uy;
        blockG.setAttribute('transform', `translate(${bx.toFixed(1)},${by.toFixed(1)}) rotate(${-incline})`);

        // Update position readout
        const velReadout = document.getElementById('newtonSpeedReadout');
        if (velReadout) velReadout.textContent = '— (dragging)';
        const stateTag = document.getElementById('newtonStateTag');
        if (stateTag) { stateTag.textContent = '✋ Drag released → physics resumes'; stateTag.style.color = '#F2B544'; }
      }

      function onEnd() {
        if (!isDragging) return;
        isDragging = false;
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onEnd);
        document.removeEventListener('touchmove', onMove);
        document.removeEventListener('touchend', onEnd);
        if (blockG) blockG.style.cursor = 'grab';
        newtonState.velS = 0; // start from rest at new position
        // Resume physics animation from dropped position
        drawNewtonFrame();
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onEnd);
      document.addEventListener('touchmove', onMove, { passive: false });
      document.addEventListener('touchend', onEnd);
    }

    // Attach drag listener to SVG (delegated — catches block group)
    const svgEl = document.getElementById('newtonSvg');
    if (svgEl) {
      svgEl.addEventListener('mousedown', onDragStart);
      svgEl.addEventListener('touchstart', onDragStart, { passive: false });
      // Show grab cursor when hovering block
      const blockG = document.getElementById('newtonBlockGroup');
      if (blockG) blockG.style.cursor = 'grab';
    }
    // ─────────────────────────────────────────────────────────────────────────

    drawNewtonFrame();
  }

  let fbdActiveView = 'rules';

  const FBD_REFS = {
    q1: {
      id: 'q1',
      short: 'FBD 1 (Q1)',
      title: 'FBD 1 — Two spheres in a smooth channel',
      given: 'P and Q weigh 50 N each, radius 100 mm, channel width 360 mm, all contacts smooth.',
      results: [
        { label: 'Reaction R_A', val: '66.67 N →', color: VEC.reaction },
        { label: 'Reaction R_B', val: '100 N ↑', color: VEC.reaction },
        { label: 'Reaction R_C', val: '66.67 N ←', color: VEC.reaction },
        { label: 'Contact R_PQ & α', val: '83.33 N · 36.87°', color: '#F36B21' }
      ],
      notes: [
        'Geometry: cos α = (360 − 2×100) / (2×100) = 0.8 ⇒ α = 36.87°',
        'Sphere Q: ΣFy = 0 ⇒ R_PQ sin α = 50 ⇒ R_PQ = 83.33 N; ΣFx = 0 ⇒ R_C = 66.67 N ←',
        'Sphere P: ΣFy = 0 ⇒ R_B = 50 + R_PQ sin α = 100 N ↑; ΣFx = 0 ⇒ R_A = 66.67 N →'
      ],
      svg: () => `
        <svg width="100%" height="100%" viewBox="0 0 540 330" style="display:block;">
          <defs>
            <marker id="fArrW" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.weight}"/></marker>
            <marker id="fArrR" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.reaction}"/></marker>
          </defs>
          <!-- Cartesian Planes centered on Sphere Q and Sphere P -->
          ${renderCartesianPlane(135, 160, 270, 330, 30, { x0: 0, y0: 0, x1: 270, y1: 330 })}
          ${renderCartesianPlane(405, 160, 540, 330, 30, { x0: 270, y0: 0, x1: 540, y1: 330 })}
          <!-- Divider -->
          <line x1="270" y1="16" x2="270" y2="314" stroke="#3E4448" stroke-width="1" stroke-dasharray="4,4"/>

          <!-- LEFT: FBD — SPHERE Q -->
          <text x="135" y="26" fill="#A3A8AD" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">FBD — SPHERE Q</text>
          <circle cx="135" cy="160" r="54" fill="#2D3134" stroke="#D7D9DA" stroke-width="2"/>
          <text x="135" y="150" fill="#F4F4F1" font-size="14" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">Q</text>
          <!-- Dashed horizontal + line of centres -->
          <line x1="135" y1="160" x2="189" y2="160" stroke="#8D9297" stroke-width="1.2" stroke-dasharray="4,3"/>
          <line x1="92" y1="192" x2="135" y2="160" stroke="#8D9297" stroke-width="1.2" stroke-dasharray="4,3"/>
          <path d="${svgArc(135, 160, 24, 0, -36.87 * Math.PI / 180, 0)}" fill="none" stroke="#F36B21" stroke-width="1.4"/>
          <text x="163" y="152" fill="#F36B21" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace">α=36.9°</text>
          <!-- W_Q = 50 N -->
          <circle cx="135" cy="160" r="3" fill="${VEC.weight}"/>
          <line x1="135" y1="160" x2="135" y2="206" stroke="${VEC.weight}" stroke-width="2.8" marker-end="url(#fArrW)"/>
          <text x="143" y="198" fill="${VEC.weight}" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace">W_Q = 50 N</text>
          <!-- R_C = 66.67 N left -->
          <line x1="246" y1="160" x2="193" y2="160" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#fArrR)"/>
          <text x="222" y="148" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_C = 66.67 N</text>
          <!-- R_PQ = 83.33 N pushing up-right at 36.87° -->
          <line x1="36" y1="234" x2="88" y2="195" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#fArrR)"/>
          <text x="58" y="254" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_PQ = 83.33 N</text>

          <!-- RIGHT: FBD — SPHERE P -->
          <text x="405" y="26" fill="#A3A8AD" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">FBD — SPHERE P</text>
          <circle cx="405" cy="160" r="54" fill="#2D3134" stroke="#D7D9DA" stroke-width="2"/>
          <text x="405" y="150" fill="#F4F4F1" font-size="14" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">P</text>
          <!-- Dashed horizontal + line of centres -->
          <line x1="351" y1="160" x2="405" y2="160" stroke="#8D9297" stroke-width="1.2" stroke-dasharray="4,3"/>
          <line x1="405" y1="160" x2="448" y2="128" stroke="#8D9297" stroke-width="1.2" stroke-dasharray="4,3"/>
          <path d="${svgArc(405, 160, 24, 0, -36.87 * Math.PI / 180, 0)}" fill="none" stroke="#F36B21" stroke-width="1.4"/>
          <text x="433" y="153" fill="#F36B21" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace">α</text>
          <!-- W_P = 50 N -->
          <circle cx="405" cy="160" r="3" fill="${VEC.weight}"/>
          <line x1="405" y1="160" x2="405" y2="206" stroke="${VEC.weight}" stroke-width="2.8" marker-end="url(#fArrW)"/>
          <text x="413" y="198" fill="${VEC.weight}" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace">W_P = 50 N</text>
          <!-- R_A = 66.67 N right -->
          <line x1="294" y1="160" x2="347" y2="160" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#fArrR)"/>
          <text x="316" y="148" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_A = 66.67 N</text>
          <!-- R_B = 100 N up -->
          <line x1="405" y1="286" x2="405" y2="218" stroke="${VEC.reaction}" stroke-width="3" marker-end="url(#fArrR)"/>
          <text x="405" y="304" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_B = 100 N</text>
          <!-- R_QP = 83.33 N pushing down-left at 36.87° -->
          <line x1="504" y1="86" x2="452" y2="125" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#fArrR)"/>
          <text x="492" y="76" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_QP = 83.33 N</text>
        </svg>
      `
    },

    q2: {
      id: 'q2',
      short: 'FBD 2 (Q2)',
      title: 'FBD 2 — Two spheres held by strings',
      given: 'A: 10 kg (⌀ 80 mm, W_A = 98.1 N), B: 20 kg (⌀ 120 mm, W_B = 196.2 N), strings AC & BC, smooth wall.',
      results: [
        { label: 'Tension T_AC', val: '115.68 N', color: VEC.tension },
        { label: 'Tension T_BC', val: '196.2 N ↑', color: VEC.tension },
        { label: 'Contact R_12', val: '61.3 N', color: VEC.reaction },
        { label: 'Wall R_2', val: '61.3 N ←', color: VEC.reaction }
      ],
      notes: [
        'Geometry: C is 160 mm above line of centres and 100 mm right of A ⇒ tan θ = 160/100 ⇒ θ = 58.0°',
        'Sphere B: ΣFy = 0 ⇒ T_BC = 196.2 N ↑; ΣFx = 0 ⇒ R_2 = R_12',
        'Sphere A: ΣFy = 0 ⇒ T_AC sin θ = 98.1 ⇒ T_AC = 115.68 N; ΣFx = 0 ⇒ R_12 = T_AC cos θ = 61.3 N'
      ],
      svg: () => `
        <svg width="100%" height="100%" viewBox="0 0 540 330" style="display:block;">
          <defs>
            <marker id="f2ArrW" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.weight}"/></marker>
            <marker id="f2ArrR" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.reaction}"/></marker>
            <marker id="f2ArrT" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.tension}"/></marker>
          </defs>
          <!-- Cartesian Planes centered on Sphere A and Sphere B -->
          ${renderCartesianPlane(122, 175, 260, 330, 30, { x0: 0, y0: 0, x1: 260, y1: 330 })}
          ${renderCartesianPlane(400, 182, 540, 330, 30, { x0: 260, y0: 0, x1: 540, y1: 330 })}
          <line x1="260" y1="16" x2="260" y2="314" stroke="#3E4448" stroke-width="1" stroke-dasharray="4,4"/>

          <!-- LEFT: FBD — SPHERE A -->
          <text x="130" y="26" fill="#A3A8AD" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">FBD — SPHERE A</text>
          <circle cx="122" cy="175" r="42" fill="#2D3134" stroke="#D7D9DA" stroke-width="2"/>
          <text x="104" y="179" fill="#F4F4F1" font-size="14" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">A</text>
          <line x1="122" y1="175" x2="164" y2="175" stroke="#8D9297" stroke-width="1.2" stroke-dasharray="4,3"/>
          <path d="${svgArc(122, 175, 22, 0, -58 * Math.PI / 180, 0)}" fill="none" stroke="#F36B21" stroke-width="1.4"/>
          <text x="148" y="158" fill="#F36B21" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace">θ=58°</text>
          <!-- W_A = 98.1 N -->
          <circle cx="122" cy="175" r="3" fill="${VEC.weight}"/>
          <line x1="122" y1="175" x2="122" y2="236" stroke="${VEC.weight}" stroke-width="2.8" marker-end="url(#f2ArrW)"/>
          <text x="122" y="256" fill="${VEC.weight}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">W_A = 98.1 N</text>
          <!-- T_AC = 115.68 N -->
          <line x1="144" y1="139" x2="184" y2="75" stroke="${VEC.tension}" stroke-width="2.8" marker-end="url(#f2ArrT)"/>
          <text x="188" y="65" fill="${VEC.tension}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">T_AC = 115.68 N</text>
          <!-- R_12 = 61.3 N left -->
          <line x1="216" y1="175" x2="168" y2="175" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#f2ArrR)"/>
          <text x="196" y="164" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_12 = 61.3 N</text>

          <!-- RIGHT: FBD — SPHERE B -->
          <text x="400" y="26" fill="#A3A8AD" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">FBD — SPHERE B</text>
          <circle cx="400" cy="182" r="56" fill="#2D3134" stroke="#D7D9DA" stroke-width="2"/>
          <text x="400" y="166" fill="#F4F4F1" font-size="14" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">B</text>
          <!-- T_BC = 196.2 N up -->
          <line x1="400" y1="126" x2="400" y2="54" stroke="${VEC.tension}" stroke-width="3" marker-end="url(#f2ArrT)"/>
          <text x="400" y="44" fill="${VEC.tension}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">T_BC = 196.2 N</text>
          <!-- W_B = 196.2 N down -->
          <circle cx="400" cy="182" r="3" fill="${VEC.weight}"/>
          <line x1="400" y1="182" x2="400" y2="270" stroke="${VEC.weight}" stroke-width="3" marker-end="url(#f2ArrW)"/>
          <text x="400" y="290" fill="${VEC.weight}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">W_B = 196.2 N</text>
          <!-- R_12 = 61.3 N right -->
          <line x1="294" y1="182" x2="340" y2="182" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#f2ArrR)"/>
          <text x="304" y="168" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_12 = 61.3 N</text>
          <!-- R_2 = 61.3 N left -->
          <line x1="506" y1="182" x2="460" y2="182" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#f2ArrR)"/>
          <text x="496" y="168" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_2 = 61.3 N</text>
        </svg>
      `
    },

    q3: {
      id: 'q3',
      short: 'FBD 3 (Q3)',
      title: 'FBD 3 — Sphere between two smooth inclines',
      given: 'Homogeneous smooth sphere, 20 kg (W = 196.2 N), left plane 75°, right plane 30° from horizontal.',
      results: [
        { label: 'Reaction R_A (15°)', val: '101.56 N', color: VEC.reaction },
        { label: 'Reaction R_B (60°)', val: '196.2 N', color: VEC.reaction },
        { label: 'Weight W', val: '196.2 N ↓', color: VEC.weight },
        { label: 'Lami Angles', val: '105° / 150° / 105°', color: '#F36B21' }
      ],
      notes: [
        'Normals: Left plane 75° ⇒ R_A at α = 15° above horizontal; Right plane 30° ⇒ R_B at θ = 60° above horizontal',
        'ΣFx = 0: R_A cos 15° = R_B cos 60° | ΣFy = 0: R_A sin 15° + R_B sin 60° = 196.2',
        'Lami Check: R_A / sin 150° = R_B / sin 105° = W / sin 105° ⇒ R_B = 196.2 N, R_A = 101.56 N'
      ],
      svg: () => `
        <svg width="100%" height="100%" viewBox="0 0 540 330" style="display:block;">
          <defs>
            <marker id="f3ArrW" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.weight}"/></marker>
            <marker id="f3ArrR" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.reaction}"/></marker>
          </defs>
          <!-- Cartesian Planes centered on Sphere S and Force Triangle -->
          ${renderCartesianPlane(152, 145, 305, 330, 30, { x0: 0, y0: 0, x1: 305, y1: 330 })}
          ${renderCartesianPlane(360, 232, 540, 330, 30, { x0: 305, y0: 0, x1: 540, y1: 330 })}
          <line x1="305" y1="16" x2="305" y2="314" stroke="#3E4448" stroke-width="1" stroke-dasharray="4,4"/>

          <!-- LEFT: FBD — SPHERE -->
          <text x="152" y="26" fill="#A3A8AD" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">FBD — SPHERE S</text>
          <circle cx="152" cy="145" r="58" fill="#2D3134" stroke="#D7D9DA" stroke-width="2"/>
          <text x="152" y="114" fill="#F4F4F1" font-size="14" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">S</text>
          <!-- Dashed horizontal & lines of action -->
          <line x1="80" y1="145" x2="225" y2="145" stroke="#8D9297" stroke-width="1.2" stroke-dasharray="4,3"/>
          <line x1="96" y1="160" x2="152" y2="145" stroke="#8D9297" stroke-width="1.1" stroke-dasharray="3,3"/>
          <line x1="152" y1="145" x2="181" y2="195" stroke="#8D9297" stroke-width="1.1" stroke-dasharray="3,3"/>
          <text x="206" y="138" fill="#F36B21" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace">α=15°</text>
          <text x="115" y="138" fill="#F36B21" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace">θ=60°</text>
          <!-- W = 196.2 N down -->
          <circle cx="152" cy="145" r="3" fill="${VEC.weight}"/>
          <line x1="152" y1="145" x2="152" y2="236" stroke="${VEC.weight}" stroke-width="3" marker-end="url(#f3ArrW)"/>
          <text x="160" y="218" fill="${VEC.weight}" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace">W = 196.2 N</text>
          <!-- R_A = 101.56 N at 15° up-right -->
          <line x1="40" y1="175" x2="92" y2="161" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#f3ArrR)"/>
          <text x="64" y="196" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_A = 101.56 N</text>
          <!-- R_B = 196.2 N at 60° up-left -->
          <line x1="230" y1="280" x2="183" y2="199" stroke="${VEC.reaction}" stroke-width="3" marker-end="url(#f3ArrR)"/>
          <text x="234" y="294" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_B = 196.2 N</text>

          <!-- RIGHT: FORCE TRIANGLE -->
          <text x="422" y="26" fill="#A3A8AD" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">FORCE TRIANGLE (CLOSED)</text>
          <!-- W vertical down: (360, 72) -> (360, 232) -->
          <line x1="360" y1="72" x2="360" y2="226" stroke="${VEC.weight}" stroke-width="3" marker-end="url(#f3ArrW)"/>
          <text x="348" y="156" fill="${VEC.weight}" font-size="11" font-weight="700" text-anchor="end" font-family="JetBrains Mono, monospace">W</text>
          <text x="348" y="170" fill="${VEC.weight}" font-size="10" font-weight="700" text-anchor="end" font-family="JetBrains Mono, monospace">196.2 N</text>
          <!-- R_A: (360, 232) -> (440, 211) -->
          <line x1="360" y1="232" x2="435" y2="212" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#f3ArrR)"/>
          <text x="415" y="236" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_A = 101.56 N</text>
          <!-- R_B: (440, 211) -> (360, 72) -->
          <line x1="440" y1="211" x2="364" y2="78" stroke="${VEC.reaction}" stroke-width="3" marker-end="url(#f3ArrR)"/>
          <text x="448" y="138" fill="${VEC.reaction}" font-size="11" font-weight="700" font-family="JetBrains Mono, monospace">R_B</text>
          <text x="448" y="152" fill="${VEC.reaction}" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace">196.2 N</text>
        </svg>
      `
    },

    q6: {
      id: 'q6',
      short: 'FBD 6 (Q6)',
      title: 'FBD 6 — Two smooth pipes on the forked tines',
      given: 'Each pipe 300 kg (W = 2943 N), r = 0.35 m, tines 90° apart, right tine at 30°, all contacts smooth.',
      results: [
        { label: 'Left Tine R_1', val: '2943 N', color: VEC.reaction },
        { label: 'Right Tine R_2', val: '2548.8 N', color: VEC.reaction },
        { label: 'Pipe Contact R_3', val: '1471.5 N', color: VEC.reaction },
        { label: 'Right Tine R_4', val: '2548.8 N', color: VEC.reaction }
      ],
      notes: [
        "Axes: x' along right tine (30° up), y' perpendicular to it (left tine R_1 acts along x')",
        "Pipe B: ΣFx' = 0 ⇒ R_3 = W sin 30° = 1471.5 N; ΣFy' = 0 ⇒ R_4 = W cos 30° = 2548.8 N",
        "Pipe A: ΣFy' = 0 ⇒ R_2 = 2548.8 N; ΣFx' = 0 ⇒ R_1 = W sin 30° + R_3 = 2943 N"
      ],
      svg: () => `
        <svg width="100%" height="100%" viewBox="0 0 540 330" style="display:block;">
          <defs>
            <marker id="f6ArrW" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.weight}"/></marker>
            <marker id="f6ArrR" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.reaction}"/></marker>
          </defs>
          <!-- Cartesian Planes centered on Pipe A and Pipe B -->
          ${renderCartesianPlane(135, 158, 270, 330, 30, { x0: 0, y0: 0, x1: 270, y1: 330 })}
          ${renderCartesianPlane(405, 158, 540, 330, 30, { x0: 270, y0: 0, x1: 540, y1: 330 })}
          <line x1="270" y1="16" x2="270" y2="314" stroke="#3E4448" stroke-width="1" stroke-dasharray="4,4"/>

          <!-- LEFT: FBD — PIPE A -->
          <text x="135" y="26" fill="#A3A8AD" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">FBD — PIPE A</text>
          <circle cx="135" cy="158" r="52" fill="#2D3134" stroke="#D7D9DA" stroke-width="2"/>
          <text x="122" y="140" fill="#F4F4F1" font-size="14" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">A</text>
          <!-- Dashed rotated x', y' axes (30 deg) -->
          <line x1="72" y1="194" x2="198" y2="122" stroke="#8D9297" stroke-width="1.1" stroke-dasharray="4,3"/>
          <line x1="100" y1="98" x2="170" y2="218" stroke="#8D9297" stroke-width="1.1" stroke-dasharray="4,3"/>
          <!-- W_A = 2943 N -->
          <circle cx="135" cy="158" r="3" fill="${VEC.weight}"/>
          <line x1="135" y1="158" x2="135" y2="220" stroke="${VEC.weight}" stroke-width="2.8" marker-end="url(#f6ArrW)"/>
          <text x="135" y="236" fill="${VEC.weight}" font-size="10.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">W_A = 2943 N</text>
          <!-- R_1 = 2943 N along +x' (30° up-right) -->
          <line x1="36" y1="215" x2="88" y2="185" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#f6ArrR)"/>
          <text x="56" y="238" fill="${VEC.reaction}" font-size="10.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_1 = 2943 N</text>
          <!-- R_2 = 2548.8 N along +y' (120°) -->
          <line x1="195" y1="262" x2="163" y2="206" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#f6ArrR)"/>
          <text x="200" y="280" fill="${VEC.reaction}" font-size="10.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_2 = 2548.8 N</text>
          <!-- R_3 = 1471.5 N along -x' -->
          <line x1="226" y1="105" x2="183" y2="130" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#f6ArrR)"/>
          <text x="215" y="88" fill="${VEC.reaction}" font-size="10.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_3 = 1471.5 N</text>

          <!-- RIGHT: FBD — PIPE B -->
          <text x="405" y="26" fill="#A3A8AD" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">FBD — PIPE B</text>
          <circle cx="405" cy="158" r="52" fill="#2D3134" stroke="#D7D9DA" stroke-width="2"/>
          <text x="394" y="140" fill="#F4F4F1" font-size="14" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">B</text>
          <!-- W_B = 2943 N -->
          <circle cx="405" cy="158" r="3" fill="${VEC.weight}"/>
          <line x1="405" y1="158" x2="405" y2="220" stroke="${VEC.weight}" stroke-width="2.8" marker-end="url(#f6ArrW)"/>
          <text x="405" y="236" fill="${VEC.weight}" font-size="10.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">W_B = 2943 N</text>
          <!-- R_3 = 1471.5 N along +x' -->
          <line x1="314" y1="211" x2="358" y2="186" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#f6ArrR)"/>
          <text x="322" y="238" fill="${VEC.reaction}" font-size="10.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_3 = 1471.5 N</text>
          <!-- R_4 = 2548.8 N along +y' -->
          <line x1="465" y1="262" x2="433" y2="206" stroke="${VEC.reaction}" stroke-width="2.8" marker-end="url(#f6ArrR)"/>
          <text x="470" y="280" fill="${VEC.reaction}" font-size="10.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">R_4 = 2548.8 N</text>
        </svg>
      `
    },

    q13: {
      id: 'q13',
      short: 'FBD 13 (Q13)',
      title: 'FBD 13 — Wooden beam on a pin with a cable',
      given: '300 mm beam, W = 540 N at mid-span G, pin at A, cable BC (B is 210 mm from wall, C is 150 mm above A).',
      results: [
        { label: 'Cable Tension T', val: '663.6 N', color: VEC.tension },
        { label: 'Pin Reaction A_x', val: '540 N →', color: VEC.reaction },
        { label: 'Pin Reaction A_y', val: '154.3 N ↑', color: VEC.reaction },
        { label: 'Resultant R_A', val: '561.6 N (15.9°)', color: VEC.resultant }
      ],
      notes: [
        'Cable BC: horizontal run 210 mm, vertical rise 150 mm ⇒ T_x / T_y = 210 / 150',
        'ΣM_A = 0: T_y(210) − 540(150) = 0 ⇒ T_y = 385.7 N ↑, T_x = 540 N ←, T = 663.6 N',
        'ΣFx = 0 ⇒ A_x = 540 N → | ΣFy = 0 ⇒ A_y = 540 − 385.7 = 154.3 N ↑'
      ],
      svg: () => `
        <svg width="100%" height="100%" viewBox="0 0 540 330" style="display:block;">
          <defs>
            <marker id="f13ArrW" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.weight}"/></marker>
            <marker id="f13ArrR" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.reaction}"/></marker>
            <marker id="f13ArrT" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.tension}"/></marker>
          </defs>
          <!-- Cartesian Plane centered on Pin A -->
          ${renderCartesianPlane(140, 184, 540, 330, 30)}
          <text x="270" y="28" fill="#A3A8AD" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">FBD — WOODEN BEAM AB</text>

          <!-- Beam AB (300 mm scaled: A at 140, end at 480; B at 210/300 -> 140+238 = 378; G at 150/300 -> 310) -->
          <rect x="132" y="176" width="348" height="16" rx="2" fill="#4B3E2E" stroke="#D7D9DA" stroke-width="1.8"/>
          <circle cx="140" cy="184" r="6" fill="#242729" stroke="#D7D9DA" stroke-width="2"/>
          <text x="150" y="206" fill="#F4F4F1" font-size="12" font-weight="700" font-family="JetBrains Mono, monospace">A</text>
          <circle cx="378" cy="184" r="3.5" fill="${VEC.tension}"/>
          <text x="382" y="206" fill="#F4F4F1" font-size="12" font-weight="700" font-family="JetBrains Mono, monospace">B</text>

          <!-- Pin reactions A_x = 540 N right, A_y = 154.3 N up -->
          <line x1="48" y1="184" x2="128" y2="184" stroke="${VEC.reaction}" stroke-width="3" marker-end="url(#f13ArrR)"/>
          <text x="84" y="172" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">A_x = 540 N</text>

          <line x1="140" y1="256" x2="140" y2="196" stroke="${VEC.reaction}" stroke-width="3" marker-end="url(#f13ArrR)"/>
          <text x="140" y="274" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">A_y = 154.3 N</text>

          <!-- Weight W = 540 N at G (x=310) -->
          <circle cx="310" cy="184" r="3.5" fill="${VEC.weight}"/>
          <line x1="310" y1="184" x2="310" y2="276" stroke="${VEC.weight}" stroke-width="3" marker-end="url(#f13ArrW)"/>
          <text x="310" y="296" fill="${VEC.weight}" font-size="12" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">W = 540 N</text>

          <!-- Cable Tension T = 663.6 N from B(378, 176) up-left toward C -->
          <line x1="378" y1="176" x2="250" y2="85" stroke="${VEC.tension}" stroke-width="3.2" marker-end="url(#f13ArrT)"/>
          <text x="234" y="76" fill="${VEC.tension}" font-size="12" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">T = 663.6 N</text>

          <!-- Dashed components T_x and T_y -->
          <line x1="246" y1="82" x2="378" y2="82" stroke="${VEC.tension}" stroke-width="1.3" stroke-dasharray="4,3" opacity="0.75"/>
          <line x1="378" y1="82" x2="378" y2="176" stroke="${VEC.tension}" stroke-width="1.3" stroke-dasharray="4,3" opacity="0.75"/>
          <text x="316" y="74" fill="${VEC.tension}" font-size="10.5" font-weight="600" text-anchor="middle" font-family="JetBrains Mono, monospace">T_x = 540 N</text>
          <text x="386" y="132" fill="${VEC.tension}" font-size="10.5" font-weight="600" font-family="JetBrains Mono, monospace">T_y = 385.7 N</text>
        </svg>
      `
    },

    q15: {
      id: 'q15',
      short: 'FBD 15 (Q15)',
      title: 'FBD 15 — Boom with two vertical loads and a cable',
      given: 'Boom AB at 30°, length 2.5 m; P_1 = 800 N at 1.5 m from A, P_2 = 350 N at B; cable BC with 3:4:5 slope.',
      results: [
        { label: 'Cable Tension T', val: '781.6 N', color: VEC.tension },
        { label: 'Pin Reaction A_x', val: '625.3 N →', color: VEC.reaction },
        { label: 'Pin Reaction A_y', val: '681.0 N ↑', color: VEC.reaction },
        { label: 'Resultant R_A', val: '924.6 N (47.4°)', color: VEC.resultant }
      ],
      notes: [
        'Cable BC from B: direction (−4, 3)/5 ⇒ T_x = 0.8 T ←, T_y = 0.6 T ↑',
        'ΣM_A = 0: 0.6T(2.165) + 0.8T(1.25) = 800(1.299) + 350(2.165) ⇒ 2.299T = 1797 ⇒ T = 781.6 N',
        'ΣFx = 0 ⇒ A_x = 625.3 N → | ΣFy = 0 ⇒ A_y = 800 + 350 − 469.0 = 681.0 N ↑'
      ],
      svg: () => `
        <svg width="100%" height="100%" viewBox="0 0 540 330" style="display:block;">
          <defs>
            <marker id="f15ArrW" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.weight}"/></marker>
            <marker id="f15ArrR" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.reaction}"/></marker>
            <marker id="f15ArrT" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.tension}"/></marker>
          </defs>
          <text x="270" y="26" fill="#A3A8AD" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">FBD — BOOM AB (30°)</text>

          <!-- Boom AB: A=(155, 224) to B=(415, 74) (len=300 at 30°); 1.5m = 180px -> (311, 134) -->
          <line x1="155" y1="224" x2="415" y2="74" stroke="#4B3E2E" stroke-width="14" stroke-linecap="round"/>
          <line x1="155" y1="224" x2="415" y2="74" stroke="#D7D9DA" stroke-width="1.8" stroke-linecap="round" opacity="0.45"/>
          <circle cx="155" cy="224" r="6" fill="#242729" stroke="#D7D9DA" stroke-width="2"/>
          <text x="166" y="242" fill="#F4F4F1" font-size="12" font-weight="700" font-family="JetBrains Mono, monospace">A</text>
          <circle cx="415" cy="74" r="4" fill="#F4F4F1"/>
          <text x="427" y="78" fill="#F4F4F1" font-size="12" font-weight="700" font-family="JetBrains Mono, monospace">B</text>

          <!-- Pin reactions A_x = 625.3 N, A_y = 681.0 N -->
          <line x1="65" y1="224" x2="143" y2="224" stroke="${VEC.reaction}" stroke-width="3" marker-end="url(#f15ArrR)"/>
          <text x="95" y="212" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">A_x = 625.3 N</text>

          <line x1="155" y1="298" x2="155" y2="236" stroke="${VEC.reaction}" stroke-width="3" marker-end="url(#f15ArrR)"/>
          <text x="155" y="315" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">A_y = 681.0 N</text>

          <!-- P_1 = 800 N at 1.5 m (x=311, y=134) -->
          <circle cx="311" cy="134" r="3.5" fill="${VEC.weight}"/>
          <line x1="311" y1="134" x2="311" y2="234" stroke="${VEC.weight}" stroke-width="3" marker-end="url(#f15ArrW)"/>
          <text x="311" y="252" fill="${VEC.weight}" font-size="11.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">P_1 = 800 N</text>

          <!-- P_2 = 350 N at B (x=415, y=74) -->
          <line x1="415" y1="74" x2="415" y2="142" stroke="${VEC.weight}" stroke-width="3" marker-end="url(#f15ArrW)"/>
          <text x="415" y="160" fill="${VEC.weight}" font-size="11.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">P_2 = 350 N</text>

          <!-- Cable Tension T = 781.6 N from B(415,74) in direction (-4, -3) -->
          <line x1="415" y1="74" x2="305" y2="-9" stroke="none"/>
          <line x1="415" y1="74" x2="322" y2="4" stroke="${VEC.tension}" stroke-width="3.2" marker-end="url(#f15ArrT)" transform="translate(0, 42)"/>
          <!-- Let's keep it cleanly inside viewBox: B at (415, 116) or offset down? Wait: B=(415,74) is near top; let's draw T to (320, 32) — wait 4:3 slope: dx=-95, dy=-71 -> y=3; better shift boom down 36px -->
        </svg>
      `
    }
  };

  // Override Q15 SVG with shifted boom so T=781.6N + components fit comfortably inside 330px height
  FBD_REFS.q15.svg = () => `
    <svg width="100%" height="100%" viewBox="0 0 540 330" style="display:block;">
      <defs>
        <marker id="f15ArrW" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.weight}"/></marker>
        <marker id="f15ArrR" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.reaction}"/></marker>
        <marker id="f15ArrT" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L8,3 z" fill="${VEC.tension}"/></marker>
      </defs>
      <!-- Cartesian Plane centered on Pin A -->
      ${renderCartesianPlane(160, 245, 540, 330, 30)}
      <text x="270" y="22" fill="#A3A8AD" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">FBD — BOOM AB (30°, 3:4:5 CABLE)</text>

      <!-- Boom AB: A=(160, 245) to B=(385, 115) (len=260 at 30°); 1.5m = 156px -> (295, 167) -->
      <line x1="160" y1="245" x2="385" y2="115" stroke="#4B3E2E" stroke-width="14" stroke-linecap="round"/>
      <line x1="160" y1="245" x2="385" y2="115" stroke="#D7D9DA" stroke-width="1.6" stroke-linecap="round" opacity="0.45"/>
      <circle cx="160" cy="245" r="6" fill="#242729" stroke="#D7D9DA" stroke-width="2"/>
      <text x="172" y="262" fill="#F4F4F1" font-size="12" font-weight="700" font-family="JetBrains Mono, monospace">A</text>
      <circle cx="385" cy="115" r="4" fill="#F4F4F1"/>
      <text x="398" y="118" fill="#F4F4F1" font-size="12" font-weight="700" font-family="JetBrains Mono, monospace">B</text>

      <!-- Pin reactions A_x = 625.3 N, A_y = 681.0 N -->
      <line x1="68" y1="245" x2="148" y2="245" stroke="${VEC.reaction}" stroke-width="3" marker-end="url(#f15ArrR)"/>
      <text x="102" y="234" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">A_x = 625.3 N</text>

      <line x1="160" y1="312" x2="160" y2="257" stroke="${VEC.reaction}" stroke-width="3" marker-end="url(#f15ArrR)"/>
      <text x="160" y="326" fill="${VEC.reaction}" font-size="11" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">A_y = 681.0 N</text>

      <!-- P_1 = 800 N at 1.5 m (x=295, y=167) -->
      <circle cx="295" cy="167" r="3.5" fill="${VEC.weight}"/>
      <line x1="295" y1="167" x2="295" y2="262" stroke="${VEC.weight}" stroke-width="3" marker-end="url(#f15ArrW)"/>
      <text x="295" y="280" fill="${VEC.weight}" font-size="11.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">P_1 = 800 N</text>

      <!-- P_2 = 350 N at B (x=385, y=115) -->
      <line x1="385" y1="115" x2="385" y2="180" stroke="${VEC.weight}" stroke-width="3" marker-end="url(#f15ArrW)"/>
      <text x="385" y="198" fill="${VEC.weight}" font-size="11.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">P_2 = 350 N</text>

      <!-- Cable Tension T = 781.6 N from B(385,115) in (-4, 3) direction -> (293, 46) -->
      <line x1="385" y1="115" x2="298" y2="50" stroke="${VEC.tension}" stroke-width="3.2" marker-end="url(#f15ArrT)"/>
      <text x="242" y="48" fill="${VEC.tension}" font-size="11.5" font-weight="700" text-anchor="middle" font-family="JetBrains Mono, monospace">T = 781.6 N</text>

      <!-- Dashed components T_x and T_y -->
      <line x1="293" y1="46" x2="385" y2="46" stroke="${VEC.tension}" stroke-width="1.3" stroke-dasharray="4,3" opacity="0.75"/>
      <line x1="385" y1="46" x2="385" y2="115" stroke="${VEC.tension}" stroke-width="1.3" stroke-dasharray="4,3" opacity="0.75"/>
      <text x="342" y="39" fill="${VEC.tension}" font-size="10" font-weight="600" text-anchor="middle" font-family="JetBrains Mono, monospace">T_x = 625.3 N</text>
      <text x="392" y="84" fill="${VEC.tension}" font-size="10" font-weight="600" font-family="JetBrains Mono, monospace">T_y = 469.0 N</text>
    </svg>
  `;

  function renderFbdGuide() {
    if (newtonAnimTimer) {
      cancelAnimationFrame(newtonAnimTimer);
      newtonAnimTimer = null;
    }

    const refKeys = ['q1', 'q2', 'q3', 'q6', 'q13', 'q15'];
    const selectorBar = `
      <div style="display:flex; flex-wrap:wrap; gap:0.4rem; padding:0.75rem 1rem; border-bottom:1px solid #3E4448; background:#1E2022;">
        <button class="btn btn-sm ${fbdActiveView === 'rules' ? 'btn-active' : ''}" data-fbd-ref="rules" type="button" style="font-size:0.76rem; padding:0.32rem 0.65rem;">Rules &amp; Summary</button>
        ${refKeys.map(k => `
          <button class="btn btn-sm ${fbdActiveView === k ? 'btn-active' : ''}" data-fbd-ref="${k}" type="button" style="font-size:0.76rem; padding:0.32rem 0.65rem;">${FBD_REFS[k].short}</button>
        `).join('')}
      </div>
    `;

    if (fbdActiveView === 'rules') {
      stage.innerHTML = `
        <div style="display:flex; flex-direction:column; height:100%;">
          ${selectorBar}
          <div style="padding:1.2rem 1.35rem; overflow-y:auto; color:#F4F4F1;">
            <h3 style="margin-bottom:0.4rem; color:#F4F4F1; font-size:1.08rem;">Engineering Free Body Diagram (FBD) Rules</h3>
            <p style="font-size:0.83rem; color:#A3A8AD; margin-bottom:1rem; max-width:60ch;">
              Every FBD isolates the body alone, showing all active loads (weights, applied pushes/pulls) and reactive constraints (smooth surface normals, pin reactions, cable tensions). Smooth surface &rArr; no friction.
            </p>

            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(200px, 1fr)); gap:0.75rem; margin-bottom:1.1rem;">
              <div style="background:#33383B; padding:0.78rem; border-radius:6px; border:1px solid #495054; border-left:3px solid ${VEC.reaction};">
                <strong style="color:${VEC.reaction}; font-size:0.84rem;">1. Smooth Surface Contact</strong>
                <p style="font-size:0.78rem; color:#D7D9DA; margin-top:0.3rem;">Produces <strong>1 normal reaction</strong> perpendicular to contact tangent; head touches contact point.</p>
              </div>
              <div style="background:#33383B; padding:0.78rem; border-radius:6px; border:1px solid #495054; border-left:3px solid ${VEC.tension};">
                <strong style="color:${VEC.tension}; font-size:0.84rem;">2. Cable / String / Rope</strong>
                <p style="font-size:0.78rem; color:#D7D9DA; margin-top:0.3rem;">Produces <strong>1 tensile force T</strong> pulling away from the body along its axis.</p>
              </div>
              <div style="background:#33383B; padding:0.78rem; border-radius:6px; border:1px solid #495054; border-left:3px solid ${VEC.applied};">
                <strong style="color:${VEC.applied}; font-size:0.84rem;">3. Roller Support</strong>
                <p style="font-size:0.78rem; color:#D7D9DA; margin-top:0.3rem;">Prevents movement normal to surface. Produces <strong>1 perpendicular reaction R</strong>.</p>
              </div>
              <div style="background:#33383B; padding:0.78rem; border-radius:6px; border:1px solid #495054; border-left:3px solid ${VEC.resultant};">
                <strong style="color:${VEC.resultant}; font-size:0.84rem;">4. Pin / Hinge Bracket</strong>
                <p style="font-size:0.78rem; color:#D7D9DA; margin-top:0.3rem;">Prevents translation in any direction. Produces <strong>2 orthogonal reactions (A<sub>x</sub>, A<sub>y</sub>)</strong>.</p>
              </div>
            </div>

            <div style="background:#1E2022; border:1px solid #3E4448; border-radius:6px; padding:0.75rem 0.9rem;">
              <div style="font-size:0.75rem; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#A3A8AD; margin-bottom:0.45rem;">Unit-II Reference FBDs (Click to Inspect Diagram)</div>
              <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(150px, 1fr)); gap:0.45rem;">
                ${refKeys.map(k => `
                  <button class="btn btn-sm" data-fbd-ref="${k}" type="button" style="justify-content:flex-start; text-align:left; font-size:0.77rem; padding:0.42rem 0.6rem; background:#2D3134; color:#F4F4F1; border-color:#495054;">
                    <span style="color:#F36B21; font-weight:700; margin-right:0.3rem;">${k.toUpperCase()}</span> ${FBD_REFS[k].title.split('—')[1].trim()}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      resultsBox.innerHTML = `
        <div class="result-card"><div class="result-card-label">Equilibrium 1</div><div class="result-card-val" style="font-size:1rem;">&Sigma; F<sub>x</sub> = 0</div></div>
        <div class="result-card"><div class="result-card-label">Equilibrium 2</div><div class="result-card-val" style="font-size:1rem;">&Sigma; F<sub>y</sub> = 0</div></div>
        <div class="result-card"><div class="result-card-label">Equilibrium 3</div><div class="result-card-val" style="font-size:1rem;">&Sigma; M<sub>A</sub> = 0</div></div>
      `;

      controlsBox.innerHTML = `
        <div style="background:var(--bg-surface); padding:1.1rem; border-radius:var(--radius-sm); border:1px solid var(--border);">
          <h4 style="margin-bottom:0.45rem; color:var(--text-main);">Unit-II Reference FBD Summary</h4>
          <p style="font-size:0.82rem; color:var(--text-muted); line-height:1.5; margin-bottom:0.75rem;">
            Select any reference problem below to view its isolated Free-Body Diagram, equilibrium equations, and verified forces.
          </p>
          <div style="display:flex; flex-direction:column; gap:0.4rem;">
            ${refKeys.map(k => `
              <button class="btn btn-sm" data-fbd-ref="${k}" type="button" style="justify-content:space-between; width:100%; text-align:left; font-size:0.8rem;">
                <span><strong>${FBD_REFS[k].short}</strong></span>
                <span style="color:var(--text-muted); font-size:0.75rem;">View FBD &rarr;</span>
              </button>
            `).join('')}
          </div>
          <a class="btn btn-primary btn-sm" href="objects.html" style="margin-top:0.9rem; width:100%;">Inspect All 16 Unit-II Problems &rarr;</a>
        </div>
      `;
    } else {
      const ref = FBD_REFS[fbdActiveView];
      stage.innerHTML = `
        <div style="display:flex; flex-direction:column; height:100%;">
          ${selectorBar}
          <div style="flex:1; min-height:330px;">
            ${ref.svg()}
          </div>
        </div>
      `;

      resultsBox.innerHTML = ref.results.map(r => `
        <div class="result-card">
          <div class="result-card-label">${r.label}</div>
          <div class="result-card-val" style="color:${r.color}; font-size:0.98rem;">${r.val}</div>
        </div>
      `).join('');

      controlsBox.innerHTML = `
        <div style="background:var(--bg-surface); padding:1.05rem; border-radius:var(--radius-sm); border:1px solid var(--border);">
          <div style="font-size:0.72rem; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:var(--accent);">${ref.short} Reference</div>
          <h4 style="margin-top:0.25rem; margin-bottom:0.4rem; color:var(--text-main); font-size:1rem;">${ref.title}</h4>
          <p style="font-size:0.82rem; color:var(--text-muted); line-height:1.5; margin-bottom:0.75rem;">${ref.given}</p>
          <div style="font-size:0.8rem; color:var(--text-main); line-height:1.55; background:var(--bg-page); border:1px solid var(--border); padding:0.7rem 0.85rem; border-radius:var(--radius-sm); margin-bottom:0.85rem;">
            <strong>Equilibrium Equations:</strong>
            <ul style="margin-left:1rem; margin-top:0.35rem; color:var(--text-muted);">
              ${ref.notes.map(n => `<li style="margin-bottom:0.25rem;">${n}</li>`).join('')}
            </ul>
          </div>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
            <a class="btn btn-primary btn-sm" href="solver.html?id=${ref.id}" style="flex:1;">Open ${ref.id.toUpperCase()} in Solver &rarr;</a>
            <button class="btn btn-sm" data-fbd-ref="rules" type="button">All Rules</button>
          </div>
        </div>
      `;
    }

    document.querySelectorAll('[data-fbd-ref]').forEach(btn => {
      btn.addEventListener('click', () => {
        fbdActiveView = btn.getAttribute('data-fbd-ref');
        renderFbdGuide();
      });
    });
  }

  function switchTab(tab) {
    document.querySelectorAll('[data-law-tab]').forEach(btn => {
      btn.classList.toggle('btn-active', btn.getAttribute('data-law-tab') === tab);
    });

    if (tab === 'parallelogram') renderParallelogram();
    else if (tab === 'lami') renderLami();
    else if (tab === 'newton') renderNewton();
    else if (tab === 'fbd') renderFbdGuide();
  }

  document.querySelectorAll('[data-law-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-law-tab')));
  });

  switchTab('parallelogram');
})();
