/* ======================================================
   CUC MedAI - Sistema de iconos SVG
   Iconos locales sin dependencias externas
   ====================================================== */

const paths = {

    // ICONOS MÉDICOS

    pill: '<path d="M10 4a6 6 0 0 1 8.5 8.5l-6 6A6 6 0 0 1 4 10zM7 7l10 10"/>',

    shield: '<path d="M12 2 21 6v6c0 5-4 8-9 10-5-2-9-5-9-10V6zM12 8v5m0 3h.01"/>',

    heart: '<path d="M20.8 8.6c0 4.2-8.8 9.9-8.8 9.9S3.2 12.8 3.2 8.6a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/><path d="M2 12h5l2-4 3 8 2-4h8"/>',

    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',

    stethoscope: '<path d="M6 3v2m6-2v2M4 5h10v5a5 5 0 0 1-10 0V5m5 10v2a4 4 0 0 0 8 0v-2"/><circle cx="17" cy="12" r="3"/>',

    warning: '<path d="M10.3 3.8 2.1 18a2 2 0 0 0 1.7 3h16.4a2 2 0 0 0 1.7-3L13.7 3.8a2 2 0 0 0-3.4 0ZM12 9v4m0 4h.01"/>',


    // INTELIGENCIA ARTIFICIAL Y TECNOLOGÍAS

    brain: '<path d="M12 18V5a3 3 0 0 0-5.9-.7A4 4 0 0 0 4 11a4 4 0 0 0 2 7 3 3 0 0 0 6 0Zm0-13a3 3 0 0 1 5.9-.7A4 4 0 0 1 20 11a4 4 0 0 1-2 7 3 3 0 0 1-6 0ZM7 8v3l-2 2m12-5v3l2 2"/>',

    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14a8 3 0 0 0 16 0V5M4 12a8 3 0 0 0 16 0"/>',

    spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Zm7 0v4m-2-2h4"/>',

    workflow: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M9 6h6a3 3 0 0 1 3 3v6M6 9v6a3 3 0 0 0 3 3h6"/>',

    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',


    // NAVEGACIÓN

    home: '<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',

    arrow: '<path d="M5 12h14m-7-7 7 7-7 7"/>',

    back: '<path d="M19 12H5m7-7-7 7 7 7"/>',

    down: '<path d="m6 9 6 6 6-6"/>',

    up: '<path d="m6 15 6-6 6 6"/>',

    refresh: '<path d="M20 7v5h-5M4 17v-5h5M5 9a8 8 0 0 1 14-3l1 2M4 16l1 2a8 8 0 0 0 14-3"/>',

    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18"/>',


    // CONTROLES Y FORMULARIOS

    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',

    clipboard: '<rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6m-6 4h6"/>',

    x: '<path d="m6 6 12 12M18 6 6 18"/>',

    plus: '<path d="M12 5v14M5 12h14"/>',

    check: '<path d="m5 12 4 4L19 6"/>',

    circle: '<circle cx="12" cy="12" r="8" stroke-dasharray="3 3"/>',

    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',


    // COMUNICACIÓN Y CORREO ELECTRÓNICO

    message: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4a8.5 8.5 0 1 1 15-4.5zM9 10h7m-7 4h5"/>',

    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',


    // DESCARGA DE INFORMES

    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>'

};


/* ======================================================
   GENERACIÓN DE ICONOS
   ====================================================== */

/**
 * Genera un icono SVG según su nombre y tamaño.
 * Si el icono no existe, utiliza el icono de actividad.
 */

export function icon(name, size = '') {
    return `<svg
        aria-hidden="true"
        class="icon ${size}"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
    >${paths[name] || paths.activity}</svg>`;
}