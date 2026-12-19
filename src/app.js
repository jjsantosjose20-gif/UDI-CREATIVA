/* ==========================================================================
   UDI Creativa — Controlador Principal, Rutas por Rol y Persistencia Segura
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  let state = loadOrInitState();
  let lastChromeKey = '';
  let lastMainHtml = '';
  let searchTimer = null;
  let storageWarningShown = false;

  function loadOrInitState() {
    const saved = UDI.storage.loadState();
    const fresh = UDI.mockData.createInitialState();
    if (!saved) return fresh;
    const merged = Object.assign({}, fresh, saved, {
      isRefreshingFeed: false
    });
    if (!merged.session || typeof merged.session !== 'object') {
      merged.session = fresh.session;
    }
    if (!Array.isArray(merged.userNotifications)) {
      merged.userNotifications = [];
    }
    if (!Array.isArray(merged.graduatePortfolio)) {
      merged.graduatePortfolio = fresh.graduatePortfolio;
    }
    if (!Array.isArray(merged.eventSpeakerApplications)) {
      merged.eventSpeakerApplications = fresh.eventSpeakerApplications;
    }
    // Aterrizaje diferenciado al restaurar sesión según rol
    if (merged.session.isAuthenticated) {
      if (
        merged.session.verifiedRole === 'Docente' &&
        merged.session.docenteCodeVerified &&
        (!saved.route || saved.route === 'inicio')
      ) {
        merged.route = 'panel-docente';
      } else if (
        merged.session.verifiedRole === 'Egresado' &&
        (!saved.route || saved.route === 'inicio')
      ) {
        merged.route = 'portal-egresado';
      }
    }
    return merged;
  }

  function persist() {
    const res = UDI.storage.saveState(state);
    if (!res.ok && !storageWarningShown && res.warning) {
      storageWarningShown = true;
      showToast(res.warning, 'error');
    }
  }

  function announce(message) {
    const announcer = document.getElementById('a11y-announcer');
    if (!announcer) return;
    announcer.textContent = '';
    setTimeout(() => {
      announcer.textContent = message;
    }, 20);
  }

  function showToast(message, variant) {
    announce(message);
    const root = document.getElementById('toast-root');
    if (!root) return;

    const toast = document.createElement('div');
    toast.className = 'toast ' + (variant || '');
    toast.textContent = message;
    root.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3600);
  }

  function pushUserNotification(userId, payload) {
    if (!userId) return;
    state.userNotifications = Array.isArray(state.userNotifications) ? state.userNotifications : [];
    state.userNotifications.unshift({
      id: 'notif_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      userId,
      type: payload.type || 'info',
      title: payload.title || 'Aviso Institucional UDI',
      message: payload.message || '',
      read: false,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
    });
  }

  function findOrCreateChat(userAId, userBId) {
    let chat = (state.chats || []).find(
      (c) => Array.isArray(c.members) && c.members.includes(userAId) && c.members.includes(userBId)
    );
    if (!chat) {
      chat = {
        id: 'chat_' + userAId + '_' + userBId,
        members: [userAId, userBId],
        unreadBy: { [userAId]: 0, [userBId]: 0 },
        messages: []
      };
      state.chats.unshift(chat);
    }
    return chat;
  }

  function sendDirectChatNotice(senderId, recipientId, messageText) {
    if (!senderId || !recipientId || senderId === recipientId) return null;
    const chat = findOrCreateChat(senderId, recipientId);
    const now = new Date();
    const hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    chat.messages.push({
      id: 'm_sys_' + Date.now() + '_' + Math.random().toString(36).slice(2, 4),
      senderId,
      text: messageText,
      time: hhmm,
      pdfAttachment: null
    });
    if (chat.unreadBy) {
      chat.unreadBy[recipientId] = (chat.unreadBy[recipientId] || 0) + 1;
    }
    return chat;
  }

  function applyReportHiddenAndNotify(rep, reasonNote, docenteUser) {
    if (!rep) return;
    const finalNote =
      reasonNote && reasonNote.trim().length >= 8
        ? reasonNote.trim()
        : 'Retirado del feed público por revisión docente conforme a la normativa UDI.';

    rep.status = 'Oculto/Retirado por infracción';
    rep.moderatorNote = finalNote;

    let ownerId = rep.targetOwnerId || '';
    if (rep.targetType === 'Proyecto') {
      const proj = state.projects.find((p) => p.id === rep.targetId);
      if (proj) {
        proj.moderationStatus = 'Oculto/Retirado por infracción';
        proj.moderationNote = finalNote;
        ownerId = ownerId || proj.authorId;
      }
    } else if (rep.targetType === 'Convocatoria') {
      const call = state.calls.find((c) => c.id === rep.targetId);
      if (call) {
        call.moderationStatus = 'Oculto/Retirado por infracción';
        ownerId = ownerId || call.authorId;
      }
    }

    // Retirar del feed público y notificar por bandeja + mensaje directo sin bloquear cuenta
    if (ownerId) {
      const owner = (state.users || []).find((u) => u.id === ownerId);
      if (owner) {
        owner.accountStatus = 'Activa';
        owner.verified = true;
      }
      const actorName = docenteUser ? docenteUser.name : 'Docente UDI';
      pushUserNotification(ownerId, {
        type: 'hidden',
        title: 'Publicación retirada del feed público: ' + rep.targetTitle,
        message: 'Motivo informado por ' + actorName + ': ' + finalNote + ' Tu cuenta institucional continúa activa.'
      });
      if (docenteUser) {
        sendDirectChatNotice(
          docenteUser.id,
          ownerId,
          'Moderación UDI — Tu publicación "' +
            rep.targetTitle +
            '" fue retirada del feed público. Motivo: ' +
            finalNote +
            ' (Tu cuenta permanece activa).'
        );
      }
    }
  }

  function renderDynamicBottomNav() {
    const navEl = document.getElementById('bottom-nav');
    if (!navEl) return;
    const items = UDI.ui.getBottomNavItems(state);
    const e = UDI.validators.escapeHtml;

    navEl.innerHTML = items
      .map((item) => {
        const isCurrent = state.route === item.route;
        return `
          <button
            type="button"
            class="nav-item ${isCurrent ? 'active' : ''}"
            data-nav="${e(item.route)}"
            ${isCurrent ? 'aria-current="page"' : ''}
          >
            ${UDI.ui.renderNavIcon(item.icon)}
            <span>${e(item.label)}</span>
            ${
              item.badge && item.badge > 0
                ? `<span class="nav-badge" aria-label="${item.badge} pendientes">${item.badge}</span>`
                : ''
            }
          </button>
        `;
      })
      .join('');
  }

  function updateChrome() {
    const shell = document.getElementById('app-shell');
    const activeUser = UDI.ui.getActiveUser(state);
    const isAuth = !!activeUser;

    if (shell) {
      shell.classList.toggle('logged-out', !isAuth);
    }

    const unreadChats = isAuth
      ? UDI.ui.getUserChats(state, activeUser.id).reduce((acc, c) => {
          return acc + ((c.unreadBy && c.unreadBy[activeUser.id]) || 0);
        }, 0)
      : 0;

    const pendingReports = state.reports.filter((r) => r.status === 'En revisión').length;
    const pendingProjects = state.projects.filter((p) => !UDI.ui.isProjectApproved(p)).length;
    const isDocente = UDI.ui.isDocenteVerified(state);
    const unreadUserNotices = isAuth
      ? (state.userNotifications || []).filter((n) => n.userId === activeUser.id && !n.read).length
      : 0;
    const govBadgeCount = isDocente ? pendingReports : unreadUserNotices;

    const chromeKey = [
      isAuth ? activeUser.id : 'anon',
      isAuth ? activeUser.name : 'Invitado',
      isAuth ? activeUser.role : 'none',
      state.route,
      unreadChats,
      govBadgeCount,
      isDocente ? pendingProjects : 0
    ].join('|');

    if (chromeKey === lastChromeKey) return;
    lastChromeKey = chromeKey;

    if (!isAuth) return;

    const initials = UDI.validators.getInitials(activeUser.name);
    const avatarEl = document.getElementById('header-avatar');
    const roleLabelEl = document.getElementById('header-role-label');
    const stripNameEl = document.getElementById('strip-user-name');
    const stripRoleEl = document.getElementById('strip-user-role');
    const chatBadge = document.getElementById('badge-chat');
    const reportsBadge = document.getElementById('badge-reports');

    if (avatarEl) {
      avatarEl.textContent = initials;
      avatarEl.className = 'avatar-circle ' + (activeUser.role === 'Docente' ? 'docente' : '');
    }
    if (roleLabelEl) roleLabelEl.textContent = activeUser.role;
    if (stripNameEl) stripNameEl.textContent = activeUser.name;
    if (stripRoleEl) {
      stripRoleEl.textContent = activeUser.role;
      stripRoleEl.className = 'badge ' + UDI.ui.roleBadgeClass(activeUser.role);
    }

    if (chatBadge) {
      chatBadge.hidden = unreadChats === 0;
      chatBadge.textContent = String(unreadChats);
    }

    if (reportsBadge) {
      reportsBadge.hidden = govBadgeCount === 0;
      reportsBadge.textContent = String(govBadgeCount);
    }

    // Actualiza la barra inferior específica del rol y la sincronización de aria-current="page"
    renderDynamicBottomNav();

    const profBtn = document.getElementById('btn-nav-profile');
    if (profBtn) profBtn.classList.toggle('active', state.route === 'perfil');

    const chatBtn = document.getElementById('btn-nav-chat');
    if (chatBtn) chatBtn.classList.toggle('active', state.route === 'chat');

    const govBtn = document.getElementById('btn-nav-governance');
    if (govBtn) govBtn.classList.toggle('active', state.route === 'normas');
  }

  function renderApp(force) {
    updateChrome();
    const main = document.getElementById('main-content');
    if (!main) return;

    const activeUser = UDI.ui.getActiveUser(state);
    let nextHtml = '';

    if (!activeUser) {
      nextHtml = UDI.views.login(state);
    } else {
      const fallbackRoute = UDI.ui.getDefaultRouteForRole(
        activeUser.role,
        UDI.ui.isDocenteVerified(state)
      );
      const renderer = UDI.views[state.route] || UDI.views[fallbackRoute] || UDI.views.inicio;
      nextHtml = renderer(state);
    }

    if (!force && nextHtml === lastMainHtml) return;
    lastMainHtml = nextHtml;
    main.innerHTML = nextHtml;

    if (activeUser && state.route === 'chat') {
      const chatBox = document.getElementById('chat-scroll-box');
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
    }
  }

  function navigateTo(route) {
    const activeUser = UDI.ui.getActiveUser(state);
    if (!activeUser) {
      renderApp(true);
      return;
    }

    let resolvedRoute = route;
    // Al pulsar el logotipo / inicio, cada rol aterriza en su vista principal dedicada
    if (route === 'inicio' && activeUser.role !== 'Estudiante') {
      resolvedRoute = UDI.ui.getDefaultRouteForRole(
        activeUser.role,
        UDI.ui.isDocenteVerified(state)
      );
    }

    if (!UDI.views[resolvedRoute]) return;
    if (state.route === resolvedRoute && lastMainHtml) return;

    state.route = resolvedRoute;
    if (resolvedRoute === 'chat') {
      const available = UDI.ui.getUserChats(state, activeUser.id);
      if (available.length && !available.some((c) => c.id === state.activeChatId)) {
        state.activeChatId = available[0].id;
      }
      const curr = state.chats.find((c) => c.id === state.activeChatId);
      if (curr && curr.unreadBy) curr.unreadBy[activeUser.id] = 0;
    }

    persist();
    renderApp(true);
    const main = document.getElementById('main-content');
    if (main) main.scrollTop = 0;
    global.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function runProgressivePdfDownload(dlKey, pdfObj, docSpec, onUpdate) {
    const dlMap = UDI.modals.modalState.downloadStates;
    dlMap[dlKey] = { status: 'downloading', progress: 20 };
    onUpdate();

    let step = 20;
    const timer = setInterval(async () => {
      step += 35;
      if (step < 100) {
        dlMap[dlKey] = { status: 'downloading', progress: step };
        onUpdate();
        return;
      }
      clearInterval(timer);
      dlMap[dlKey] = { status: 'downloading', progress: 100 };
      onUpdate();

      const ok = await UDI.pdfEngine.downloadPdfAttachment(pdfObj, docSpec);
      if (ok) {
        dlMap[dlKey] = { status: 'completed', progress: 100 };
        showToast('Descarga completada: ' + ((pdfObj && pdfObj.name) || 'documento-udi.pdf'), 'success');
      } else {
        dlMap[dlKey] = { status: 'error', progress: 0 };
        showToast('Error al generar la descarga. Usa "Reintentar".', 'error');
      }
      onUpdate();
    }, 180);
  }

  function handleAction(action, el) {
    const id = el.getAttribute('data-id');
    const val = el.getAttribute('data-value');
    const activeUser = UDI.ui.getActiveUser(state);

    if (action === 'toggle-login-password') {
      syncLoginDraftFromDom();
      UDI.loginFormState.showPassword = !UDI.loginFormState.showPassword;
      renderApp(true);
      return;
    }

    if (action === 'toggle-docente-code-field') {
      syncLoginDraftFromDom();
      UDI.loginFormState.requireDocenteField = !!el.checked;
      renderApp(true);
      return;
    }

    if (action === 'prefill-login') {
      const targetUser = (state.users || []).find((u) => u.id === id);
      if (!targetUser) return;
      UDI.loginFormState.email = targetUser.institutionalEmail;
      UDI.loginFormState.ci = targetUser.ci;
      UDI.loginFormState.password = targetUser.password;
      UDI.loginFormState.docenteCode =
        targetUser.assignedRole === 'Docente' ? UDI.mockData.DOCENTE_INSTITUTIONAL_CODE : '';
      UDI.loginFormState.requireDocenteField = targetUser.assignedRole === 'Docente';
      UDI.loginFormState.errors = {};
      renderApp(true);
      announce('Credenciales institucionales de ' + targetUser.name + ' cargadas.');
      return;
    }

    if (!activeUser) return;

    switch (action) {
      case 'logout-session':
        UDI.modals.closeModal();
        state.session = {
          isAuthenticated: false,
          userId: null,
          verifiedRole: null,
          docenteCodeVerified: false,
          loginAt: null
        };
        state.activeUserId = null;
        state.route = 'inicio';
        UDI.loginFormState.email = '';
        UDI.loginFormState.ci = '';
        UDI.loginFormState.password = '';
        UDI.loginFormState.docenteCode = '';
        UDI.loginFormState.requireDocenteField = false;
        UDI.loginFormState.errors = {};
        persist();
        renderApp(true);
        showToast('Sesión cerrada. Ingresa con otra cuenta institucional UDI.');
        break;

      case 'mark-notices-read':
        (state.userNotifications || []).forEach((n) => {
          if (n.userId === activeUser.id) n.read = true;
        });
        persist();
        renderApp(true);
        showToast('Avisos marcados como leídos.');
        break;

      case 'open-portfolio-discipline':
        state.portfolioFilter = val || 'Todas';
        state.portfolioSearch = '';
        navigateTo('portafolio');
        break;

      case 'open-docente-reports':
        state.governanceTab = 'docente';
        state.route = 'normas';
        persist();
        renderApp(true);
        break;

      case 'open-docente-panel':
        state.route = 'panel-docente';
        persist();
        renderApp(true);
        break;

      case 'set-portfolio-filter':
        state.portfolioFilter = val || 'Todas';
        persist();
        renderApp(true);
        break;

      case 'reset-portfolio-filters':
        state.portfolioFilter = 'Todas';
        state.portfolioSearch = '';
        persist();
        renderApp(true);
        break;

      case 'reset-calls-filters':
        state.callsTypeFilter = 'Todas';
        state.callsModalityFilter = 'Todas';
        state.callsDeadlineFilter = 'Todas';
        state.callsSearch = '';
        persist();
        renderApp(true);
        break;

      case 'toggle-save-call': {
        const call = state.calls.find((c) => c.id === id);
        if (call) {
          call.saved = !call.saved;
          persist();
          lastMainHtml = '';
          el.className = 'btn btn-sm ' + (call.saved ? 'btn-dark' : 'btn-secondary');
          el.setAttribute('aria-pressed', call.saved ? 'true' : 'false');
          el.textContent = call.saved ? 'Guardada ★' : 'Guardar ☆';
          showToast(call.saved ? 'Convocatoria guardada.' : 'Convocatoria quitada de guardados.');
        }
        break;
      }

      case 'toggle-like': {
        const proj = state.projects.find((p) => p.id === id);
        if (proj) {
          proj.likedByMe = !proj.likedByMe;
          proj.likes += proj.likedByMe ? 1 : -1;
          persist();
          lastMainHtml = '';
          document.querySelectorAll(`[data-action="toggle-like"][data-id="${id}"]`).forEach((btn) => {
            btn.className = 'btn btn-sm ' + (proj.likedByMe ? 'btn-primary' : 'btn-secondary');
            btn.setAttribute('aria-pressed', proj.likedByMe ? 'true' : 'false');
            btn.setAttribute('aria-label', 'Me gusta (' + proj.likes + ')');
            btn.textContent = btn.closest('#modal-root') ? `♥ Me gusta (${proj.likes})` : `♥ ${proj.likes}`;
          });
          announce('Me gusta actualizado a ' + proj.likes);
        }
        break;
      }

      case 'open-project':
        UDI.modals.openModal('project-detail', { id });
        break;

      case 'open-request-adjustments':
        if (!UDI.ui.isDocenteVerified(state)) {
          showToast('Solo un Docente verificado puede solicitar ajustes.', 'error');
          break;
        }
        UDI.modals.openModal('request-adjustments', { id });
        break;

      case 'open-publish':
        UDI.modals.openModal('publish-project', {});
        break;

      case 'open-publish-call':
        if (!UDI.ui.canPublishCalls(state)) {
          showToast('Solo Docentes y Egresados pueden publicar convocatorias.', 'error');
          break;
        }
        UDI.modals.openModal('publish-call', {});
        break;

      case 'open-create-event':
        if (!UDI.ui.canCreateEvents(state)) {
          showToast('Solo el rol Docente verificado puede crear eventos académicos.', 'error');
          break;
        }
        UDI.modals.openModal('create-event', {});
        break;

      case 'open-publish-resource':
        if (!UDI.ui.canManageResources(state)) {
          showToast('Solo el rol Docente verificado puede cargar recursos educativos.', 'error');
          break;
        }
        UDI.modals.openModal('publish-resource', {});
        break;

      case 'open-edit-docente-subjects':
        if (!UDI.ui.isDocenteVerified(state)) {
          showToast('Solo el rol Docente puede editar sus asignaturas.', 'error');
          break;
        }
        UDI.modals.openModal('edit-docente-subjects', {});
        break;

      case 'open-graduate-work':
        if (!UDI.ui.isEgresado(state)) {
          showToast('Disponible exclusivamente en el Portal Egresado.', 'error');
          break;
        }
        UDI.modals.openModal('graduate-work', { id: id || '' });
        break;

      case 'delete-graduate-work': {
        if (!UDI.ui.isEgresado(state)) break;
        const idx = (state.graduatePortfolio || []).findIndex(
          (w) => w.id === id && w.authorId === activeUser.id
        );
        if (idx >= 0) {
          state.graduatePortfolio.splice(idx, 1);
          persist();
          renderApp(true);
          showToast('Proyecto eliminado de tu portafolio profesional.');
        }
        break;
      }

      case 'move-graduate-work': {
        if (!UDI.ui.isEgresado(state)) break;
        const dir = el.getAttribute('data-dir');
        const list = (state.graduatePortfolio || [])
          .filter((w) => w.authorId === activeUser.id)
          .sort((a, b) => (a.order || 0) - (b.order || 0));
        const pos = list.findIndex((w) => w.id === id);
        if (pos < 0) break;
        const swapWith = dir === 'up' ? pos - 1 : pos + 1;
        if (swapWith < 0 || swapWith >= list.length) break;
        const tmp = list[pos];
        list[pos] = list[swapWith];
        list[swapWith] = tmp;
        list.forEach((item, i) => {
          item.order = i + 1;
        });
        persist();
        renderApp(true);
        showToast('Orden del portafolio actualizado.');
        break;
      }

      case 'open-apply-speaker':
        if (!UDI.ui.isEgresado(state)) {
          showToast('La postulación como expositor o mentor corresponde al rol Egresado.', 'error');
          break;
        }
        UDI.modals.openModal('apply-event-speaker', { eventId: id || '' });
        break;

      case 'delete-resource': {
        if (!UDI.ui.canManageResources(state)) {
          showToast('Solo el rol Docente puede retirar recursos educativos.', 'error');
          break;
        }
        const idx = state.resources.findIndex((r) => r.id === id);
        if (idx >= 0) {
          const removed = state.resources.splice(idx, 1)[0];
          persist();
          renderApp(true);
          showToast('Recurso retirado: ' + removed.title);
        }
        break;
      }

      case 'docente-project-decision': {
        if (!UDI.ui.isDocenteVerified(state)) {
          showToast('Solo un Docente con código institucional verificado puede aprobar proyectos.', 'error');
          break;
        }
        const proj = state.projects.find((p) => p.id === id);
        const decision = el.getAttribute('data-decision');
        if (!proj || !decision) break;

        proj.moderationStatus = decision;
        if (decision === 'Aprobado') {
          proj.validatedById = activeUser.id;
          proj.validatedByName = activeUser.name;
          proj.moderationNote =
            'Validado por Docente ' + activeUser.name + ' para el catálogo público de Portafolio.';
        } else {
          proj.validatedById = null;
          proj.validatedByName = '';
          proj.moderationNote =
            'Observado por ' + activeUser.name + ': revisar citación de autoría y fuentes.';
        }

        persist();
        if (UDI.modals.modalState.activeModal && UDI.modals.modalState.activeModal.type === 'project-detail') {
          UDI.modals.closeModal();
        }
        renderApp(true);
        showToast(
          decision === 'Aprobado'
            ? 'Proyecto aprobado con sello Validado por Docente.'
            : 'Proyecto marcado como Observado.',
          'success'
        );
        break;
      }

      case 'hide-and-notify-report': {
        if (!UDI.ui.isDocenteVerified(state)) {
          showToast('Solo un Docente verificado puede ocultar publicaciones.', 'error');
          break;
        }
        const rep = state.reports.find((r) => r.id === id);
        if (!rep) break;
        const noteEl = document.getElementById('mod-note-' + id);
        const typedNote = noteEl ? noteEl.value.trim() : '';
        if (typedNote.length < 8) {
          showToast('Escribe el motivo para notificar al estudiante (mínimo 8 caracteres).', 'error');
          if (noteEl) noteEl.focus();
          break;
        }
        applyReportHiddenAndNotify(rep, typedNote, activeUser);
        persist();
        renderApp(true);
        showToast('Publicación retirada del feed público y notificación enviada sin bloquear la cuenta.', 'success');
        break;
      }

      case 'open-apply-call':
        UDI.modals.openModal('apply-call', { id });
        break;

      case 'open-edit-profile':
        UDI.modals.openModal('edit-profile', {});
        break;

      case 'open-report': {
        const targetType = el.getAttribute('data-target-type') || 'Contenido';
        const targetId = el.getAttribute('data-target-id') || '';
        const extra = el.getAttribute('data-extra') || '';
        let targetTitle = extra || targetId;
        let targetOwnerId = '';

        if (targetType === 'Proyecto') {
          const p = state.projects.find((x) => x.id === targetId);
          if (p) {
            targetTitle = p.title;
            targetOwnerId = p.authorId;
          }
        } else if (targetType === 'Convocatoria') {
          const c = state.calls.find((x) => x.id === targetId);
          if (c) {
            targetTitle = c.title + ' (' + c.organization + ')';
            targetOwnerId = c.authorId || '';
          }
        } else if (targetType === 'Comentario') {
          targetTitle = 'Comentario en: ' + (extra || 'Proyecto');
        }

        UDI.modals.openModal('report', {
          targetType,
          targetId,
          targetTitle,
          targetOwnerId
        });
        break;
      }

      case 'close-modal':
        UDI.modals.closeModal();
        break;

      case 'toggle-zoom':
        UDI.modals.modalState.zoomed = !UDI.modals.modalState.zoomed;
        UDI.modals.renderModal(false);
        break;

      case 'toggle-apply-project': {
        const pid = el.value;
        const arr = UDI.modals.modalState.selectedPortfolioIds;
        const idx = arr.indexOf(pid);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(pid);
        break;
      }

      case 'remove-pdf': {
        const ctx = el.getAttribute('data-context');
        if (ctx === 'project') {
          UDI.modals.modalState.projectPdf = null;
          UDI.modals.modalState.projectPdfError = '';
          UDI.modals.renderModal(false);
        } else if (ctx === 'apply') {
          UDI.modals.modalState.applyPdf = null;
          UDI.modals.modalState.applyPdfError = '';
          UDI.modals.renderModal(false);
        } else if (ctx === 'resource') {
          UDI.modals.modalState.resourcePdf = null;
          UDI.modals.modalState.resourcePdfError = '';
          UDI.modals.renderModal(false);
        } else if (ctx === 'chat') {
          UDI.chatComposerState.pendingPdf = null;
          UDI.chatComposerState.pdfError = '';
          renderApp(true);
        }
        break;
      }

      case 'download-resource': {
        const res = state.resources.find((r) => r.id === id);
        if (!res) break;
        const docSpec = {
          title: res.title,
          subtitle: 'Recursos Educativos • Carrera de Diseño Gráfico UDI (Santa Cruz - Bolivia)',
          meta: res.category + ' • Autor: ' + res.author + ' • ' + res.format,
          sections: res.docSections || [{ heading: 'Descripción', body: res.description }]
        };
        const pdfTarget = res.pdfAttachment || { name: res.filename };
        runProgressivePdfDownload('res_' + res.id, pdfTarget, docSpec, () => renderApp(true));
        break;
      }

      case 'download-project-pdf': {
        const proj = state.projects.find((p) => p.id === id);
        if (!proj || !proj.pdfAttachment) break;
        const author = UDI.ui.findUser(state, proj.authorId);
        const docSpec = {
          title: 'Memoria de Proyecto: ' + proj.title,
          subtitle: 'Portafolio UDI Creativa • ' + proj.discipline,
          meta: 'Autor: ' + author.name + ' (' + proj.semester + ') • Herramientas: ' + proj.tools.join(', '),
          sections: [
            { heading: 'Descripción Conceptual', body: proj.description },
            {
              heading: 'Ficha Técnica',
              body:
                'Disciplina: ' +
                proj.discipline +
                '\nHerramientas: ' +
                proj.tools.join(', ') +
                '\nEstado de verificación: ' +
                proj.moderationStatus
            }
          ]
        };
        runProgressivePdfDownload('proj_pdf_' + proj.id, proj.pdfAttachment, docSpec, () => UDI.modals.renderModal(false));
        break;
      }

      case 'download-chat-pdf': {
        const chatId = el.getAttribute('data-chat-id');
        const msgId = el.getAttribute('data-msg-id');
        const chat = state.chats.find((c) => c.id === chatId);
        const msg = chat && chat.messages.find((m) => m.id === msgId);
        if (!msg || !msg.pdfAttachment) break;
        runProgressivePdfDownload('chat_pdf_' + msg.id, msg.pdfAttachment, null, () => renderApp(true));
        break;
      }

      case 'set-events-mode':
        state.eventsViewMode = val || 'lista';
        persist();
        renderApp(true);
        break;

      case 'set-events-category':
        state.eventsCategoryFilter = val || 'Todos';
        persist();
        renderApp(true);
        break;

      case 'select-event-day': {
        const dayNum = parseInt(el.getAttribute('data-day'), 10);
        state.selectedEventDay = state.selectedEventDay === dayNum ? null : dayNum;
        persist();
        renderApp(true);
        break;
      }

      case 'clear-event-day':
        state.selectedEventDay = null;
        persist();
        renderApp(true);
        break;

      case 'reset-events-filters':
        state.eventsCategoryFilter = 'Todos';
        state.selectedEventDay = null;
        persist();
        renderApp(true);
        break;

      case 'toggle-event-register': {
        const ev = state.events.find((x) => x.id === id);
        if (!ev) break;
        ev.registeredBy = Array.isArray(ev.registeredBy) ? ev.registeredBy : [];
        const regIdx = ev.registeredBy.indexOf(activeUser.id);
        const isReg = regIdx >= 0;

        if (!isReg && ev.seatsTaken >= ev.seatsTotal) {
          showToast('Este evento ya alcanzó el límite de cupos.', 'error');
          break;
        }
        if (isReg) {
          ev.registeredBy.splice(regIdx, 1);
          ev.seatsTaken = Math.max(0, ev.seatsTaken - 1);
        } else {
          ev.registeredBy.push(activeUser.id);
          ev.seatsTaken += 1;
        }
        persist();
        renderApp(true);
        showToast(!isReg ? 'Registro de asistencia confirmado para "' + ev.title + '".' : 'Asistencia cancelada.', 'success');
        break;
      }

      case 'toggle-event-reminder': {
        const ev = state.events.find((x) => x.id === id);
        if (!ev) break;
        ev.reminderBy = Array.isArray(ev.reminderBy) ? ev.reminderBy : [];
        const remIdx = ev.reminderBy.indexOf(activeUser.id);
        const nowActive = remIdx < 0;
        if (nowActive) ev.reminderBy.push(activeUser.id);
        else ev.reminderBy.splice(remIdx, 1);

        persist();
        lastMainHtml = '';
        el.className = 'btn btn-sm ' + (nowActive ? 'btn-dark' : 'btn-secondary');
        el.setAttribute('aria-pressed', nowActive ? 'true' : 'false');
        el.textContent = nowActive ? '🔔 Recordatorio activo' : '🔔 Activar recordatorio';
        showToast(nowActive ? 'Recordatorio activado para el ' + UDI.validators.formatDateEs(ev.date) + '.' : 'Recordatorio desactivado.');
        break;
      }

      case 'set-resources-category':
        state.resourcesCategoryFilter = val || 'Todos';
        persist();
        renderApp(true);
        break;

      case 'reset-resources-filters':
        state.resourcesCategoryFilter = 'Todos';
        state.resourcesSemesterFilter = 'Todos';
        state.resourcesSubjectFilter = 'Todas';
        state.resourcesSearch = '';
        persist();
        renderApp(true);
        break;

      case 'select-chat': {
        state.activeChatId = id;
        const c = state.chats.find((x) => x.id === id);
        if (c && c.unreadBy) c.unreadBy[activeUser.id] = 0;
        persist();
        renderApp(true);
        break;
      }

      case 'set-gov-tab':
        state.governanceTab = val || 'normas';
        persist();
        renderApp(true);
        break;

      default:
        break;
    }
  }

  function syncLoginDraftFromDom() {
    const emailEl = document.getElementById('login-email');
    const ciEl = document.getElementById('login-ci');
    const passEl = document.getElementById('login-password');
    const codeEl = document.getElementById('login-docente-code');
    if (emailEl) UDI.loginFormState.email = emailEl.value;
    if (ciEl) UDI.loginFormState.ci = ciEl.value;
    if (passEl) UDI.loginFormState.password = passEl.value;
    if (codeEl) UDI.loginFormState.docenteCode = codeEl.value;
  }

  document.addEventListener('click', (ev) => {
    const backdrop = ev.target.closest('[data-backdrop="true"]');
    if (backdrop && ev.target === backdrop) {
      UDI.modals.closeModal();
      return;
    }

    const navBtn = ev.target.closest('[data-nav]');
    if (navBtn) {
      const targetRoute = navBtn.getAttribute('data-nav');
      UDI.modals.closeModal();
      navigateTo(targetRoute);
      return;
    }

    const actionEl = ev.target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.getAttribute('data-action');
      handleAction(action, actionEl);
    }
  });

  document.addEventListener('input', (ev) => {
    const searchField = ev.target.getAttribute('data-search');
    if (searchField) {
      state[searchField] = ev.target.value;
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        const liveInput = document.querySelector(`[data-search="${searchField}"]`);
        const pos = liveInput ? liveInput.selectionStart : null;
        persist();
        renderApp(true);
        const restored = document.querySelector(`[data-search="${searchField}"]`);
        if (restored) {
          restored.focus();
          if (pos !== null) {
            try {
              restored.setSelectionRange(pos, pos);
            } catch (_) {}
          }
        }
      }, 120);
    }
  });

  document.addEventListener('change', async (ev) => {
    const catalogSemTarget = ev.target.getAttribute('data-catalog-semester');
    if (catalogSemTarget) {
      const semNum = Number(ev.target.value) || 1;
      const subs = UDI.mockData.getSubjectsBySemester(semNum);
      if (catalogSemTarget === 'project') {
        UDI.modals.modalState.projectSemester = semNum;
        UDI.modals.modalState.projectSubjectId = subs.length ? subs[0].id : '';
        const subjSelect = document.getElementById('proj-subject');
        if (subjSelect) {
          subjSelect.innerHTML = subs
            .map(
              (sub) =>
                `<option value="${UDI.validators.escapeHtml(sub.id)}">${UDI.validators.escapeHtml(sub.code)} — ${UDI.validators.escapeHtml(sub.name)} (${UDI.validators.escapeHtml(sub.area)})</option>`
            )
            .join('');
        }
      } else if (catalogSemTarget === 'resource') {
        UDI.modals.modalState.resourceSemester = semNum;
        UDI.modals.modalState.resourceSubjectId = subs.length ? subs[0].id : '';
        const subjSelect = document.getElementById('res-subject');
        if (subjSelect) {
          subjSelect.innerHTML = subs
            .map(
              (sub) =>
                `<option value="${UDI.validators.escapeHtml(sub.id)}">${UDI.validators.escapeHtml(sub.code)} — ${UDI.validators.escapeHtml(sub.name)} (${UDI.validators.escapeHtml(sub.area)})</option>`
            )
            .join('');
        }
      }
      return;
    }

    const filterKey = ev.target.getAttribute('data-filter-select');
    if (filterKey) {
      state[filterKey] = ev.target.value;
      if (filterKey === 'resourcesSemesterFilter') {
        const sem = state.resourcesSemesterFilter;
        if (sem !== 'Todos' && state.resourcesSubjectFilter !== 'Todas') {
          const subj = UDI.mockData.findSubjectById(state.resourcesSubjectFilter);
          if (!subj || Number(subj.semester) !== Number(sem)) {
            state.resourcesSubjectFilter = 'Todas';
          }
        }
      }
      persist();
      renderApp(true);
      return;
    }

    const pdfContext = ev.target.getAttribute('data-pdf-input');
    if (pdfContext) {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const result = await UDI.pdfEngine.validatePdfFile(file);

      if (pdfContext === 'project') {
        if (result.valid) {
          UDI.modals.modalState.projectPdf = result.pdf;
          UDI.modals.modalState.projectPdfError = '';
          showToast('PDF adjuntado correctamente.', 'success');
        } else {
          UDI.modals.modalState.projectPdf = null;
          UDI.modals.modalState.projectPdfError = result.error;
          showToast(result.error, 'error');
        }
        UDI.modals.renderModal(false);
      } else if (pdfContext === 'apply') {
        if (result.valid) {
          UDI.modals.modalState.applyPdf = result.pdf;
          UDI.modals.modalState.applyPdfError = '';
          showToast('CV/Dossier PDF adjuntado.', 'success');
        } else {
          UDI.modals.modalState.applyPdf = null;
          UDI.modals.modalState.applyPdfError = result.error;
          showToast(result.error, 'error');
        }
        UDI.modals.renderModal(false);
      } else if (pdfContext === 'resource') {
        if (result.valid) {
          UDI.modals.modalState.resourcePdf = result.pdf;
          UDI.modals.modalState.resourcePdfError = '';
          showToast('Archivo PDF del recurso validado.', 'success');
        } else {
          UDI.modals.modalState.resourcePdf = null;
          UDI.modals.modalState.resourcePdfError = result.error;
          showToast(result.error, 'error');
        }
        UDI.modals.renderModal(false);
      } else if (pdfContext === 'chat') {
        if (result.valid) {
          UDI.chatComposerState.pendingPdf = result.pdf;
          UDI.chatComposerState.pdfError = '';
          showToast('PDF listo para enviar en el chat.', 'success');
        } else {
          UDI.chatComposerState.pendingPdf = null;
          UDI.chatComposerState.pdfError = result.error;
          showToast(result.error, 'error');
        }
        renderApp(true);
      }
      ev.target.value = '';
      return;
    }

    const imgCtx = ev.target.getAttribute('data-image-input');
    if (imgCtx === 'project') {
      const imgFile = ev.target.files && ev.target.files[0];
      if (!imgFile) return;
      if (!/^image\/(png|jpeg|webp)$/i.test(imgFile.type)) {
        showToast('Selecciona una imagen PNG, JPG o WEBP válida.', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        UDI.modals.modalState.projectCustomImage = reader.result;
        showToast('Imagen de lámina cargada.', 'success');
      };
      reader.readAsDataURL(imgFile);
    }
  });

  document.addEventListener('submit', (ev) => {
    const form = ev.target.closest('form[data-form]');
    if (!form) return;
    ev.preventDefault();

    const formType = form.getAttribute('data-form');
    const id = form.getAttribute('data-id');
    const fd = new FormData(form);

    if (formType === 'login') {
      const fields = {
        email: fd.get('email'),
        ci: fd.get('ci'),
        password: fd.get('password'),
        docenteCode: fd.get('docenteCode')
      };
      UDI.loginFormState.email = String(fields.email || '');
      UDI.loginFormState.ci = String(fields.ci || '');
      UDI.loginFormState.password = String(fields.password || '');
      UDI.loginFormState.docenteCode = String(fields.docenteCode || '');

      const check = UDI.validators.validateLoginForm(
        fields,
        state.users,
        UDI.mockData.DOCENTE_INSTITUTIONAL_CODE
      );

      if (!check.valid) {
        UDI.loginFormState.errors = check.errors;
        if (check.requiresDocenteCode) {
          UDI.loginFormState.requireDocenteField = true;
        }
        renderApp(true);
        showToast('Verifica tus credenciales institucionales UDI.', 'error');
        return;
      }

      const matched = check.matchedUser;
      const isDocenteRole = matched.assignedRole === 'Docente';
      state.session = {
        isAuthenticated: true,
        userId: matched.id,
        verifiedRole: matched.assignedRole,
        docenteCodeVerified: isDocenteRole,
        loginAt: new Date().toISOString()
      };
      state.activeUserId = matched.id;

      // Aterrizaje diferenciado por rol
      state.route = UDI.ui.getDefaultRouteForRole(matched.assignedRole, isDocenteRole);

      UDI.loginFormState.errors = {};
      UDI.loginFormState.password = '';
      UDI.loginFormState.docenteCode = '';

      const userChats = UDI.ui.getUserChats(state, matched.id);
      if (userChats.length) state.activeChatId = userChats[0].id;

      persist();
      renderApp(true);
      showToast(
        isDocenteRole
          ? 'Bienvenida/o ' + matched.name + ' • Panel Docente activo'
          : matched.assignedRole === 'Egresado'
          ? 'Bienvenido/a ' + matched.name + ' • Portal Egresado activo'
          : 'Bienvenido/a ' + matched.name + ' • Rol asignado: Estudiante',
        'success'
      );
      return;
    }

    const activeUser = UDI.ui.getActiveUser(state);
    if (!activeUser) return;

    if (formType === 'request-adjustments') {
      if (!UDI.ui.isDocenteVerified(state)) {
        showToast('Solo un Docente verificado puede solicitar ajustes.', 'error');
        return;
      }
      const observation = String(fd.get('observation') || '').trim();
      if (observation.length < 10) {
        UDI.modals.modalState.formErrors = {
          observation: 'Describe claramente los ajustes requeridos (mínimo 10 caracteres).'
        };
        UDI.modals.renderModal(false);
        return;
      }

      const proj = state.projects.find((p) => p.id === id);
      if (!proj) return;

      proj.moderationStatus = 'Requiere ajustes';
      proj.validatedById = null;
      proj.validatedByName = '';
      proj.moderationNote = observation;

      const chat = sendDirectChatNotice(
        activeUser.id,
        proj.authorId,
        'Curaduría UDI — Solicitud de ajustes para "' + proj.title + '": ' + observation
      );
      if (chat && chat.unreadBy) {
        chat.unreadBy[activeUser.id] = 0;
      }

      pushUserNotification(proj.authorId, {
        type: 'adjustments',
        title: 'Ajustes solicitados en "' + proj.title + '"',
        message: observation + ' (Revisa los detalles en el Chat Interno).'
      });

      if (chat) state.activeChatId = chat.id;
      state.route = 'chat';
      persist();
      UDI.modals.closeModal();
      renderApp(true);
      showToast('Ajustes solicitados. Se abrió el Chat Interno con el autor.', 'success');
      return;
    }

    if (formType === 'publish-project') {
      const fields = {
        title: fd.get('title'),
        discipline: fd.get('discipline'),
        semesterNumber: fd.get('semesterNumber'),
        subjectId: fd.get('subjectId'),
        tools: fd.get('tools'),
        description: fd.get('description'),
        authorshipDeclared: !!fd.get('authorshipDeclared')
      };
      const check = UDI.validators.validateProjectForm(fields);
      if (!check.valid) {
        UDI.modals.modalState.formErrors = check.errors;
        UDI.modals.renderModal(false);
        showToast('Revisa los campos obligatorios marcados en rojo.', 'error');
        return;
      }

      const subj = UDI.mockData.findSubjectById(fields.subjectId);
      const semLabel =
        fields.semesterNumber +
        '.º Semestre • ' +
        (subj ? subj.code + ' ' + subj.name : 'Diseño Gráfico UDI');
      const isTeacher = UDI.ui.isDocenteVerified(state);

      const newProj = {
        id: 'p_' + Date.now(),
        title: String(fields.title).trim(),
        discipline: String(fields.discipline),
        authorId: activeUser.id,
        semesterNumber: Number(fields.semesterNumber),
        subjectId: String(fields.subjectId),
        semester: semLabel,
        tools: String(fields.tools).split(',').map((t) => t.trim()).filter(Boolean),
        description: String(fields.description).trim(),
        artworkKey: 'custom_canvas',
        customImageDataUrl: UDI.modals.modalState.projectCustomImage || null,
        likes: 1,
        likedByMe: true,
        featured: true,
        moderationStatus: isTeacher ? 'Aprobado' : 'En revisión',
        validatedById: isTeacher ? activeUser.id : null,
        validatedByName: isTeacher ? activeUser.name : '',
        moderationNote: isTeacher
          ? 'Validado por Docente ' + activeUser.name + '.'
          : 'Pendiente de validación docente antes de publicarse en el feed público.',
        pdfAttachment: UDI.modals.modalState.projectPdf || null,
        comments: [],
        createdAt: new Date().toISOString().slice(0, 10)
      };

      state.projects.unshift(newProj);
      persist();
      UDI.modals.closeModal();
      renderApp(true);
      showToast(
        isTeacher
          ? 'Proyecto aprobado con sello Validado por Docente.'
          : 'Proyecto enviado a Curaduría (pendiente de validación docente).',
        'success'
      );
      return;
    }

    if (formType === 'publish-call') {
      if (!UDI.ui.canPublishCalls(state)) {
        showToast('Permiso denegado: solo Docentes y Egresados pueden publicar convocatorias.', 'error');
        return;
      }
      const fields = {
        title: fd.get('title'),
        organization: fd.get('organization'),
        type: fd.get('type'),
        modality: fd.get('modality'),
        location: fd.get('location'),
        deadline: fd.get('deadline'),
        compensation: fd.get('compensation'),
        description: fd.get('description'),
        requirements: fd.get('requirements')
      };
      const check = UDI.validators.validateCallForm(fields);
      if (!check.valid) {
        UDI.modals.modalState.formErrors = check.errors;
        UDI.modals.renderModal(false);
        showToast('Completa los campos obligatorios de la convocatoria.', 'error');
        return;
      }

      state.calls.unshift({
        id: 'conv_' + Date.now(),
        title: String(fields.title).trim(),
        organization: String(fields.organization).trim(),
        authorId: activeUser.id,
        authorRole: activeUser.role,
        verifiedOrg: true,
        type: String(fields.type),
        modality: String(fields.modality),
        location: String(fields.location).trim(),
        deadline: String(fields.deadline),
        compensation: String(fields.compensation).trim(),
        description: String(fields.description).trim(),
        requirements: String(fields.requirements).split('\n').map((r) => r.trim()).filter(Boolean),
        saved: false,
        moderationStatus: 'Aprobado'
      });

      persist();
      UDI.modals.closeModal();
      renderApp(true);
      showToast('Convocatoria publicada inmediatamente con sello ' + activeUser.role + '.', 'success');
      return;
    }

    if (formType === 'create-event') {
      if (!UDI.ui.canCreateEvents(state)) {
        showToast('Solo el rol Docente verificado puede crear eventos académicos.', 'error');
        return;
      }
      const fields = {
        title: fd.get('title'),
        category: fd.get('category'),
        date: fd.get('date'),
        time: fd.get('time'),
        place: fd.get('place'),
        seatsTotal: fd.get('seatsTotal'),
        description: fd.get('description')
      };
      const check = UDI.validators.validateEventForm(fields);
      if (!check.valid) {
        UDI.modals.modalState.formErrors = check.errors;
        UDI.modals.renderModal(false);
        showToast('Revisa los campos obligatorios del evento académico.', 'error');
        return;
      }

      state.events.unshift({
        id: 'ev_' + Date.now(),
        title: String(fields.title).trim(),
        category: String(fields.category),
        date: String(fields.date),
        time: String(fields.time).trim(),
        place: String(fields.place).trim(),
        speaker: activeUser.name + ' (Docente UDI)',
        createdById: activeUser.id,
        seatsTotal: Number(fields.seatsTotal),
        seatsTaken: 0,
        registeredBy: [],
        reminderBy: [],
        description: String(fields.description).trim()
      });

      persist();
      UDI.modals.closeModal();
      renderApp(true);
      showToast('Evento académico publicado de inmediato en la agenda institucional.', 'success');
      return;
    }

    if (formType === 'publish-resource') {
      if (!UDI.ui.canManageResources(state)) {
        showToast('Permiso denegado: solo el rol Docente verificado puede subir recursos.', 'error');
        return;
      }
      const fields = {
        title: fd.get('title'),
        category: fd.get('category'),
        semester: fd.get('semester'),
        subjectId: fd.get('subjectId'),
        description: fd.get('description'),
        pdfFile: UDI.modals.modalState.resourcePdf
      };
      const check = UDI.validators.validateResourceForm(fields);
      if (!check.valid) {
        UDI.modals.modalState.formErrors = check.errors;
        UDI.modals.renderModal(false);
        showToast('Completa los datos, selecciona asignatura y adjunta el PDF.', 'error');
        return;
      }

      const pdf = fields.pdfFile;
      state.resources.unshift({
        id: 'res_' + Date.now(),
        title: String(fields.title).trim(),
        category: String(fields.category),
        semester: Number(fields.semester),
        subjectId: String(fields.subjectId),
        author: activeUser.name,
        authorId: activeUser.id,
        format: 'PDF • Recurso Docente',
        sizeLabel: UDI.validators.formatBytes(pdf.size),
        filename: pdf.name,
        description: String(fields.description).trim(),
        pdfAttachment: pdf,
        docSections: [{ heading: 'Descripción Académica', body: String(fields.description).trim() }]
      });

      persist();
      UDI.modals.closeModal();
      renderApp(true);
      showToast('Recurso educativo publicado en el repositorio.', 'success');
      return;
    }

    if (formType === 'save-graduate-work') {
      if (!UDI.ui.isEgresado(state)) return;
      const fields = {
        title: fd.get('title'),
        discipline: fd.get('discipline'),
        year: fd.get('year'),
        clientOrContext: fd.get('clientOrContext'),
        tools: fd.get('tools'),
        externalUrl: fd.get('externalUrl'),
        description: fd.get('description')
      };
      const check = UDI.validators.validateGraduateWorkForm(fields);
      if (!check.valid) {
        UDI.modals.modalState.formErrors = check.errors;
        UDI.modals.renderModal(false);
        showToast('Revisa los campos del proyecto profesional.', 'error');
        return;
      }

      const toolsArr = String(fields.tools).split(',').map((t) => t.trim()).filter(Boolean);
      const existing = id
        ? (state.graduatePortfolio || []).find((w) => w.id === id && w.authorId === activeUser.id)
        : null;

      if (existing) {
        existing.title = String(fields.title).trim();
        existing.discipline = String(fields.discipline);
        existing.year = String(fields.year).trim();
        existing.clientOrContext = String(fields.clientOrContext).trim();
        existing.tools = toolsArr;
        existing.externalUrl = String(fields.externalUrl || '').trim();
        existing.description = String(fields.description).trim();
      } else {
        const myWorks = (state.graduatePortfolio || []).filter((w) => w.authorId === activeUser.id);
        state.graduatePortfolio.push({
          id: 'gp_' + Date.now(),
          authorId: activeUser.id,
          title: String(fields.title).trim(),
          discipline: String(fields.discipline),
          year: String(fields.year).trim(),
          clientOrContext: String(fields.clientOrContext).trim(),
          tools: toolsArr,
          externalUrl: String(fields.externalUrl || '').trim(),
          artworkKey: 'custom_canvas',
          description: String(fields.description).trim(),
          order: myWorks.length + 1
        });
      }

      persist();
      UDI.modals.closeModal();
      renderApp(true);
      showToast(existing ? 'Proyecto profesional actualizado.' : 'Proyecto publicado en tu Portafolio Profesional.', 'success');
      return;
    }

    if (formType === 'apply-event-speaker') {
      if (!UDI.ui.isEgresado(state)) return;
      const fields = {
        eventId: fd.get('eventId'),
        roleType: fd.get('roleType'),
        topic: fd.get('topic'),
        notes: fd.get('notes')
      };
      const check = UDI.validators.validateSpeakerApplicationForm(fields);
      if (!check.valid) {
        UDI.modals.modalState.formErrors = check.errors;
        UDI.modals.renderModal(false);
        showToast('Completa todos los datos de tu postulación.', 'error');
        return;
      }

      state.eventSpeakerApplications = Array.isArray(state.eventSpeakerApplications)
        ? state.eventSpeakerApplications
        : [];
      state.eventSpeakerApplications.unshift({
        id: 'esa_' + Date.now(),
        eventId: String(fields.eventId),
        userId: activeUser.id,
        roleType: String(fields.roleType),
        topic: String(fields.topic).trim(),
        notes: String(fields.notes).trim(),
        status: 'Postulación enviada',
        createdAt: new Date().toISOString().slice(0, 10)
      });

      persist();
      UDI.modals.closeModal();
      renderApp(true);
      showToast('Solicitud como ' + fields.roleType + ' enviada y guardada.', 'success');
      return;
    }

    if (formType === 'save-docente-subjects') {
      if (!UDI.ui.isDocenteVerified(state)) return;
      const selectedIds = fd.getAll('subjectIds').map(String);
      const storedUser = (state.users || []).find((u) => u.id === activeUser.id);
      if (storedUser) {
        storedUser.teachingSubjectIds = selectedIds;
      }
      persist();
      UDI.modals.closeModal();
      renderApp(true);
      showToast('Asignaturas impartidas actualizadas (' + selectedIds.length + ').', 'success');
      return;
    }

    if (formType === 'add-comment') {
      const text = String(fd.get('commentText') || '').trim();
      if (text.length < 5) {
        UDI.modals.modalState.formErrors = {
          commentText: 'Escribe un comentario constructivo de al menos 5 caracteres.'
        };
        UDI.modals.renderModal(false);
        return;
      }
      const proj = state.projects.find((p) => p.id === id);
      if (proj) {
        proj.comments.push({
          id: 'c_' + Date.now(),
          authorId: activeUser.id,
          text: text,
          createdAt: new Date().toISOString().slice(0, 10)
        });
        UDI.modals.modalState.formErrors = {};
        persist();
        UDI.modals.renderModal(false);
        renderApp(true);
        showToast('Comentario constructivo publicado.', 'success');
      }
      return;
    }

    if (formType === 'submit-application') {
      const fields = {
        selectedProjects: UDI.modals.modalState.selectedPortfolioIds,
        pdfFile: UDI.modals.modalState.applyPdf,
        message: fd.get('message')
      };
      const check = UDI.validators.validateApplicationForm(fields);
      if (!check.valid) {
        UDI.modals.modalState.formErrors = check.errors;
        UDI.modals.renderModal(false);
        showToast('Completa los requisitos y adjunta tu CV/Dossier en PDF.', 'error');
        return;
      }
      const call = state.calls.find((c) => c.id === id);
      state.applications.unshift({
        id: 'app_' + Date.now(),
        callId: id,
        callTitle: call ? call.title : 'Convocatoria UDI',
        organization: call ? call.organization : '',
        userId: activeUser.id,
        projectIds: fields.selectedProjects.slice(),
        pdfName: fields.pdfFile.name,
        message: String(fields.message).trim(),
        createdAt: new Date().toISOString().slice(0, 10)
      });
      persist();
      UDI.modals.closeModal();
      renderApp(true);
      showToast('¡Postulación enviada con éxito a ' + (call ? call.organization : 'la convocatoria') + '!', 'success');
      return;
    }

    if (formType === 'submit-report') {
      const fields = {
        reason: fd.get('reason'),
        details: fd.get('details')
      };
      const check = UDI.validators.validateReportForm(fields);
      if (!check.valid) {
        UDI.modals.modalState.formErrors = check.errors;
        UDI.modals.renderModal(false);
        showToast('Completa el motivo y detalle del reporte.', 'error');
        return;
      }

      const payload = UDI.modals.modalState.activeModal.payload;
      state.reports.unshift({
        id: 'rep_' + Date.now(),
        targetType: payload.targetType,
        targetId: payload.targetId,
        targetTitle: payload.targetTitle,
        targetOwnerId: payload.targetOwnerId || '',
        reporterId: activeUser.id,
        reason: String(fields.reason),
        details: String(fields.details).trim(),
        status: 'En revisión',
        moderatorNote: '',
        createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16)
      });

      persist();
      UDI.modals.closeModal();
      renderApp(true);
      showToast('Reporte registrado. Un docente moderador lo revisará pronto.', 'success');
      return;
    }

    if (formType === 'edit-profile') {
      const fields = {
        name: fd.get('name'),
        semesterOrTitle: fd.get('semesterOrTitle'),
        bio: fd.get('bio'),
        behance: fd.get('behance'),
        website: fd.get('website')
      };
      const check = UDI.validators.validateProfileForm(fields);
      if (!check.valid) {
        UDI.modals.modalState.formErrors = check.errors;
        UDI.modals.renderModal(false);
        showToast('Verifica los datos ingresados en tu perfil.', 'error');
        return;
      }

      const storedUser = (state.users || []).find((u) => u.id === activeUser.id);
      if (storedUser) {
        storedUser.name = String(fields.name).trim();
        storedUser.semesterOrTitle = String(fields.semesterOrTitle || '').trim();
        storedUser.bio = String(fields.bio).trim();
        storedUser.behance = String(fields.behance || '').trim();
        storedUser.website = String(fields.website || '').trim();
      }
      persist();
      UDI.modals.closeModal();
      renderApp(true);
      showToast('Perfil actualizado correctamente.', 'success');
      return;
    }

    if (formType === 'send-chat') {
      const text = String(fd.get('messageText') || '').trim();
      const pendingPdf = UDI.chatComposerState.pendingPdf;
      if (!text && !pendingPdf) {
        UDI.chatComposerState.textError = 'Escribe un mensaje o adjunta un PDF antes de enviar.';
        renderApp(true);
        return;
      }

      const chat = state.chats.find((c) => c.id === id);
      if (!chat) return;
      const now = new Date();
      const hhmm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');

      chat.messages.push({
        id: 'm_' + Date.now(),
        senderId: activeUser.id,
        text: text,
        time: hhmm,
        pdfAttachment: pendingPdf || null
      });

      const partnerId = (chat.members || []).find((m) => m !== activeUser.id);
      if (partnerId && chat.unreadBy) {
        chat.unreadBy[partnerId] = (chat.unreadBy[partnerId] || 0) + 1;
      }

      UDI.chatComposerState.pendingPdf = null;
      UDI.chatComposerState.pdfError = '';
      UDI.chatComposerState.textError = '';
      persist();
      renderApp(true);
      return;
    }

    if (formType === 'moderate-report') {
      if (!UDI.ui.isDocenteVerified(state)) {
        showToast('Solo el rol Docente verificado puede emitir resoluciones.', 'error');
        return;
      }
      const rep = state.reports.find((r) => r.id === id);
      if (!rep) return;

      const newStatus = String(fd.get('status'));
      const note = String(fd.get('moderatorNote') || '').trim();

      if (
        (newStatus === 'Observado por plagio' ||
          newStatus === 'Oculto/Retirado por infracción' ||
          newStatus === 'Requiere ajustes') &&
        note.length < 8
      ) {
        showToast('Registra una observación académica (mín. 8 caracteres) para aplicar esta resolución.', 'error');
        return;
      }

      if (newStatus === 'Oculto/Retirado por infracción') {
        applyReportHiddenAndNotify(rep, note, activeUser);
        persist();
        renderApp(true);
        showToast('Publicación ocultada del feed y estudiante notificado sin bloqueo de cuenta.', 'success');
        return;
      }

      rep.status = newStatus;
      rep.moderatorNote = note;

      if (rep.targetType === 'Proyecto') {
        const proj = state.projects.find((p) => p.id === rep.targetId);
        if (proj) {
          proj.moderationStatus = newStatus;
          proj.moderationNote = note;
          if (newStatus === 'Aprobado') {
            proj.validatedById = activeUser.id;
            proj.validatedByName = activeUser.name;
          }
        }
      } else if (rep.targetType === 'Convocatoria') {
        const call = state.calls.find((c) => c.id === rep.targetId);
        if (call) {
          call.moderationStatus = newStatus;
        }
      }

      persist();
      renderApp(true);
      showToast('Resolución docente guardada: ' + newStatus, 'success');
    }
  });

  document.addEventListener('keydown', (ev) => {
    if (UDI.modals.modalState.activeModal) {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        UDI.modals.closeModal();
        return;
      }
      if (ev.key === 'Tab') {
        UDI.modals.handleFocusTrap(ev);
      }
    }
  });

  UDI.app = {
    getState: () => state,
    navigateTo,
    renderApp,
    showToast,
    announce
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderApp(true);
  });
})(window);
