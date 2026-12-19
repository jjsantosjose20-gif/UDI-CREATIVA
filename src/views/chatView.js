/* ==========================================================================
   UDI Creativa — Módulo 7: CHAT INTERNO (Mensajería + Adjuntar PDF + Reportes)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  const chatComposerState = {
    pendingPdf: null,
    pdfError: '',
    textError: ''
  };

  function renderChatView(state) {
    const e = UDI.validators.escapeHtml;
    const activeUser = UDI.ui.getActiveUser(state);
    const availableChats = UDI.ui.getUserChats(state, activeUser.id);
    const activeChat = availableChats.find((c) => c.id === state.activeChatId) || availableChats[0];
    const participant = activeChat ? UDI.ui.getChatPartner(state, activeChat, activeUser.id) : null;
    const dlStates = UDI.modals.modalState.downloadStates;

    return `
      <section class="card" aria-label="Directorio de conversaciones">
        <div class="section-head">
          <div>
            <h1 class="h2">Chat Interno UDI</h1>
            <p class="text-muted">Consultas académicas, feedback docente y colaboraciones con envío seguro de PDFs.</p>
          </div>
        </div>

        <div class="chips-row" role="group" aria-label="Seleccionar conversación">
          ${availableChats.map((c) => {
            const p = UDI.ui.getChatPartner(state, c, activeUser.id);
            const isActive = activeChat && c.id === activeChat.id;
            const unread = (c.unreadBy && c.unreadBy[activeUser.id]) || 0;
            return `
              <button
                type="button"
                class="chip ${isActive ? 'active' : ''}"
                data-action="select-chat"
                data-id="${e(c.id)}"
                aria-pressed="${isActive ? 'true' : 'false'}"
              >
                <span>${e(p.name)}</span>
                <span class="badge ${isActive ? 'badge-dark' : UDI.ui.roleBadgeClass(p.assignedRole || p.role)}" style="font-size:0.65rem;padding:2px 6px;">${e(p.assignedRole || p.role)}</span>
                ${unread > 0 ? `<span class="badge badge-red" style="padding:1px 6px;">${unread}</span>` : ''}
              </button>
            `;
          }).join('')}
        </div>
      </section>

      ${
        !activeChat || !participant
          ? UDI.ui.renderEmptyState({
              title: 'Sin conversaciones activas',
              description: 'Aún no tienes mensajes en tu bandeja institucional.'
            })
          : `
          <section class="chat-shell" aria-label="Conversación con ${e(participant.name)}">
            <div class="chat-topbar">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                <span class="avatar-circle ${(participant.assignedRole || participant.role) === 'Docente' ? 'docente' : ''}" aria-hidden="true">
                  ${e(UDI.validators.getInitials(participant.name))}
                </span>
                <div style="min-width:0;">
                  <div style="font-weight:800;font-size:0.95rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span>${e(participant.name)}</span>
                    <span class="badge ${UDI.ui.roleBadgeClass(participant.assignedRole || participant.role)}" style="font-size:0.65rem;">${e(participant.assignedRole || participant.role)}</span>
                  </div>
                  <div class="text-xs">${e(participant.semesterOrTitle)}</div>
                </div>
              </div>

              <button
                type="button"
                class="btn btn-sm btn-danger-outline"
                data-action="open-report"
                data-target-type="Usuario / Chat"
                data-target-id="${e(participant.id)}"
                data-extra="Conversación con ${e(participant.name)}"
              >
                Reportar usuario
              </button>
            </div>

            <div class="chat-messages" id="chat-scroll-box">
              ${activeChat.messages.map((m) => {
                const isMe = m.senderId === activeUser.id;
                const sender = UDI.ui.findUser(state, m.senderId);
                const dl = m.pdfAttachment ? dlStates['chat_pdf_' + m.id] || { status: 'idle', progress: 0 } : null;
                return `
                  <div class="msg-row ${isMe ? 'outgoing' : 'incoming'}">
                    <div class="msg-bubble">
                      ${m.text ? `<div>${e(m.text)}</div>` : ''}
                      ${
                        m.pdfAttachment
                          ? `
                            <div class="pdf-chip" style="margin-top:${m.text ? '8px' : '0'};color:var(--udi-charcoal);">
                              <div class="pdf-chip-info">
                                <div class="pdf-icon-box" aria-hidden="true">PDF</div>
                                <div style="min-width:0;">
                                  <div class="pdf-name">${e(m.pdfAttachment.name)}</div>
                                  <div class="text-xs">${e(UDI.validators.formatBytes(m.pdfAttachment.size))}</div>
                                </div>
                              </div>
                              <button
                                type="button"
                                class="btn btn-sm btn-primary"
                                data-action="download-chat-pdf"
                                data-chat-id="${e(activeChat.id)}"
                                data-msg-id="${e(m.id)}"
                                ${dl && dl.status === 'downloading' ? 'disabled' : ''}
                              >
                                ${
                                  dl && dl.status === 'downloading'
                                    ? `${dl.progress}%`
                                    : dl && dl.status === 'completed'
                                    ? 'Listo ✓'
                                    : 'Descargar'
                                }
                              </button>
                            </div>
                          `
                          : ''
                      }
                    </div>
                    <div class="msg-meta">
                      <span>${isMe ? 'Tú' : e(sender.name)} • ${e(m.time)}</span>
                      ${
                        !isMe
                          ? `<button type="button" class="btn-inline-link" data-action="open-report" data-target-type="Mensaje de Chat" data-target-id="${e(m.id)}" data-extra="${e(m.text || m.pdfAttachment.name)}">Reportar</button>`
                          : ''
                      }
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <form class="chat-composer" data-form="send-chat" data-id="${e(activeChat.id)}" novalidate>
              ${
                chatComposerState.pendingPdf
                  ? `
                    <div class="pdf-chip">
                      <div class="pdf-chip-info">
                        <div class="pdf-icon-box">PDF</div>
                        <div style="min-width:0;">
                          <div class="pdf-name">${e(chatComposerState.pendingPdf.name)}</div>
                          <div class="text-xs">${e(UDI.validators.formatBytes(chatComposerState.pendingPdf.size))} • Listo para enviar</div>
                        </div>
                      </div>
                      <button type="button" class="btn btn-sm btn-secondary" data-action="remove-pdf" data-context="chat">Quitar</button>
                    </div>
                  `
                  : ''
              }
              ${chatComposerState.pdfError ? `<div class="field-error" role="alert">${e(chatComposerState.pdfError)}</div>` : ''}
              ${chatComposerState.textError ? `<div class="field-error" role="alert">${e(chatComposerState.textError)}</div>` : ''}

              <div class="chat-composer-row">
                <label for="chat-pdf-input" class="icon-btn" title="Adjuntar archivo PDF" aria-label="Adjuntar archivo PDF al mensaje" style="cursor:pointer;flex-shrink:0;">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21.44 11.05l-8.49 8.49a5.5 5.5 0 0 1-7.78-7.78l8.49-8.49a3.5 3.5 0 0 1 4.95 4.95l-8.5 8.49a1.5 1.5 0 0 1-2.12-2.12l7.78-7.78" />
                  </svg>
                </label>
                <input id="chat-pdf-input" type="file" accept=".pdf,application/pdf" class="sr-only" data-pdf-input="chat" />

                <label for="chat-text-input" class="sr-only">Escribe tu mensaje</label>
                <input
                  id="chat-text-input"
                  name="messageText"
                  type="text"
                  class="input"
                  placeholder="Escribe un mensaje o adjunta un PDF..."
                  autocomplete="off"
                />

                <button type="submit" class="btn btn-primary" style="flex-shrink:0;">
                  Enviar
                </button>
              </div>
            </form>
          </section>
        `
      }
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views.chat = renderChatView;
  UDI.chatComposerState = chatComposerState;
})(window);
