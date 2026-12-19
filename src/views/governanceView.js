/* ==========================================================================
   UDI Creativa — Módulo 8: REGLAS INSTITUCIONALES, CURADURÍA Y PANEL DOCENTE
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function renderGovernanceView(state) {
    const e = UDI.validators.escapeHtml;
    const activeUser = UDI.ui.getActiveUser(state);
    const isTeacher = UDI.ui.isDocenteVerified(state);
    const pendingReports = state.reports.filter((r) => r.status === 'En revisión').length;
    const pendingProjects = state.projects.filter((p) => !UDI.ui.isProjectApproved(p));
    const myReports = state.reports.filter((r) => r.reporterId === activeUser.id);
    const myNotices = (state.userNotifications || []).filter((n) => n.userId === activeUser.id);
    const unreadNotices = myNotices.filter((n) => !n.read).length;

    return `
      <section class="card" aria-label="Gobernanza y Normativa UDI">
        <div class="section-head">
          <div>
            <span class="badge badge-red-soft">Gobernanza Académica UDI</span>
            <h1 class="h2" style="margin-top:6px;">${isTeacher ? 'Panel Docente, Curaduría y Normas' : 'Reglas Institucionales y Revisión Docente'}</h1>
            <p class="text-muted">Normativa de conducta, política antiplagio, avisos académicos y curaduría docente.</p>
          </div>
        </div>

        <div class="tabs-bar" role="tablist" aria-label="Secciones de normativa y moderación">
          <button
            type="button"
            role="tab"
            aria-selected="${state.governanceTab === 'normas' ? 'true' : 'false'}"
            class="tab-btn ${state.governanceTab === 'normas' ? 'active' : ''}"
            data-action="set-gov-tab"
            data-value="normas"
          >Normativa y Antiplagio</button>
          <button
            type="button"
            role="tab"
            aria-selected="${state.governanceTab === 'mis-reportes' ? 'true' : 'false'}"
            class="tab-btn ${state.governanceTab === 'mis-reportes' ? 'active' : ''}"
            data-action="set-gov-tab"
            data-value="mis-reportes"
          >Reportes y Avisos (${myReports.length + unreadNotices})</button>
          <button
            type="button"
            role="tab"
            aria-selected="${state.governanceTab === 'docente' ? 'true' : 'false'}"
            class="tab-btn ${state.governanceTab === 'docente' ? 'active' : ''}"
            data-action="set-gov-tab"
            data-value="docente"
          >Moderación Docente (${pendingReports} rep.)</button>
        </div>
      </section>

      ${
        state.governanceTab === 'normas'
          ? `
          <section class="grid-1" aria-label="Reglas oficiales de UDI Creativa">
            <article class="card">
              <span class="badge badge-red" style="align-self:flex-start;">1. Conducta y Contenido Apropiado</span>
              <h2 class="h3">Normativa de convivencia y respeto comunitario</h2>
              <p>Todos los estudiantes, egresados, docentes y profesionales de UDI Creativa deben mantener un trato ético y constructivo en comentarios, convocatorias y chat interno.</p>
              <ul style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:0.9375rem;">
                <li><strong>Prohibición de material ofensivo o discriminatorio:</strong> No se permite lenguaje violento, acoso, discriminación ni contenido explícito no autorizado.</li>
                <li><strong>Ocultamiento preventivo sin bloqueo de cuenta:</strong> Si una publicación infringe las normas, se retira del feed público y se notifica el motivo al autor, manteniendo su cuenta institucional activa.</li>
                <li><strong>Uso responsable de archivos PDF:</strong> Todo documento adjunto en portafolios, postulaciones o chat debe ser pertinente a fines académicos o profesionales.</li>
              </ul>
            </article>

            <article class="card">
              <span class="badge badge-dark" style="align-self:flex-start;">2. Política Antiplagio y Curaduría Docente</span>
              <h2 class="h3">Declaración obligatoria de autoría y ajustes por Chat Interno</h2>
              <p>La integridad creativa es un pilar formativo de la Carrera de Diseño Gráfico de la UDI (Santa Cruz - Bolivia).</p>
              <ul style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:0.9375rem;">
                <li><strong>Autoría original obligatoria:</strong> Todo proyecto publicado debe ser creación propia del estudiante, egresado o equipo acreditado.</li>
                <li><strong>Revisión docente y solicitud de ajustes:</strong> Los proyectos en curaduría permanecen fuera del feed público mientras requieran correcciones, las cuales se comunican directamente al autor por Chat Interno.</li>
                <li><strong>Citación de referencias y licencias:</strong> Es obligatorio acreditar fotografías de stock, tipografías y mockups en la ficha técnica y memoria PDF.</li>
              </ul>
            </article>

            <article class="card">
              <span class="badge badge-slate" style="align-self:flex-start;">3. Estados de Revisión y Moderación</span>
              <h2 class="h3">Proceso transparente de evaluación docente</h2>
              <div class="grid-compact-2">
                <div class="card-muted">
                  <span class="badge badge-warning">Pendiente / Ajustes</span>
                  <p class="text-xs" style="margin-top:6px;">Fuera del feed público mientras cátedra revisa o el autor realiza ajustes solicitados.</p>
                </div>
                <div class="card-muted">
                  <span class="badge badge-success">Aprobado ✓</span>
                  <p class="text-xs" style="margin-top:6px;">Autoría verificada; visible en la galería pública de Portafolio.</p>
                </div>
                <div class="card-muted">
                  <span class="badge badge-red-soft">Observado por plagio</span>
                  <p class="text-xs" style="margin-top:6px;">Se solicita corrección de créditos o respaldo de bocetos.</p>
                </div>
                <div class="card-muted">
                  <span class="badge badge-red">Oculto / Retirado</span>
                  <p class="text-xs" style="margin-top:6px;">Retirado del feed público con aviso al estudiante, sin bloquear su cuenta.</p>
                </div>
              </div>
            </article>
          </section>
        `
          : state.governanceTab === 'mis-reportes'
          ? `
          <section aria-label="Avisos de moderación e historial de reportes" class="grid-1">
            ${
              myNotices.length > 0
                ? `<div class="card">
                    <div class="section-head">
                      <h2 class="h3">Avisos Institucionales Recibidos (${myNotices.length})</h2>
                      ${
                        unreadNotices > 0
                          ? `<button type="button" class="btn btn-sm btn-secondary" data-action="mark-notices-read">Marcar leídos</button>`
                          : ''
                      }
                    </div>
                    <div class="grid-1" style="gap:8px;">
                      ${myNotices.map((n) => `
                        <div class="alert-box ${n.type === 'hidden' ? 'alert-danger' : 'alert-warning'}" role="status">
                          <div style="width:100%;">
                            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                              <strong>${e(n.title)}</strong>
                              <span class="text-xs">${e(n.createdAt)}</span>
                            </div>
                            <p style="margin-top:4px;font-size:0.875rem;">${e(n.message)}</p>
                            <div class="text-xs" style="margin-top:4px;font-weight:700;">Estado de tu cuenta: Activa (sin bloqueo ni suspensión).</div>
                          </div>
                        </div>
                      `).join('')}
                    </div>
                  </div>`
                : ''
            }

            ${
              myReports.length === 0
                ? UDI.ui.renderEmptyState({
                    title: 'No has enviado reportes',
                    description: 'Si detectas un posible plagio, spam o contenido inapropiado en proyectos, convocatorias o chat, utiliza el botón Reportar.'
                  })
                : `<div class="grid-1">
                    ${myReports.map((rep) => `
                      <article class="card">
                        <div class="project-meta-row">
                          <span class="badge badge-slate">${e(rep.targetType)}</span>
                          ${UDI.ui.moderationBadge(rep.status)}
                        </div>
                        <h2 class="h3">${e(rep.targetTitle)}</h2>
                        <div class="text-xs">Motivo: <strong>${e(rep.reason)}</strong> • Enviado: ${e(rep.createdAt)}</div>
                        <p style="font-size:0.875rem;">${e(rep.details)}</p>
                        ${
                          rep.moderatorNote
                            ? `<div class="card-muted" style="padding:10px 12px;">
                                <div class="text-xs" style="font-weight:800;">OBSERVACIÓN DOCENTE</div>
                                <div style="font-size:0.875rem;">${e(rep.moderatorNote)}</div>
                              </div>`
                            : ''
                        }
                      </article>
                    `).join('')}
                  </div>`
            }
          </section>
        `
          : `
          <section aria-label="Panel de revisión para Docente o Moderador Institucional">
            ${
              !isTeacher
                ? `
                  <div class="card">
                    <div class="alert-box alert-warning" role="alert">
                      <div>
                        <strong>Acceso restringido a Rol Docente con código institucional</strong>
                        <p style="margin-top:4px;">Tu cuenta activa (<strong>${e(activeUser.name)} — ${e(activeUser.role)}</strong>) no tiene privilegios docentes asignados. Para acceder al Panel Docente, cierra sesión e ingresa con una cuenta Docente y el código institucional UDI.</p>
                      </div>
                    </div>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
                      <button type="button" class="btn btn-primary" data-action="logout-session">
                        Cerrar sesión para ingresar como Docente
                      </button>
                      <button type="button" class="btn btn-secondary" data-action="set-gov-tab" data-value="normas">
                        Volver a Normativa
                      </button>
                    </div>
                  </div>
                `
                : `
                  <div class="alert-box alert-info" style="margin-bottom:14px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;flex-wrap:wrap;">
                      <span><strong>Moderación Docente (${e(activeUser.name)}):</strong> Todos los docentes tienen iguales permisos. Ocultar una publicación la retira del feed y notifica al estudiante sin bloquear su cuenta.</span>
                      <button type="button" class="btn btn-sm btn-dark" data-nav="curaduria">Ir a Curaduría (${pendingProjects.length})</button>
                    </div>
                  </div>

                  <!-- 2. Bandeja de Reportes Comunitarios -->
                  <h2 class="h3" style="margin-bottom:10px;">Moderación de Reportes (${state.reports.length})</h2>
                  ${
                    state.reports.length === 0
                      ? UDI.ui.renderEmptyState({
                          title: 'Sin reportes pendientes',
                          description: 'Todos los casos de moderación de la comunidad han sido atendidos.'
                        })
                      : `<div class="grid-1">
                          ${state.reports.map((rep) => {
                            const reporter = UDI.ui.findUser(state, rep.reporterId);
                            const owner = rep.targetOwnerId ? UDI.ui.findUser(state, rep.targetOwnerId) : null;
                            return `
                              <article class="card">
                                <div class="project-meta-row">
                                  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                                    <span class="badge badge-dark">${e(rep.targetType)}</span>
                                    <span class="badge badge-red-soft">${e(rep.reason)}</span>
                                  </div>
                                  ${UDI.ui.moderationBadge(rep.status)}
                                </div>

                                <div>
                                  <h3 class="h3">${e(rep.targetTitle)}</h3>
                                  <div class="text-xs" style="margin-top:3px;">
                                    Reportado por ${e(reporter.name)} (${e(reporter.assignedRole || reporter.role)}) • ${e(rep.createdAt)}
                                    ${owner ? ` • Autor afectado: <strong>${e(owner.name)}</strong> (cuenta ${e(owner.accountStatus || 'Activa')})` : ''}
                                  </div>
                                </div>

                                <div class="card-muted" style="padding:10px 12px;">
                                  <div class="text-xs" style="font-weight:800;">DETALLE DEL REPORTE</div>
                                  <p style="font-size:0.875rem;margin-top:2px;">${e(rep.details)}</p>
                                </div>

                                <form data-form="moderate-report" data-id="${e(rep.id)}" style="display:flex;flex-direction:column;gap:10px;">
                                  <div class="field-group">
                                    <label for="mod-status-${e(rep.id)}" class="field-label">Estado de revisión</label>
                                    <select id="mod-status-${e(rep.id)}" name="status" class="select">
                                      ${UDI.mockData.MODERATION_STATES.map((st) => `
                                        <option value="${e(st)}" ${rep.status === st ? 'selected' : ''}>${e(st)}</option>
                                      `).join('')}
                                    </select>
                                  </div>

                                  <div class="field-group">
                                    <label for="mod-note-${e(rep.id)}" class="field-label">Motivo / observación para el estudiante (sin bloqueo de cuenta)</label>
                                    <textarea id="mod-note-${e(rep.id)}" name="moderatorNote" class="textarea" style="min-height:74px;" placeholder="Explica el motivo del retiro del feed o los ajustes requeridos...">${e(rep.moderatorNote || '')}</textarea>
                                  </div>

                                  <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
                                    <button type="button" class="btn btn-danger-outline btn-sm" data-action="hide-and-notify-report" data-id="${e(rep.id)}">
                                      Ocultar publicación y notificar
                                    </button>
                                    <button type="submit" class="btn btn-primary btn-sm">Guardar resolución</button>
                                  </div>
                                </form>
                              </article>
                            `;
                          }).join('')}
                        </div>`
                  }
                `
            }
          </section>
        `
      }
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views.normas = renderGovernanceView;
})(window);
