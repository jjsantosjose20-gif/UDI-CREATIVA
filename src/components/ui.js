/* ==========================================================================
   UDI Creativa — Componentes UI Reutilizables, Navegación por Rol y Sellos
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function findUser(state, userId) {
    return (state.users || []).find((u) => u.id === userId) || state.users[0];
  }

  function getActiveUser(state) {
    if (!state.session || !state.session.isAuthenticated || !state.session.userId) {
      return null;
    }
    const user = (state.users || []).find((u) => u.id === state.session.userId);
    if (!user) return null;
    return Object.assign({}, user, {
      role: state.session.verifiedRole || user.assignedRole
    });
  }

  function isDocenteVerified(state) {
    const active = getActiveUser(state);
    return !!(
      active &&
      active.role === 'Docente' &&
      state.session &&
      state.session.docenteCodeVerified
    );
  }

  function isEgresado(state) {
    const active = getActiveUser(state);
    return !!(active && active.role === 'Egresado');
  }

  function canPublishCalls(state) {
    const active = getActiveUser(state);
    if (!active) return false;
    if (active.role === 'Egresado') return true;
    return isDocenteVerified(state);
  }

  function canManageResources(state) {
    return isDocenteVerified(state);
  }

  function canCreateEvents(state) {
    return isDocenteVerified(state);
  }

  function getDefaultRouteForRole(role, docenteVerified) {
    if (role === 'Docente' && docenteVerified) return 'panel-docente';
    if (role === 'Egresado') return 'portal-egresado';
    return 'inicio';
  }

  function getBottomNavItems(state) {
    const active = getActiveUser(state);
    if (!active) return [];

    if (active.role === 'Docente' && isDocenteVerified(state)) {
      const pendingCuration = (state.projects || []).filter((p) => !isProjectApproved(p)).length;
      return [
        { route: 'panel-docente', label: 'Panel Docente', icon: 'shield' },
        { route: 'curaduria', label: 'Curaduría', icon: 'checkSquare', badge: pendingCuration },
        { route: 'convocatorias', label: 'Convocatorias', icon: 'briefcase' },
        { route: 'eventos', label: 'Eventos', icon: 'calendar' },
        { route: 'recursos', label: 'Recursos', icon: 'book' }
      ];
    }

    if (active.role === 'Egresado') {
      return [
        { route: 'portal-egresado', label: 'Portal Egresado', icon: 'award' },
        { route: 'portafolio', label: 'Portafolio', icon: 'image' },
        { route: 'convocatorias', label: 'Convocatorias', icon: 'briefcase' },
        { route: 'eventos', label: 'Eventos', icon: 'calendar' },
        { route: 'recursos', label: 'Recursos', icon: 'book' }
      ];
    }

    return [
      { route: 'inicio', label: 'Inicio', icon: 'home' },
      { route: 'portafolio', label: 'Portafolio', icon: 'image' },
      { route: 'convocatorias', label: 'Convocatorias', icon: 'briefcase' },
      { route: 'eventos', label: 'Eventos', icon: 'calendar' },
      { route: 'recursos', label: 'Recursos', icon: 'book' }
    ];
  }

  function renderNavIcon(name) {
    switch (name) {
      case 'shield':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 3l7 4v5c0 4.5-3 8.2-7 9-4-.8-7-4.5-7-9V7l7-4z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M9.5 12.5l1.8 1.8 3.5-3.8" />
        </svg>`;
      case 'checkSquare':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M8.5 12.5l2.3 2.3 4.8-5" />
        </svg>`;
      case 'award':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="12" cy="9" r="5.5" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 14l-1.5 7 4.5-2.5L16.5 21 15 14" />
        </svg>`;
      case 'image':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="2.5" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 15l5-4.5 4.5 4 3-2.5L21 16" />
          <circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" />
        </svg>`;
      case 'briefcase':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <path stroke-linecap="round" d="M3 12h18" />
        </svg>`;
      case 'calendar':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path stroke-linecap="round" d="M16 3v4M8 3v4M3 10h18" />
        </svg>`;
      case 'book':
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13z" />
          <path stroke-linecap="round" d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20" />
        </svg>`;
      default:
        return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z" />
        </svg>`;
    }
  }

  function roleBadgeClass(role) {
    if (role === 'Docente') return 'badge-red';
    if (role === 'Egresado') return 'badge-dark';
    return 'badge-slate';
  }

  function isProjectApproved(project) {
    return (
      project.moderationStatus === 'Aprobado' ||
      project.moderationStatus === 'Resuelto / Sin falta'
    );
  }

  function moderationBadge(status, validatedByName) {
    const e = UDI.validators.escapeHtml;
    if (status === 'En revisión') {
      return '<span class="badge badge-warning">Pendiente de validación docente</span>';
    }
    if (status === 'Requiere ajustes') {
      return '<span class="badge badge-warning">Requiere ajustes</span>';
    }
    if (status === 'Observado por plagio') {
      return '<span class="badge badge-red-soft">Observado por plagio</span>';
    }
    if (status === 'Oculto/Retirado por infracción') {
      return '<span class="badge badge-red">Oculto / Retirado</span>';
    }
    return `<span class="badge badge-success">${validatedByName ? 'Validado por Docente • ' + e(validatedByName) : 'Validado por Docente ✓'}</span>`;
  }

  function isVisibleToUser(item, state) {
    const activeUser = getActiveUser(state);
    if (item.moderationStatus !== 'Oculto/Retirado por infracción') return true;
    if (!activeUser) return false;
    return isDocenteVerified(state) || item.authorId === activeUser.id;
  }

  function getUserChats(state, userId) {
    return (state.chats || []).filter(
      (c) => Array.isArray(c.members) && c.members.includes(userId)
    );
  }

  function getChatPartner(state, chat, currentUserId) {
    const partnerId = (chat.members || []).find((m) => m !== currentUserId) || currentUserId;
    return findUser(state, partnerId);
  }

  function renderEmptyState(opts) {
    const e = UDI.validators.escapeHtml;
    return `
      <div class="empty-state" role="status">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#2B343D" stroke-width="1.8" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path stroke-linecap="round" d="M20 20l-3.5-3.5" />
        </svg>
        <h3 class="h3">${e(opts.title || 'Sin resultados disponibles')}</h3>
        <p class="text-muted" style="max-width:44ch;">${e(opts.description || 'Prueba ajustando los filtros de búsqueda para descubrir más contenido en UDI Creativa.')}</p>
        ${opts.actionHtml || ''}
      </div>
    `;
  }

  function renderSkeletonCards(count) {
    let html = '<div class="grid-2" aria-busy="true" aria-label="Cargando contenido">';
    for (let i = 0; i < (count || 2); i++) {
      html += `
        <div class="card">
          <div class="skeleton" style="height:170px;"></div>
          <div class="skeleton" style="height:22px;width:78%;"></div>
          <div class="skeleton" style="height:16px;width:52%;"></div>
        </div>
      `;
    }
    html += '</div>';
    return html;
  }

  function renderPdfUploaderWidget(opts) {
    const e = UDI.validators.escapeHtml;
    const inputId = e(opts.inputId || 'pdf-file-input');
    const context = e(opts.context || 'generic');
    const pdf = opts.pdf || null;
    const errorMsg = opts.error || '';
    const label = e(opts.label || 'Adjuntar archivo PDF (máx. 10 MB)');

    return `
      <div class="field-group">
        <span class="field-label">${label}${opts.required ? ' <span class="req" aria-hidden="true">*</span>' : ''}</span>
        <div class="pdf-dropzone">
          ${
            pdf
              ? `
                <div class="pdf-chip">
                  <div class="pdf-chip-info">
                    <div class="pdf-icon-box" aria-hidden="true">PDF</div>
                    <div style="min-width:0;">
                      <div class="pdf-name" title="${e(pdf.name)}">${e(pdf.name)}</div>
                      <div class="text-xs">${e(UDI.validators.formatBytes(pdf.size))} • PDF verificado</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="btn btn-sm btn-secondary"
                    data-action="remove-pdf"
                    data-context="${context}"
                    aria-label="Quitar archivo PDF adjunto ${e(pdf.name)}"
                  >Quitar</button>
                </div>
              `
              : `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;flex-wrap:wrap;">
                  <div>
                    <div style="font-weight:700;font-size:0.875rem;color:var(--udi-charcoal);">Selecciona un documento .pdf válido</div>
                    <div class="text-xs">Memorias, dossiers o CV en formato PDF (máximo 10 MB).</div>
                  </div>
                  <label for="${inputId}" class="btn btn-secondary btn-sm" style="cursor:pointer;">
                    Seleccionar PDF
                  </label>
                  <input
                    id="${inputId}"
                    type="file"
                    accept=".pdf,application/pdf"
                    class="sr-only"
                    data-pdf-input="${context}"
                  />
                </div>
              `
          }
        </div>
        ${errorMsg ? `<div class="field-error" role="alert">${e(errorMsg)}</div>` : ''}
      </div>
    `;
  }

  function renderProjectCard(project, state, opts) {
    const e = UDI.validators.escapeHtml;
    const author = findUser(state, project.authorId);
    const initials = UDI.validators.getInitials(author.name);
    const showSeal = isProjectApproved(project) && project.validatedByName;
    const showModBadge = (opts && opts.showModerationBadge) || !isProjectApproved(project);

    return `
      <article class="card card-interactive" aria-label="Proyecto ${e(project.title)}">
        <button
          type="button"
          class="project-thumb"
          data-action="open-project"
          data-id="${e(project.id)}"
          aria-label="Ver proyecto en alta resolución: ${e(project.title)}"
          style="display:block;padding:0;"
        >
          ${UDI.artwork.renderProjectArtwork(project)}
        </button>

        <div class="project-meta-row">
          <span class="badge badge-slate">${e(project.discipline)}</span>
          ${
            showModBadge
              ? moderationBadge(project.moderationStatus, project.validatedByName)
              : showSeal
              ? `<span class="badge badge-success">Validado por Docente • ${e(project.validatedByName)}</span>`
              : `<span class="text-xs">${e(project.semester)}</span>`
          }
        </div>

        <h3 class="h3">
          <button
            type="button"
            class="card-title-btn"
            data-action="open-project"
            data-id="${e(project.id)}"
          >
            ${e(project.title)}
          </button>
        </h3>

        <p class="text-muted" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
          ${e(project.description)}
        </p>

        <div class="author-row">
          <span class="author-mini-avatar" aria-hidden="true">${e(initials)}</span>
          <div style="min-width:0;flex:1;">
            <div style="font-size:0.8125rem;font-weight:700;color:var(--udi-charcoal);display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span>${e(author.name)}</span>
              <span class="badge ${roleBadgeClass(author.assignedRole || author.role)}" style="padding:2px 8px;font-size:0.6875rem;">${e(author.assignedRole || author.role)}</span>
            </div>
            <div class="text-xs">${project.pdfAttachment ? 'Incluye PDF adjunto • ' + e(project.tools.slice(0, 2).join(', ')) : e(project.tools.slice(0, 3).join(', '))}</div>
          </div>
        </div>

        <div class="card-actions-bar">
          <div class="action-cluster">
            <button
              type="button"
              class="btn btn-sm ${project.likedByMe ? 'btn-primary' : 'btn-secondary'}"
              data-action="toggle-like"
              data-id="${e(project.id)}"
              aria-pressed="${project.likedByMe ? 'true' : 'false'}"
              aria-label="Me gusta (${project.likes})"
            >
              ♥ ${project.likes}
            </button>
            <button
              type="button"
              class="btn btn-sm btn-secondary"
              data-action="open-project"
              data-id="${e(project.id)}"
              aria-label="Ver detalles y ${project.comments.length} comentarios"
            >
              💬 ${project.comments.length}
            </button>
          </div>

          <div class="action-cluster">
            ${
              !(opts && opts.hideReport)
                ? `<button type="button" class="btn btn-sm btn-ghost" data-action="open-report" data-target-type="Proyecto" data-target-id="${e(project.id)}" aria-label="Reportar proyecto ${e(project.title)}">Reportar</button>`
                : ''
            }
            <button type="button" class="btn btn-sm btn-dark" data-action="open-project" data-id="${e(project.id)}">
              Ver ficha
            </button>
          </div>
        </div>
      </article>
    `;
  }

  UDI.ui = {
    findUser,
    getActiveUser,
    isDocenteVerified,
    isEgresado,
    canPublishCalls,
    canManageResources,
    canCreateEvents,
    getDefaultRouteForRole,
    getBottomNavItems,
    renderNavIcon,
    roleBadgeClass,
    isProjectApproved,
    moderationBadge,
    isVisibleToUser,
    getUserChats,
    getChatPartner,
    renderEmptyState,
    renderSkeletonCards,
    renderPdfUploaderWidget,
    renderProjectCard
  };
})(window);
