/* ==========================================================================
   UDI Creativa — Datos Iniciales, Catálogo 1.º–8.º Semestre y Perfiles por Rol
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  const DISCIPLINES = [
    'Identidad Visual',
    'Ilustración',
    'Editorial',
    'UI/UX',
    'Packaging'
  ];

  const RESOURCE_CATEGORIES = [
    'Guías Académicas',
    'Retículas',
    'Tipografías Libres',
    'Mockups',
    'Bibliografía'
  ];

  const CALL_TYPES = [
    'Empleo',
    'Freelance',
    'Pasantía',
    'Concurso'
  ];

  const EVENT_CATEGORIES = [
    'Taller',
    'Charla',
    'Exposición',
    'Semana del Diseño'
  ];

  const REPORT_REASONS = [
    'Plagio / Falta de autoría',
    'Contenido inapropiado',
    'Convocatoria fraudulenta / Spam',
    'Infracción de derechos de autor'
  ];

  const MODERATION_STATES = [
    'En revisión',
    'Requiere ajustes',
    'Aprobado',
    'Observado por plagio',
    'Oculto/Retirado por infracción'
  ];

  const UDI_SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

  const UDI_SUBJECTS_CATALOG = [
    { id: 'dg-101', code: 'DG-101', semester: 1, name: 'Fundamentos del Diseño Visual', area: 'Fundamentos' },
    { id: 'dg-102', code: 'DG-102', semester: 1, name: 'Dibujo y Expresión Gráfica I', area: 'Ilustración' },
    { id: 'dg-103', code: 'DG-103', semester: 1, name: 'Teoría del Color y Semiótica', area: 'Teoría' },
    { id: 'dg-104', code: 'DG-104', semester: 1, name: 'Historia del Arte y la Cultura Visual', area: 'Teoría' },

    { id: 'dg-201', code: 'DG-201', semester: 2, name: 'Laboratorio de Forma y Composición', area: 'Fundamentos' },
    { id: 'dg-202', code: 'DG-202', semester: 2, name: 'Dibujo y Expresión Gráfica II', area: 'Ilustración' },
    { id: 'dg-203', code: 'DG-203', semester: 2, name: 'Tipografía I', area: 'Tipografía' },
    { id: 'dg-204', code: 'DG-204', semester: 2, name: 'Fotografía Aplicada al Diseño', area: 'Audiovisual' },

    { id: 'dg-301', code: 'DG-301', semester: 3, name: 'Diseño Editorial I', area: 'Editorial' },
    { id: 'dg-302', code: 'DG-302', semester: 3, name: 'Tipografía II', area: 'Tipografía' },
    { id: 'dg-303', code: 'DG-303', semester: 3, name: 'Ilustración Vectorial y Narrativa', area: 'Ilustración' },
    { id: 'dg-304', code: 'DG-304', semester: 3, name: 'Sistemas de Impresión y Preprensa', area: 'Producción' },

    { id: 'dg-401', code: 'DG-401', semester: 4, name: 'Identidad Visual y Marca I', area: 'Branding' },
    { id: 'dg-402', code: 'DG-402', semester: 4, name: 'Diseño Editorial II', area: 'Editorial' },
    { id: 'dg-403', code: 'DG-403', semester: 4, name: 'Packaging y Estructura Tridimensional', area: 'Packaging' },
    { id: 'dg-404', code: 'DG-404', semester: 4, name: 'Gráfica Publicitaria y Campañas', area: 'Publicidad' },

    { id: 'dg-501', code: 'DG-501', semester: 5, name: 'Identidad Visual y Marca II', area: 'Branding' },
    { id: 'dg-502', code: 'DG-502', semester: 5, name: 'Diseño de Interfaz (UI) y Principios UX', area: 'UI/UX' },
    { id: 'dg-503', code: 'DG-503', semester: 5, name: 'Motion Graphics y Audiovisual Básico', area: 'Audiovisual' },
    { id: 'dg-504', code: 'DG-504', semester: 5, name: 'Metodología de la Investigación en Diseño', area: 'Investigación' },

    { id: 'dg-601', code: 'DG-601', semester: 6, name: 'Diseño de Experiencia de Usuario (UX)', area: 'UI/UX' },
    { id: 'dg-602', code: 'DG-602', semester: 6, name: 'Sistemas de Diseño y Diseño Web Responsivo', area: 'UI/UX' },
    { id: 'dg-603', code: 'DG-603', semester: 6, name: 'Dirección de Arte y Producción', area: 'Dirección de Arte' },
    { id: 'dg-604', code: 'DG-604', semester: 6, name: 'Legislación, Derechos de Autor y Ética', area: 'Gestión' },

    { id: 'dg-701', code: 'DG-701', semester: 7, name: 'Proyecto Integrador de Diseño I', area: 'Taller' },
    { id: 'dg-702', code: 'DG-702', semester: 7, name: 'Estrategia de Marca y Comunicación', area: 'Branding' },
    { id: 'dg-703', code: 'DG-703', semester: 7, name: 'Diseño Interactivo y Productos Digitales', area: 'UI/UX' },
    { id: 'dg-704', code: 'DG-704', semester: 7, name: 'Gestión de Estudios y Emprendimiento', area: 'Gestión' },

    { id: 'dg-801', code: 'DG-801', semester: 8, name: 'Proyecto Integrador de Diseño II / Grado', area: 'Taller' },
    { id: 'dg-802', code: 'DG-802', semester: 8, name: 'Portafolio Profesional y Curaduría', area: 'Portafolio' },
    { id: 'dg-803', code: 'DG-803', semester: 8, name: 'Práctica Preprofesional', area: 'Vinculación' },
    { id: 'dg-804', code: 'DG-804', semester: 8, name: 'Seminario de Tendencias y Nuevos Medios', area: 'Investigación' }
  ];

  function getSubjectsBySemester(semester) {
    const sem = Number(semester);
    return UDI_SUBJECTS_CATALOG.filter((item) => item.semester === sem);
  }

  function findSubjectById(subjectId) {
    return UDI_SUBJECTS_CATALOG.find((item) => item.id === subjectId) || null;
  }

  const DOCENTE_INSTITUTIONAL_CODE = 'UDI-DOC-2026';

  function createInitialState() {
    const users = [
      {
        id: 'u_camila',
        name: 'Camila Rojas',
        institutionalEmail: 'camila.rojas@udi.edu.bo',
        ci: '8945120',
        password: 'udi2026',
        assignedRole: 'Estudiante',
        allowedRoles: ['Estudiante'],
        role: 'Estudiante',
        accountStatus: 'Activa',
        semesterOrTitle: '7.º Semestre • Diseño Gráfico UDI',
        bio: 'Estudiante apasionada por los sistemas de identidad visual, el diseño editorial contemporáneo y la accesibilidad digital en Santa Cruz de la Sierra.',
        badges: ['Estudiante Verificada UDI', 'Mención Honrosa Editorial 2025', 'Autoría Verificada'],
        behance: 'https://www.behance.net/camilarojas-udi',
        website: 'https://camilarojas.design',
        verified: true
      },
      {
        id: 'u_mateo',
        name: 'Mateo Justiniano',
        institutionalEmail: 'mateo.justiniano@udi.edu.bo',
        ci: '7623418',
        password: 'udi2026',
        assignedRole: 'Egresado',
        allowedRoles: ['Egresado'],
        role: 'Egresado',
        accountStatus: 'Activa',
        graduationYear: 'Promoción 2024',
        specialty: 'Packaging Sostenible y Dirección de Arte',
        semesterOrTitle: 'Egresado Promoción 2024 • Director de Arte Junior',
        bio: 'Diseñador gráfico titulado de la UDI enfocado en packaging sostenible para marcas agroindustriales y emprendimientos cruceños.',
        badges: ['Egresado UDI 2024', 'Premio Packaging Oriente', 'Mentor Estudiantil'],
        behance: 'https://www.behance.net/mateojustiniano',
        website: 'https://justinianostudio.bo',
        verified: true
      },
      {
        id: 'u_valeria',
        name: 'Lic. Valeria Mendoza',
        institutionalEmail: 'valeria.mendoza@udi.edu.bo',
        ci: '5412890',
        password: 'udi2026',
        assignedRole: 'Docente',
        allowedRoles: ['Docente'],
        role: 'Docente',
        accountStatus: 'Activa',
        specialty: 'Tipografía, Diseño Editorial e Identidad Visual',
        teachingSubjectIds: ['dg-203', 'dg-301', 'dg-401', 'dg-501', 'dg-802'],
        semesterOrTitle: 'Docente Titular • Tipografía, Identidad y Curaduría',
        bio: 'Docente de la Carrera de Diseño Gráfico en la UDI Santa Cruz. Especialista en tipografía, sistemas modulares y evaluación ética de portafolios.',
        badges: ['Docente Titular UDI', 'Comité Antiplagio y Ética', 'Curadora Institucional'],
        behance: 'https://www.behance.net/valeriamendoza-udi',
        website: 'https://udi.edu.bo/diseno-grafico',
        verified: true
      },
      {
        id: 'u_diego',
        name: 'Diego Vaca Díez',
        institutionalEmail: 'diego.vacadiez@udi.edu.bo',
        ci: '9120455',
        password: 'udi2026',
        assignedRole: 'Estudiante',
        allowedRoles: ['Estudiante'],
        role: 'Estudiante',
        accountStatus: 'Activa',
        semesterOrTitle: '6.º Semestre • Diseño Gráfico UDI',
        bio: 'Ilustrador digital y diseñador de interfaces con enfoque en cultura regional del oriente boliviano.',
        badges: ['Estudiante Verificado UDI'],
        behance: 'https://www.behance.net/diegovacadiez',
        website: '',
        verified: true
      },
      {
        id: 'u_sofia',
        name: 'Sofía Araúz',
        institutionalEmail: 'sofia.arauz@udi.edu.bo',
        ci: '7890312',
        password: 'udi2026',
        assignedRole: 'Egresado',
        allowedRoles: ['Egresado'],
        role: 'Egresado',
        accountStatus: 'Activa',
        graduationYear: 'Promoción 2023',
        specialty: 'Product Design UI/UX y Accesibilidad',
        semesterOrTitle: 'Egresada Promoción 2023 • Product Designer UI/UX',
        bio: 'Diseñadora UX/UI trabajando en productos digitales accesibles y sistemas de diseño para startups bolivianas.',
        badges: ['Egresada UDI 2023', 'Especialista WCAG AA'],
        behance: 'https://www.behance.net/sofiaarauz',
        website: 'https://sofiaarauz.ux',
        verified: true
      }
    ];

    const notices = [
      {
        id: 'n1',
        tag: 'Aviso Académico',
        title: 'Entrega de Memorias PDF — Proyectos de Grado',
        date: '2026-12-18',
        body: 'Recuerda adjuntar tu memoria técnica en formato PDF (máx. 10 MB) con citación bibliográfica APA y declaración de autoría original.'
      },
      {
        id: 'n2',
        tag: 'Convocatoria UDI',
        title: 'Selección Anuario UDI Creativa 2026',
        date: '2026-12-22',
        body: 'Publica tus mejores piezas en Portafolio para su validación docente y participación en la muestra oficial del Campus UDI.'
      },
      {
        id: 'n3',
        tag: 'Ética y Antiplagio',
        title: 'Verificación obligatoria de licencias tipográficas',
        date: '2026-12-15',
        body: 'Todo proyecto estudiantil pasa por curaduría docente y debe confirmar fuentes tipográficas libres o licenciadas.'
      }
    ];

    const projects = [
      {
        id: 'p1',
        title: 'Sistema de Identidad Visual — Café Tajibo',
        discipline: 'Identidad Visual',
        authorId: 'u_camila',
        semesterNumber: 7,
        subjectId: 'dg-702',
        semester: '7.º Semestre • DG-702 Estrategia de Marca y Comunicación',
        tools: ['Adobe Illustrator', 'InDesign', 'Figma'],
        description: 'Rebranding integral para una tostadora de café de especialidad en Santa Cruz de la Sierra. El sistema parte de una retícula modular de 8 px inspirada en la floración del tajibo rosado y rojo, garantizando alto contraste cromático en empaques, señalética de cafetería y aplicaciones móviles.',
        artworkKey: 'branding_tajibo',
        likes: 48,
        likedByMe: false,
        featured: true,
        moderationStatus: 'Aprobado',
        validatedById: 'u_valeria',
        validatedByName: 'Lic. Valeria Mendoza',
        moderationNote: 'Aprobado y validado por cátedra de Identidad Visual.',
        pdfAttachment: {
          id: 'pdf_p1',
          name: 'Manual_Identidad_Cafe_Tajibo_UDI.pdf',
          size: 2457600
        },
        comments: [
          {
            id: 'c1',
            authorId: 'u_valeria',
            text: 'Excelente dominio de la síntesis geométrica y excelente documentación del sistema cromático en la memoria PDF.',
            createdAt: '2026-12-12'
          },
          {
            id: 'c2',
            authorId: 'u_mateo',
            text: 'La aplicación en tarjetas y tazas mantiene muy buena legibilidad a escala reducida.',
            createdAt: '2026-12-13'
          }
        ],
        createdAt: '2026-12-10'
      },
      {
        id: 'p2',
        title: 'Flora del Bosque Chiquitano — Serie Ilustrada',
        discipline: 'Ilustración',
        authorId: 'u_diego',
        semesterNumber: 3,
        subjectId: 'dg-303',
        semester: '3.º Semestre • DG-303 Ilustración Vectorial y Narrativa',
        tools: ['Adobe Illustrator', 'Procreate'],
        description: 'Colección de afiches botánicos vectoriales orientados a la concientización ambiental en la Chiquitania cruceña. Combina planos de color de alto contraste con tramas orgánicas propias elaboradas desde bocetos de campo.',
        artworkKey: 'ilustracion_chiquitania',
        likes: 39,
        likedByMe: true,
        featured: true,
        moderationStatus: 'En revisión',
        validatedById: null,
        validatedByName: '',
        moderationNote: 'Pendiente de validación docente y verificación de bocetos originales.',
        pdfAttachment: {
          id: 'pdf_p2',
          name: 'Dossier_Bocetos_Bosque_Chiquitano.pdf',
          size: 1843200
        },
        comments: [
          {
            id: 'c3',
            authorId: 'u_camila',
            text: 'Me encanta el equilibrio entre la síntesis moderna y la referencia botánica local.',
            createdAt: '2026-12-11'
          }
        ],
        createdAt: '2026-12-09'
      },
      {
        id: 'p3',
        title: 'Revista Trazo Oriente — Edición Tipografía Suiza',
        discipline: 'Editorial',
        authorId: 'u_camila',
        semesterNumber: 4,
        subjectId: 'dg-402',
        semester: '4.º Semestre • DG-402 Diseño Editorial II',
        tools: ['Adobe InDesign', 'Photoshop', 'Syntax Font'],
        description: 'Diseño editorial de 48 páginas estructurado sobre una retícula suiza de 12 columnas. Explora la historia gráfica de Santa Cruz de la Sierra mediante jerarquías tipográficas estrictas y alto contraste de lectura.',
        artworkKey: 'editorial_revista',
        likes: 64,
        likedByMe: false,
        featured: true,
        moderationStatus: 'Aprobado',
        validatedById: 'u_valeria',
        validatedByName: 'Lic. Valeria Mendoza',
        moderationNote: 'Validado para catálogo destacado UDI.',
        pdfAttachment: {
          id: 'pdf_p3',
          name: 'Maqueta_Editorial_Trazo_Oriente_14.pdf',
          size: 3910400
        },
        comments: [],
        createdAt: '2026-12-06'
      },
      {
        id: 'p4',
        title: 'Rutas SCZ — App de Movilidad Accesible WCAG AA',
        discipline: 'UI/UX',
        authorId: 'u_sofia',
        semesterNumber: 6,
        subjectId: 'dg-602',
        semester: '6.º Semestre • DG-602 Sistemas de Diseño y Diseño Web Responsivo',
        tools: ['Figma', 'Stark Contrast', 'Maze'],
        description: 'Sistema de diseño e interfaz móvil para consultar rutas de transporte urbano en Santa Cruz con enfoque estricto en accesibilidad WCAG AA, áreas táctiles mínimas de 48 dp y flujos de búsqueda sin fricción.',
        artworkKey: 'uiux_rutas',
        likes: 57,
        likedByMe: false,
        featured: true,
        moderationStatus: 'Aprobado',
        validatedById: 'u_valeria',
        validatedByName: 'Lic. Valeria Mendoza',
        moderationNote: 'Validado como caso de estudio accesible.',
        pdfAttachment: {
          id: 'pdf_p4',
          name: 'Case_Study_Rutas_SCZ_UX.pdf',
          size: 2150400
        },
        comments: [],
        createdAt: '2026-12-04'
      },
      {
        id: 'p5',
        title: 'Beni Cacao — Empaque Troquelado Sostenible',
        discipline: 'Packaging',
        authorId: 'u_mateo',
        semesterNumber: 4,
        subjectId: 'dg-403',
        semester: '4.º Semestre • DG-403 Packaging y Estructura Tridimensional',
        tools: ['Adobe Illustrator', 'Dimension', 'KeyShot'],
        description: 'Línea de packaging biodegradable para chocolate amazónico de exportación. Sistema estructural de una sola pieza sin adhesivos químicos, con plano de troquelado técnico verificado para impresión offset.',
        artworkKey: 'packaging_cacao',
        likes: 72,
        likedByMe: true,
        featured: true,
        moderationStatus: 'Aprobado',
        validatedById: 'u_valeria',
        validatedByName: 'Lic. Valeria Mendoza',
        moderationNote: 'Validado para exposición de Packaging.',
        pdfAttachment: {
          id: 'pdf_p5',
          name: 'Plano_Troquel_Beni_Cacao_320g.pdf',
          size: 1620000
        },
        comments: [],
        createdAt: '2026-12-02'
      }
    ];

    // Portafolio profesional independiente del Egresado (fuera de la cola de aula)
    const graduatePortfolio = [
      {
        id: 'gp_1',
        authorId: 'u_mateo',
        title: 'Identidad & Packaging Exportación — Cacao Amazónico Beni',
        discipline: 'Packaging',
        year: '2025',
        clientOrContext: 'Proyecto Comercial • Exportación UE',
        tools: ['Illustrator', 'KeyShot', 'Preprensa CMYK'],
        externalUrl: 'https://www.behance.net/mateojustiniano',
        artworkKey: 'packaging_cacao',
        description: 'Dirección de arte integral y desarrollo de troqueles sin adhesivos para tres variedades de chocolate orgánico boliviano.',
        order: 1
      },
      {
        id: 'gp_2',
        authorId: 'u_mateo',
        title: 'Sistema de Marca — Tostadora Urbana Santa Cruz',
        discipline: 'Identidad Visual',
        year: '2024',
        clientOrContext: 'Estudio Machete Creativo',
        tools: ['Illustrator', 'InDesign', 'Figma'],
        externalUrl: 'https://justinianostudio.bo',
        artworkKey: 'branding_tajibo',
        description: 'Manual de marca, papelería sostenible, señalética de tienda y sistema digital modular para franquicia cruceña.',
        order: 2
      },
      {
        id: 'gp_3',
        authorId: 'u_sofia',
        title: 'Design System WCAG AA — Movilidad Santa Cruz',
        discipline: 'UI/UX',
        year: '2025',
        clientOrContext: 'Producto Digital Cívico',
        tools: ['Figma', 'Tokens Studio', 'Maze'],
        externalUrl: 'https://sofiaarauz.ux',
        artworkKey: 'uiux_rutas',
        description: 'Librería de 60+ componentes accesibles verificados con usuarios reales y lectores de pantalla en Bolivia.',
        order: 1
      }
    ];

    const calls = [
      {
        id: 'conv1',
        title: 'Diseñador/a Gráfico Jr. de Identidad Visual',
        organization: 'Estudio Machete Creativo',
        authorId: 'u_mateo',
        authorRole: 'Egresado',
        verifiedOrg: true,
        type: 'Empleo',
        modality: 'Híbrido',
        location: 'Equipetrol, Santa Cruz de la Sierra',
        deadline: '2026-12-21',
        compensation: 'Bs 4.200 – 5.000 / mes',
        description: 'Buscamos estudiante de último semestre o egresado/a de Diseño Gráfico UDI para desarrollar sistemas de identidad, piezas digitales y manuales de marca para clientes regionales.',
        requirements: [
          'Portafolio con al menos 2 proyectos de identidad visual',
          'Dominio de Illustrator, Photoshop y Figma',
          'CV o dossier actualizado en formato PDF'
        ],
        saved: false,
        moderationStatus: 'Aprobado'
      },
      {
        id: 'conv2',
        title: 'Pasantía Académica — Diseño UI/UX & Design Systems',
        organization: 'Kallpa Digital Lab',
        authorId: 'u_sofia',
        authorRole: 'Egresado',
        verifiedOrg: true,
        type: 'Pasantía',
        modality: 'Remoto',
        location: 'Remoto (Bolivia)',
        deadline: '2026-12-20',
        compensation: 'Estipendio Bs 1.800 + Certificado UDI',
        description: 'Programa de pasantía de 4 meses orientado a estudiantes de 6to a 8vo semestre. Participarás en prototipado accesible WCAG AA y pruebas de usabilidad.',
        requirements: [
          'Conocimiento sólido de Figma y componentes modulares',
          'Adjuntar dossier de procesos UX en PDF',
          'Disponibilidad de medio tiempo (mañana o tarde)'
        ],
        saved: true,
        moderationStatus: 'Aprobado'
      },
      {
        id: 'conv3',
        title: 'Concurso Bienal de Afiche Cultural Cruceño 2026',
        organization: 'Centro Cultural UDI & Casa Melchor Pinto',
        authorId: 'u_valeria',
        authorRole: 'Docente',
        verifiedOrg: true,
        type: 'Concurso',
        modality: 'Presencial',
        location: 'Santa Cruz de la Sierra',
        deadline: '2027-01-12',
        compensation: 'Premio Bs 6.500 + Exposición Oficial',
        description: 'Convocatoria abierta a estudiantes, docentes y egresados para presentar afiches inéditos sobre patrimonio arquitectónico y gráfico de Santa Cruz.',
        requirements: [
          'Obra 100% original (sujeta a verificación antiplagio UDI)',
          'Memoria conceptual en PDF',
          'Formato lámina A2 en 300 DPI'
        ],
        saved: false,
        moderationStatus: 'Aprobado'
      },
      {
        id: 'conv4',
        title: 'Especialista Freelance en Packaging & Producción Gráfica',
        organization: 'AgroIndustria Oriente S.A.',
        authorId: 'u_valeria',
        authorRole: 'Docente',
        verifiedOrg: true,
        type: 'Freelance',
        modality: 'Híbrido',
        location: 'Parque Industrial, Santa Cruz',
        deadline: '2026-12-29',
        compensation: 'Bs 3.800 por línea de producto',
        description: 'Desarrollo por proyecto de etiquetas, troqueles, artes finales y supervisión de preprensa para líneas de alimentos regionales.',
        requirements: [
          'Experiencia demostrable en preprensa y troquelado',
          'Manejo de Illustrator e InDesign',
          'Portafolio y CV en PDF'
        ],
        saved: false,
        moderationStatus: 'Aprobado'
      }
    ];

    const events = [
      {
        id: 'ev1',
        title: 'Semana del Diseño UDI 2026: Inauguración & Expo Portafolios',
        category: 'Semana del Diseño',
        date: '2026-12-18',
        time: '18:30 – 21:00',
        place: 'Auditorio Principal Campus UDI, Av. Banzer km 6',
        speaker: 'Dirección de Carrera Diseño Gráfico & Invitados',
        createdById: 'u_valeria',
        seatsTotal: 120,
        seatsTaken: 94,
        registeredBy: [],
        reminderBy: [],
        description: 'Apertura oficial de la Semana del Diseño UDI con muestra curada de proyectos estudiantiles, mesa redonda con agencias de Santa Cruz y premiación a la excelencia académica.'
      },
      {
        id: 'ev2',
        title: 'Taller Práctico: Retículas Suizas y Maquetación Editorial',
        category: 'Taller',
        date: '2026-12-19',
        time: '09:30 – 12:30',
        place: 'Laboratorio Mac 2 • UDI Santa Cruz',
        speaker: 'Lic. Valeria Mendoza (Docente Titular UDI)',
        createdById: 'u_valeria',
        seatsTotal: 30,
        seatsTaken: 24,
        registeredBy: ['u_camila'],
        reminderBy: ['u_camila'],
        description: 'Taller intensivo sobre construcción de sistemas reticulares modulares, proporción tipográfica y exportación profesional a PDF/X para imprenta.'
      },
      {
        id: 'ev3',
        title: 'Charla: Branding para Marcas Bolivianas con Proyección Regional',
        category: 'Charla',
        date: '2026-12-21',
        time: '19:00 – 20:30',
        place: 'Sala Magna UDI / Transmisión Virtual',
        speaker: 'Mateo Justiniano & Estudio Machete',
        createdById: 'u_valeria',
        seatsTotal: 80,
        seatsTaken: 51,
        registeredBy: [],
        reminderBy: [],
        description: 'Análisis de casos reales de identidad visual nacidos en Santa Cruz de la Sierra, desde la investigación cultural hasta la implementación de sistemas gráficos.'
      },
      {
        id: 'ev4',
        title: 'Exposición Anual de Packaging Sostenible y Troqueles',
        category: 'Exposición',
        date: '2026-12-23',
        time: '10:00 – 18:00',
        place: 'Hall Central Edificio Creativo UDI',
        speaker: 'Cátedra de Packaging — 7mo y 8vo Semestre',
        createdById: 'u_valeria',
        seatsTotal: 150,
        seatsTaken: 67,
        registeredBy: [],
        reminderBy: [],
        description: 'Exhibición física de prototipos de envases ecológicos diseñados por estudiantes de la Carrera de Diseño Gráfico.'
      }
    ];

    const eventSpeakerApplications = [
      {
        id: 'esa_1',
        eventId: 'ev3',
        userId: 'u_mateo',
        roleType: 'Mentor',
        topic: 'Mentoría de Packaging Sostenible y Preprensa para 7.º Semestre',
        notes: 'Disponible para revisar troqueles y portafolios durante la sesión de mentoría.',
        status: 'Postulación enviada',
        createdAt: '2026-12-15'
      }
    ];

    const resources = [
      {
        id: 'res1',
        title: 'Guía Académica de Identidad Visual y Normas UDI Creativa',
        category: 'Guías Académicas',
        semester: 5,
        subjectId: 'dg-501',
        author: 'Lic. Valeria Mendoza',
        authorId: 'u_valeria',
        format: 'PDF • 18 págs.',
        sizeLabel: '142 KB',
        filename: 'Guia_Identidad_Visual_UDI_2026.pdf',
        description: 'Documento oficial con especificaciones de la paleta institucional (#D8281B, #758695, #181C20), ratios de contraste WCAG AA, usos correctos del logotipo y criterios de presentación.',
        docSections: [
          {
            heading: '1. Sistema Cromático Institucional UDI Creativa',
            body: 'Rojo Institucional UDI (#D8281B) reservado para llamados a la acción principales, estados activos y alertas. Plomo Institucional (#758695) para bordes y separadores. Carbón Profundo (#181C20) para máxima legibilidad tipográfica sobre fondos claros (#FFFFFF y #F5F7F9).'
          },
          {
            heading: '2. Reglas de Contraste y Accesibilidad WCAG AA',
            body: 'Todo texto normal debe superar un ratio mínimo de 4.5:1 respecto a su fondo. Nunca emplear texto gris claro sobre fondo gris claro ni rojo de bajo contraste en cuerpos de texto reducidos.'
          },
          {
            heading: '3. Criterios de Evaluación Académica',
            body: 'Cada lámina entregada en el portafolio debe incluir herramientas utilizadas, semestre, justificación conceptual y declaración de autoría propia.'
          }
        ]
      },
      {
        id: 'res2',
        title: 'Sistema de Retículas Editoriales Suizas (A4 y Tabloide)',
        category: 'Retículas',
        semester: 3,
        subjectId: 'dg-301',
        author: 'Lic. Valeria Mendoza',
        authorId: 'u_valeria',
        format: 'PDF • Guía + Plantilla',
        sizeLabel: '118 KB',
        filename: 'Sistemas_Reticulas_Suizas_UDI.pdf',
        description: 'Manual práctico de retículas de 6, 8 y 12 columnas con cálculo de medianiles, márgenes áureos y líneas base para revistas, memorias y libros.',
        docSections: [
          {
            heading: '1. Anatomía de la Retícula Modular',
            body: 'Una retícula suiza organiza la información mediante columnas, módulos horizontales, medianiles constantes (4 mm a 6 mm) y zonas espaciales claras.'
          },
          {
            heading: '2. Proporciones Recomendadas en InDesign',
            body: 'Para formato A4 (210 x 297 mm): márgenes superior 18 mm, inferior 24 mm, interior 20 mm, exterior 16 mm, con 12 columnas y retícula base de 12 pt.'
          }
        ]
      },
      {
        id: 'res3',
        title: 'Catálogo de Tipografías Libres para Diseño Editorial y UI',
        category: 'Tipografías Libres',
        semester: 2,
        subjectId: 'dg-203',
        author: 'Lic. Valeria Mendoza',
        authorId: 'u_valeria',
        format: 'PDF • Licencias OFL',
        sizeLabel: '96 KB',
        filename: 'Catalogo_Tipografias_Libres_OFL_UDI.pdf',
        description: 'Selección verificada de familias tipográficas humanistas, geométricas y serifadas bajo licencia SIL Open Font License (OFL) listas para proyectos académicos y comerciales sin infringir derechos de autor.',
        docSections: [
          {
            heading: '1. Familias Geométricas y Humanistas Recomendadas',
            body: 'Plus Jakarta Sans, Inter, DM Sans, Work Sans y Archivo (OFL) ofrecen excelente legibilidad en pantallas móviles y jerarquía visual cercana a sistemas como Syntax.'
          },
          {
            heading: '2. Familias Editoriales de Alto Contraste',
            body: 'Fraunces, Source Serif 4 y Newsreader proporcionan gran nitidez en titulares y cuerpo de texto impreso bajo licencia abierta verificada.'
          }
        ]
      },
      {
        id: 'res4',
        title: 'Especificaciones de Mockups y Preprensa para Packaging',
        category: 'Mockups',
        semester: 4,
        subjectId: 'dg-403',
        author: 'Lic. Valeria Mendoza',
        authorId: 'u_valeria',
        format: 'PDF • Guía Técnica',
        sizeLabel: '134 KB',
        filename: 'Especificaciones_Mockups_Packaging_UDI.pdf',
        description: 'Parámetros de sangrado (3 mm), líneas de corte vs. doblez en tintas directas, perfiles CMYK FOGRA39 y recomendaciones para presentar mockups realistas.',
        docSections: [
          {
            heading: '1. Preparación de Planos de Troquel',
            body: 'Separa las líneas de corte (rojo sólido 0.5 pt), hendido/doblez (línea discontinua) y reserva de barniz en capas independientes antes de exportar el arte final.'
          },
          {
            heading: '2. Exportación Segura para Imprenta',
            body: 'Utiliza PDF/X-1a o PDF/X-4 con fuentes trazadas o incrustadas, imágenes a 300 ppp y sobreimpresión verificada.'
          }
        ]
      },
      {
        id: 'res5',
        title: 'Bibliografía Oficial Carrera de Diseño Gráfico UDI (Sem. 1–8)',
        category: 'Bibliografía',
        semester: 8,
        subjectId: 'dg-801',
        author: 'Comité Curricular UDI Santa Cruz',
        authorId: 'u_valeria',
        format: 'PDF • Referencias APA',
        sizeLabel: '108 KB',
        filename: 'Bibliografia_Oficial_Diseno_Grafico_UDI.pdf',
        description: 'Listado curado de libros esenciales de Diseño Gráfico, Semiótica, Tipografía, Diseño UI/UX y Metodología de Investigación para citación académica.',
        docSections: [
          {
            heading: '1. Fundamentos, Retícula y Tipografía',
            body: 'Muller-Brockmann, J. (2012). Sistemas de retículas. Gustavo Gili. • Lupton, E. (2014). Pensar con tipos. Gustavo Gili. • Bringhurst, R. (2014). Los elementos del estilo tipográfico.'
          },
          {
            heading: '2. Identidad Visual, UX y Ética Profesional',
            body: 'Wheeler, A. (2018). Designing Brand Identity. Wiley. • Norman, D. (2013). The Design of Everyday Things. • W3C (2023). Web Content Accessibility Guidelines (WCAG) 2.2.'
          }
        ]
      }
    ];

    const chats = [
      {
        id: 'chat_valeria_camila',
        members: ['u_camila', 'u_valeria'],
        unreadBy: { u_camila: 1, u_valeria: 0 },
        messages: [
          {
            id: 'm1',
            senderId: 'u_valeria',
            text: 'Hola Camila, revisé tu avance del Manual de Café Tajibo. El contraste entre el Carbón Profundo y los fondos claros funciona muy bien.',
            time: '09:15',
            pdfAttachment: null
          },
          {
            id: 'm2',
            senderId: 'u_camila',
            text: '¡Muchas gracias Licenciada! Hoy ajusto la lámina de señalética y le envío la memoria técnica en PDF para su visto bueno.',
            time: '09:22',
            pdfAttachment: null
          },
          {
            id: 'm3',
            senderId: 'u_valeria',
            text: 'Perfecto, adjunto la rúbrica oficial de evaluación de identidad visual para que verifiques todos los puntos antes de subirla al portafolio.',
            time: '09:28',
            pdfAttachment: {
              id: 'pdf_chat_1',
              name: 'Rubrica_Identidad_Visual_UDI.pdf',
              size: 128400
            }
          }
        ]
      },
      {
        id: 'chat_mateo_camila',
        members: ['u_camila', 'u_mateo'],
        unreadBy: { u_camila: 0, u_mateo: 0 },
        messages: [
          {
            id: 'm4',
            senderId: 'u_mateo',
            text: 'Camila, en Estudio Machete vimos tu proyecto editorial. Si te interesa la convocatoria Jr., recuerda adjuntar tu dossier en PDF.',
            time: 'Ayer 17:40',
            pdfAttachment: null
          },
          {
            id: 'm5',
            senderId: 'u_camila',
            text: '¡Qué buena noticia Mateo! Justo hoy termino de armar mi dossier en PDF para postular desde la sección Convocatorias.',
            time: 'Ayer 18:05',
            pdfAttachment: null
          }
        ]
      },
      {
        id: 'chat_valeria_mateo',
        members: ['u_mateo', 'u_valeria'],
        unreadBy: { u_mateo: 0, u_valeria: 1 },
        messages: [
          {
            id: 'm6',
            senderId: 'u_mateo',
            text: 'Licenciada Valeria, acabo de publicar una convocatoria de Estudio Machete para estudiantes de 7mo y 8vo semestre.',
            time: '10:30',
            pdfAttachment: null
          }
        ]
      },
      {
        id: 'chat_diego_camila',
        members: ['u_camila', 'u_diego'],
        unreadBy: { u_camila: 0, u_diego: 0 },
        messages: [
          {
            id: 'm7',
            senderId: 'u_diego',
            text: '¿Vas al Taller de Retículas Suizas el sábado en el Lab Mac 2?',
            time: 'Lun 14:12',
            pdfAttachment: null
          }
        ]
      }
    ];

    const reports = [
      {
        id: 'rep_1',
        targetType: 'Proyecto',
        targetId: 'p2',
        targetTitle: 'Flora del Bosque Chiquitano — Serie Ilustrada',
        targetOwnerId: 'u_diego',
        reporterId: 'u_mateo',
        reason: 'Plagio / Falta de autoría',
        details: 'Se solicita verificar la autoría original de las tramas vectoriales utilizadas en la lámina 2 para asegurar que cuenten con boceto propio o licencia.',
        status: 'En revisión',
        moderatorNote: 'Pendiente de revisión de bocetos originales por parte de cátedra.',
        createdAt: '2026-12-14 11:20'
      },
      {
        id: 'rep_2',
        targetType: 'Convocatoria',
        targetId: 'conv_demo_spam',
        targetTitle: 'Oferta externa sin verificar — Diseño rápido sin pago',
        targetOwnerId: 'u_sofia',
        reporterId: 'u_camila',
        reason: 'Convocatoria fraudulenta / Spam',
        details: 'Publicación externa solicitaba entregar artes editables gratuitos sin contrato ni datos de empresa verificados.',
        status: 'Oculto/Retirado por infracción',
        moderatorNote: 'Retirado por incumplir criterios éticos de convocatorias UDI (trabajo especulativo no remunerado).',
        createdAt: '2026-12-11 16:45'
      }
    ];

    return {
      session: {
        isAuthenticated: false,
        userId: null,
        verifiedRole: null,
        docenteCodeVerified: false,
        loginAt: null
      },
      activeUserId: null,
      route: 'inicio',
      homeFilter: 'Todas',
      portfolioFilter: 'Todas',
      portfolioSearch: '',
      callsTypeFilter: 'Todas',
      callsModalityFilter: 'Todas',
      callsDeadlineFilter: 'Todas',
      callsSearch: '',
      eventsCategoryFilter: 'Todos',
      eventsViewMode: 'lista',
      selectedEventDay: 18,
      resourcesCategoryFilter: 'Todos',
      resourcesSemesterFilter: 'Todos',
      resourcesSubjectFilter: 'Todas',
      resourcesSearch: '',
      activeChatId: null,
      governanceTab: 'normas',
      users,
      notices,
      projects,
      graduatePortfolio,
      calls,
      events,
      eventSpeakerApplications,
      resources,
      chats,
      reports,
      userNotifications: [],
      applications: []
    };
  }

  UDI.mockData = {
    DISCIPLINES,
    RESOURCE_CATEGORIES,
    CALL_TYPES,
    EVENT_CATEGORIES,
    REPORT_REASONS,
    MODERATION_STATES,
    UDI_SEMESTERS,
    UDI_SUBJECTS_CATALOG,
    getSubjectsBySemester,
    findSubjectById,
    DOCENTE_INSTITUTIONAL_CODE,
    createInitialState
  };

  global.UDI_SEMESTERS = UDI_SEMESTERS;
  global.UDI_SUBJECTS_CATALOG = UDI_SUBJECTS_CATALOG;
  global.getSubjectsBySemester = getSubjectsBySemester;
})(window);
