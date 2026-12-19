/* ==========================================================================
   UDI Creativa — Vista Dedicada: PANEL DOCENTE (Inicio Exclusivo del Docente)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function renderDocentePanelView(state) {
    const e = UDI.validators.escapeHtml;
    const activeUser = UDI.ui.getActiveUser(state);
    const isTeacher = UDI.ui.isDocenteVerified(state);

    if (!isTeacher) {
      return UDI.ui.renderEmptyState({
        title: 'Panel exclusivo para Rol Docente',
        description: 'Inicia sesión con una cuenta Docente y el código institucional UDI para acceder a este panel.',
        actionHtml: '<button type="button" class="btn btn-primary btn-sm" data-action="logout-session">Ir al acceso institucional</button>'
      });
    }

    const pendingProjects = state.projects.filter((p) => !UDI.ui.isProjectApproved(p));
    const validatedByMe = state.projects.filter((p) => p.validatedById === activeUser.id).length;
    const pendingReports = state.reports.filter((r) => r.status === 'En revisión').length;
    const myResources = state.resources.filter((r) => r.authorId === activeUser.id).length;
    const subjectIds = Array.isArray(activeUser.teachingSubjectIds) ? activeUser.teachingSubjectIds : [];
    const subjects = subjectIds
      .map((sid) => UDI.mockData.findSubjectById(sid))
      .filter(Boolean)
      .sort((a, b) => a.semester - b.semester);

    return `
      <!-- Hero Banner Docente -->
      <section class="hero-banner" aria-label="Panel Académico Docente UDI">
        <span class="hero-pill">PANEL DOCENTE • CÓDIGO INSTITUCIONAL VALIDADO ✓</span>
        <h1 class="hero-title">Bienvenida/o, ${e(activeUser.name)}</h1>
        <p class="hero-desc">
          ${e(activeUser.specialty || 'Docente de Diseño Gráfico UDI')}. Desde aquí gestionas tus asignaturas (1.º–8.º semestre), curaduría de proyectos, eventos académicos, recursos PDF y moderación ética.
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px;">
          <button type="button" class="btn btn-primary" data-nav="curaduria">
            Ir a Curaduría (${pendingProjects.length})
          </button>
          <button type="button" class="btn btn-secondary" data-action="open-create-event">
            + Crear evento académico
          </button>
        </div>
      </section>

      <!-- Métricas y Accesos Rápidos -->
      <section aria-label="Resumen operativo docente">
        <div class="section-head" style="margin-bottom:10px;">
          <div>
            <h2 class="h3">Resumen de Gestión Docente</h2>
            <span class="text-xs">Toca cualquier módulo para abrir su vista dedicada</span>
          </div>
        </div>

        <div class="grid-compact-2">
          <button type="button" class="discipline-tile" data-nav="curaduria">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">Por validar</div>
              <div class="text-xs">${pendingProjects.length} proyecto(s)</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">→</span>
          </button>

          <button type="button" class="discipline-tile" data-action="open-docente-reports">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">Reportes activos</div>
              <div class="text-xs">${pendingReports} en revisión</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">→</span>
          </button>

          <button type="button" class="discipline-tile" data-nav="recursos">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">Mis recursos</div>
              <div class="text-xs">${myResources} PDF(s)</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">→</span>
          </button>

          <button type="button" class="discipline-tile" data-nav="eventos">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">Eventos UDI</div>
              <div class="text-xs">${state.events.length} en agenda</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">→</span>
          </button>

          <button type="button" class="discipline-tile" data-nav="convocatorias">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">Convocatorias</div>
              <div class="text-xs">${state.calls.length} activas</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">→</span>
          </button>

          <div class="discipline-tile" style="cursor:default;">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">Validados</div>
              <div class="text-xs">${validatedByMe} sello(s) emitidos</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">✓</span>
          </div>
        </div>
      </section>

      <!-- Acciones Rápidas de Cátedra -->
      <section class="card" aria-label="Acciones rápidas de cátedra">
        <h2 class="h3">Acciones Rápidas Académicas</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" data-action="open-publish-resource">
            + Subir Recurso PDF
          </button>
          <button type="button" class="btn btn-dark btn-sm" data-action="open-create-event">
            + Crear evento académico
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-action="open-publish-call">
            + Publicar Convocatoria
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-action="open-docente-reports">
            Moderación de Reportes (${pendingReports})
          </button>
        </div>
      </section>

      <!-- Asignaturas Impartidas (Catálogo 1.º al 8.º Semestre) -->
      <section class="card" aria-label="Asignaturas asignadas por semestre">
        <div class="section-head">
          <div>
            <h2 class="h3">Asignaturas Impartidas (${subjects.length})</h2>
            <p class="text-xs">Catálogo oficial de Diseño Gráfico UDI del 1.º al 8.º semestre</p>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" data-action="open-edit-docente-subjects">
            Editar materias
          </button>
        </div>

        ${
          subjects.length === 0
            ? '<p class="text-muted">Aún no tienes asignaturas seleccionadas. Pulsa "Editar materias" para asignar tus cátedras.</p>'
            : `<div class="grid-2" style="gap:10px;">
                ${subjects.map((sub) => `
                  <div class="card-muted" style="padding:10px 12px;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                      <span class="badge badge-dark">${e(sub.code)}</span>
                      <span class="badge badge-info">${sub.semester}.º Semestre</span>
                    </div>
                    <div style="font-weight:700;font-size:0.875rem;margin-top:6px;">${e(sub.name)}</div>
                    <div class="text-xs">${e(sub.area)}</div>
                  </div>
                `).join('')}
              </div>`
        }
      </section>
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views['panel-docente'] = renderDocentePanelView;
})(window);
