/* ==========================================================================
   UDI Creativa — Módulo 4: CONVOCATORIAS (Autoría Docente/Egresado + PDF)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function renderCallsView(state) {
    const e = UDI.validators.escapeHtml;
    const activeUser = UDI.ui.getActiveUser(state);
    const canPublish = UDI.ui.canPublishCalls(state);

    const filteredCalls = state.calls.filter((c) => {
      if (c.moderationStatus === 'Oculto/Retirado por infracción' && !UDI.ui.isDocenteVerified(state)) return false;
      const matchType = state.callsTypeFilter === 'Todas' || c.type === state.callsTypeFilter;
      const matchMod = state.callsModalityFilter === 'Todas' || c.modality === state.callsModalityFilter;
      const days = UDI.validators.daysUntil(c.deadline);
      let matchDeadline = true;
      if (state.callsDeadlineFilter === 'Pronto') matchDeadline = days >= 0 && days <= 7;
      if (state.callsDeadlineFilter === 'Vigentes') matchDeadline = days >= 0;

      const q = (state.callsSearch || '').trim().toLowerCase();
      const hay = (c.title + ' ' + c.organization + ' ' + c.location + ' ' + c.description).toLowerCase();
      return matchType && matchMod && matchDeadline && (!q || hay.includes(q));
    });

    return `
      <section class="card" aria-label="Encabezado y filtros de convocatorias">
        <div class="section-head">
          <div>
            <h1 class="h2">Convocatorias y Oportunidades</h1>
            <p class="text-muted">Ofertas laborales, pasantías y concursos curados para Diseño Gráfico UDI en Santa Cruz y remoto.</p>
          </div>
          ${
            canPublish
              ? `<button type="button" class="btn btn-primary" data-action="open-publish-call">
                  + Publicar Convocatoria
                </button>`
              : ''
          }
        </div>

        ${
          !canPublish
            ? `<div class="alert-box alert-info" role="status">
                <div><strong>Modo Estudiante:</strong> Puedes explorar, guardar y postular adjuntando tu portafolio y CV en PDF. La publicación de nuevas convocatorias está reservada exclusivamente para los roles <strong>Docente</strong> y <strong>Egresado</strong>.</div>
              </div>`
            : ''
        }

        <div class="search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path stroke-linecap="round" d="M20 20l-3.5-3.5" />
          </svg>
          <label for="calls-search" class="sr-only">Buscar convocatorias</label>
          <input
            id="calls-search"
            type="search"
            class="input"
            placeholder="Buscar cargo, estudio, pasantía o concurso..."
            value="${e(state.callsSearch)}"
            data-search="callsSearch"
          />
        </div>

        <div class="grid-compact-2">
          <div class="field-group">
            <label for="calls-type" class="field-label" style="font-size:0.75rem;">Tipo</label>
            <select id="calls-type" class="select" data-filter-select="callsTypeFilter">
              <option value="Todas" ${state.callsTypeFilter === 'Todas' ? 'selected' : ''}>Todos los tipos</option>
              <option value="Empleo" ${state.callsTypeFilter === 'Empleo' ? 'selected' : ''}>Empleo</option>
              <option value="Freelance" ${state.callsTypeFilter === 'Freelance' ? 'selected' : ''}>Freelance</option>
              <option value="Pasantía" ${state.callsTypeFilter === 'Pasantía' ? 'selected' : ''}>Pasantía</option>
              <option value="Concurso" ${state.callsTypeFilter === 'Concurso' ? 'selected' : ''}>Concurso</option>
            </select>
          </div>

          <div class="field-group">
            <label for="calls-mod" class="field-label" style="font-size:0.75rem;">Modalidad</label>
            <select id="calls-mod" class="select" data-filter-select="callsModalityFilter">
              <option value="Todas" ${state.callsModalityFilter === 'Todas' ? 'selected' : ''}>Todas</option>
              <option value="Presencial" ${state.callsModalityFilter === 'Presencial' ? 'selected' : ''}>Presencial</option>
              <option value="Híbrido" ${state.callsModalityFilter === 'Híbrido' ? 'selected' : ''}>Híbrido</option>
              <option value="Remoto" ${state.callsModalityFilter === 'Remoto' ? 'selected' : ''}>Remoto</option>
            </select>
          </div>

          <div class="field-group">
            <label for="calls-dead" class="field-label" style="font-size:0.75rem;">Fecha límite</label>
            <select id="calls-dead" class="select" data-filter-select="callsDeadlineFilter">
              <option value="Todas" ${state.callsDeadlineFilter === 'Todas' ? 'selected' : ''}>Cualquier fecha</option>
              <option value="Pronto" ${state.callsDeadlineFilter === 'Pronto' ? 'selected' : ''}>Cierran pronto (≤ 7 días)</option>
              <option value="Vigentes" ${state.callsDeadlineFilter === 'Vigentes' ? 'selected' : ''}>Solo vigentes</option>
            </select>
          </div>
        </div>
      </section>

      <section aria-label="Resultados de convocatorias">
        ${
          filteredCalls.length === 0
            ? UDI.ui.renderEmptyState({
                title: 'No hay convocatorias con esa combinación',
                description: 'Prueba cambiando la modalidad o limpiando los filtros de fecha límite.',
                actionHtml: '<button type="button" class="btn btn-secondary btn-sm" data-action="reset-calls-filters">Limpiar filtros</button>'
              })
            : `<div class="grid-1">
                ${filteredCalls.map((c) => {
                  const days = UDI.validators.daysUntil(c.deadline);
                  const alreadyApplied = state.applications.find((a) => a.callId === c.id && a.userId === activeUser.id);
                  const authorObj = c.authorId ? UDI.ui.findUser(state, c.authorId) : null;
                  const publisherRole =
                    c.authorRole || (authorObj ? authorObj.assignedRole || authorObj.role : 'Docente');
                  const isDocenteAuthor = publisherRole === 'Docente';
                  const authorLabel = isDocenteAuthor ? 'Docente' : 'Egresado';
                  const authorBadgeCls = isDocenteAuthor ? 'badge-red-soft' : 'badge-dark';

                  return `
                    <article class="card">
                      <div class="project-meta-row">
                        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                          <span class="badge badge-red">${e(c.type)}</span>
                          <span class="badge badge-slate">${e(c.modality)}</span>
                          <span class="badge ${authorBadgeCls}">${e(authorLabel)}</span>
                          ${days >= 0 && days <= 7 ? `<span class="badge badge-warning">Cierra en ${days} día(s)</span>` : ''}
                        </div>
                        <button
                          type="button"
                          class="btn btn-sm ${c.saved ? 'btn-dark' : 'btn-secondary'}"
                          data-action="toggle-save-call"
                          data-id="${e(c.id)}"
                          aria-pressed="${c.saved ? 'true' : 'false'}"
                        >${c.saved ? 'Guardada ★' : 'Guardar ☆'}</button>
                      </div>

                      <div>
                        <h2 class="h3">${e(c.title)}</h2>
                        <div style="font-weight:700;font-size:0.875rem;color:var(--udi-charcoal);margin-top:2px;">
                          ${e(c.organization)} ${c.verifiedOrg ? '<span class="badge badge-success" style="font-size:0.65rem;padding:2px 7px;">Verificada</span>' : ''}
                          ${authorObj ? `<span class="text-xs" style="margin-left:4px;">• ${e(authorObj.name)}</span>` : ''}
                        </div>
                        <div class="text-xs" style="margin-top:4px;">
                          📍 ${e(c.location)} • 💰 ${e(c.compensation)} • 📅 Cierre: ${e(UDI.validators.formatDateEs(c.deadline))}
                        </div>
                      </div>

                      <p style="font-size:0.9375rem;">${e(c.description)}</p>

                      <div class="card-muted" style="padding:10px 12px;">
                        <div class="text-xs" style="font-weight:800;margin-bottom:4px;">REQUISITOS CLAVE</div>
                        <ul style="margin:0;padding-left:18px;font-size:0.875rem;display:flex;flex-direction:column;gap:3px;">
                          ${c.requirements.map((r) => `<li>${e(r)}</li>`).join('')}
                        </ul>
                      </div>

                      ${
                        alreadyApplied
                          ? `<div class="alert-box alert-success">
                              <div>
                                <strong>Postulación enviada ✓</strong> — Proyectos: ${alreadyApplied.projectIds.length} • Archivo adjunto: <strong>${e(alreadyApplied.pdfName)}</strong>
                              </div>
                            </div>`
                          : ''
                      }

                      <div class="card-actions-bar">
                        <button
                          type="button"
                          class="btn btn-sm btn-ghost"
                          data-action="open-report"
                          data-target-type="Convocatoria"
                          data-target-id="${e(c.id)}"
                        >Reportar convocatoria</button>

                        <button
                          type="button"
                          class="btn btn-primary"
                          data-action="open-apply-call"
                          data-id="${e(c.id)}"
                        >${alreadyApplied ? 'Enviar nueva postulación' : 'Postular con Portafolio y PDF'}</button>
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>`
        }
      </section>
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views.convocatorias = renderCallsView;
})(window);
