# UDI Creativa — Carrera de Diseño Gráfico (UDI Santa Cruz, Bolivia)

Aplicación móvil web progresiva (**PWA / Lienzo Modular Dinámico**) diseñada con enfoque **WCAG AA**, alto contraste cromático y navegación modular fluida para estudiantes, egresados, docentes y profesionales creativos de la Universidad para el Desarrollo y la Innovación (UDI).

## Identidad Visual y Accesibilidad
- **Rojo Institucional UDI:** `#D8281B` (CTAs principales, estados activos, insignias de alerta y convocatorias)
- **Plomo Institucional UDI:** `#758695` (bordes, divisores, metadatos con variante accesible `#4B5B69`)
- **Carbón Profundo:** `#181C20` (títulos y textos principales de máxima legibilidad)
- **Fondos Claros:** `#FFFFFF` y `#F5F7F9` (`border-radius: 12px` en tarjetas, áreas táctiles mínimas `44x44px`)

## Los 7 Módulos + Gobernanza Docente
1. **Inicio (Feed Curado):** Muro de proyectos destacados, avisos oficiales UDI y filtros por disciplina.
2. **Perfil de Usuario:** Biografía creativa, rol (`Estudiante`, `Egresado`, `Docente`), insignias de verificación, enlaces externos, galería de proyectos y selector rápido de rol para demostración.
3. **Portafolio:** Visualizador en alta resolución con zoom, ficha técnica, "Me gusta", comentarios constructivos, carga y descarga de PDF adjunto, declaración obligatoria antiplagio y reporte.
4. **Convocatorias:** Empleos, pasantías y concursos con filtros combinados (tipo, modalidad, fecha límite), detalle y postulación rápida seleccionando proyectos + adjunto PDF obligatorio.
5. **Eventos:** Vista en Lista y Calendario interactivo de talleres, charlas, exposiciones y Semana del Diseño UDI con registro de asistencia y recordatorios.
6. **Recursos Educativos:** Repositorio curado por docentes con generación y descarga directa de archivos PDF válidos con indicador de progreso y recuperación de errores.
7. **Chat Interno:** Mensajería directa con adjunto de archivos PDF validados y reporte de mensajes/usuarios.
8. **Reglas Institucionales y Panel Docente:** Normativa de conducta y antiplagio, seguimiento de reportes y panel de revisión docente con estados (`En revisión`, `Resuelto / Sin falta`, `Observado por plagio`, `Oculto/Retirado por infracción`) y observaciones académicas en tiempo real.

## Cómo ejecutar
- **Modo directo:** Abre [index.html](index.html) o ejecuta `iniciar-app.bat`.
- **Servidor local (opcional):** Ejecuta `powershell -ExecutionPolicy Bypass -File start-server.ps1` y abre `http://localhost:8080`.
