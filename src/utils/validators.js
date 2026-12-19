/* ==========================================================================
   UDI Creativa — Validadores de Formularios, Login UDI, Eventos y Egresados
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function formatDateEs(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr + (isoStr.length === 10 ? 'T12:00:00' : ''));
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleDateString('es-BO', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function daysUntil(isoDate) {
    if (!isoDate) return 999;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(isoDate + 'T00:00:00');
    return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
  }

  function isValidUrl(value) {
    if (!value || !String(value).trim()) return true;
    try {
      const u = new URL(String(value).trim());
      return u.protocol === 'https:' || u.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  function normalizeCI(ci) {
    return String(ci || '').trim().toUpperCase().replace(/\s+/g, '');
  }

  function validateLoginForm(fields, accounts, docenteCodeExpected) {
    const errors = {};
    const email = String(fields.email || '').trim().toLowerCase();
    const ci = normalizeCI(fields.ci);
    const password = String(fields.password || '');
    const docenteCode = String(fields.docenteCode || '').trim().toUpperCase();

    if (!email) {
      errors.email = 'Ingresa tu cuenta institucional UDI (ej. nombre.apellido@udi.edu.bo).';
    } else if (!/^[^\s@]+@udi\.edu\.bo$/i.test(email)) {
      errors.email = 'La cuenta debe pertenecer al dominio institucional @udi.edu.bo.';
    }

    if (!ci) {
      errors.ci = 'Ingresa tu Cédula de Identidad (C.I.) registrada en la UDI.';
    } else if (!/^[0-9]{5,10}(-[0-9A-Z]{1,3})?$/i.test(ci)) {
      errors.ci = 'Formato de C.I. inválido. Usa entre 5 y 10 dígitos (ej. 8945120 o 8945120-SC).';
    }

    if (!password) {
      errors.password = 'Ingresa tu contraseña institucional.';
    } else if (password.length < 6) {
      errors.password = 'La contraseña debe tener al menos 6 caracteres.';
    }

    if (Object.keys(errors).length > 0) {
      return { valid: false, errors, matchedUser: null };
    }

    const matchedUser = (accounts || []).find(
      (u) => u.institutionalEmail.toLowerCase() === email
    );

    if (!matchedUser) {
      errors.email = 'No encontramos una cuenta institucional UDI registrada con ese correo.';
      return { valid: false, errors, matchedUser: null };
    }

    if (normalizeCI(matchedUser.ci) !== ci) {
      errors.ci = 'El número de C.I. no coincide con el registro institucional de esta cuenta.';
      return { valid: false, errors, matchedUser: null };
    }

    if (matchedUser.password !== password) {
      errors.password = 'Contraseña incorrecta para esta cuenta institucional.';
      return { valid: false, errors, matchedUser: null };
    }

    if (matchedUser.assignedRole === 'Docente') {
      if (!docenteCode) {
        errors.docenteCode = 'Esta cuenta tiene rol Docente asignado. Ingresa el código institucional de Docente.';
        return { valid: false, errors, matchedUser: null, requiresDocenteCode: true };
      }
      if (docenteCode !== String(docenteCodeExpected || '').toUpperCase()) {
        errors.docenteCode = 'El código institucional de Docente es incorrecto. Verifica con Dirección de Carrera.';
        return { valid: false, errors, matchedUser: null, requiresDocenteCode: true };
      }
    }

    return {
      valid: true,
      errors: {},
      matchedUser
    };
  }

  function validateProjectForm(fields) {
    const errors = {};
    const title = (fields.title || '').trim();
    const discipline = (fields.discipline || '').trim();
    const semesterNumber = Number(fields.semesterNumber);
    const subjectId = (fields.subjectId || '').trim();
    const tools = (fields.tools || '').trim();
    const description = (fields.description || '').trim();

    if (title.length < 4) {
      errors.title = 'Ingresa un título descriptivo de al menos 4 caracteres.';
    }
    if (!discipline) {
      errors.discipline = 'Selecciona una disciplina de Diseño Gráfico.';
    }
    if (!semesterNumber || semesterNumber < 1 || semesterNumber > 8) {
      errors.semesterNumber = 'Selecciona un semestre del 1.º al 8.º.';
    }
    if (!subjectId) {
      errors.subjectId = 'Selecciona la asignatura oficial UDI correspondiente.';
    }
    if (tools.length < 2) {
      errors.tools = 'Especifica al menos una herramienta utilizada (ej. Illustrator, Figma).';
    }
    if (description.length < 20) {
      errors.description = 'La descripción conceptual debe tener al menos 20 caracteres.';
    }
    if (!fields.authorshipDeclared) {
      errors.authorshipDeclared = 'Debes confirmar la declaración de autoría original y citación de fuentes (Política Antiplagio UDI).';
    }
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  function validateCallForm(fields) {
    const errors = {};
    if ((fields.title || '').trim().length < 5) {
      errors.title = 'Ingresa un título de convocatoria de al menos 5 caracteres.';
    }
    if ((fields.organization || '').trim().length < 3) {
      errors.organization = 'Indica el estudio, empresa o institución convocante.';
    }
    if (!(fields.type || '').trim()) {
      errors.type = 'Selecciona el tipo de convocatoria (Empleo, Freelance, Pasantía o Concurso).';
    }
    if (!(fields.modality || '').trim()) {
      errors.modality = 'Selecciona la modalidad (Presencial, Híbrido o Remoto).';
    }
    if ((fields.location || '').trim().length < 3) {
      errors.location = 'Especifica la ubicación (ej. Equipetrol, Santa Cruz o Remoto).';
    }
    if (!(fields.deadline || '').trim()) {
      errors.deadline = 'Define una fecha límite de postulación.';
    } else if (daysUntil(fields.deadline) < 0) {
      errors.deadline = 'La fecha límite no puede ser anterior al día de hoy.';
    }
    if ((fields.compensation || '').trim().length < 3) {
      errors.compensation = 'Indica la remuneración, honorarios, estipendio o premio.';
    }
    if ((fields.description || '').trim().length < 20) {
      errors.description = 'La descripción debe tener al menos 20 caracteres.';
    }
    if ((fields.requirements || '').trim().length < 8) {
      errors.requirements = 'Agrega al menos un requisito clave.';
    }
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  function validateEventForm(fields) {
    const errors = {};
    const seats = Number(fields.seatsTotal);
    if ((fields.title || '').trim().length < 5) {
      errors.title = 'Ingresa un título de evento académico de al menos 5 caracteres.';
    }
    if (!(fields.category || '').trim()) {
      errors.category = 'Selecciona el tipo de evento (Taller, Charla, Exposición o Semana del Diseño).';
    }
    if (!(fields.date || '').trim()) {
      errors.date = 'Selecciona la fecha del evento.';
    } else if (daysUntil(fields.date) < 0) {
      errors.date = 'La fecha del evento no puede ser anterior a hoy.';
    }
    if ((fields.time || '').trim().length < 4) {
      errors.time = 'Indica el horario (ej. 18:30 – 20:30).';
    }
    if ((fields.place || '').trim().length < 4) {
      errors.place = 'Especifica el aula, laboratorio o sede UDI.';
    }
    if (!seats || seats < 5 || seats > 1000) {
      errors.seatsTotal = 'Ingresa un número de cupos válido entre 5 y 1000.';
    }
    if ((fields.description || '').trim().length < 20) {
      errors.description = 'La descripción académica debe tener al menos 20 caracteres.';
    }
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  function validateResourceForm(fields) {
    const errors = {};
    const semester = Number(fields.semester);
    if ((fields.title || '').trim().length < 5) {
      errors.title = 'Ingresa un título claro para el recurso educativo (mín. 5 caracteres).';
    }
    if (!(fields.category || '').trim()) {
      errors.category = 'Selecciona una categoría del repositorio.';
    }
    if (!semester || semester < 1 || semester > 8) {
      errors.semester = 'Selecciona el semestre del 1.º al 8.º.';
    }
    if (!(fields.subjectId || '').trim()) {
      errors.subjectId = 'Selecciona una asignatura del catálogo oficial UDI.';
    }
    if ((fields.description || '').trim().length < 20) {
      errors.description = 'Describe el contenido del recurso (mín. 20 caracteres).';
    }
    if (!fields.pdfFile) {
      errors.pdfFile = 'Adjunta el archivo PDF del recurso educativo (.pdf obligatorio).';
    }
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  function validateGraduateWorkForm(fields) {
    const errors = {};
    if ((fields.title || '').trim().length < 4) {
      errors.title = 'Ingresa un título profesional de al menos 4 caracteres.';
    }
    if (!(fields.discipline || '').trim()) {
      errors.discipline = 'Selecciona una especialidad de Diseño Gráfico.';
    }
    if ((fields.year || '').trim().length < 4) {
      errors.year = 'Indica el año del proyecto (ej. 2025).';
    }
    if ((fields.clientOrContext || '').trim().length < 3) {
      errors.clientOrContext = 'Indica el cliente, estudio o contexto profesional.';
    }
    if ((fields.tools || '').trim().length < 2) {
      errors.tools = 'Especifica al menos una herramienta utilizada.';
    }
    if (!isValidUrl(fields.externalUrl)) {
      errors.externalUrl = 'Ingresa una URL válida que comience con https:// o http://';
    }
    if ((fields.description || '').trim().length < 20) {
      errors.description = 'Describe brevemente el proyecto y resultados (mín. 20 caracteres).';
    }
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  function validateSpeakerApplicationForm(fields) {
    const errors = {};
    if (!(fields.eventId || '').trim()) {
      errors.eventId = 'Selecciona un evento académico de la agenda UDI.';
    }
    if (!(fields.roleType || '').trim()) {
      errors.roleType = 'Elige si postulas como Expositor o Mentor.';
    }
    if ((fields.topic || '').trim().length < 8) {
      errors.topic = 'Indica el tema o enfoque de tu exposición/mentoría (mín. 8 caracteres).';
    }
    if ((fields.notes || '').trim().length < 15) {
      errors.notes = 'Describe tu experiencia relevante y disponibilidad (mín. 15 caracteres).';
    }
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  function validateApplicationForm(fields) {
    const errors = {};
    if (!fields.selectedProjects || fields.selectedProjects.length === 0) {
      errors.selectedProjects = 'Selecciona al menos un proyecto de tu portafolio para respaldar tu postulación.';
    }
    if (!fields.pdfFile) {
      errors.pdfFile = 'Adjunta tu CV o dossier en formato PDF (.pdf) para completar la postulación.';
    }
    if ((fields.message || '').trim().length < 15) {
      errors.message = 'Escribe un mensaje de presentación breve (mínimo 15 caracteres).';
    }
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  function validateReportForm(fields) {
    const errors = {};
    if (!(fields.reason || '').trim()) {
      errors.reason = 'Selecciona un motivo de reporte.';
    }
    if ((fields.details || '').trim().length < 12) {
      errors.details = 'Describe brevemente el motivo o evidencia del reporte (mínimo 12 caracteres).';
    }
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  function validateProfileForm(fields) {
    const errors = {};
    if ((fields.name || '').trim().length < 3) {
      errors.name = 'El nombre completo debe tener al menos 3 caracteres.';
    }
    if ((fields.bio || '').trim().length < 15) {
      errors.bio = 'La biografía creativa debe tener al menos 15 caracteres.';
    }
    if (!isValidUrl(fields.behance)) {
      errors.behance = 'Ingresa una URL válida que comience con https:// o http://';
    }
    if (!isValidUrl(fields.website)) {
      errors.website = 'Ingresa una URL válida que comience con https:// o http://';
    }
    return {
      valid: Object.keys(errors).length === 0,
      errors
    };
  }

  function getInitials(name) {
    const parts = String(name || 'UC').trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  UDI.validators = {
    escapeHtml,
    formatBytes,
    formatDateEs,
    daysUntil,
    isValidUrl,
    normalizeCI,
    validateLoginForm,
    validateProjectForm,
    validateCallForm,
    validateEventForm,
    validateResourceForm,
    validateGraduateWorkForm,
    validateSpeakerApplicationForm,
    validateApplicationForm,
    validateReportForm,
    validateProfileForm,
    getInitials
  };
})(window);
