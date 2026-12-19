/* ==========================================================================
   UDI Creativa — Pantalla Inicial de Inicio de Sesión Institucional
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  const loginFormState = {
    email: '',
    ci: '',
    password: '',
    docenteCode: '',
    showPassword: false,
    requireDocenteField: false,
    errors: {}
  };

  function detectDocenteEmail(state, email) {
    const clean = String(email || '').trim().toLowerCase();
    const user = (state.users || []).find(
      (u) => u.institutionalEmail.toLowerCase() === clean
    );
    return !!(user && user.assignedRole === 'Docente');
  }

  function renderLoginView(state) {
    const e = UDI.validators.escapeHtml;
    const errs = loginFormState.errors || {};
    const storageInfo = UDI.storage.getStatus();
    const showDocenteCode =
      loginFormState.requireDocenteField ||
      !!errs.docenteCode ||
      detectDocenteEmail(state, loginFormState.email);

    return `
      <section class="login-wrapper" aria-label="Inicio de sesión institucional UDI Creativa">
        <div class="hero-banner" style="padding:20px;">
          <span class="hero-pill">UDI SANTA CRUZ • DISEÑO GRÁFICO</span>
          <h1 class="hero-title" style="font-size:1.35rem;">Acceso Institucional UDI Creativa</h1>
          <p class="hero-desc">
            Inicia sesión con tu cuenta institucional UDI, Cédula de Identidad (C.I.) y contraseña. Tu rol académico es asignado automáticamente según tu registro universitario.
          </p>
        </div>

        ${
          !storageInfo.available && storageInfo.warning
            ? `<div class="alert-box alert-warning" role="status">
                <div><strong>Aviso de almacenamiento:</strong> ${e(storageInfo.warning)}</div>
              </div>`
            : ''
        }

        <form class="card" data-form="login" novalidate aria-label="Formulario de acceso institucional">
          <div>
            <h2 class="h3">Credenciales Institucionales</h2>
            <p class="text-xs" style="margin-top:2px;">Los campos marcados con <span style="color:var(--udi-red-ink);font-weight:800;">*</span> son obligatorios.</p>
          </div>

          <div class="field-group">
            <label for="login-email" class="field-label">Cuenta institucional UDI <span class="req" aria-hidden="true">*</span></label>
            <input
              id="login-email"
              name="email"
              type="email"
              inputmode="email"
              autocomplete="username"
              class="input ${errs.email ? 'invalid' : ''}"
              placeholder="nombre.apellido@udi.edu.bo"
              value="${e(loginFormState.email)}"
              aria-required="true"
              aria-invalid="${errs.email ? 'true' : 'false'}"
              ${errs.email ? 'aria-describedby="login-email-err"' : ''}
            />
            ${errs.email ? `<div id="login-email-err" class="field-error" role="alert">${e(errs.email)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="login-ci" class="field-label">Cédula de Identidad (C.I.) <span class="req" aria-hidden="true">*</span></label>
            <input
              id="login-ci"
              name="ci"
              type="text"
              inputmode="numeric"
              autocomplete="off"
              class="input ${errs.ci ? 'invalid' : ''}"
              placeholder="Ej. 8945120"
              value="${e(loginFormState.ci)}"
              aria-required="true"
              aria-invalid="${errs.ci ? 'true' : 'false'}"
              ${errs.ci ? 'aria-describedby="login-ci-err"' : ''}
            />
            ${errs.ci ? `<div id="login-ci-err" class="field-error" role="alert">${e(errs.ci)}</div>` : ''}
          </div>

          <div class="field-group">
            <label for="login-password" class="field-label">Contraseña <span class="req" aria-hidden="true">*</span></label>
            <div class="password-wrap">
              <input
                id="login-password"
                name="password"
                type="${loginFormState.showPassword ? 'text' : 'password'}"
                autocomplete="current-password"
                class="input ${errs.password ? 'invalid' : ''}"
                placeholder="Ingresa tu contraseña institucional"
                value="${e(loginFormState.password)}"
                aria-required="true"
                aria-invalid="${errs.password ? 'true' : 'false'}"
                ${errs.password ? 'aria-describedby="login-pass-err"' : ''}
              />
              <button
                type="button"
                class="btn btn-sm btn-secondary password-toggle"
                data-action="toggle-login-password"
                aria-pressed="${loginFormState.showPassword ? 'true' : 'false'}"
                aria-label="${loginFormState.showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}"
              >
                ${loginFormState.showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
            ${errs.password ? `<div id="login-pass-err" class="field-error" role="alert">${e(errs.password)}</div>` : ''}
          </div>

          <div class="card-muted" style="padding:10px 12px;">
            <label style="display:flex;align-items:center;gap:10px;cursor:pointer;min-height:44px;font-size:0.875rem;font-weight:700;">
              <input
                type="checkbox"
                data-action="toggle-docente-code-field"
                ${showDocenteCode ? 'checked' : ''}
                style="width:20px;height:20px;flex-shrink:0;"
              />
              <span>Mi cuenta tiene rol Docente (ingresar código institucional UDI)</span>
            </label>
          </div>

          ${
            showDocenteCode
              ? `
              <div class="field-group">
                <label for="login-docente-code" class="field-label">Código institucional de Docente <span class="req" aria-hidden="true">*</span></label>
                <input
                  id="login-docente-code"
                  name="docenteCode"
                  type="text"
                  autocomplete="off"
                  class="input ${errs.docenteCode ? 'invalid' : ''}"
                  placeholder="Ej. UDI-DOC-2026"
                  value="${e(loginFormState.docenteCode)}"
                  aria-required="true"
                  aria-invalid="${errs.docenteCode ? 'true' : 'false'}"
                  ${errs.docenteCode ? 'aria-describedby="login-doc-err"' : ''}
                />
                <span class="text-xs">Exigido por Dirección de Carrera para habilitar revisión de portafolios y subida de recursos.</span>
                ${errs.docenteCode ? `<div id="login-doc-err" class="field-error" role="alert">${e(errs.docenteCode)}</div>` : ''}
              </div>
            `
              : ''
          }

          <button type="submit" class="btn btn-primary btn-block">
            Iniciar sesión en UDI Creativa
          </button>
        </form>

        <!-- Accesos de prueba documentados para validación por rol institucional -->
        <section class="card" aria-label="Cuentas institucionales de demostración">
          <div>
            <h2 class="h3" style="font-size:0.95rem;">Cuentas Institucionales Registradas (Demo)</h2>
            <p class="text-xs" style="margin-top:2px;">
              Cada cuenta posee su rol institucional asignado por la UDI. Toca una para autocompletar sus credenciales:
            </p>
          </div>

          <div class="grid-1" style="gap:8px;">
            ${state.users.slice(0, 3).map((u) => `
              <div class="card-muted" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 12px;">
                <div style="min-width:0;">
                  <div style="font-weight:800;font-size:0.875rem;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span>${e(u.name)}</span>
                    <span class="badge ${UDI.ui.roleBadgeClass(u.assignedRole)}">${e(u.assignedRole)}</span>
                  </div>
                  <div class="text-xs" style="margin-top:2px;">
                    Correo: <strong>${e(u.institutionalEmail)}</strong> • C.I.: <strong>${e(u.ci)}</strong> • Clave: <strong>${e(u.password)}</strong>
                  </div>
                  ${
                    u.assignedRole === 'Docente'
                      ? `<div class="text-xs" style="color:var(--udi-red-ink);font-weight:700;margin-top:2px;">Requiere Código Docente: ${e(UDI.mockData.DOCENTE_INSTITUTIONAL_CODE)}</div>`
                      : ''
                  }
                </div>
                <button
                  type="button"
                  class="btn btn-sm btn-secondary"
                  data-action="prefill-login"
                  data-id="${e(u.id)}"
                >Usar credenciales</button>
              </div>
            `).join('')}
          </div>
        </section>
      </section>
    `;
  }

  UDI.views = UDI.views || {};
  UDI.views.login = renderLoginView;
  UDI.loginFormState = loginFormState;
})(window);
