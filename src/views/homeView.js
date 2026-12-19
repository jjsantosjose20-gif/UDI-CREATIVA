/* ==========================================================================
   UDI Creativa — Módulo 1: INICIO (Hub Curado y Accesos Directos por Apartado)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function renderHomeView(state) {
    const e = UDI.validators.escapeHtml;
    const activeUser = UDI.ui.getActiveUser(state);
    const isDocente = UDI.ui.isDocenteVerified(state);

    const approvedProjects = state.projects.filter((p) => UDI.ui.isProjectApproved(p));
    const pendingProjectsCount = state.projects.filter((p) => p.moderationStatus === 'En revisión').length;
    const pendingReportsCount = state.reports.filter((r) => r.status === 'En revisión').length;
    const unreadChats = UDI.ui.getUserChats(state, activeUser.id).reduce((acc, c) => {
      return acc + ((c.unreadBy && c.unreadBy[activeUser.id]) || 0);
    }, 0);
    const unreadNotices = (state.userNotifications || []).filter(
      (n) => n.userId === activeUser.id && !n.read
    );

    const disciplineCounts = {};
    UDI.mockData.DISCIPLINES.forEach((d) => {
      disciplineCounts[d] = approvedProjects.filter((p) => p.discipline === d).length;
    });

    const featuredPreview = approvedProjects.slice(0, 2);

    const roleHint =
      activeUser.role === 'Docente'
        ? 'Acceso Docente verificado: aprueba proyectos en Normas → Panel Docente, sube recursos PDF y publica convocatorias.'
        : activeUser.role === 'Egresado'
        ? 'Acceso Egresado UDI: publica convocatorias laborales, comparte tu portafolio profesional y postula a concursos.'
        : 'Acceso Estudiante UDI: publica proyectos para revisión docente, postula a pasantías con PDF y descarga guías oficiales.';

    return `
      <!-- Hero Banner Institucional UDI (Resumen + Acceso Directo) -->
      <section class="hero-banner" aria-label="Resumen institucional UDI Creativa">
        <span class="hero-pill">SEMANA DEL DISEÑO UDI • SANTA CRUZ</span>
        <h1 class="hero-title">Hola, ${e(activeUser.name)}</h1>
        <p class="hero-desc">${e(roleHint)}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:4px;">
          <button type="button" class="btn btn-primary" data-nav="portafolio">
            Ir al Portafolio
          </button>
          <button type="button" class="btn btn-secondary" data-nav="eventos">
            Agenda de Eventos
          </button>
        </div>
      </section>

      ${
        unreadNotices.length > 0
          ? `<section class="alert-box alert-warning" role="status" aria-label="Avisos recientes de moderación">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;flex-wrap:wrap;">
                <div>
                  <strong>Tienes ${unreadNotices.length} aviso(s) de curaduría o moderación:</strong>
                  <div style="font-size:0.875rem;margin-top:2px;">${e(unreadNotices[0].title)}</div>
                </div>
                <button type="button" class="btn btn-sm btn-dark" data-nav="perfil">Revisar aviso</button>
              </div>
            </section>`
          : ''
      }

      <!-- Accesos Directos a los Apartados Dedicados (Sin duplicar vistas) -->
      <section aria-label="Accesos rápidos a apartados">
        <div class="section-head" style="margin-bottom:10px;">
          <div class="section-title-group">
            <h2 class="h3">Accesos por Apartado</h2>
            <span class="text-xs">Cada botón abre su módulo dedicado</span>
          </div>
        </div>

        <div class="grid-compact-2">
          <button type="button" class="discipline-tile" data-nav="portafolio">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">Portafolio</div>
              <div class="text-xs">${approvedProjects.length} aprobados</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">→</span>
          </button>

          <button type="button" class="discipline-tile" data-nav="convocatorias">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">Convocatorias</div>
              <div class="text-xs">${state.calls.length} vigentes</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">→</span>
          </button>

          <button type="button" class="discipline-tile" data-nav="eventos">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">Eventos UDI</div>
              <div class="text-xs">${state.events.length} actividades</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">→</span>
          </button>

          <button type="button" class="discipline-tile" data-nav="recursos">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">Recursos PDF</div>
              <div class="text-xs">${state.resources.length} guías docentes</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">→</span>
          </button>

          <button type="button" class="discipline-tile" data-nav="chat">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">Chat Interno</div>
              <div class="text-xs">${unreadChats > 0 ? unreadChats + ' sin leer' : 'Mensajería UDI'}</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">→</span>
          </button>

          <button type="button" class="discipline-tile" data-nav="normas">
            <div style="min-width:0;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-charcoal);">${isDocente ? 'Panel Docente' : 'Normas UDI'}</div>
              <div class="text-xs">${isDocente ? (pendingProjectsCount + pendingReportsCount) + ' pendientes' : 'Ética y antiplagio'}</div>
            </div>
            <span class="discipline-icon" aria-hidden="true">→</span>
          </button>
        </div>
      </section>

      <!-- Especialidades que abren el Portafolio filtrado -->
      <section aria-label="Explorar disciplinas en Portafolio">
        <div class="section-head" style="margin-bottom:10px;">
          <div class="section-title-group">
            <h2 class="h3">Disciplinas de Diseño Gráfico</h2>
            <span class="text-xs">Abre el Portafolio filtrado por especialidad</span>
          </div>
          <button type="button" class="btn btn-sm btn-ghost" data-nav="portafolio">Ver todo →</button>
        </div>

        <div class="chips-row" role="group" aria-label="Abrir portafolio por disciplina">
          ${UDI.mockData.DISCIPLINES.map((disc) => {
            const count = disciplineCounts[disc] || 0;
            return `
              <button
                type="button"
                class="chip"
                data-action="open-portfolio-discipline"
                data-value="${e(disc)}"
              >${e(disc)} (${count})</button>
            `;
          }).join('')}
        </div>
      </section>

      <!-- Avisos y Noticias Oficiales de la UDI -->
      <section aria-label="Avisos y noticias de la UDI">
        <div class="section-head" style="margin-bottom:10px;">
          <div class="section-title-group">
            <h2 class="h3">Avisos y Noticias UDI</h2>
            <span class="text-xs">Comunicados de Dirección de Carrera y Docentes</span>
          </div>
          <button type="button" class="btn btn-sm btn-secondary" data-nav="normas">Ver normativa</button>
        </div>

        <div class="h-scroll">
          ${state.notices.map((n) => `
            <article class="notice-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <span class="badge badge-red-soft">${e(n.tag)}</span>
                <span class="text-xs">${e(UDI.validators.formatDateEs(n.date))}</span>
              </div>
              <h3 class="h3" style="font-size:0.95rem;">${e(n.title)}</h3>
              <p class="text-muted" style="font-size:0.8125rem;">${e(n.body)}</p>
            </article>
          `).join('')}
        </div>
      </section>

      <!-- Resumen compacto de Proyectos Destacados (enlaces al apartado Portafolio) -->
      <section aria-label="Vista previa de proyectos destacados">
        <div class="section-head" style="margin-bottom:10px;">
          <div class="section-title-group">
            <h2 class="h2">Proyectos Destacados</h2>
            <span class="text-xs">Selección curada de proyectos aprobados</span>
          </div>
          <button type="button" class="btn btn-sm btn-primary" data-nav="portafolio">Explorar Portafolio</button>
        </div>

        ${
          featuredPreview.length === 0
            ? UDI.ui.renderEmptyState({
                title: 'Aún no hay proyectos aprobados',
                description: 'Los proyectos publicados aparecerán aquí cuando un Docente complete su revisión.',
                actionHtml: '<button type="button" class="btn btn-primary btn-sm" data-nav="portafolio">Ir a Portafolio</button>'
              })
            : `<div class="grid-2">${featuredPreview.map((p) => UDI.ui.renderProjectCard(p, state)).join('')}</div>`
        }
      </section>
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views.inicio = renderHomeView;
})(window);
