/* ==========================================================================
   UDI Creativa — Módulo 5: EVENTOS (Creación Docente + Postulación Egresado)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function renderCalendar(state) {
    const eventDays = {};
    state.events.forEach((ev) => {
      const dayNum = parseInt(ev.date.split('-')[2], 10);
      if (!isNaN(dayNum)) eventDays[dayNum] = (eventDays[dayNum] || 0) + 1;
    });

    const weekHeads = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
    let cells = '<div></div>';
    for (let d = 1; d <= 31; d++) {
      const hasEv = !!eventDays[d];
      const isSelected = state.selectedEventDay === d;
      cells += `
        <button
          type="button"
          class="cal-day ${hasEv ? 'has-event' : ''} ${isSelected ? 'selected' : ''}"
          data-action="select-event-day"
          data-day="${d}"
          aria-label="Día ${d} de diciembre${hasEv ? ', tiene ' + eventDays[d] + ' evento(s)' : ''}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
        >
          <span>${d}</span>
          ${hasEv ? '<span class="cal-dot" aria-hidden="true"></span>' : ''}
        </button>
      `;
    }

    return `
      <div class="calendar-card">
        <div class="section-head" style="margin-bottom:10px;">
          <h2 class="h3">Diciembre 2026 — Agenda UDI</h2>
          ${
            state.selectedEventDay
              ? '<button type="button" class="btn btn-sm btn-secondary" data-action="clear-event-day">Ver todo el mes</button>'
              : '<span class="text-xs">Los días marcados en rojo tienen actividad</span>'
          }
        </div>
        <div class="calendar-grid">
          ${weekHeads.map((h) => `<div class="cal-head">${h}</div>`).join('')}
          ${cells}
        </div>
      </div>
    `;
  }

  function renderEventsView(state) {
    const e = UDI.validators.escapeHtml;
    const activeUser = UDI.ui.getActiveUser(state);
    const canCreate = UDI.ui.canCreateEvents(state);
    const isGrad = UDI.ui.isEgresado(state);
    const categories = ['Todos', 'Taller', 'Charla', 'Exposición', 'Semana del Diseño'];

    const filtered = state.events.filter((ev) => {
      const matchCat = state.eventsCategoryFilter === 'Todos' || ev.category === state.eventsCategoryFilter;
      if (state.eventsViewMode === 'calendario' && state.selectedEventDay) {
        const evDay = parseInt(ev.date.split('-')[2], 10);
        return matchCat && evDay === state.selectedEventDay;
      }
      return matchCat;
    });

    return `
      <section class="card" aria-label="Agenda de Eventos UDI">
        <div class="section-head">
          <div>
            <h1 class="h2">Eventos y Semana del Diseño</h1>
            <p class="text-muted">Talleres, charlas y exposiciones en el Campus UDI y Santa Cruz de la Sierra.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            ${
              canCreate
                ? `<button type="button" class="btn btn-primary btn-sm" data-action="open-create-event">
                    + Crear evento académico
                  </button>`
                : ''
            }
            <div class="tabs-bar" style="flex:0 0 auto;" role="group" aria-label="Modo de vista de eventos">
              <button
                type="button"
                class="tab-btn ${state.eventsViewMode === 'lista' ? 'active' : ''}"
                data-action="set-events-mode"
                data-value="lista"
                aria-pressed="${state.eventsViewMode === 'lista' ? 'true' : 'false'}"
              >Lista</button>
              <button
                type="button"
                class="tab-btn ${state.eventsViewMode === 'calendario' ? 'active' : ''}"
                data-action="set-events-mode"
                data-value="calendario"
                aria-pressed="${state.eventsViewMode === 'calendario' ? 'true' : 'false'}"
              >Calendario</button>
            </div>
          </div>
        </div>

        <div class="chips-row" role="group" aria-label="Filtrar por tipo de evento">
          ${categories.map((cat) => `
            <button
              type="button"
              class="chip ${state.eventsCategoryFilter === cat ? 'active' : ''}"
              data-action="set-events-category"
              data-value="${e(cat)}"
              aria-pressed="${state.eventsCategoryFilter === cat ? 'true' : 'false'}"
            >${e(cat)}</button>
          `).join('')}
        </div>
      </section>

      ${state.eventsViewMode === 'calendario' ? renderCalendar(state) : ''}

      <section aria-label="Fichas de eventos">
        ${
          filtered.length === 0
            ? UDI.ui.renderEmptyState({
                title: 'Sin eventos programados para esta selección',
                description: 'Selecciona otro día marcado en rojo o cambia la categoría a "Todos".',
                actionHtml: '<button type="button" class="btn btn-secondary btn-sm" data-action="reset-events-filters">Mostrar todos los eventos</button>'
              })
            : `<div class="grid-1">
                ${filtered.map((ev) => {
                  const freeSeats = Math.max(0, ev.seatsTotal - ev.seatsTaken);
                  const isRegistered = Array.isArray(ev.registeredBy)
                    ? ev.registeredBy.includes(activeUser.id)
                    : !!ev.registered;
                  const hasReminder = Array.isArray(ev.reminderBy)
                    ? ev.reminderBy.includes(activeUser.id)
                    : !!ev.reminder;
                  const speakerApp = isGrad
                    ? (state.eventSpeakerApplications || []).find(
                        (s) => s.eventId === ev.id && s.userId === activeUser.id
                      )
                    : null;

                  return `
                    <article class="card">
                      <div class="project-meta-row">
                        <span class="badge badge-red">${e(ev.category)}</span>
                        <span class="badge ${freeSeats > 10 ? 'badge-success' : 'badge-warning'}">
                          ${freeSeats} cupos disponibles
                        </span>
                      </div>

                      <div>
                        <h2 class="h3">${e(ev.title)}</h2>
                        <div class="text-xs" style="margin-top:4px;font-weight:700;color:var(--udi-charcoal);">
                          📅 ${e(UDI.validators.formatDateEs(ev.date))} • 🕒 ${e(ev.time)}
                        </div>
                        <div class="text-xs" style="margin-top:2px;">
                          📍 ${e(ev.place)} • 🎙️ ${e(ev.speaker)}
                        </div>
                      </div>

                      <p style="font-size:0.9375rem;">${e(ev.description)}</p>

                      ${
                        isRegistered
                          ? '<div class="alert-box alert-success"><div><strong>Asistencia confirmada ✓</strong> — Tienes tu pase digital UDI reservado para este evento.</div></div>'
                          : ''
                      }
                      ${
                        speakerApp
                          ? `<div class="alert-box alert-info"><div><strong>Solicitud enviada (${e(speakerApp.roleType)}):</strong> ${e(speakerApp.topic)} • Estado: ${e(speakerApp.status)}</div></div>`
                          : ''
                      }

                      <div class="card-actions-bar" style="flex-wrap:wrap;">
                        <button
                          type="button"
                          class="btn btn-sm ${hasReminder ? 'btn-dark' : 'btn-secondary'}"
                          data-action="toggle-event-reminder"
                          data-id="${e(ev.id)}"
                          aria-pressed="${hasReminder ? 'true' : 'false'}"
                        >
                          ${hasReminder ? '🔔 Recordatorio activo' : '🔔 Activar recordatorio'}
                        </button>

                        <div class="action-cluster" style="flex-wrap:wrap;">
                          ${
                            isGrad && !speakerApp
                              ? `<button type="button" class="btn btn-sm btn-dark" data-action="open-apply-speaker" data-id="${e(ev.id)}">
                                  Postular Expositor / Mentor
                                </button>`
                              : ''
                          }
                          <button
                            type="button"
                            class="btn ${isRegistered ? 'btn-secondary' : 'btn-primary'}"
                            data-action="toggle-event-register"
                            data-id="${e(ev.id)}"
                            aria-pressed="${isRegistered ? 'true' : 'false'}"
                          >
                            ${isRegistered ? 'Cancelar asistencia' : 'Registrar asistencia'}
                          </button>
                        </div>
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>`
        }
      </section>
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views.eventos = renderEventsView;
})(window);
