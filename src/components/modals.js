/* ==========================================================================
   UDI Creativa — Sistema de Modales Accesibles (Curaduría, Catálogo y Chat)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  const modalState = {
    activeModal: null, // { type, payload }
    zoomed: false,
    projectPdf: null,
    projectPdfError: '',
    projectCustomImage: null,
    projectSemester: 7,
    projectSubjectId: 'dg-701',
    applyPdf: null,
    applyPdfError: '',
    resourcePdf: null,
    resourcePdfError: '',
    resourceSemester: 1,
    resourceSubjectId: 'dg-101',
    selectedPortfolioIds: [],
    formErrors: {},
    downloadStates: {} // { key: { status, progress } }
  };

  let lastTriggerEl = null;

  function getFocusableElements(container) {
    if (!container) return [];
    const selector = [
      'a[href]',
      'button:not([disabled])',
      'input:not([disabled]):not([type="hidden"])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])'
    ].join(', ');
    return Array.from(container.querySelectorAll(selector)).filter((el) => {
      return !el.classList.contains('sr-only') && el.offsetParent !== null;
    });
  }

  function handleFocusTrap(ev) {
    if (ev.key !== 'Tab' || !modalState.activeModal) return;
    const root = document.getElementById('modal-root');
    const dialog = root && root.querySelector('[role="dialog"]');
    if (!dialog) return;

    const focusables = getFocusableElements(dialog);
    if (focusables.length === 0) {
      ev.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (ev.shiftKey) {
      if (document.activeElement === first || !dialog.contains(document.activeElement)) {
        ev.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !dialog.contains(document.activeElement)) {
      ev.preventDefault();
      first.focus();
    }
  }

  function openModal(type, payload) {
    lastTriggerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modalState.activeModal = { type, payload: payload || {} };
    modalState.zoomed = false;
    modalState.formErrors = {};

    if (type === 'publish-project') {
      modalState.projectPdf = null;
      modalState.projectPdfError = '';
      modalState.projectCustomImage = null;
      modalState.projectSemester = 7;
      const semSubjects = UDI.mockData.getSubjectsBySemester(7);
      modalState.projectSubjectId = semSubjects.length ? semSubjects[0].id : '';
    }
    if (type === 'apply-call') {
      modalState.applyPdf = null;
      modalState.applyPdfError = '';
      modalState.selectedPortfolioIds = [];
    }
    if (type === 'publish-resource') {
      modalState.resourcePdf = null;
      modalState.resourcePdfError = '';
      modalState.resourceSemester = 1;
      const semSubjects = UDI.mockData.getSubjectsBySemester(1);
      modalState.resourceSubjectId = semSubjects.length ? semSubjects[0].id : '';
    }

    renderModal(true);
  }

  function closeModal() {
    if (!modalState.activeModal) return;
    modalState.activeModal = null;
    const root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      try {
        lastTriggerEl.focus();
      } catch (_) {}
      lastTriggerEl = null;
    }
  }

  function renderProjectDetailModal(projectId) {
    const state = UDI.app.getState();
    const e = UDI.validators.escapeHtml;
    const project = state.projects.find((p) => p.id === projectId);
    if (!project) return '<div class="modal-body"><p>Proyecto no encontrado.</p></div>';

    const author = UDI.ui.findUser(state, project.authorId);
    const isTeacher = UDI.ui.isDocenteVerified(state);
    const subjectObj = project.subjectId ? UDI.mockData.findSubjectById(project.subjectId) : null;
    const dlKey = 'proj_pdf_' + project.id;
    const dl = modalState.downloadStates[dlKey] || { status: 'idle', progress: 0 };

    return `
      <div class="modal-header">
        <div style="min-width:0;">
          <span class="badge badge-slate">${e(project.discipline)}</span>
          <h2 id="modal-heading" class="h3" style="margin-top:4px;">${e(project.title)}</h2>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar detalle de proyecto">✕</button>
      </div>

      <div class="modal-body">
        ${
          project.moderationStatus === 'En revisión'
            ? `<div class="alert-box alert-warning" role="status">
                <div>
                  <strong>Pendiente de aprobación docente:</strong>
                  <div>${e(project.moderationNote || 'Este proyecto será visible en el catálogo público una vez aprobado por un Docente UDI.')}</div>
                </div>
              </div>`
            : ''
        }
        ${
          project.moderationStatus === 'Requiere ajustes'
            ? `<div class="alert-box alert-warning" role="alert">
                <div>
                  <strong>Curaduría — Ajustes solicitados por Docente:</strong>
                  <div>${e(project.moderationNote || 'El proyecto permanece fuera del feed público hasta aplicar los ajustes enviados por Chat Interno.')}</div>
                </div>
              </div>`
            : ''
        }
        ${
          project.moderationStatus === 'Observado por plagio'
            ? `<div class="alert-box alert-warning" role="alert">
                <div>
                  <strong>Observado por plagio / revisión académica:</strong>
                  <div>${e(project.moderationNote || 'Un docente ha solicitado verificación de autoría y fuentes citadas.')}</div>
                </div>
              </div>`
            : ''
        }
        ${
          project.moderationStatus === 'Oculto/Retirado por infracción'
            ? `<div class="alert-box alert-danger" role="alert">
                <div>
                  <strong>Oculto del catálogo público por infracción:</strong>
                  <div>${e(project.moderationNote || 'Retirado por incumplimiento de normativa institucional. Tu cuenta continúa activa.')}</div>
                </div>
              </div>`
            : ''
        }

        <div class="highres-frame ${modalState.zoomed ? 'zoomed' : ''}">
          ${UDI.artwork.renderProjectArtwork(project)}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-sm btn-secondary" data-action="toggle-zoom" aria-pressed="${modalState.zoomed ? 'true' : 'false'}">
            ${modalState.zoomed ? 'Ajustar vista (100%)' : 'Ampliar alta resolución (145%)'}
          </button>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${project.likedByMe ? 'btn-primary' : 'btn-secondary'}" data-action="toggle-like" data-id="${e(project.id)}" aria-pressed="${project.likedByMe ? 'true' : 'false'}">
              ♥ Me gusta (${project.likes})
            </button>
            <button type="button" class="btn btn-sm btn-danger-outline" data-action="open-report" data-target-type="Proyecto" data-target-id="${e(project.id)}">
              Reportar
            </button>
          </div>
        </div>

        ${
          isTeacher
            ? `
            <div class="card-muted" style="border-color:var(--udi-red);background:var(--udi-red-soft);display:flex;flex-direction:column;gap:8px;">
              <div style="font-weight:800;font-size:0.875rem;color:var(--udi-red-ink);">Curaduría Docente</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn-sm btn-primary" data-action="docente-project-decision" data-id="${e(project.id)}" data-decision="Aprobado">
                  Aprobar y Validar ✓
                </button>
                <button type="button" class="btn btn-sm btn-dark" data-action="open-request-adjustments" data-id="${e(project.id)}">
                  Solicitar ajustes
                </button>
              </div>
            </div>
          `
            : ''
        }

        <div class="card-muted" style="display:flex;flex-direction:column;gap:10px;">
          <h3 class="h3" style="font-size:1rem;">Ficha Técnica del Proyecto</h3>
          <div class="grid-compact-2">
            <div>
              <div class="text-xs">Autor/a</div>
              <div style="font-weight:700;font-size:0.875rem;">${e(author.name)} (${e(author.assignedRole || author.role)})</div>
            </div>
            <div>
              <div class="text-xs">Semestre / Asignatura</div>
              <div style="font-weight:700;font-size:0.875rem;">${e(subjectObj ? subjectObj.semester + '.º Sem. • ' + subjectObj.code + ' ' + subjectObj.name : project.semester)}</div>
            </div>
            <div>
              <div class="text-xs">Estado Académico</div>
              <div style="margin-top:2px;">${UDI.ui.moderationBadge(project.moderationStatus)}</div>
            </div>
          </div>
          <div>
            <div class="text-xs" style="margin-bottom:4px;">Herramientas utilizadas</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${project.tools.map((t) => `<span class="badge badge-slate">${e(t)}</span>`).join('')}
            </div>
          </div>
          <div>
            <div class="text-xs" style="margin-bottom:4px;">Descripción conceptual</div>
            <p style="font-size:0.9375rem;line-height:1.55;">${e(project.description)}</p>
          </div>
        </div>

        ${
          project.pdfAttachment
            ? `
            <div class="card" style="padding:14px;">
              <div class="text-xs" style="font-weight:800;color:var(--udi-charcoal);">MEMORIA / DOSSIER ADJUNTO (PDF)</div>
              <div class="pdf-chip">
                <div class="pdf-chip-info">
                  <div class="pdf-icon-box" aria-hidden="true">PDF</div>
                  <div style="min-width:0;">
                    <div class="pdf-name">${e(project.pdfAttachment.name)}</div>
                    <div class="text-xs">${e(UDI.validators.formatBytes(project.pdfAttachment.size))}</div>
                  </div>
                </div>
                <button
                  type="button"
                  class="btn btn-sm ${dl.status === 'completed' ? 'btn-dark' : 'btn-primary'}"
                  data-action="download-project-pdf"
                  data-id="${e(project.id)}"
                  ${dl.status === 'downloading' ? 'disabled' : ''}
                >
                  ${
                    dl.status === 'downloading'
                      ? `Descargando ${dl.progress}%`
                      : dl.status === 'completed'
                      ? 'Descargado ✓'
                      : dl.status === 'error'
                      ? 'Reintentar PDF'
                      : 'Descargar PDF'
                  }
                </button>
              </div>
              ${
                dl.status === 'downloading'
                  ? `<div class="progress-track" role="progressbar" aria-label="Progreso de descarga" aria-valuenow="${dl.progress}" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:${dl.progress}%"></div></div>`
                  : ''
              }
            </div>
          `
            : ''
        }

        <div class="card" style="padding:14px;">
          <h3 class="h3" style="font-size:1rem;">Comentarios constructivos (${project.comments.length})</h3>
          ${
            project.comments.length === 0
              ? '<p class="text-muted">Aún no hay comentarios. ¡Deja una retroalimentación académica constructiva!</p>'
              : project.comments
                  .map((c) => {
                    const cAuthor = UDI.ui.findUser(state, c.authorId);
                    return `
                      <div class="card-muted" style="padding:10px 12px;">
                        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
                          <strong style="font-size:0.875rem;">${e(cAuthor.name)} <span class="badge ${UDI.ui.roleBadgeClass(cAuthor.assignedRole || cAuthor.role)}" style="font-size:0.65rem;">${e(cAuthor.assignedRole || cAuthor.role)}</span></strong>
                          <button type="button" class="btn btn-sm btn-ghost" data-action="open-report" data-target-type="Comentario" data-target-id="${e(c.id)}" data-extra="${e(project.title)}">Reportar</button>
                        </div>
                        <p style="font-size:0.875rem;">${e(c.text)}</p>
                      </div>
                    `;
                  })
                  .join('')
          }

          <form data-form="add-comment" data-id="${e(project.id)}" style="display:flex;flex-direction:column;gap:8px;margin-top:4px;">
            <label for="comment-input-${e(project.id)}" class="field-label">Agregar comentario constructivo</label>
            <textarea id="comment-input-${e(project.id)}" name="commentText" class="textarea ${modalState.formErrors.commentText ? 'invalid' : ''}" placeholder="Comparte tu crítica constructiva sobre retícula, jerarquía, color o concepto..."></textarea>
            ${modalState.formErrors.commentText ? `<div class="field-error" role="alert">${e(modalState.formErrors.commentText)}</div>` : ''}
            <button type="submit" class="btn btn-dark btn-sm" style="align-self:flex-end;">Publicar comentario</button>
          </form>
        </div>
      </div>
    `;
  }

  function renderRequestAdjustmentsModal(projectId) {
    const state = UDI.app.getState();
    const e = UDI.validators.escapeHtml;
    const project = state.projects.find((p) => p.id === projectId);
    if (!project) return '<div class="modal-body"><p>Proyecto no encontrado.</p></div>';

    const author = UDI.ui.findUser(state, project.authorId);
    const errs = modalState.formErrors;

    return `
      <div class="modal-header">
        <div>
          <span class="badge badge-warning">Curaduría Docente</span>
          <h2 id="modal-heading" class="h3" style="margin-top:4px;">Solicitar ajustes al autor</h2>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar solicitud de ajustes">✕</button>
      </div>

      <form data-form="request-adjustments" data-id="${e(project.id)}" style="display:contents;" novalidate>
        <div class="modal-body">
          <div class="card-muted">
            <div class="text-xs">Proyecto evaluado</div>
            <div style="font-weight:800;">${e(project.title)}</div>
            <div class="text-xs" style="margin-top:2px;">Autor/a destinatario: <strong>${e(author.name)}</strong> (${e(author.assignedRole || author.role)})</div>
          </div>

          <div class="alert-box alert-info">
            <div>Al enviar, el proyecto se mantendrá <strong>fuera del feed público</strong> (estado <em>Requiere ajustes</em>) y se abrirá automáticamente el <strong>Chat Interno</strong> con ${e(author.name)} enviándole tu observación.</div>
          </div>

          <div class="field-group">
            <label for="adjust-note" class="field-label">Observación y ajustes requeridos <span class="req">*</span></label>
            <textarea
              id="adjust-note"
              name="observation"
              class="textarea ${errs.observation ? 'invalid' : ''}"
              placeholder="Ej. Corrige el contraste del texto secundario en la lámina 2, cita las licencias tipográficas y adjunta la memoria técnica en PDF..."
            ></textarea>
            ${errs.observation ? `<div class="field-error" role="alert">${e(errs.observation)}</div>` : ''}
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Enviar al Chat Interno y solicitar ajustes</button>
        </div>
      </form>
    `;
  }

  function renderPublishProjectModal() {
    const state = UDI.app.getState();
    const e = UDI.validators.escapeHtml;
    const errs = modalState.formErrors;
    const isTeacher = UDI.ui.isDocenteVerified(state);
    const semSubjects = UDI.mockData.getSubjectsBySemester(modalState.projectSemester);

    return `
      <div class="modal-header">
        <div>
          <h2 id="modal-heading" class="h3">Publicar Proyecto en Portafolio</h2>
          <p class="text-xs">Declara autoría original, asigna semestre/materia oficial e incluye PDF</p>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar formulario">✕</button>
      </div>

      <form data-form="publish-project" style="display:contents;" novalidate>
        <div class="modal-body">
          ${
            !isTeacher
              ? `<div class="alert-box alert-info">
                  <div><strong>Flujo de aprobación UDI:</strong> Tu proyecto quedará en estado <em>Pendiente / En revisión</em> hasta que un Docente verificado lo apruebe para la galería pública.</div>
                </div>`
              : ''
          }

          <div class="field-group">
            <label for="proj-title" class="field-label">Título del proyecto <span class="req">*</span></label>
            <input id="proj-title" name="title" type="text" class="input ${errs.title ? 'invalid' : ''}" placeholder="Ej. Identidad Visual Feria del Libro SCZ" aria-invalid="${errs.title ? 'true' : 'false'}" />
            ${errs.title ? `<div class="field-error" role="alert">${e(errs.title)}</div>` : ''}
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="proj-discipline" class="field-label">Disciplina <span class="req">*</span></label>
              <select id="proj-discipline" name="discipline" class="select ${errs.discipline ? 'invalid' : ''}" aria-invalid="${errs.discipline ? 'true' : 'false'}">
                <option value="">Selecciona una disciplina</option>
                ${UDI.mockData.DISCIPLINES.map((d) => `<option value="${e(d)}">${e(d)}</option>`).join('')}
              </select>
              ${errs.discipline ? `<div class="field-error" role="alert">${e(errs.discipline)}</div>` : ''}
            </div>

            <div class="field-group">
              <label for="proj-semester-num" class="field-label">Semestre (1.º a 8.º) <span class="req">*</span></label>
              <select id="proj-semester-num" name="semesterNumber" class="select ${errs.semesterNumber ? 'invalid' : ''}" data-catalog-semester="project">
                ${UDI.mockData.UDI_SEMESTERS.map((s) => `
                  <option value="${s}" ${Number(modalState.projectSemester) === s ? 'selected' : ''}>${s}.º Semestre</option>
                `).join('')}
              </select>
              ${errs.semesterNumber ? `<div class="field-error" role="alert">${e(errs.semesterNumber)}</div>` : ''}
            </div>
          </div>

          <div class="field-group">
            <label for="proj-subject" class="field-label">Asignatura oficial UDI <span class="req">*</span></label>
            <select id="proj-subject" name="subjectId" class="select ${errs.subjectId ? 'invalid' : ''}">
              ${semSubjects.map((sub) => `
                <option value="${e(sub.id)}" ${modalState.projectSubjectId === sub.id ? 'selected' : ''}>${e(sub.code)} — ${e(sub.name)} (${e(sub.area)})</option>
              `).join('')}
            </select>
            ${errs.subjectId ? `<div class="field-error" role="alert">${e(errs.subjectId)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="proj-tools" class="field-label">Herramientas utilizadas (separadas por coma) <span class="req">*</span></label>
            <input id="proj-tools" name="tools" type="text" class="input ${errs.tools ? 'invalid' : ''}" placeholder="Ej. Illustrator, Figma, InDesign" aria-invalid="${errs.tools ? 'true' : 'false'}" />
            ${errs.tools ? `<div class="field-error" role="alert">${e(errs.tools)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="proj-desc" class="field-label">Descripción conceptual <span class="req">*</span></label>
            <textarea id="proj-desc" name="description" class="textarea ${errs.description ? 'invalid' : ''}" placeholder="Explica el problema de diseño, el concepto creativo, la retícula, tipografía y decisiones cromáticas..." aria-invalid="${errs.description ? 'true' : 'false'}"></textarea>
            ${errs.description ? `<div class="field-error" role="alert">${e(errs.description)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="proj-image" class="field-label">Imagen de lámina principal (opcional — PNG/JPG)</label>
            <input id="proj-image" type="file" accept="image/png,image/jpeg,image/webp" class="input" data-image-input="project" style="padding-top:8px;" />
            <span class="text-xs">Si no cargas una imagen, UDI Creativa asignará una lámina vectorial modular de alta resolución.</span>
          </div>

          ${UDI.ui.renderPdfUploaderWidget({
            inputId: 'publish-pdf-input',
            context: 'project',
            label: 'Adjuntar Memoria / Dossier en PDF (opcional, máx. 10 MB)',
            pdf: modalState.projectPdf,
            error: modalState.projectPdfError
          })}

          <div class="alert-box alert-info">
            <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;font-size:0.875rem;">
              <input type="checkbox" name="authorshipDeclared" style="width:20px;height:20px;margin-top:2px;flex-shrink:0;" />
              <span><strong>Declaración Antiplagio UDI:</strong> Confirmo que este proyecto es de mi autoría original y que todas las tipografías, fotografías o referencias externas están debidamente citadas o licenciadas.</span>
            </label>
          </div>
          ${errs.authorshipDeclared ? `<div class="field-error" role="alert">${e(errs.authorshipDeclared)}</div>` : ''}
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Publicar Proyecto</button>
        </div>
      </form>
    `;
  }

  function renderPublishCallModal() {
    const e = UDI.validators.escapeHtml;
    const errs = modalState.formErrors;
    return `
      <div class="modal-header">
        <div>
          <span class="badge badge-dark">Docentes y Egresados</span>
          <h2 id="modal-heading" class="h3" style="margin-top:4px;">Publicar Nueva Convocatoria</h2>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar formulario de convocatoria">✕</button>
      </div>

      <form data-form="publish-call" style="display:contents;" novalidate>
        <div class="modal-body">
          <div class="field-group">
            <label for="call-title" class="field-label">Título de la convocatoria <span class="req">*</span></label>
            <input id="call-title" name="title" type="text" class="input ${errs.title ? 'invalid' : ''}" placeholder="Ej. Diseñador/a Editorial Jr." />
            ${errs.title ? `<div class="field-error" role="alert">${e(errs.title)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="call-org" class="field-label">Estudio, empresa o institución <span class="req">*</span></label>
            <input id="call-org" name="organization" type="text" class="input ${errs.organization ? 'invalid' : ''}" placeholder="Ej. Agencia Creativa Oriente" />
            ${errs.organization ? `<div class="field-error" role="alert">${e(errs.organization)}</div>` : ''}
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="call-type" class="field-label">Tipo <span class="req">*</span></label>
              <select id="call-type" name="type" class="select ${errs.type ? 'invalid' : ''}">
                <option value="">Selecciona tipo</option>
                <option value="Empleo">Empleo</option>
                <option value="Freelance">Freelance</option>
                <option value="Pasantía">Pasantía</option>
                <option value="Concurso">Concurso</option>
              </select>
              ${errs.type ? `<div class="field-error" role="alert">${e(errs.type)}</div>` : ''}
            </div>

            <div class="field-group">
              <label for="call-mod" class="field-label">Modalidad <span class="req">*</span></label>
              <select id="call-mod" name="modality" class="select ${errs.modality ? 'invalid' : ''}">
                <option value="">Selecciona modalidad</option>
                <option value="Presencial">Presencial</option>
                <option value="Híbrido">Híbrido</option>
                <option value="Remoto">Remoto</option>
              </select>
              ${errs.modality ? `<div class="field-error" role="alert">${e(errs.modality)}</div>` : ''}
            </div>
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="call-loc" class="field-label">Ubicación <span class="req">*</span></label>
              <input id="call-loc" name="location" type="text" class="input ${errs.location ? 'invalid' : ''}" placeholder="Ej. Santa Cruz de la Sierra" />
              ${errs.location ? `<div class="field-error" role="alert">${e(errs.location)}</div>` : ''}
            </div>

            <div class="field-group">
              <label for="call-dead" class="field-label">Fecha límite <span class="req">*</span></label>
              <input id="call-dead" name="deadline" type="date" class="input ${errs.deadline ? 'invalid' : ''}" />
              ${errs.deadline ? `<div class="field-error" role="alert">${e(errs.deadline)}</div>` : ''}
            </div>
          </div>

          <div class="field-group">
            <label for="call-comp" class="field-label">Remuneración, estipendio o premio <span class="req">*</span></label>
            <input id="call-comp" name="compensation" type="text" class="input ${errs.compensation ? 'invalid' : ''}" placeholder="Ej. Bs 3.500 / mes o Premio Bs 5.000" />
            ${errs.compensation ? `<div class="field-error" role="alert">${e(errs.compensation)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="call-desc" class="field-label">Descripción de la oportunidad <span class="req">*</span></label>
            <textarea id="call-desc" name="description" class="textarea ${errs.description ? 'invalid' : ''}" placeholder="Detalla funciones, perfil buscado y entregables..."></textarea>
            ${errs.description ? `<div class="field-error" role="alert">${e(errs.description)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="call-reqs" class="field-label">Requisitos clave (uno por línea) <span class="req">*</span></label>
            <textarea id="call-reqs" name="requirements" class="textarea ${errs.requirements ? 'invalid' : ''}" placeholder="Portafolio actualizado&#10;Dominio de Illustrator y Figma&#10;CV en PDF"></textarea>
            ${errs.requirements ? `<div class="field-error" role="alert">${e(errs.requirements)}</div>` : ''}
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Publicar Convocatoria</button>
        </div>
      </form>
    `;
  }

  function renderPublishResourceModal() {
    const e = UDI.validators.escapeHtml;
    const errs = modalState.formErrors;
    const semSubjects = UDI.mockData.getSubjectsBySemester(modalState.resourceSemester);

    return `
      <div class="modal-header">
        <div>
          <span class="badge badge-red">Exclusivo Rol Docente</span>
          <h2 id="modal-heading" class="h3" style="margin-top:4px;">Cargar Recurso Educativo PDF</h2>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar carga de recurso">✕</button>
      </div>

      <form data-form="publish-resource" style="display:contents;" novalidate>
        <div class="modal-body">
          <div class="field-group">
            <label for="res-title" class="field-label">Título del recurso <span class="req">*</span></label>
            <input id="res-title" name="title" type="text" class="input ${errs.title ? 'invalid' : ''}" placeholder="Ej. Rúbrica de Tipografía y Retícula 2026" />
            ${errs.title ? `<div class="field-error" role="alert">${e(errs.title)}</div>` : ''}
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="res-category" class="field-label">Categoría <span class="req">*</span></label>
              <select id="res-category" name="category" class="select ${errs.category ? 'invalid' : ''}">
                <option value="">Selecciona una categoría</option>
                ${UDI.mockData.RESOURCE_CATEGORIES.map((c) => `<option value="${e(c)}">${e(c)}</option>`).join('')}
              </select>
              ${errs.category ? `<div class="field-error" role="alert">${e(errs.category)}</div>` : ''}
            </div>

            <div class="field-group">
              <label for="res-semester" class="field-label">Semestre (1.º a 8.º) <span class="req">*</span></label>
              <select id="res-semester" name="semester" class="select ${errs.semester ? 'invalid' : ''}" data-catalog-semester="resource">
                ${UDI.mockData.UDI_SEMESTERS.map((s) => `
                  <option value="${s}" ${Number(modalState.resourceSemester) === s ? 'selected' : ''}>${s}.º Semestre</option>
                `).join('')}
              </select>
              ${errs.semester ? `<div class="field-error" role="alert">${e(errs.semester)}</div>` : ''}
            </div>
          </div>

          <div class="field-group">
            <label for="res-subject" class="field-label">Asignatura oficial UDI <span class="req">*</span></label>
            <select id="res-subject" name="subjectId" class="select ${errs.subjectId ? 'invalid' : ''}">
              ${semSubjects.map((sub) => `
                <option value="${e(sub.id)}" ${modalState.resourceSubjectId === sub.id ? 'selected' : ''}>${e(sub.code)} — ${e(sub.name)} (${e(sub.area)})</option>
              `).join('')}
            </select>
            ${errs.subjectId ? `<div class="field-error" role="alert">${e(errs.subjectId)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="res-desc" class="field-label">Descripción académica <span class="req">*</span></label>
            <textarea id="res-desc" name="description" class="textarea ${errs.description ? 'invalid' : ''}" placeholder="Explica para qué materia o semestre está dirigido este material..."></textarea>
            ${errs.description ? `<div class="field-error" role="alert">${e(errs.description)}</div>` : ''}
          </div>

          ${UDI.ui.renderPdfUploaderWidget({
            inputId: 'resource-pdf-input',
            context: 'resource',
            required: true,
            label: 'Archivo PDF del recurso (.pdf obligatorio)',
            pdf: modalState.resourcePdf,
            error: modalState.resourcePdfError || errs.pdfFile
          })}
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Publicar Recurso</button>
        </div>
      </form>
    `;
  }

  function renderApplyCallModal(callId) {
    const state = UDI.app.getState();
    const e = UDI.validators.escapeHtml;
    const call = state.calls.find((c) => c.id === callId);
    if (!call) return '';

    const activeUser = UDI.ui.getActiveUser(state);
    const myProjects = state.projects.filter(
      (p) => p.authorId === activeUser.id && UDI.ui.isProjectApproved(p)
    );
    const approvedPool = state.projects.filter((p) => UDI.ui.isProjectApproved(p));
    const availableProjects = myProjects.length ? myProjects : approvedPool.slice(0, 3);
    const errs = modalState.formErrors;

    return `
      <div class="modal-header">
        <div>
          <span class="badge badge-red">${e(call.type)} • ${e(call.modality)}</span>
          <h2 id="modal-heading" class="h3" style="margin-top:4px;">Postular: ${e(call.title)}</h2>
          <div class="text-xs">${e(call.organization)} • Fecha límite: ${e(UDI.validators.formatDateEs(call.deadline))}</div>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar postulación">✕</button>
      </div>

      <form data-form="submit-application" data-id="${e(call.id)}" style="display:contents;" novalidate>
        <div class="modal-body">
          <div class="field-group">
            <span class="field-label">1. Selecciona proyectos aprobados de tu portafolio <span class="req">*</span></span>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${availableProjects
                .map((p) => {
                  const checked = modalState.selectedPortfolioIds.includes(p.id);
                  return `
                    <label class="card-muted" style="display:flex;align-items:center;gap:10px;cursor:pointer;padding:10px 12px;">
                      <input type="checkbox" data-action="toggle-apply-project" value="${e(p.id)}" ${checked ? 'checked' : ''} style="width:20px;height:20px;flex-shrink:0;" />
                      <div style="min-width:0;flex:1;">
                        <div style="font-weight:700;font-size:0.875rem;">${e(p.title)}</div>
                        <div class="text-xs">${e(p.discipline)} • ${e(p.semester)}</div>
                      </div>
                    </label>
                  `;
                })
                .join('')}
            </div>
            ${errs.selectedProjects ? `<div class="field-error" role="alert">${e(errs.selectedProjects)}</div>` : ''}
          </div>

          ${UDI.ui.renderPdfUploaderWidget({
            inputId: 'apply-pdf-input',
            context: 'apply',
            required: true,
            label: '2. Adjuntar CV o Dossier en PDF (.pdf obligatorio)',
            pdf: modalState.applyPdf,
            error: modalState.applyPdfError || errs.pdfFile
          })}

          <div class="field-group">
            <label for="apply-msg" class="field-label">3. Mensaje de presentación <span class="req">*</span></label>
            <textarea id="apply-msg" name="message" class="textarea ${errs.message ? 'invalid' : ''}" placeholder="Resume brevemente por qué tu perfil en Diseño Gráfico UDI encaja con esta convocatoria..."></textarea>
            ${errs.message ? `<div class="field-error" role="alert">${e(errs.message)}</div>` : ''}
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Enviar Postulación</button>
        </div>
      </form>
    `;
  }

  function renderReportModal(payload) {
    const e = UDI.validators.escapeHtml;
    const errs = modalState.formErrors;
    return `
      <div class="modal-header">
        <div>
          <span class="badge badge-red-soft">Moderación y Ética UDI</span>
          <h2 id="modal-heading" class="h3" style="margin-top:4px;">Reportar ${e(payload.targetType || 'Contenido')}</h2>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar reporte">✕</button>
      </div>

      <form data-form="submit-report" style="display:contents;" novalidate>
        <div class="modal-body">
          <div class="card-muted">
            <div class="text-xs">Elemento reportado</div>
            <div style="font-weight:700;">${e(payload.targetTitle || payload.targetId)}</div>
          </div>

          <div class="field-group">
            <label for="report-reason" class="field-label">Motivo del reporte <span class="req">*</span></label>
            <select id="report-reason" name="reason" class="select ${errs.reason ? 'invalid' : ''}">
              <option value="">Selecciona un motivo</option>
              ${UDI.mockData.REPORT_REASONS.map((r) => `<option value="${e(r)}">${e(r)}</option>`).join('')}
            </select>
            ${errs.reason ? `<div class="field-error" role="alert">${e(errs.reason)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="report-details" class="field-label">Detalle o evidencia para revisión docente <span class="req">*</span></label>
            <textarea id="report-details" name="details" class="textarea ${errs.details ? 'invalid' : ''}" placeholder="Describe con claridad el motivo del reporte (ej. fuente original sin citar, lenguaje inapropiado o spam)..."></textarea>
            ${errs.details ? `<div class="field-error" role="alert">${e(errs.details)}</div>` : ''}
          </div>

          <div class="alert-box alert-info">
            <div>El reporte quedará registrado en el <strong>Panel Docente</strong> dentro del apartado Normas para su evaluación institucional.</div>
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Enviar Reporte</button>
        </div>
      </form>
    `;
  }

  function renderEditProfileModal() {
    const state = UDI.app.getState();
    const user = UDI.ui.getActiveUser(state);
    const e = UDI.validators.escapeHtml;
    const errs = modalState.formErrors;

    return `
      <div class="modal-header">
        <h2 id="modal-heading" class="h3">Editar Perfil Creativo</h2>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar edición de perfil">✕</button>
      </div>

      <form data-form="edit-profile" style="display:contents;" novalidate>
        <div class="modal-body">
          <div class="field-group">
            <label for="prof-name" class="field-label">Nombre completo <span class="req">*</span></label>
            <input id="prof-name" name="name" type="text" class="input ${errs.name ? 'invalid' : ''}" value="${e(user.name)}" />
            ${errs.name ? `<div class="field-error" role="alert">${e(errs.name)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="prof-sub" class="field-label">Semestre o Especialidad</label>
            <input id="prof-sub" name="semesterOrTitle" type="text" class="input" value="${e(user.semesterOrTitle)}" />
          </div>

          <div class="field-group">
            <label for="prof-bio" class="field-label">Biografía creativa <span class="req">*</span></label>
            <textarea id="prof-bio" name="bio" class="textarea ${errs.bio ? 'invalid' : ''}">${e(user.bio)}</textarea>
            ${errs.bio ? `<div class="field-error" role="alert">${e(errs.bio)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="prof-behance" class="field-label">Enlace Behance (URL)</label>
            <input id="prof-behance" name="behance" type="url" class="input ${errs.behance ? 'invalid' : ''}" value="${e(user.behance)}" placeholder="https://www.behance.net/usuario" />
            ${errs.behance ? `<div class="field-error" role="alert">${e(errs.behance)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="prof-web" class="field-label">Sitio Web o LinkedIn (URL)</label>
            <input id="prof-web" name="website" type="url" class="input ${errs.website ? 'invalid' : ''}" value="${e(user.website)}" placeholder="https://miportafolio.bo" />
            ${errs.website ? `<div class="field-error" role="alert">${e(errs.website)}</div>` : ''}
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Guardar Cambios</button>
        </div>
      </form>
    `;
  }

  function renderCreateEventModal() {
    const e = UDI.validators.escapeHtml;
    const errs = modalState.formErrors;
    return `
      <div class="modal-header">
        <div>
          <span class="badge badge-red">Exclusivo Rol Docente</span>
          <h2 id="modal-heading" class="h3" style="margin-top:4px;">Crear Evento Académico UDI</h2>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar creación de evento">✕</button>
      </div>

      <form data-form="create-event" style="display:contents;" novalidate>
        <div class="modal-body">
          <div class="field-group">
            <label for="ev-title" class="field-label">Título del evento <span class="req">*</span></label>
            <input id="ev-title" name="title" type="text" class="input ${errs.title ? 'invalid' : ''}" placeholder="Ej. Taller de Tipografía Variable en Santa Cruz" />
            ${errs.title ? `<div class="field-error" role="alert">${e(errs.title)}</div>` : ''}
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="ev-cat" class="field-label">Tipo de evento <span class="req">*</span></label>
              <select id="ev-cat" name="category" class="select ${errs.category ? 'invalid' : ''}">
                <option value="">Selecciona tipo</option>
                ${UDI.mockData.EVENT_CATEGORIES.map((c) => `<option value="${e(c)}">${e(c)}</option>`).join('')}
              </select>
              ${errs.category ? `<div class="field-error" role="alert">${e(errs.category)}</div>` : ''}
            </div>

            <div class="field-group">
              <label for="ev-seats" class="field-label">Cupos disponibles <span class="req">*</span></label>
              <input id="ev-seats" name="seatsTotal" type="number" min="5" max="1000" value="40" class="input ${errs.seatsTotal ? 'invalid' : ''}" />
              ${errs.seatsTotal ? `<div class="field-error" role="alert">${e(errs.seatsTotal)}</div>` : ''}
            </div>
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="ev-date" class="field-label">Fecha <span class="req">*</span></label>
              <input id="ev-date" name="date" type="date" class="input ${errs.date ? 'invalid' : ''}" />
              ${errs.date ? `<div class="field-error" role="alert">${e(errs.date)}</div>` : ''}
            </div>

            <div class="field-group">
              <label for="ev-time" class="field-label">Hora <span class="req">*</span></label>
              <input id="ev-time" name="time" type="text" class="input ${errs.time ? 'invalid' : ''}" placeholder="Ej. 18:30 – 20:30" />
              ${errs.time ? `<div class="field-error" role="alert">${e(errs.time)}</div>` : ''}
            </div>
          </div>

          <div class="field-group">
            <label for="ev-place" class="field-label">Aula / Sede UDI <span class="req">*</span></label>
            <input id="ev-place" name="place" type="text" class="input ${errs.place ? 'invalid' : ''}" placeholder="Ej. Laboratorio Mac 1 • Campus UDI Av. Banzer km 6" />
            ${errs.place ? `<div class="field-error" role="alert">${e(errs.place)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="ev-desc" class="field-label">Descripción académica <span class="req">*</span></label>
            <textarea id="ev-desc" name="description" class="textarea ${errs.description ? 'invalid' : ''}" placeholder="Detalla objetivos del taller/charla, público recomendado y materiales requeridos..."></textarea>
            ${errs.description ? `<div class="field-error" role="alert">${e(errs.description)}</div>` : ''}
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Publicar Evento en Agenda</button>
        </div>
      </form>
    `;
  }

  function renderGraduateWorkModal(workId) {
    const state = UDI.app.getState();
    const e = UDI.validators.escapeHtml;
    const errs = modalState.formErrors;
    const existing = workId
      ? (state.graduatePortfolio || []).find((w) => w.id === workId)
      : null;

    return `
      <div class="modal-header">
        <div>
          <span class="badge badge-dark">Portafolio Profesional Egresado</span>
          <h2 id="modal-heading" class="h3" style="margin-top:4px;">${existing ? 'Editar Proyecto Profesional' : 'Nuevo Proyecto Profesional'}</h2>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar formulario profesional">✕</button>
      </div>

      <form data-form="save-graduate-work" data-id="${e(existing ? existing.id : '')}" style="display:contents;" novalidate>
        <div class="modal-body">
          <div class="field-group">
            <label for="gw-title" class="field-label">Título del proyecto <span class="req">*</span></label>
            <input id="gw-title" name="title" type="text" class="input ${errs.title ? 'invalid' : ''}" value="${e(existing ? existing.title : '')}" placeholder="Ej. Rebranding Corporativo Santa Cruz" />
            ${errs.title ? `<div class="field-error" role="alert">${e(errs.title)}</div>` : ''}
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="gw-disc" class="field-label">Especialidad <span class="req">*</span></label>
              <select id="gw-disc" name="discipline" class="select ${errs.discipline ? 'invalid' : ''}">
                <option value="">Selecciona especialidad</option>
                ${UDI.mockData.DISCIPLINES.map((d) => `<option value="${e(d)}" ${existing && existing.discipline === d ? 'selected' : ''}>${e(d)}</option>`).join('')}
              </select>
              ${errs.discipline ? `<div class="field-error" role="alert">${e(errs.discipline)}</div>` : ''}
            </div>

            <div class="field-group">
              <label for="gw-year" class="field-label">Año <span class="req">*</span></label>
              <input id="gw-year" name="year" type="text" class="input ${errs.year ? 'invalid' : ''}" value="${e(existing ? existing.year : '2026')}" placeholder="2026" />
              ${errs.year ? `<div class="field-error" role="alert">${e(errs.year)}</div>` : ''}
            </div>
          </div>

          <div class="field-group">
            <label for="gw-client" class="field-label">Cliente / Estudio / Contexto <span class="req">*</span></label>
            <input id="gw-client" name="clientOrContext" type="text" class="input ${errs.clientOrContext ? 'invalid' : ''}" value="${e(existing ? existing.clientOrContext : '')}" placeholder="Ej. Estudio Machete Creativo" />
            ${errs.clientOrContext ? `<div class="field-error" role="alert">${e(errs.clientOrContext)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="gw-tools" class="field-label">Herramientas (separadas por coma) <span class="req">*</span></label>
            <input id="gw-tools" name="tools" type="text" class="input ${errs.tools ? 'invalid' : ''}" value="${e(existing ? (existing.tools || []).join(', ') : '')}" placeholder="Illustrator, Figma, KeyShot" />
            ${errs.tools ? `<div class="field-error" role="alert">${e(errs.tools)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="gw-url" class="field-label">Enlace al caso completo (opcional — URL)</label>
            <input id="gw-url" name="externalUrl" type="url" class="input ${errs.externalUrl ? 'invalid' : ''}" value="${e(existing ? existing.externalUrl : '')}" placeholder="https://www.behance.net/..." />
            ${errs.externalUrl ? `<div class="field-error" role="alert">${e(errs.externalUrl)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="gw-desc" class="field-label">Ficha técnica y resultados <span class="req">*</span></label>
            <textarea id="gw-desc" name="description" class="textarea ${errs.description ? 'invalid' : ''}" placeholder="Describe el desafío, solución visual y resultados alcanzados...">${e(existing ? existing.description : '')}</textarea>
            ${errs.description ? `<div class="field-error" role="alert">${e(errs.description)}</div>` : ''}
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">${existing ? 'Guardar Cambios' : 'Publicar en Portafolio Profesional'}</button>
        </div>
      </form>
    `;
  }

  function renderApplySpeakerModal(preselectedEventId) {
    const state = UDI.app.getState();
    const e = UDI.validators.escapeHtml;
    const errs = modalState.formErrors;

    return `
      <div class="modal-header">
        <div>
          <span class="badge badge-dark">Portal Egresado • Eventos UDI</span>
          <h2 id="modal-heading" class="h3" style="margin-top:4px;">Postular como Expositor o Mentor</h2>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar postulación a evento">✕</button>
      </div>

      <form data-form="apply-event-speaker" style="display:contents;" novalidate>
        <div class="modal-body">
          <div class="field-group">
            <label for="sp-event" class="field-label">Evento académico UDI <span class="req">*</span></label>
            <select id="sp-event" name="eventId" class="select ${errs.eventId ? 'invalid' : ''}">
              <option value="">Selecciona un evento de la agenda</option>
              ${(state.events || []).map((ev) => `
                <option value="${e(ev.id)}" ${preselectedEventId === ev.id ? 'selected' : ''}>${e(ev.title)} (${e(UDI.validators.formatDateEs(ev.date))})</option>
              `).join('')}
            </select>
            ${errs.eventId ? `<div class="field-error" role="alert">${e(errs.eventId)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="sp-role" class="field-label">Modalidad de participación <span class="req">*</span></label>
            <select id="sp-role" name="roleType" class="select ${errs.roleType ? 'invalid' : ''}">
              <option value="Expositor">Expositor (Charla / Caso Profesional)</option>
              <option value="Mentor">Mentor (Revisión de Portafolios / Feedback)</option>
            </select>
            ${errs.roleType ? `<div class="field-error" role="alert">${e(errs.roleType)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="sp-topic" class="field-label">Tema o enfoque propuesto <span class="req">*</span></label>
            <input id="sp-topic" name="topic" type="text" class="input ${errs.topic ? 'invalid' : ''}" placeholder="Ej. Del portafolio UDI al primer estudio de Branding" />
            ${errs.topic ? `<div class="field-error" role="alert">${e(errs.topic)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="sp-notes" class="field-label">Experiencia y disponibilidad <span class="req">*</span></label>
            <textarea id="sp-notes" name="notes" class="textarea ${errs.notes ? 'invalid' : ''}" placeholder="Resume tu experiencia vinculada al evento y disponibilidad de horario..."></textarea>
            ${errs.notes ? `<div class="field-error" role="alert">${e(errs.notes)}</div>` : ''}
          </div>
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Enviar Solicitud</button>
        </div>
      </form>
    `;
  }

  function renderEditDocenteSubjectsModal() {
    const state = UDI.app.getState();
    const user = UDI.ui.getActiveUser(state);
    const e = UDI.validators.escapeHtml;
    const assigned = Array.isArray(user.teachingSubjectIds) ? user.teachingSubjectIds : [];

    return `
      <div class="modal-header">
        <div>
          <span class="badge badge-red">Perfil Docente UDI</span>
          <h2 id="modal-heading" class="h3" style="margin-top:4px;">Editar Asignaturas Impartidas (1.º–8.º)</h2>
        </div>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="Cerrar selector de asignaturas">✕</button>
      </div>

      <form data-form="save-docente-subjects" style="display:contents;">
        <div class="modal-body">
          <p class="text-xs">Selecciona las asignaturas oficiales del plan de estudios de Diseño Gráfico UDI que impartes este semestre.</p>
          ${UDI.mockData.UDI_SEMESTERS.map((sem) => {
            const subs = UDI.mockData.getSubjectsBySemester(sem);
            return `
              <div class="card-muted" style="padding:10px 12px;">
                <div style="font-weight:800;font-size:0.875rem;margin-bottom:6px;">${sem}.º Semestre</div>
                <div style="display:flex;flex-direction:column;gap:6px;">
                  ${subs.map((sub) => `
                    <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:0.875rem;min-height:36px;">
                      <input type="checkbox" name="subjectIds" value="${e(sub.id)}" ${assigned.includes(sub.id) ? 'checked' : ''} style="width:18px;height:18px;flex-shrink:0;" />
                      <span><strong>${e(sub.code)}</strong> — ${e(sub.name)}</span>
                    </label>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>
          <button type="submit" class="btn btn-primary">Guardar Asignaturas</button>
        </div>
      </form>
    `;
  }

  function renderModal(shouldFocus) {
    const root = document.getElementById('modal-root');
    if (!root || !modalState.activeModal) return;

    const { type, payload } = modalState.activeModal;
    let bodyHtml = '';

    if (type === 'project-detail') {
      bodyHtml = renderProjectDetailModal(payload.id);
    } else if (type === 'request-adjustments') {
      bodyHtml = renderRequestAdjustmentsModal(payload.id);
    } else if (type === 'publish-project') {
      bodyHtml = renderPublishProjectModal();
    } else if (type === 'publish-call') {
      bodyHtml = renderPublishCallModal();
    } else if (type === 'create-event') {
      bodyHtml = renderCreateEventModal();
    } else if (type === 'publish-resource') {
      bodyHtml = renderPublishResourceModal();
    } else if (type === 'graduate-work') {
      bodyHtml = renderGraduateWorkModal(payload.id);
    } else if (type === 'apply-event-speaker') {
      bodyHtml = renderApplySpeakerModal(payload.eventId);
    } else if (type === 'edit-docente-subjects') {
      bodyHtml = renderEditDocenteSubjectsModal();
    } else if (type === 'apply-call') {
      bodyHtml = renderApplyCallModal(payload.id);
    } else if (type === 'report') {
      bodyHtml = renderReportModal(payload);
    } else if (type === 'edit-profile') {
      bodyHtml = renderEditProfileModal();
    }

    root.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-heading" data-backdrop="true">
        <div class="modal-sheet">
          ${bodyHtml}
        </div>
      </div>
    `;

    if (shouldFocus) {
      const dialog = root.querySelector('[role="dialog"]');
      const focusables = getFocusableElements(dialog);
      const target = focusables[0] || root.querySelector('[data-action="close-modal"]');
      if (target && typeof target.focus === 'function') {
        target.focus();
      }
    }
  }

  UDI.modals = {
    modalState,
    openModal,
    closeModal,
    renderModal,
    handleFocusTrap
  };
})(window);
