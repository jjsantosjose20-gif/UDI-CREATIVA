/* ==========================================================================
   UDI Creativa — Módulo 6: RECURSOS EDUCATIVOS (Catálogo 1.º–8.º Semestre + PDF)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function renderResourcesView(state) {
    const e = UDI.validators.escapeHtml;
    const canManage = UDI.ui.canManageResources(state);
    const categories = ['Todos'].concat(UDI.mockData.RESOURCE_CATEGORIES);
    const selectedSem = state.resourcesSemesterFilter || 'Todos';
    const selectedSub = state.resourcesSubjectFilter || 'Todas';

    const subjectOptions =
      selectedSem === 'Todos'
        ? UDI.mockData.UDI_SUBJECTS_CATALOG
        : UDI.mockData.getSubjectsBySemester(Number(selectedSem));

    const filtered = state.resources.filter((r) => {
      const matchCat = state.resourcesCategoryFilter === 'Todos' || r.category === state.resourcesCategoryFilter;
      const matchSem = selectedSem === 'Todos' || Number(r.semester) === Number(selectedSem);
      const matchSub = selectedSub === 'Todas' || r.subjectId === selectedSub;
      const q = (state.resourcesSearch || '').trim().toLowerCase();
      const subj = r.subjectId ? UDI.mockData.findSubjectById(r.subjectId) : null;
      const hay = (
        r.title +
        ' ' +
        r.category +
        ' ' +
        r.author +
        ' ' +
        r.description +
        ' ' +
        (subj ? subj.code + ' ' + subj.name + ' ' + subj.area : '')
      ).toLowerCase();
      return matchCat && matchSem && matchSub && (!q || hay.includes(q));
    });

    const dlStates = UDI.modals.modalState.downloadStates;

    return `
      <section class="card" aria-label="Repositorio de Recursos Educativos">
        <div class="section-head">
          <div>
            <h1 class="h2">Recursos Educativos UDI</h1>
            <p class="text-muted">Guías académicas, retículas, tipografías libres, mockups y bibliografía clasificados por semestre (1.º a 8.º) y asignatura oficial.</p>
          </div>
          ${
            canManage
              ? `<button type="button" class="btn btn-primary" data-action="open-publish-resource">
                  + Subir Recurso PDF
                </button>`
              : ''
          }
        </div>

        ${
          !canManage
            ? `<div class="alert-box alert-info" role="status">
                <div><strong>Consulta y Descarga:</strong> Filtra por semestre (1.º a 8.º), asignatura oficial y categoría para descargar materiales PDF. La carga y gestión está reservada al rol <strong>Docente</strong> verificado.</div>
              </div>`
            : ''
        }

        <div class="search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="M20 20l-3.5-3.5" />
          </svg>
          <label for="resources-search" class="sr-only">Buscar recursos educativos</label>
          <input
            id="resources-search"
            type="search"
            class="input"
            placeholder="Buscar guías, código (DG-301), asignatura o docente..."
            value="${e(state.resourcesSearch)}"
            data-search="resourcesSearch"
          />
        </div>

        <!-- Filtros cerrados del catálogo de semestres y asignaturas UDI -->
        <div class="grid-2">
          <div class="field-group">
            <label for="res-filter-semester" class="field-label" style="font-size:0.75rem;">Semestre (1.º a 8.º)</label>
            <select id="res-filter-semester" class="select" data-filter-select="resourcesSemesterFilter">
              <option value="Todos" ${selectedSem === 'Todos' ? 'selected' : ''}>Todos los semestres (1.º – 8.º)</option>
              ${UDI.mockData.UDI_SEMESTERS.map((s) => `
                <option value="${s}" ${String(selectedSem) === String(s) ? 'selected' : ''}>${s}.º Semestre</option>
              `).join('')}
            </select>
          </div>

          <div class="field-group">
            <label for="res-filter-subject" class="field-label" style="font-size:0.75rem;">Asignatura oficial UDI</label>
            <select id="res-filter-subject" class="select" data-filter-select="resourcesSubjectFilter">
              <option value="Todas" ${selectedSub === 'Todas' ? 'selected' : ''}>Todas las asignaturas</option>
              ${subjectOptions.map((sub) => `
                <option value="${e(sub.id)}" ${selectedSub === sub.id ? 'selected' : ''}>${e(sub.code)} — ${e(sub.name)} (${sub.semester}.º)</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div class="chips-row" role="group" aria-label="Filtrar recursos por categoría">
          ${categories.map((cat) => `
            <button
              type="button"
              class="chip ${state.resourcesCategoryFilter === cat ? 'active' : ''}"
              data-action="set-resources-category"
              data-value="${e(cat)}"
              aria-pressed="${state.resourcesCategoryFilter === cat ? 'true' : 'false'}"
            >${e(cat)}</button>
          `).join('')}
        </div>
      </section>

      <section aria-label="Lista de recursos descargables">
        ${
          filtered.length === 0
            ? UDI.ui.renderEmptyState({
                title: 'No encontramos recursos con ese filtro',
                description: 'Prueba seleccionando otro semestre, asignatura o limpiando la búsqueda.',
                actionHtml: '<button type="button" class="btn btn-secondary btn-sm" data-action="reset-resources-filters">Ver todos los recursos</button>'
              })
            : `<div class="grid-1">
                ${filtered.map((res) => {
                  const dl = dlStates['res_' + res.id] || { status: 'idle', progress: 0 };
                  const subj = res.subjectId ? UDI.mockData.findSubjectById(res.subjectId) : null;
                  return `
                    <article class="card">
                      <div class="project-meta-row">
                        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                          <span class="badge badge-slate">${e(res.category)}</span>
                          ${res.semester ? `<span class="badge badge-info">${e(res.semester)}.º Semestre</span>` : ''}
                          ${subj ? `<span class="badge badge-dark">${e(subj.code)}</span>` : ''}
                        </div>
                        <div style="display:flex;align-items:center;gap:8px;">
                          <span class="text-xs">${e(res.format)} • ${e(res.sizeLabel)}</span>
                          ${
                            canManage
                              ? `<button type="button" class="btn btn-sm btn-danger-outline" data-action="delete-resource" data-id="${e(res.id)}" aria-label="Retirar recurso ${e(res.title)}">Retirar</button>`
                              : ''
                          }
                        </div>
                      </div>

                      <div>
                        <h2 class="h3">${e(res.title)}</h2>
                        <div class="text-xs" style="margin-top:3px;font-weight:700;">
                          ${subj ? `${e(subj.name)} (${e(subj.area)}) • ` : ''}Por ${e(res.author)}
                        </div>
                      </div>

                      <p style="font-size:0.9375rem;">${e(res.description)}</p>

                      <div class="pdf-chip">
                        <div class="pdf-chip-info">
                          <div class="pdf-icon-box" aria-hidden="true">PDF</div>
                          <div style="min-width:0;">
                            <div class="pdf-name">${e(res.filename)}</div>
                            <div class="text-xs">
                              ${
                                dl.status === 'downloading'
                                  ? `Generando y descargando (${dl.progress}%)...`
                                  : dl.status === 'completed'
                                  ? 'Descarga completada ✓'
                                  : dl.status === 'error'
                                  ? 'Ocurrió un error al descargar. Intenta nuevamente.'
                                  : 'Listo para descarga directa (' + e(res.sizeLabel) + ')'
                              }
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          class="btn btn-sm ${dl.status === 'completed' ? 'btn-dark' : dl.status === 'error' ? 'btn-danger-outline' : 'btn-primary'}"
                          data-action="download-resource"
                          data-id="${e(res.id)}"
                          ${dl.status === 'downloading' ? 'disabled' : ''}
                        >
                          ${
                            dl.status === 'downloading'
                              ? 'Descargando...'
                              : dl.status === 'completed'
                              ? 'Descargar otra vez ✓'
                              : dl.status === 'error'
                              ? 'Reintentar'
                              : 'Descargar PDF'
                          }
                        </button>
                      </div>

                      ${
                        dl.status === 'downloading'
                          ? `<div class="progress-track" role="progressbar" aria-valuenow="${dl.progress}" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:${dl.progress}%"></div></div>`
                          : ''
                      }
                    </article>
                  `;
                }).join('')}
              </div>`
        }
      </section>
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views.recursos = renderResourcesView;
})(window);
