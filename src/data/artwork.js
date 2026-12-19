/* ==========================================================================
   UDI Creativa — Láminas Gráficas Vectoriales de Alta Resolución (Zero Broken Links)
   ========================================================================== */

(function (global) {
  'use strict';

  const UDI = (global.UDICreativa = global.UDICreativa || {});

  const ARTWORKS = {
    branding_tajibo: `<svg width="800" height="500" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sistema de identidad visual Café Tajibo Santa Cruz">
      <rect width="800" height="500" fill="#181C20"/>
      <rect x="44" y="42" width="340" height="416" rx="18" fill="#FFFFFF"/>
      <rect x="414" y="42" width="342" height="196" rx="18" fill="#D8281B"/>
      <rect x="414" y="262" width="342" height="196" rx="18" fill="#F5F7F9"/>
      <circle cx="214" cy="186" r="78" fill="#D8281B"/>
      <path d="M214 128c26 24 40 50 40 76 0 22-18 40-40 40s-40-18-40-40c0-26 14-52 40-76z" fill="#FFFFFF"/>
      <text x="214" y="315" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="30" fill="#181C20">CAFÉ TAJIBO</text>
      <text x="214" y="346" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="14" letter-spacing="3" fill="#2B343D">IDENTIDAD • SANTA CRUZ</text>
      <rect x="114" y="376" width="200" height="12" rx="6" fill="#758695"/>
      <text x="446" y="106" font-family="sans-serif" font-weight="800" font-size="22" fill="#FFFFFF">PALETA CROMÁTICA</text>
      <circle cx="470" cy="168" r="24" fill="#FFFFFF"/>
      <circle cx="534" cy="168" r="24" fill="#181C20"/>
      <circle cx="598" cy="168" r="24" fill="#F5F7F9"/>
      <circle cx="662" cy="168" r="24" fill="#758695"/>
      <text x="446" y="318" font-family="sans-serif" font-weight="800" font-size="20" fill="#181C20">RETÍCULA MODULAR 8PX</text>
      <rect x="446" y="342" width="120" height="14" rx="4" fill="#181C20"/>
      <rect x="446" y="368" width="240" height="10" rx="4" fill="#758695"/>
      <rect x="446" y="390" width="190" height="10" rx="4" fill="#758695"/>
    </svg>`,

    ilustracion_chiquitania: `<svg width="800" height="500" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ilustración editorial Flora de la Chiquitania">
      <rect width="800" height="500" fill="#F5F7F9"/>
      <rect x="36" y="36" width="728" height="428" rx="20" fill="#FFFFFF" stroke="#D4DCE3" stroke-width="2"/>
      <circle cx="545" cy="180" r="115" fill="#D8281B"/>
      <path d="M90 420 Q220 260 360 340 T670 300 L710 420 Z" fill="#181C20"/>
      <path d="M160 420 C160 270 250 180 310 130 C325 220 295 320 230 420 Z" fill="#758695"/>
      <path d="M280 420 C310 300 390 210 470 165 C455 265 405 350 350 420 Z" fill="#D8281B" opacity="0.88"/>
      <circle cx="240" cy="150" r="28" fill="#181C20"/>
      <circle cx="240" cy="150" r="12" fill="#FFFFFF"/>
      <text x="84" y="106" font-family="sans-serif" font-weight="800" font-size="28" fill="#181C20">BOSQUE CHIQUITANO</text>
      <text x="84" y="136" font-family="sans-serif" font-weight="700" font-size="14" letter-spacing="2" fill="#A81B11">SERIE DE ILUSTRACIÓN VECTORIAL • SCZ</text>
    </svg>`,

    editorial_revista: `<svg width="800" height="500" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diseño editorial Revista Trazo Oriente">
      <rect width="800" height="500" fill="#EDF1F5"/>
      <rect x="78" y="40" width="318" height="420" rx="8" fill="#FFFFFF" stroke="#758695" stroke-width="1.5"/>
      <rect x="404" y="40" width="318" height="420" rx="8" fill="#181C20"/>
      <rect x="108" y="72" width="258" height="160" rx="6" fill="#D8281B"/>
      <text x="126" y="168" font-family="sans-serif" font-weight="800" font-size="44" fill="#FFFFFF">TRAZO</text>
      <text x="126" y="202" font-family="sans-serif" font-weight="700" font-size="18" fill="#FFFFFF">EDICIÓN N° 14 • UDI</text>
      <rect x="108" y="258" width="120" height="14" rx="3" fill="#181C20"/>
      <rect x="108" y="284" width="250" height="10" rx="3" fill="#758695"/>
      <rect x="108" y="304" width="225" height="10" rx="3" fill="#758695"/>
      <rect x="108" y="324" width="240" height="10" rx="3" fill="#758695"/>
      <rect x="108" y="366" width="90" height="60" rx="4" fill="#F5F7F9" stroke="#758695"/>
      <rect x="214" y="366" width="152" height="60" rx="4" fill="#F5F7F9" stroke="#758695"/>
      <text x="438" y="106" font-family="sans-serif" font-weight="800" font-size="24" fill="#FFFFFF">TIPOGRAFÍA &amp;</text>
      <text x="438" y="138" font-family="sans-serif" font-weight="800" font-size="24" fill="#D8281B">RETÍCULA SUIZA</text>
      <rect x="438" y="172" width="250" height="180" rx="8" fill="#2B323A"/>
      <line x1="521" y1="172" x2="521" y2="352" stroke="#758695" stroke-dasharray="4 4"/>
      <line x1="604" y1="172" x2="604" y2="352" stroke="#758695" stroke-dasharray="4 4"/>
      <circle cx="562" cy="262" r="56" fill="#D8281B"/>
      <text x="438" y="402" font-family="sans-serif" font-weight="600" font-size="14" fill="#E3E8EE">Sistema editorial 12 columnas • Santa Cruz</text>
    </svg>`,

    uiux_rutas: `<svg width="800" height="500" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Prototipo UI/UX App Movilidad Urbana Santa Cruz">
      <rect width="800" height="500" fill="#F5F7F9"/>
      <rect x="125" y="36" width="245" height="428" rx="28" fill="#181C20"/>
      <rect x="139" y="52" width="217" height="396" rx="20" fill="#FFFFFF"/>
      <rect x="155" y="76" width="185" height="92" rx="12" fill="#D8281B"/>
      <text x="171" y="114" font-family="sans-serif" font-weight="800" font-size="18" fill="#FFFFFF">Rutas SCZ</text>
      <text x="171" y="138" font-family="sans-serif" font-weight="600" font-size="12" fill="#FFFFFF">Accesibilidad WCAG AA</text>
      <rect x="155" y="186" width="185" height="58" rx="10" fill="#F5F7F9" stroke="#D4DCE3"/>
      <rect x="155" y="258" width="185" height="58" rx="10" fill="#F5F7F9" stroke="#D4DCE3"/>
      <rect x="155" y="330" width="185" height="58" rx="10" fill="#181C20"/>
      <text x="247" y="365" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="14" fill="#FFFFFF">Iniciar Trayecto</text>

      <rect x="430" y="64" width="290" height="372" rx="18" fill="#FFFFFF" stroke="#D4DCE3" stroke-width="2"/>
      <text x="458" y="110" font-family="sans-serif" font-weight="800" font-size="22" fill="#181C20">Sistema UI/UX</text>
      <text x="458" y="138" font-family="sans-serif" font-weight="600" font-size="14" fill="#2B343D">Tokens • Contraste 7.2:1</text>
      <rect x="458" y="168" width="234" height="44" rx="10" fill="#FDECEB"/>
      <text x="476" y="195" font-family="sans-serif" font-weight="700" font-size="13" fill="#A81B11">Áreas táctiles >= 48dp</text>
      <rect x="458" y="226" width="234" height="44" rx="10" fill="#E7F5EC"/>
      <text x="476" y="253" font-family="sans-serif" font-weight="700" font-size="13" fill="#146334">Validado con usuarios UDI</text>
      <rect x="458" y="294" width="110" height="96" rx="10" fill="#181C20"/>
      <rect x="582" y="294" width="110" height="96" rx="10" fill="#D8281B"/>
    </svg>`,

    packaging_cacao: `<svg width="800" height="500" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Packaging sostenible Chocolate Amazónico">
      <rect width="800" height="500" fill="#181C20"/>
      <rect x="90" y="62" width="270" height="376" rx="14" fill="#FFFFFF"/>
      <rect x="90" y="62" width="270" height="120" rx="14" fill="#D8281B"/>
      <circle cx="225" cy="244" r="54" fill="#181C20"/>
      <path d="M225 204c18 18 27 36 27 54s-12 28-27 28-27-12-27-28 9-36 27-54z" fill="#FFFFFF"/>
      <text x="225" y="126" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="24" fill="#FFFFFF">BENI CACAO</text>
      <text x="225" y="346" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="18" fill="#181C20">EMPAQUE BIODEGRADABLE</text>
      <text x="225" y="374" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="13" fill="#2B343D">Troquel sin pegamento • 72% Cacao</text>

      <rect x="410" y="92" width="305" height="316" rx="14" fill="#F5F7F9"/>
      <rect x="444" y="130" width="236" height="150" rx="6" fill="none" stroke="#181C20" stroke-width="2.5" stroke-dasharray="8 5"/>
      <line x1="522" y1="130" x2="522" y2="280" stroke="#D8281B" stroke-width="2"/>
      <line x1="602" y1="130" x2="602" y2="280" stroke="#D8281B" stroke-width="2"/>
      <text x="562" y="324" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="18" fill="#181C20">PLANO DE TROQUELADO</text>
      <text x="562" y="352" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="13" fill="#2B343D">Cartulina reciclada 320 g/m²</text>
    </svg>`,

    custom_canvas: `<svg width="800" height="500" viewBox="0 0 800 500" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Lámina modular de proyecto UDI Creativa">
      <rect width="800" height="500" fill="#F5F7F9"/>
      <rect x="40" y="40" width="720" height="420" rx="18" fill="#FFFFFF" stroke="#D4DCE3" stroke-width="2"/>
      <rect x="40" y="40" width="720" height="120" rx="18" fill="#181C20"/>
      <circle cx="670" cy="100" r="32" fill="#D8281B"/>
      <text x="80" y="108" font-family="sans-serif" font-weight="800" font-size="26" fill="#FFFFFF">PROYECTO UDI CREATIVA</text>
      <rect x="80" y="200" width="280" height="200" rx="12" fill="#D8281B"/>
      <rect x="392" y="200" width="328" height="90" rx="12" fill="#EDF1F5"/>
      <rect x="392" y="310" width="328" height="90" rx="12" fill="#181C20"/>
      <text x="110" y="310" font-family="sans-serif" font-weight="800" font-size="24" fill="#FFFFFF">DISEÑO GRÁFICO</text>
      <text x="420" y="252" font-family="sans-serif" font-weight="700" font-size="18" fill="#181C20">Lámina Conceptual</text>
      <text x="420" y="362" font-family="sans-serif" font-weight="700" font-size="18" fill="#FFFFFF">Santa Cruz • Bolivia</text>
    </svg>`
  };

  function renderProjectArtwork(project) {
    if (project && project.customImageDataUrl) {
      return '<img src="' + UDI.validators.escapeHtml(project.customImageDataUrl) + '" width="800" height="500" loading="lazy" decoding="async" alt="Lámina visual del proyecto ' + UDI.validators.escapeHtml(project.title) + ' (' + UDI.validators.escapeHtml(project.discipline) + ')" />';
    }
    const key = (project && project.artworkKey) || 'custom_canvas';
    return ARTWORKS[key] || ARTWORKS.custom_canvas;
  }

  UDI.artwork = {
    ARTWORKS,
    renderProjectArtwork
  };
})(window);
