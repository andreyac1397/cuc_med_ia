// Configuración de servicios externos.
// CUC MedAI

export const config = Object.freeze({

    // Automatización mediante n8n
    webhookUrl: '',

    // Servicio de correo Gmail SMTP
    email: Object.freeze({
        endpoint: 'http://localhost:3001/api/email/send'
    }),

    // Configuración de solicitudes
    timeoutMs: 45000,

    // Límites de texto
    textLimit: 1500,
    shortTextLimit: 500,

    // Límites de selección
    maxSymptoms: 30,
    maxHistory: 30,

    // Versión de la aplicación
    version: '1.0'
});

// Códigos de niveles de urgencia
export const urgencyCodes = Object.freeze([
    'blue',
    'red',
    'yellow',
    'green',
    'white',
    'unknown'
]);