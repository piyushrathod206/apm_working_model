/**
 * Landing Page — Object Gallery, Search, and Category Filtering
 */
(function() {
  const grid = document.getElementById('objectsGrid');
  const searchInput = document.getElementById('objectSearch');
  const filterBtns = document.querySelectorAll('[data-filter]');

  if (!grid) return;

  const problems = window.APM_PROBLEMS || [];
  let currentCategory = 'all';
  let searchQuery = '';

  function renderCards() {
    const filtered = problems.filter(prob => {
      const matchCat = currentCategory === 'all' || prob.category === currentCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q ||
        prob.title.toLowerCase().includes(q) ||
        prob.statement.toLowerCase().includes(q) ||
        `q${prob.number}`.includes(q) ||
        `problem ${prob.number}`.includes(q) ||
        prob.category.toLowerCase().includes(q);

      return matchCat && matchSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 1rem; color: var(--text-muted); background: var(--bg-surface); border: 1px dashed var(--border); border-radius: 8px;">
          <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 0.5rem;">No mechanical objects found matching "${searchQuery}"</p>
          <button class="btn btn-sm btn-primary" onclick="document.getElementById('objectSearch').value=''; document.getElementById('objectSearch').dispatchEvent(new Event('input'));">Clear Search Filter</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(prob => {
      return `
        <div class="object-card">
          <div class="object-img-wrap">
            <span class="object-card-badge">Q${prob.number} • ${prob.categoryLabel}</span>
            <img class="object-img" src="${prob.image}" alt="${prob.title}" onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22140%22><rect width=%22100%%22 height=%22100%%22 fill=%22%231e293b%22/><text x=%2250%%22 y=%2250%%22 fill=%22%2394a3b8%22 text-anchor=%22middle%22 font-family=%22sans-serif%22 font-size=%2214%22>Q${prob.number} Schematic</text></svg>';" />
          </div>
          <div class="object-card-body">
            <div>
              <h3 class="object-title">${prob.title}</h3>
              <p class="object-desc">${prob.statement}</p>
            </div>
            <div class="object-meta">
              <span style="font-size: 0.76rem; color: var(--text-muted);">Unit II Assignment</span>
              <a class="btn btn-primary btn-sm" href="solver.html?id=${prob.id}">
                Inspect FBD & Solve →
              </a>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Filter click handlers
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('btn-active'));
      btn.classList.add('btn-active');
      currentCategory = btn.getAttribute('data-filter');
      renderCards();
    });
  });

  // Search input handler
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderCards();
    });
  }

  // Initial render
  renderCards();
})();
