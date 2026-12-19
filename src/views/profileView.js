/* ==========================================================================
   UDI Creativa — Módulo 2: PERFIL DE USUARIO (Diferenciado por Rol)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function renderProfileView(state) {
    const e = UDI.validators.escapeHtml;
    const user = UDI.ui.getActiveUser(state);
    const initials = UDI.validators.getInitials(user.name);
    const isDocente = UDI.ui.isDocenteVerified(state);
    const isGrad = user.role === 'Egresado';

    const userProjects = state.projects.filter((p) => p.authorId === user.id);
    const userApps = state.applications.filter((a) => a.userId === user.id);
    const myNotices = (state.userNotifications || []).filter((n) => n.userId === user.id);
    const storageInfo = UDI.storage.getStatus();

    const myResourcesCount = state.resources.filter((r) => r.authorId === user.id).length;
    const validatedCount = state.projects.filter((p) => p.validatedById === user.id).length;
    const teachingSubjects = Array.isArray(user.teachingSubjectIds)
      ? user.teachingSubjectIds.map((sid) => UDI.mockData.findSubjectById(sid)).filter(Boolean)
      : [];

    const permissionsSummary =
      user.role === 'Docente'
        ? 'Validar proyectos en Curaduría, crear eventos académicos, publicar convocatorias, cargar recursos PDF (1.º–8.º semestre) y moderar reportes.'
        : user.role === 'Egresado'
        ? 'Gestionar Portafolio Profesional en Portal Egresado, publicar convocatorias directas (Empleo/Freelance/Pasantía/Concurso) y postular como Expositor o Mentor.'
        : 'Publicar proyectos para validación docente, postular a convocatorias con PDF y descargar recursos por semestre y asignatura.';

    return `
      <!-- Tarjeta de Credenciales Institucionales y Cierre de Sesión -->
      <section class="card" aria-label="Cuenta institucional autenticada">
        <div class="section-head">
          <div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <span class="badge ${UDI.ui.roleBadgeClass(user.role)}">Rol asignado UDI: ${e(user.role)}</span>
              <span class="badge badge-success">Cuenta ${e(user.accountStatus || 'Activa')} ✓</span>
            </div>
            <h1 class="h3" style="margin-top:6px;">Sesión Institucional Verificada</h1>
            <p class="text-xs" style="margin-top:2px;">
              Cuenta: <strong>${e(user.institutionalEmail)}</strong> • C.I.: <strong>${e(user.ci)}</strong>
              ${isDocente ? ' • Código Docente validado ✓' : ''}
            </p>
          </div>
          <button type="button" class="btn btn-sm btn-danger-outline" data-action="logout-session">
            Cerrar sesión / Cambiar cuenta
          </button>
        </div>

        <div class="card-muted" style="padding:10px 12px;">
          <div class="text-xs" style="font-weight:800;">PERMISOS HABILITADOS PARA TU ROL</div>
          <p style="font-size:0.875rem;margin-top:4px;">${e(permissionsSummary)}</p>
        </div>

        ${
          !storageInfo.available && storageInfo.warning
            ? `<div class="alert-box alert-warning" role="status"><div>${e(storageInfo.warning)}</div></div>`
            : ''
        }
      </section>

      <!-- Sección Específica para Perfil Docente -->
      ${
        isDocente
          ? `
          <section class="card" aria-label="Perfil Académico Docente">
            <div class="section-head">
              <div>
                <h2 class="h3">Resumen Académico Docente</h2>
                <p class="text-xs">Especialidad: <strong>${e(user.specialty || 'Diseño Gráfico UDI')}</strong></p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm btn-secondary" data-action="open-edit-docente-subjects">
                  Editar materias
                </button>
                <button type="button" class="btn btn-sm btn-primary" data-action="open-publish-resource">
                  + Subir recurso
                </button>
              </div>
            </div>

            <div class="grid-compact-2">
              <div class="card-muted" style="padding:10px 12px;">
                <div class="text-xs">Asignaturas (1.º–8.º)</div>
                <div style="font-weight:800;font-size:1.25rem;">${teachingSubjects.length}</div>
              </div>
              <div class="card-muted" style="padding:10px 12px;">
                <div class="text-xs">Recursos publicados</div>
                <div style="font-weight:800;font-size:1.25rem;">${myResourcesCount}</div>
              </div>
              <div class="card-muted" style="padding:10px 12px;">
                <div class="text-xs">Proyectos validados</div>
                <div style="font-weight:800;font-size:1.25rem;">${validatedCount}</div>
              </div>
            </div>

            <div>
              <div class="text-xs" style="font-weight:800;margin-bottom:6px;">ASIGNATURAS IMPARTIDAS</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${
                  teachingSubjects.length === 0
                    ? '<span class="text-muted">Sin asignaturas seleccionadas.</span>'
                    : teachingSubjects.map((sub) => `<span class="badge badge-slate">${e(sub.code)} (${sub.semester}.º) • ${e(sub.name)}</span>`).join('')
                }
              </div>
            </div>
          </section>
        `
          : ''
      }

      <!-- Acceso rápido para Egresado -->
      ${
        isGrad
          ? `
          <section class="card" aria-label="Resumen de Egresado">
            <div class="section-head">
              <div>
                <h2 class="h3">Perfil Profesional (${e(user.graduationYear || 'Egresado UDI')})</h2>
                <p class="text-xs">${e(user.specialty || 'Diseño Gráfico UDI')}</p>
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-nav="portal-egresado">
                Ir a Portal Egresado
              </button>
            </div>
          </section>
        `
          : ''
      }

      <!-- Notificaciones académicas / de moderación (sin bloqueo de cuenta) -->
      ${
        myNotices.length > 0
          ? `
          <section class="card" aria-label="Notificaciones académicas y avisos">
            <div class="section-head">
              <h2 class="h3">Avisos de Curaduría y Moderación (${myNotices.length})</h2>
              <button type="button" class="btn btn-sm btn-secondary" data-action="mark-notices-read">Marcar leídos</button>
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
                    <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
                      <button type="button" class="btn btn-sm btn-secondary" data-nav="chat">Abrir Chat Interno</button>
                      <button type="button" class="btn btn-sm btn-ghost" data-nav="normas">Ver Normas UDI</button>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </section>
        `
          : ''
      }

      <!-- Tarjeta Principal de Perfil Creativo -->
      <section class="card" aria-label="Perfil de ${e(user.name)}">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:14px;">
            <div class="avatar-circle ${user.role === 'Docente' ? 'docente' : ''}" style="width:64px;height:64px;font-size:1.25rem;" aria-hidden="true">
              ${e(initials)}
            </div>
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <h2 class="h2">${e(user.name)}</h2>
                <span class="badge ${UDI.ui.roleBadgeClass(user.role)}">${e(user.role)}</span>
                ${user.verified ? '<span class="badge badge-success">✓ Verificado UDI</span>' : ''}
              </div>
              <p class="text-muted" style="margin-top:2px;font-weight:600;">${e(user.semesterOrTitle)}</p>
              <p class="text-xs">Santa Cruz de la Sierra, Bolivia</p>
            </div>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="open-edit-profile">
              Editar perfil
            </button>
            ${
              isDocente
                ? '<button type="button" class="btn btn-primary btn-sm" data-nav="panel-docente">Panel Docente</button>'
                : ''
            }
          </div>
        </div>

        <div>
          <h3 class="h3" style="font-size:0.95rem;margin-bottom:4px;">Biografía creativa</h3>
          <p style="font-size:0.9375rem;">${e(user.bio)}</p>
        </div>

        <div>
          <h3 class="h3" style="font-size:0.95rem;margin-bottom:6px;">Insignias académicas y verificación</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${user.badges.map((b) => `<span class="badge badge-info">★ ${e(b)}</span>`).join('')}
          </div>
        </div>

        <div>
          <h3 class="h3" style="font-size:0.95rem;margin-bottom:6px;">Enlaces externos</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${
              user.behance
                ? `<a href="${e(user.behance)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">Behance ↗</a>`
                : ''
            }
            ${
              user.website
                ? `<a href="${e(user.website)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">Sitio Web ↗</a>`
                : ''
            }
            ${!user.behance && !user.website ? '<span class="text-muted">Sin enlaces externos registrados.</span>' : ''}
          </div>
        </div>
      </section>

      <!-- Resumen de Postulaciones -->
      ${
        userApps.length > 0
          ? `
          <section class="card" aria-label="Mis postulaciones enviadas">
            <h3 class="h3">Postulaciones Enviadas (${userApps.length})</h3>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${userApps.map((app) => `
                <div class="card-muted" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                  <div>
                    <div style="font-weight:700;">${e(app.callTitle)}</div>
                    <div class="text-xs">${e(app.organization)} • CV/Dossier: ${e(app.pdfName)} • ${app.projectIds.length} proyecto(s)</div>
                  </div>
                  <span class="badge badge-success">Postulado ✓</span>
                </div>
              `).join('')}
            </div>
          </section>
        `
          : ''
      }

      <!-- Galería Personal del Usuario (Para Estudiantes y Docentes; Egresado usa Portal Egresado) -->
      ${
        !isGrad
          ? `
          <section aria-label="Galería de trabajos del usuario">
            <div class="section-head" style="margin-bottom:10px;">
              <div>
                <h2 class="h2">Mis Proyectos (${userProjects.length})</h2>
                <span class="text-xs">Incluye estado de validación docente</span>
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-action="open-publish">
                + Subir proyecto
              </button>
            </div>

            ${
              userProjects.length === 0
                ? UDI.ui.renderEmptyState({
                    title: 'Aún no tienes proyectos publicados',
                    description: 'Sube tu primer proyecto de Diseño Gráfico UDI con su ficha técnica y memoria en PDF.',
                    actionHtml: '<button type="button" class="btn btn-primary btn-sm" data-action="open-publish">Publicar mi primer proyecto</button>'
                  })
                : `<div class="grid-2">${userProjects.map((p) => UDI.ui.renderProjectCard(p, state, { hideReport: true, showModerationBadge: true })).join('')}</div>`
            }
          </section>
        `
          : ''
      }
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views.perfil = renderProfileView;
})(window);
