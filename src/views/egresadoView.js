/* ==========================================================================
   UDI Creativa — Vista Dedicada: PORTAL EGRESADO (Independiente de Inicio y Docente)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function renderEgresadoView(state) {
    const e = UDI.validators.escapeHtml;
    const activeUser = UDI.ui.getActiveUser(state);

    if (!activeUser || activeUser.role !== 'Egresado') {
      return UDI.ui.renderEmptyState({
        title: 'Apartado exclusivo para Egresados UDI',
        description: 'Inicia sesión con una cuenta de Egresado para gestionar tu portafolio profesional, convocatorias directas y postulaciones como expositor o mentor.',
        actionHtml: '<button type="button" class="btn btn-primary btn-sm" data-nav="inicio">Volver</button>'
      });
    }

    const myGradWorks = (state.graduatePortfolio || [])
      .filter((w) => w.authorId === activeUser.id)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    const myCalls = (state.calls || []).filter((c) => c.authorId === activeUser.id);
    const myCallIds = myCalls.map((c) => c.id);
    const receivedCallApps = (state.applications || []).filter((a) => myCallIds.includes(a.callId)).length;
    const mySpeakerApps = (state.eventSpeakerApplications || []).filter((s) => s.userId === activeUser.id);

    return `
      <!-- 1. Resumen Profesional del Egresado -->
      <section class="hero-banner" aria-label="Resumen profesional de Egresado">
        <span class="hero-pill">PORTAL EGRESADO UDI • ${e((activeUser.graduationYear || 'EGRESADO').toUpperCase())}</span>
        <h1 class="hero-title">${e(activeUser.name)}</h1>
        <p class="hero-desc">
          ${e(activeUser.specialty || activeUser.semesterOrTitle)} • Cuenta ${e(activeUser.accountStatus || 'Activa')} ✓. Gestiona tu portafolio profesional independiente, publica convocatorias directas y postúlate como expositor o mentor en eventos UDI.
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px;">
          <button type="button" class="btn btn-primary" data-action="open-graduate-work">
            + Agregar proyecto profesional
          </button>
          <button type="button" class="btn btn-secondary" data-action="open-publish-call">
            + Publicar convocatoria directa
          </button>
        </div>
      </section>

      <!-- Métricas Profesionales -->
      <section class="grid-compact-2" aria-label="Métricas profesionales del egresado">
        <div class="card" style="padding:12px;">
          <div class="text-xs">Promoción y Estado</div>
          <div style="font-weight:800;font-size:0.95rem;">${e(activeUser.graduationYear || 'Egresado UDI')}</div>
          <span class="badge badge-success" style="align-self:flex-start;">Cuenta ${e(activeUser.accountStatus || 'Activa')}</span>
        </div>
        <div class="card" style="padding:12px;">
          <div class="text-xs">Convocatorias Publicadas</div>
          <div style="font-weight:800;font-size:1.25rem;">${myCalls.length}</div>
          <div class="text-xs">${receivedCallApps} postulación(es) recibidas</div>
        </div>
        <div class="card" style="padding:12px;">
          <div class="text-xs">Eventos / Mentoría</div>
          <div style="font-weight:800;font-size:1.25rem;">${mySpeakerApps.length}</div>
          <div class="text-xs">Solicitudes enviadas</div>
        </div>
      </section>

      <!-- 2. Portafolio Profesional Independiente -->
      <section class="card" aria-label="Gestor de Portafolio Profesional">
        <div class="section-head">
          <div>
            <h2 class="h2">Mi Portafolio Profesional (${myGradWorks.length})</h2>
            <p class="text-xs">Publicación directa e independiente de la cola de aula estudiantil (edición y orden).</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-action="open-graduate-work">
            + Nuevo trabajo
          </button>
        </div>

        ${
          myGradWorks.length === 0
            ? UDI.ui.renderEmptyState({
                title: 'Tu portafolio profesional está vacío',
                description: 'Agrega proyectos comerciales, freelance o dirección de arte con enlaces externos y ficha técnica.',
                actionHtml: '<button type="button" class="btn btn-primary btn-sm" data-action="open-graduate-work">Agregar primer proyecto</button>'
              })
            : `<div class="grid-1">
                ${myGradWorks.map((w, idx) => `
                  <article class="card-muted" style="display:flex;flex-direction:column;gap:10px;">
                    <div class="project-meta-row">
                      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                        <span class="badge badge-dark">#${idx + 1} • ${e(w.discipline)}</span>
                        <span class="badge badge-slate">${e(w.year)}</span>
                      </div>
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button
                          type="button"
                          class="btn btn-sm btn-secondary"
                          data-action="move-graduate-work"
                          data-id="${e(w.id)}"
                          data-dir="up"
                          ${idx === 0 ? 'disabled' : ''}
                          aria-label="Subir orden de ${e(w.title)}"
                        >↑</button>
                        <button
                          type="button"
                          class="btn btn-sm btn-secondary"
                          data-action="move-graduate-work"
                          data-id="${e(w.id)}"
                          data-dir="down"
                          ${idx === myGradWorks.length - 1 ? 'disabled' : ''}
                          aria-label="Bajar orden de ${e(w.title)}"
                        >↓</button>
                        <button
                          type="button"
                          class="btn btn-sm btn-secondary"
                          data-action="open-graduate-work"
                          data-id="${e(w.id)}"
                        >Editar</button>
                        <button
                          type="button"
                          class="btn btn-sm btn-danger-outline"
                          data-action="delete-graduate-work"
                          data-id="${e(w.id)}"
                        >Eliminar</button>
                      </div>
                    </div>

                    <div class="project-thumb" style="max-height:190px;">
                      ${UDI.artwork.renderProjectArtwork({ title: w.title, discipline: w.discipline, artworkKey: w.artworkKey || 'custom_canvas' })}
                    </div>

                    <div>
                      <h3 class="h3">${e(w.title)}</h3>
                      <div class="text-xs" style="margin-top:2px;font-weight:700;">${e(w.clientOrContext)} • Herramientas: ${e((w.tools || []).join(', '))}</div>
                    </div>

                    <p style="font-size:0.875rem;">${e(w.description)}</p>

                    ${
                      w.externalUrl
                        ? `<div><a href="${e(w.externalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">Ver caso completo ↗</a></div>`
                        : ''
                    }
                  </article>
                `).join('')}
              </div>`
        }
      </section>

      <!-- 3. Convocatorias Directas Publicadas como Egresado -->
      <section class="card" aria-label="Convocatorias directas del egresado">
        <div class="section-head">
          <div>
            <h2 class="h2">Mis Convocatorias Directas (${myCalls.length})</h2>
            <p class="text-xs">Publicación inmediata de empleo, freelance, pasantías o concursos con sello <strong>Egresado</strong>.</p>
          </div>
          <button type="button" class="btn btn-dark btn-sm" data-action="open-publish-call">
            + Publicar convocatoria
          </button>
        </div>

        ${
          myCalls.length === 0
            ? '<p class="text-muted">Aún no publicaste convocatorias directas. Usa "+ Publicar convocatoria" para conectar con estudiantes UDI.</p>'
            : `<div class="grid-1" style="gap:10px;">
                ${myCalls.map((c) => `
                  <div class="card-muted">
                    <div class="project-meta-row" style="margin-bottom:4px;">
                      <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <span class="badge badge-red">${e(c.type)}</span>
                        <span class="badge badge-dark">Publicada por Egresado</span>
                      </div>
                      <span class="text-xs">Cierre: ${e(UDI.validators.formatDateEs(c.deadline))}</span>
                    </div>
                    <div style="font-weight:800;">${e(c.title)}</div>
                    <div class="text-xs">${e(c.organization)} • ${e(c.modality)} • ${e(c.compensation)}</div>
                  </div>
                `).join('')}
              </div>`
        }
      </section>

      <!-- 4. Postulación a Eventos Institucionales (Expositor / Mentor) -->
      <section class="card" aria-label="Postulación a eventos como expositor o mentor">
        <div class="section-head">
          <div>
            <h2 class="h2">Expositor o Mentor en Eventos UDI</h2>
            <p class="text-xs">Postúlate para compartir tu experiencia profesional en los eventos creados por docentes.</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-action="open-apply-speaker">
            + Postularme a un evento
          </button>
        </div>

        ${
          mySpeakerApps.length === 0
            ? '<p class="text-muted">Todavía no enviaste solicitudes como expositor o mentor.</p>'
            : `<div class="grid-1" style="gap:10px;">
                ${mySpeakerApps.map((app) => {
                  const ev = (state.events || []).find((x) => x.id === app.eventId);
                  return `
                    <div class="card-muted">
                      <div class="project-meta-row" style="margin-bottom:4px;">
                        <span class="badge badge-dark">${e(app.roleType)}</span>
                        <span class="badge badge-success">${e(app.status)} ✓</span>
                      </div>
                      <div style="font-weight:800;">${e(ev ? ev.title : 'Evento UDI')}</div>
                      <div class="text-xs" style="margin-top:2px;">Tema: <strong>${e(app.topic)}</strong></div>
                      <p style="font-size:0.875rem;margin-top:4px;">${e(app.notes)}</p>
                    </div>
                  `;
                }).join('')}
              </div>`
        }
      </section>
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views['portal-egresado'] = renderEgresadoView;
})(window);
