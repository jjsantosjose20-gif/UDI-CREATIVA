/* ==========================================================================
   UDI Creativa — Módulo 3: PORTAFOLIO (Catálogo de Proyectos Aprobados)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function renderPortfolioView(state) {
    const e = UDI.validators.escapeHtml;
    const activeUser = UDI.ui.getActiveUser(state);
    const isDocente = UDI.ui.isDocenteVerified(state);
    const disciplines = ['Todas'].concat(UDI.mockData.DISCIPLINES);

    const pendingTotal = state.projects.filter((p) => p.moderationStatus === 'En revisión' || p.moderationStatus === 'Requiere ajustes').length;
    const myPendingCount = state.projects.filter(
      (p) => p.authorId === activeUser.id && !UDI.ui.isProjectApproved(p)
    ).length;

    // La galería pública principal muestra exclusivamente proyectos aprobados por Docentes
    const filtered = state.projects.filter((p) => {
      if (!UDI.ui.isProjectApproved(p)) return false;
      const matchDisc = state.portfolioFilter === 'Todas' || p.discipline === state.portfolioFilter;
      const q = (state.portfolioSearch || '').trim().toLowerCase();
      if (!q) return matchDisc;
      const author = UDI.ui.findUser(state, p.authorId);
      const hay = (p.title + ' ' + p.description + ' ' + p.tools.join(' ') + ' ' + author.name).toLowerCase();
      return matchDisc && hay.includes(q);
    });

    return `
      <section class="card" aria-label="Encabezado de Portafolio">
        <div class="section-head">
          <div>
            <h1 class="h2">Portafolio Aprobado UDI</h1>
            <p class="text-muted">Catálogo curado de proyectos aprobados por Docentes. Visualiza en alta resolución y descarga memorias PDF.</p>
          </div>
          <button type="button" class="btn btn-primary" data-action="open-publish">
            + Nuevo Proyecto
          </button>
        </div>

        ${
          isDocente && pendingTotal > 0
            ? `<div class="alert-box alert-info" role="status">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;flex-wrap:wrap;">
                  <span>Hay <strong>${pendingTotal} proyecto(s)</strong> esperando validación en Curaduría Docente.</span>
                  <button type="button" class="btn btn-sm btn-dark" data-nav="curaduria">Ir a Curaduría</button>
                </div>
              </div>`
            : !isDocente && myPendingCount > 0
            ? `<div class="alert-box alert-warning" role="status">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;flex-wrap:wrap;">
                  <span>Tienes <strong>${myPendingCount} proyecto(s)</strong> fuera del feed público (en revisión o con ajustes solicitados).</span>
                  <button type="button" class="btn btn-sm btn-secondary" data-nav="perfil">Ver en Mi Perfil</button>
                </div>
              </div>`
            : ''
        }

        <div class="search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="M20 20l-3.5-3.5" />
          </svg>
          <label for="portfolio-search" class="sr-only">Buscar en portafolio</label>
          <input
            id="portfolio-search"
            type="search"
            class="input"
            placeholder="Buscar proyectos aprobados por título, software o autor..."
            value="${e(state.portfolioSearch)}"
            data-search="portfolioSearch"
          />
        </div>

        <div class="chips-row" role="group" aria-label="Filtrar portafolio por disciplina">
          ${disciplines.map((d) => `
            <button
              type="button"
              class="chip ${state.portfolioFilter === d ? 'active' : ''}"
              data-action="set-portfolio-filter"
              data-value="${e(d)}"
              aria-pressed="${state.portfolioFilter === d ? 'true' : 'false'}"
            >${e(d)}</button>
          `).join('')}
        </div>
      </section>

      <section aria-label="Listado de proyectos aprobados">
        ${
          filtered.length === 0
            ? UDI.ui.renderEmptyState({
                title: 'Sin proyectos aprobados que coincidan',
                description: 'Ajusta el filtro de disciplina o limpia el buscador para explorar todo el catálogo aprobado.',
                actionHtml: '<button type="button" class="btn btn-secondary btn-sm" data-action="reset-portfolio-filters">Ver todos los aprobados</button>'
              })
            : `<div class="grid-2">${filtered.map((p) => UDI.ui.renderProjectCard(p, state)).join('')}</div>`
        }
      </section>
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views.portafolio = renderPortfolioView;
})(window);
