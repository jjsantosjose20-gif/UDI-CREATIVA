/* ==========================================================================
   UDI Creativa — Persistencia Segura en LocalStorage con Respaldo en Memoria
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});
  const STORAGE_KEY = 'udi_creativa_state_v2';

  let memoryFallback = null;
  let storageStatus = {
    available: true,
    warning: ''
  };

  function checkAvailability() {
    try {
      const testKey = '__udi_storage_test__';
      global.localStorage.setItem(testKey, '1');
      global.localStorage.removeItem(testKey);
      storageStatus.available = true;
      storageStatus.warning = '';
      return true;
    } catch (err) {
      storageStatus.available = false;
      storageStatus.warning =
        'El almacenamiento local del navegador está restringido o lleno. Tu sesión permanecerá activa en memoria hasta cerrar la pestaña.';
      return false;
    }
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return memoryFallback ? JSON.parse(JSON.stringify(memoryFallback)) : null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      storageStatus.available = true;
      storageStatus.warning = '';
      return parsed;
    } catch (_) {
      storageStatus.available = false;
      storageStatus.warning =
        'No se pudo leer la sesión guardada (almacenamiento restringido). Se inició una sesión segura en memoria.';
      return memoryFallback ? JSON.parse(JSON.stringify(memoryFallback)) : null;
    }
  }

  function stripEphemeralUrls(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach(stripEphemeralUrls);
      return;
    }
    if (Object.prototype.hasOwnProperty.call(node, 'objectUrl')) {
      delete node.objectUrl;
    }
    Object.keys(node).forEach((k) => stripEphemeralUrls(node[k]));
  }

  function saveState(state) {
    try {
      const serializable = JSON.parse(JSON.stringify(state));
      // Nunca persistir objectUrls efímeros ni contraseñas en claro
      stripEphemeralUrls(serializable);
      if (serializable.session && serializable.session.password) {
        delete serializable.session.password;
      }
      memoryFallback = serializable;
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
      storageStatus.available = true;
      storageStatus.warning = '';
      return { ok: true, fallback: false };
    } catch (_) {
      storageStatus.available = false;
      storageStatus.warning =
        'No se pudo guardar en almacenamiento persistente (cuota llena o modo privado). Cambios guardados temporalmente en memoria.';
      return { ok: false, fallback: true, warning: storageStatus.warning };
    }
  }

  function clearState() {
    memoryFallback = null;
    try {
      global.localStorage.removeItem(STORAGE_KEY);
    } catch (_) {
      // noop
    }
  }

  function getStatus() {
    return Object.assign({}, storageStatus);
  }

  checkAvailability();

  UDI.storage = {
    STORAGE_KEY,
    loadState,
    saveState,
    clearState,
    getStatus,
    checkAvailability
  };
})(window);
