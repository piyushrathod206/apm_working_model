/**
 * Interactive 3D Mechanics Canvas Engine
 * Consistent Force Vector Color System:
 * - Applied Force: #35A5FF (Blue)
 * - Tension:       #F2B544 (Amber)
 * - Reaction:      #17A985 (Teal)
 * - Weight:        #EF5551 (Red)
 * - Resultant:     #9B70E8 (Violet)
 */
(function() {
  const canvas = document.getElementById('hero3dCanvas');
  if (!canvas) return;

  const VEC = {
    applied: '#35A5FF',
    tension: '#F2B544',
    reaction: '#17A985',
    weight: '#EF5551',
    resultant: '#9B70E8'
  };

  const ctx = canvas.getContext('2d');
  let currentScene = 'triad'; // 'triad' | 'channel' | 'boom'
  let autoRotate = true;
  let isDragging = false;
  let lastMouseX = 0;
  let lastMouseY = 0;

  let velX = 0;
  let velY = 0;
  let rotX = -0.42;
  let rotY = 0.72;
  let zoom = 1.05;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  function project(p, width, height) {
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const x1 = p.x * cosY + p.z * sinY;
    const y1 = p.y;
    const z1 = -p.x * sinY + p.z * cosY;

    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const x2 = x1;
    const y2 = y1 * cosX - z1 * sinX;
    const z2 = y1 * sinX + z1 * cosX;

    const fov = 420;
    const distance = 460 / zoom;
    const scale = fov / (distance + z2);

    return {
      x: width / 2 + x2 * scale,
      y: height / 2 - y2 * scale,
      z: z2,
      scale: scale
    };
  }

  function drawLine3D(p1, p2, color, width = 1.5, dashed = false) {
    const rect = canvas.getBoundingClientRect();
    const pr1 = project(p1, rect.width, rect.height);
    const pr2 = project(p2, rect.width, rect.height);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    if (dashed) ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(pr1.x, pr1.y);
    ctx.lineTo(pr2.x, pr2.y);
    ctx.stroke();
    ctx.restore();
  }

  function drawArrow3D(p1, p2, color, label = '', width = 2.8) {
    drawLine3D(p1, p2, color, width, false);

    const rect = canvas.getBoundingClientRect();
    const pr1 = project(p1, rect.width, rect.height);
    const pr2 = project(p2, rect.width, rect.height);

    const angle = Math.atan2(pr2.y - pr1.y, pr2.x - pr1.x);
    const headLen = 11;

    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(pr2.x, pr2.y);
    ctx.lineTo(
      pr2.x - headLen * Math.cos(angle - Math.PI / 6.5),
      pr2.y - headLen * Math.sin(angle - Math.PI / 6.5)
    );
    ctx.lineTo(
      pr2.x - headLen * Math.cos(angle + Math.PI / 6.5),
      pr2.y - headLen * Math.sin(angle + Math.PI / 6.5)
    );
    ctx.closePath();
    ctx.fill();

    if (label) {
      ctx.font = '600 11px "JetBrains Mono", monospace';
      const textWidth = ctx.measureText(label).width;
      const lx = pr2.x + 10;
      const ly = pr2.y - 10;

      ctx.fillStyle = 'rgba(23, 25, 27, 0.9)';
      ctx.fillRect(lx - 5, ly - 10, textWidth + 10, 17);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      ctx.strokeRect(lx - 5, ly - 10, textWidth + 10, 17);

      ctx.fillStyle = '#F4F4F1';
      ctx.fillText(label, lx, ly + 2);
    }
    ctx.restore();
  }

  function drawSolidSphere3D(center, radius, baseColor, highlightColor) {
    const rect = canvas.getBoundingClientRect();
    const pr = project(center, rect.width, rect.height);
    const rScaled = Math.max(2, radius * pr.scale);

    ctx.save();
    const lightOffset = rScaled * 0.35;
    const grad = ctx.createRadialGradient(
      pr.x - lightOffset,
      pr.y - lightOffset,
      rScaled * 0.08,
      pr.x,
      pr.y,
      rScaled
    );
    grad.addColorStop(0, '#F4F4F1');
    grad.addColorStop(0.25, highlightColor);
    grad.addColorStop(0.8, baseColor);
    grad.addColorStop(1, '#17191B');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, rScaled, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(244, 244, 241, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 244, 241, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(pr.x, pr.y, rScaled, rScaled * 0.3, rotX, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Scene 1: 3D Force Triad with Resultant
  function renderTriad() {
    const gridColor = 'rgba(215, 217, 218, 0.10)';
    const boxColor = 'rgba(163, 168, 173, 0.35)';

    const gridSize = 120;
    const step = 30;
    for (let i = -gridSize; i <= gridSize; i += step) {
      drawLine3D({ x: i, y: 0, z: -gridSize }, { x: i, y: 0, z: gridSize }, gridColor, 1);
      drawLine3D({ x: -gridSize, y: 0, z: i }, { x: gridSize, y: 0, z: i }, gridColor, 1);
    }

    drawArrow3D({ x: 0, y: 0, z: 0 }, { x: 140, y: 0, z: 0 }, VEC.applied, 'Fx = 80 N');
    drawArrow3D({ x: 0, y: 0, z: 0 }, { x: 0, y: 140, z: 0 }, VEC.reaction, 'Fy = 110 N');
    drawArrow3D({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 140 }, VEC.tension, 'Fz = 70 N');

    const Fx = 90, Fy = 105, Fz = 70;
    const Rvec = { x: Fx, y: Fy, z: Fz };

    drawLine3D({ x: Fx, y: 0, z: 0 }, { x: Fx, y: 0, z: Fz }, boxColor, 1.2, true);
    drawLine3D({ x: 0, y: 0, z: Fz }, { x: Fx, y: 0, z: Fz }, boxColor, 1.2, true);
    drawLine3D({ x: Fx, y: 0, z: Fz }, Rvec, boxColor, 1.2, true);
    drawLine3D({ x: 0, y: Fy, z: 0 }, { x: 0, y: Fy, z: Fz }, boxColor, 1.2, true);
    drawLine3D({ x: 0, y: 0, z: Fz }, { x: 0, y: Fy, z: Fz }, boxColor, 1.2, true);
    drawLine3D({ x: 0, y: Fy, z: 0 }, { x: Fx, y: Fy, z: 0 }, boxColor, 1.2, true);
    drawLine3D({ x: Fx, y: 0, z: 0 }, { x: Fx, y: Fy, z: 0 }, boxColor, 1.2, true);
    drawLine3D({ x: Fx, y: Fy, z: 0 }, Rvec, boxColor, 1.2, true);

    drawArrow3D({ x: 0, y: 0, z: 0 }, Rvec, VEC.resultant, 'Resultant R = 155 N', 3.6);

    const rect = canvas.getBoundingClientRect();
    const pr0 = project({ x: 0, y: 0, z: 0 }, rect.width, rect.height);
    ctx.save();
    ctx.beginPath();
    ctx.arc(pr0.x, pr0.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#F36B21';
    ctx.fill();
    ctx.restore();
  }

  // Scene 2: 3D Spheres in V-Channel
  function renderChannel() {
    const wallColor = 'rgba(215, 217, 218, 0.38)';
    const L = 130;

    drawLine3D({ x: -110, y: 90, z: -L }, { x: -35, y: -45, z: -L }, wallColor, 2.2);
    drawLine3D({ x: -110, y: 90, z: L }, { x: -35, y: -45, z: L }, wallColor, 2.2);
    drawLine3D({ x: -110, y: 90, z: -L }, { x: -110, y: 90, z: L }, wallColor, 1.6);
    drawLine3D({ x: -35, y: -45, z: -L }, { x: -35, y: -45, z: L }, wallColor, 1.6);

    drawLine3D({ x: -35, y: -45, z: -L }, { x: 100, y: 90, z: -L }, wallColor, 2.2);
    drawLine3D({ x: -35, y: -45, z: L }, { x: 100, y: 90, z: L }, wallColor, 2.2);
    drawLine3D({ x: 100, y: 90, z: -L }, { x: 100, y: 90, z: L }, wallColor, 1.6);

    const spP = { x: -10, y: -10, z: -15 };
    drawSolidSphere3D(spP, 36, '#33383B', '#6B7075');
    drawArrow3D(spP, { x: spP.x, y: spP.y - 60, z: spP.z }, VEC.weight, 'W1 = 50 N', 2.5);
    drawArrow3D({ x: -35, y: -45, z: -15 }, spP, VEC.reaction, 'RA = 66.7 N', 2.5);

    const spQ = { x: 35, y: 40, z: 20 };
    drawSolidSphere3D(spQ, 36, '#495054', '#8D9297');
    drawArrow3D(spQ, { x: spQ.x, y: spQ.y - 60, z: spQ.z }, VEC.weight, 'W2 = 50 N', 2.5);
    drawArrow3D({ x: 80, y: 75, z: 20 }, spQ, VEC.reaction, 'RB = 100 N', 2.5);

    drawArrow3D(spP, spQ, VEC.reaction, 'Rc = 66.7 N', 2.5);
  }

  // Scene 3: 3D Boom & Cable
  function renderBoom() {
    const postColor = '#6B7075';

    drawLine3D({ x: -90, y: -90, z: 0 }, { x: -90, y: 130, z: 0 }, postColor, 7);

    const pinA = { x: -90, y: -20, z: 0 };
    const tipB = { x: 85, y: 25, z: 0 };
    drawLine3D(pinA, tipB, '#D7D9DA', 5.5);

    const anchorC = { x: -90, y: 105, z: 0 };
    drawLine3D(anchorC, tipB, VEC.tension, 2.2, true);
    drawArrow3D(tipB, { x: (tipB.x + anchorC.x) / 2, y: (tipB.y + anchorC.y) / 2, z: 0 }, VEC.tension, 'Tension T = 1308 N', 2.8);

    const loadW = { x: tipB.x, y: tipB.y - 75, z: 0 };
    drawArrow3D(tipB, loadW, VEC.weight, 'Weight W = 1150 N', 2.8);

    drawArrow3D(pinA, { x: pinA.x + 45, y: pinA.y, z: 0 }, VEC.reaction, 'Ax = 1071 N');
    drawArrow3D(pinA, { x: pinA.x, y: pinA.y + 45, z: 0 }, VEC.reaction, 'Ay = 400 N');
  }

  function render() {
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);

    if (autoRotate && !isDragging) {
      rotY += 0.0065;
    } else if (!isDragging) {
      rotY += velX;
      rotX = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, rotX + velY));
      velX *= 0.92;
      velY *= 0.92;
    }

    if (currentScene === 'triad') renderTriad();
    else if (currentScene === 'channel') renderChannel();
    else if (currentScene === 'boom') renderBoom();

    requestAnimationFrame(render);
  }

  canvas.addEventListener('mousedown', (e) => {
    isDragging = true;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    velX = 0;
    velY = 0;
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
  });

  canvas.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    velX = dx * 0.006;
    velY = dy * 0.006;
    rotY += velX;
    rotX = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, rotX + velY));
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  });

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      isDragging = true;
      lastMouseX = e.touches[0].clientX;
      lastMouseY = e.touches[0].clientY;
      velX = 0;
      velY = 0;
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    isDragging = false;
  });

  canvas.addEventListener('touchmove', (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - lastMouseX;
    const dy = e.touches[0].clientY - lastMouseY;
    velX = dx * 0.006;
    velY = dy * 0.006;
    rotY += velX;
    rotX = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, rotX + velY));
    lastMouseX = e.touches[0].clientX;
    lastMouseY = e.touches[0].clientY;
  }, { passive: true });

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoom = Math.max(0.65, Math.min(2.2, zoom - e.deltaY * 0.0012));
  }, { passive: false });

  document.querySelectorAll('[data-3d-scene]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-3d-scene]').forEach(b => b.classList.remove('btn-active'));
      btn.classList.add('btn-active');
      currentScene = btn.getAttribute('data-3d-scene');
    });
  });

  const toggleBtn = document.getElementById('toggle3dRotate');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      autoRotate = !autoRotate;
      toggleBtn.textContent = autoRotate ? 'Auto-Orbit: ON' : 'Auto-Orbit: OFF';
      toggleBtn.classList.toggle('btn-active', autoRotate);
    });
  }

  render();
})();
