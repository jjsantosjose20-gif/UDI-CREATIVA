/* ==========================================================================
   UDI Creativa — Vista Dedicada: CURADURÍA DOCENTE (Cola de Validación)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function renderCurationView(state) {
    const e = UDI.validators.escapeHtml;
    const isTeacher = UDI.ui.isDocenteVerified(state);

    if (!isTeacher) {
      return UDI.ui.renderEmptyState({
        title: 'Curaduría exclusiva para Docentes UDI',
        description: 'Solo un Docente con código institucional validado puede aprobar proyectos o solicitar ajustes.',
        actionHtml: '<button type="button" class="btn btn-primary btn-sm" data-nav="portafolio">Volver a Portafolio</button>'
      });
    }

    const pendingQueue = state.projects.filter((p) => !UDI.ui.isProjectApproved(p));
    const approvedList = state.projects.filter((p) => UDI.ui.isProjectApproved(p));

    return `
      <section class="card" aria-label="Encabezado de Curaduría Docente">
        <div class="section-head">
          <div>
            <span class="badge badge-red-soft">Cola Académica UDI</span>
            <h1 class="h2" style="margin-top:4px;">Curaduría y Validación de Proyectos</h1>
            <p class="text-muted">Todo proyecto estudiantil permanece fuera del feed público hasta ser aprobado. "Aprobar y Validar" asigna el sello docente; "Solicitar ajustes" envía la observación al autor por Chat Interno.</p>
          </div>
        </div>
      </section>

      <section aria-label="Cola de proyectos pendientes de validación">
        <div class="section-head" style="margin-bottom:10px;">
          <h2 class="h3">Pendientes de Validación (${pendingQueue.length})</h2>
        </div>

        ${
          pendingQueue.length === 0
            ? UDI.ui.renderEmptyState({
                title: 'Cola de curaduría al día',
                description: 'No hay proyectos pendientes de validación docente en este momento.'
              })
            : `<div class="grid-1">
                ${pendingQueue.map((proj) => {
                  const author = UDI.ui.findUser(state, proj.authorId);
                  const subj = proj.subjectId ? UDI.mockData.findSubjectById(proj.subjectId) : null;
                  return `
                    <article class="card">
                      <div class="project-thumb" style="max-height:220px;">
                        ${UDI.artwork.renderProjectArtwork(proj)}
                      </div>

                      <div class="project-meta-row">
                        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                          <span class="badge badge-slate">${e(proj.discipline)}</span>
                          ${subj ? `<span class="badge badge-dark">${e(subj.code)} • ${subj.semester}.º Sem.</span>` : ''}
                        </div>
                        ${UDI.ui.moderationBadge(proj.moderationStatus, proj.validatedByName)}
                      </div>

                      <div>
                        <h3 class="h3">${e(proj.title)}</h3>
                        <div class="text-xs" style="margin-top:3px;font-weight:700;">
                          Autor: ${e(author.name)} (${e(author.assignedRole || author.role)}) • ${e(proj.semester)}
                        </div>
                      </div>

                      <p style="font-size:0.9375rem;">${e(proj.description)}</p>

                      ${
                        proj.pdfAttachment
                          ? `<div class="card-muted" style="padding:8px 12px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                              <span class="text-xs"><strong>PDF adjunto:</strong> ${e(proj.pdfAttachment.name)} (${e(UDI.validators.formatBytes(proj.pdfAttachment.size))})</span>
                              <button type="button" class="btn btn-sm btn-secondary" data-action="open-project" data-id="${e(proj.id)}">Abrir ficha y PDF</button>
                            </div>`
                          : ''
                      }

                      ${
                        proj.moderationNote
                          ? `<div class="card-muted" style="padding:8px 12px;">
                              <div class="text-xs" style="font-weight:800;">ÚLTIMA OBSERVACIÓN</div>
                              <div style="font-size:0.875rem;">${e(proj.moderationNote)}</div>
                            </div>`
                          : ''
                      }

                      <div class="card-actions-bar" style="flex-wrap:wrap;">
                        <button type="button" class="btn btn-sm btn-secondary" data-action="open-project" data-id="${e(proj.id)}">
                          Vista previa
                        </button>
                        <div class="action-cluster" style="flex-wrap:wrap;">
                          <button
                            type="button"
                            class="btn btn-sm btn-dark"
                            data-action="open-request-adjustments"
                            data-id="${e(proj.id)}"
                          >
                            Solicitar ajustes
                          </button>
                          <button
                            type="button"
                            class="btn btn-sm btn-primary"
                            data-action="docente-project-decision"
                            data-id="${e(proj.id)}"
                            data-decision="Aprobado"
                          >
                            Aprobar y Validar ✓
                          </button>
                        </div>
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>`
        }
      </section>

      <section aria-label="Proyectos ya validados">
        <div class="section-head" style="margin-bottom:10px;">
          <h2 class="h3">Proyectos Validados en Feed Público (${approvedList.length})</h2>
        </div>

        <div class="grid-1" style="gap:10px;">
          ${approvedList.map((p) => {
            const author = UDI.ui.findUser(state, p.authorId);
            return `
              <article class="card" style="padding:12px 14px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                  <div style="min-width:0;">
                    <div style="font-weight:800;font-size:0.9375rem;">${e(p.title)}</div>
                    <div class="text-xs">${e(author.name)} • ${e(p.discipline)}</div>
                  </div>
                  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                    ${UDI.ui.moderationBadge(p.moderationStatus, p.validatedByName)}
                    <button type="button" class="btn btn-sm btn-secondary" data-action="open-project" data-id="${e(p.id)}">Ver</button>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views.curaduria = renderCurationView;
})(window);
