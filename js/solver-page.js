/**
 * Solver Page Engine — Live Dynamic Free Body Diagram, Direct Force Controls,
 * Contextual Physics Suggestions, and Instruction-Based Step-by-Step Solver
 */
(function() {
  const problems = window.APM_PROBLEMS || [];
  if (problems.length === 0) return;

  // URL Params parsing
  const urlParams = new URLSearchParams(window.location.search);
  const requestedId = urlParams.get('id') || 'q1';
  let problem = problems.find(p => p.id === requestedId) || problems[0];

  // State
  let paramValues = {};
  let showSteps = false;
  let isIsolatedFbd = false;

  // Initialize parameter values from defaults
  function initParams() {
    paramValues = {};
    problem.params.forEach(param => {
      paramValues[param.id] = param.value;
    });
  }
  initParams();

  // DOM Elements
  const solverBadge = document.getElementById('solverBadge');
  const solverTitle = document.getElementById('solverTitle');
  const solverStatement = document.getElementById('solverStatement');
  const problemSwitcher = document.getElementById('problemSwitcher');
  const prevProblemBtn = document.getElementById('prevProblemBtn');
  const nextProblemBtn = document.getElementById('nextProblemBtn');

  const fbdStage = document.getElementById('fbdStage');
  const viewSystemBtn = document.getElementById('viewSystemBtn');
  const viewFbdBtn = document.getElementById('viewFbdBtn');

  const directAnswers = document.getElementById('directAnswers');
  const stepsContainer = document.getElementById('stepsContainer');
  const toggleStepsBtn = document.getElementById('toggleStepsBtn');
  const instructionInput = document.getElementById('instructionInput');
  const applyInstructionBtn = document.getElementById('applyInstructionBtn');
  const instructionStatus = document.getElementById('instructionStatus');

  const presetChips = document.getElementById('presetChips');
  const forceControls = document.getElementById('forceControls');
  const smartSuggestions = document.getElementById('smartSuggestions');
  const resetDefaultsBtn = document.getElementById('resetDefaultsBtn');

  // Populate Dropdown & Nav Buttons
  function setupNavigation() {
    const currentIndex = problems.findIndex(p => p.id === problem.id);
    const prevProb = problems[(currentIndex - 1 + problems.length) % problems.length];
    const nextProb = problems[(currentIndex + 1) % problems.length];

    if (prevProblemBtn) prevProblemBtn.href = `solver.html?id=${prevProb.id}`;
    if (nextProblemBtn) nextProblemBtn.href = `solver.html?id=${nextProb.id}`;

    if (problemSwitcher) {
      problemSwitcher.innerHTML = problems.map(p => {
        return `<option value="${p.id}" ${p.id === problem.id ? 'selected' : ''}>Q${p.number}: ${p.title}</option>`;
      }).join('');

      problemSwitcher.onchange = (e) => {
        window.location.href = `solver.html?id=${e.target.value}`;
      };
    }
  }

  // Populate Header & Statement
  function setupHeader() {
    if (solverBadge) solverBadge.textContent = `Q${problem.number} • ${problem.categoryLabel}`;
    if (solverTitle) solverTitle.textContent = problem.title;
    if (solverStatement) {
      solverStatement.innerHTML = `
        <div style="display:flex; gap:1rem; align-items:flex-start; flex-wrap:wrap;">
          <div style="flex:1;">
            <strong>Problem Statement:</strong> ${problem.statement}
          </div>
          <div style="background:#fff; padding:4px; border-radius:6px; border:1px solid var(--border); width:130px; height:85px; display:flex; align-items:center; justify-content:center;">
            <img src="${problem.image}" alt="Original Problem Schematic" style="max-width:100%; max-height:100%; object-fit:contain;" />
          </div>
        </div>
      `;
    }
  }

  // Render Presets
  function renderPresets() {
    if (!presetChips) return;
    if (!problem.presets || problem.presets.length === 0) {
      presetChips.innerHTML = '<span style="font-size:0.75rem; color:var(--text-muted);">None</span>';
      return;
    }

    presetChips.innerHTML = problem.presets.map((preset, idx) => {
      return `<button class="chip-btn" data-preset-idx="${idx}" type="button">${preset.label}</button>`;
    }).join('');

    presetChips.querySelectorAll('[data-preset-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-preset-idx'), 10);
        const preset = problem.presets[idx];
        if (preset) {
          Object.assign(paramValues, preset.params);
          updateControlsUI();
          recalculate();
          setInstructionFeedback(`Applied preset: "${preset.label}"`);
        }
      });
    });
  }

  // Render Parameter Controls (Sliders + Number inputs)
  function renderControls() {
    if (!forceControls) return;

    forceControls.innerHTML = problem.params.map(param => {
      const val = paramValues[param.id];
      return `
        <div class="control-group">
          <div class="control-label">
            <span>${param.label}:</span>
            <span class="control-value" id="valDisplay_${param.id}">${val} ${param.unit}</span>
          </div>
          <div style="display:flex; gap:0.6rem; align-items:center;">
            <input
              class="range-slider"
              type="range"
              min="${param.min}"
              max="${param.max}"
              step="${param.step}"
              value="${val}"
              id="slider_${param.id}"
            />
            <input
              type="number"
              min="${param.min}"
              max="${param.max}"
              step="${param.step}"
              value="${val}"
              id="num_${param.id}"
              style="width: 75px; background:var(--bg-surface); border:1px solid var(--border); color:var(--text-main); padding:0.25rem 0.4rem; border-radius:4px; font-family:var(--font-mono); font-size:0.82rem;"
            />
          </div>
        </div>
      `;
    }).join('');

    // Attach listeners
    problem.params.forEach(param => {
      const slider = document.getElementById(`slider_${param.id}`);
      const numInput = document.getElementById(`num_${param.id}`);
      const display = document.getElementById(`valDisplay_${param.id}`);

      function updateVal(newVal) {
        paramValues[param.id] = parseFloat(newVal);
        if (slider) slider.value = newVal;
        if (numInput) numInput.value = newVal;
        if (display) display.textContent = `${newVal} ${param.unit}`;
        recalculate();
      }

      if (slider) slider.oninput = (e) => updateVal(e.target.value);
      if (numInput) numInput.oninput = (e) => updateVal(e.target.value);
    });
  }

  function updateControlsUI() {
    problem.params.forEach(param => {
      const val = paramValues[param.id];
      const slider = document.getElementById(`slider_${param.id}`);
      const numInput = document.getElementById(`num_${param.id}`);
      const display = document.getElementById(`valDisplay_${param.id}`);
      if (slider) slider.value = val;
      if (numInput) numInput.value = val;
      if (display) display.textContent = `${val} ${param.unit}`;
    });
  }

  // Lightweight LaTeX-to-Unicode/HTML formatter for readable step-by-step math
  function formatMath(str) {
    if (!str) return '';
    return String(str)
      .replace(/\$/g, '')
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1) / ($2)')
      .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
      .replace(/\\text\{([^{}]+)\}/g, '$1')
      .replace(/\\sum/g, '∑')
      .replace(/\\times/g, '×')
      .replace(/\\implies/g, '⇒')
      .replace(/\\quad/g, '  ')
      .replace(/\\alpha/g, 'α')
      .replace(/\\theta/g, 'θ')
      .replace(/\\sin/g, 'sin')
      .replace(/\\cos/g, 'cos')
      .replace(/\\tan/g, 'tan')
      .replace(/\^\\circ/g, '°')
      .replace(/\\_([A-Za-z0-9]+)/g, '_$1')
      .replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>')
      .replace(/\^2/g, '²');
  }

  // Recalculate Solution, FBD, and Suggestions
  function recalculate() {
    const solution = problem.solve(paramValues);

    // 1. Render FBD with CAD blueprint header overlay + Cartesian plane background
    if (fbdStage && problem.renderFBD) {
      const svgContent = problem.renderFBD(paramValues, solution, isIsolatedFbd);
      fbdStage.innerHTML = `
        <div class="fbd-cad-header">
          <span>DYPCOE APM LAB • UNIT II</span>
          <span>SHEET: FBD-Q${problem.number}</span>
          <span>SYSTEM: ${isIsolatedFbd ? 'ISOLATED FBD' : 'FULL SCHEMATIC + FBD'}</span>
          <span>STATUS: ${solution.valid !== false ? 'EQUILIBRIUM OK' : 'CHECK BOUNDS'}</span>
        </div>
        ${svgContent}
      `;
      const svgEl = fbdStage.querySelector('svg');
      if (svgEl) {
        const vb = (svgEl.getAttribute('viewBox') || '0 0 540 360').trim().split(/[\s,]+/).map(Number);
        const vx = vb[0] || 0, vy = vb[1] || 0, vw = vb[2] || 540, vh = vb[3] || 360;
        const ox = vx + vw / 2;
        const oy = vy + vh / 2;
        const step = Math.max(20, Math.round(vw / 18));
        const ns = 'http://www.w3.org/2000/svg';
        const g = document.createElementNS(ns, 'g');
        g.setAttribute('aria-hidden', 'true');
        const parts = [];
        for (let x = vx + ((ox - vx) % step); x <= vx + vw; x += step) {
          if (Math.abs(x - ox) > 0.5) parts.push(`<line x1="${x}" y1="${vy}" x2="${x}" y2="${vy + vh}" stroke="rgba(244,244,241,0.06)" stroke-width="1"/>`);
        }
        for (let y = vy + ((oy - vy) % step); y <= vy + vh; y += step) {
          if (Math.abs(y - oy) > 0.5) parts.push(`<line x1="${vx}" y1="${y}" x2="${vx + vw}" y2="${y}" stroke="rgba(244,244,241,0.06)" stroke-width="1"/>`);
        }
        parts.push(`<line x1="${vx + 10}" y1="${oy}" x2="${vx + vw - 10}" y2="${oy}" stroke="#52585D" stroke-width="1.2" stroke-dasharray="4,3"/>`);
        parts.push(`<line x1="${ox}" y1="${vy + 10}" x2="${ox}" y2="${vy + vh - 10}" stroke="#52585D" stroke-width="1.2" stroke-dasharray="4,3"/>`);
        parts.push(`<text x="${vx + vw - 22}" y="${oy - 5}" fill="#8D9297" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="600">+X</text>`);
        parts.push(`<text x="${vx + 8}" y="${oy - 5}" fill="#8D9297" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="600">-X</text>`);
        parts.push(`<text x="${ox + 5}" y="${vy + 16}" fill="#8D9297" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="600">+Y</text>`);
        parts.push(`<text x="${ox + 5}" y="${vy + vh - 10}" fill="#8D9297" font-size="9.5" font-family="JetBrains Mono, monospace" font-weight="600">-Y</text>`);
        g.innerHTML = parts.join('');
        const defs = svgEl.querySelector('defs');
        if (defs && defs.nextSibling) svgEl.insertBefore(g, defs.nextSibling);
        else svgEl.insertBefore(g, svgEl.firstChild);
      }
    }

    // 2. Render Direct Answers
    if (directAnswers) {
      directAnswers.innerHTML = solution.directAnswers.map(ans => {
        return `
          <div class="result-card">
            <div class="result-card-label">${ans.label}</div>
            <div class="result-card-val">${ans.value}</div>
          </div>
        `;
      }).join('');
    }

    // 3. Render Step-by-Step Derivations if enabled
    if (stepsContainer) {
      if (showSteps) {
        const steps = problem.getSteps(paramValues, solution);
        stepsContainer.innerHTML = `
          <div class="steps-box">
            <h4 style="margin-bottom:0.75rem; color:var(--text-main);">Step-by-Step Analytical Derivation</h4>
            ${steps.map((st, i) => `
              <div class="step-item">
                <span class="step-num">Step ${i + 1}: ${st.title}</span>
                <p style="margin:0.25rem 0 0.35rem; color:var(--text-muted); font-size:0.86rem;">${formatMath(st.detail)}</p>
                <div class="step-formula">${formatMath(st.formula)}</div>
              </div>
            `).join('')}
          </div>
        `;
      } else {
        stepsContainer.innerHTML = '';
      }
    }

    // 4. Update Toggle Steps Button Text
    if (toggleStepsBtn) {
      toggleStepsBtn.textContent = showSteps ? 'Hide Step-by-Step Solution' : 'Show Full Step-by-Step Solution';
      toggleStepsBtn.classList.toggle('btn-active', showSteps);
    }

    // 5. Render Smart Suggestions & Warnings
    if (smartSuggestions && problem.getSuggestions) {
      const tips = problem.getSuggestions(paramValues, solution);
      if (!solution.valid && solution.msg) {
        tips.unshift({ type: 'warning', text: solution.msg });
      }

      smartSuggestions.innerHTML = tips.map(tip => `
        <div class="smart-tip ${tip.type === 'warning' ? 'warning' : ''}">
          <strong style="font-family:var(--font-mono); font-size:0.75rem; text-transform:uppercase;">${tip.type === 'warning' ? 'Check' : 'Note'}</strong>
          <div>${tip.text}</div>
        </div>
      `).join('');
    }
  }

  // Instruction Feedback
  function setInstructionFeedback(msg) {
    if (instructionStatus) {
      instructionStatus.textContent = msg;
      setTimeout(() => {
        if (instructionStatus.textContent === msg) {
          instructionStatus.textContent = '';
        }
      }, 5000);
    }
  }

  // Process User Instruction
  function handleInstruction(cmd) {
    const raw = (cmd || '').toLowerCase().trim();
    if (!raw) return;

    if (raw.includes('step') || raw.includes('full') || raw.includes('explain') || raw.includes('detail') || raw.includes('derive') || raw.includes('show')) {
      showSteps = true;
      recalculate();
      setInstructionFeedback('✓ Activated full step-by-step mathematical derivation.');
    } else if (raw.includes('direct') || raw.includes('hide') || raw.includes('short') || raw.includes('quick') || raw.includes('answer only')) {
      showSteps = false;
      recalculate();
      setInstructionFeedback('✓ Switched to direct answer mode only.');
    } else if (raw.includes('isolated') || raw.includes('fbd only')) {
      isIsolatedFbd = true;
      if (viewFbdBtn && viewSystemBtn) {
        viewFbdBtn.classList.add('btn-active');
        viewSystemBtn.classList.remove('btn-active');
      }
      recalculate();
      setInstructionFeedback('✓ Switched to isolated FBD view.');
    } else if (raw.includes('system') || raw.includes('all')) {
      isIsolatedFbd = false;
      if (viewFbdBtn && viewSystemBtn) {
        viewSystemBtn.classList.add('btn-active');
        viewFbdBtn.classList.remove('btn-active');
      }
      recalculate();
      setInstructionFeedback('✓ Switched to system + FBD view.');
    } else {
      setInstructionFeedback(`Instruction noted: "${cmd}". Showing full steps and direct answers.`);
      showSteps = true;
      recalculate();
    }
  }

  // Setup Event Handlers
  if (toggleStepsBtn) {
    toggleStepsBtn.addEventListener('click', () => {
      showSteps = !showSteps;
      recalculate();
      setInstructionFeedback(showSteps ? 'Displaying full analytical steps.' : 'Displaying direct answer only.');
    });
  }

  if (applyInstructionBtn && instructionInput) {
    applyInstructionBtn.addEventListener('click', () => {
      handleInstruction(instructionInput.value);
    });

    instructionInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        handleInstruction(instructionInput.value);
      }
    });
  }

  document.querySelectorAll('[data-quick-inst]').forEach(btn => {
    btn.addEventListener('click', () => {
      const inst = btn.getAttribute('data-quick-inst');
      if (instructionInput) instructionInput.value = inst;
      handleInstruction(inst);
    });
  });

  if (viewSystemBtn && viewFbdBtn) {
    viewSystemBtn.addEventListener('click', () => {
      isIsolatedFbd = false;
      viewSystemBtn.classList.add('btn-active');
      viewFbdBtn.classList.remove('btn-active');
      recalculate();
    });

    viewFbdBtn.addEventListener('click', () => {
      isIsolatedFbd = true;
      viewFbdBtn.classList.add('btn-active');
      viewSystemBtn.classList.remove('btn-active');
      recalculate();
    });
  }

  if (resetDefaultsBtn) {
    resetDefaultsBtn.addEventListener('click', () => {
      initParams();
      updateControlsUI();
      recalculate();
      setInstructionFeedback('↺ Reset all parameters to original PDF values.');
    });
  }

  // Export SVG handler
  const downloadSvgBtn = document.getElementById('downloadSvgBtn');
  if (downloadSvgBtn) {
    downloadSvgBtn.addEventListener('click', () => {
      const svgEl = fbdStage ? fbdStage.querySelector('svg') : null;
      if (!svgEl) {
        setInstructionFeedback('No SVG diagram found to export.');
        return;
      }
      const serializer = new XMLSerializer();
      let source = serializer.serializeToString(svgEl);
      if (!source.match(/^<svg[^>]+xmlns="http\:\/\/www\.w3\.org\/2000\/svg"/)) {
        source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `APM_FBD_Q${problem.number}_${problem.id}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setInstructionFeedback(`✓ Downloaded FBD vector diagram (APM_FBD_Q${problem.number}_${problem.id}.svg).`);
    });
  }

  // Copy Steps handler
  const copyStepsBtn = document.getElementById('copyStepsBtn');
  if (copyStepsBtn) {
    copyStepsBtn.addEventListener('click', () => {
      const solution = problem.solve(paramValues);
      const steps = problem.getSteps(paramValues, solution);
      let text = `APPLIED MECHANICS (CV124ES102) — UNIT II LAB SOLUTION\n`;
      text += `Problem Q${problem.number}: ${problem.title}\n`;
      text += `Statement: ${problem.statement}\n\n`;
      text += `CALCULATED RESULTS:\n`;
      solution.directAnswers.forEach(ans => {
        text += `- ${ans.label}: ${ans.value}\n`;
      });
      text += `\nSTEP-BY-STEP DERIVATION:\n`;
      steps.forEach((st, idx) => {
        text += `\nStep ${idx + 1}: ${st.title}\n`;
        text += `${st.detail.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')}\n`;
        text += `Equation: ${st.formula}\n`;
      });

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          setInstructionFeedback('📋 Full derivation copied to clipboard!');
        }).catch(() => {
          setInstructionFeedback('Copied to clipboard.');
        });
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        setInstructionFeedback('📋 Full derivation copied to clipboard!');
      }
    });
  }

  // Listen to theme change to re-render FBD vectors with theme contrast
  window.addEventListener('apm-theme-changed', () => {
    recalculate();
  });

  // Initial Load
  setupNavigation();
  setupHeader();
  renderPresets();
  renderControls();
  recalculate();
})();
