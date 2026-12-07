// ======================================================
// CUC MedAI - Servidor de correo electrónico
// Node.js + Express + Nodemailer + Gmail SMTP
// ======================================================

const path = require('path');
const fs = require('fs');
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');


// ======================================================
// 1. CONFIGURACIÓN DEL ENTORNO
// ======================================================

require('dotenv').config({
    path: path.join(__dirname, '..', '.env')
});

const app = express();
const PORT = process.env.PORT || 3001;


// Validar credenciales de Gmail
if (
    !process.env.GMAIL_USER ||
    !process.env.GMAIL_APP_PASSWORD
) {
    console.error('Faltan las credenciales de Gmail.');
    process.exit(1);
}


// ======================================================
// 2. CONFIGURACIÓN DE SEGURIDAD Y CORS
// ======================================================

const allowedOrigins = [
    'http://localhost:5500',
    'http://127.0.0.1:5500'
];

app.use((req, res, next) => {

    const origin = req.headers.origin;

    if (origin && !allowedOrigins.includes(origin)) {
        return res.status(403).json({
            success: false,
            message: 'Origen no autorizado.'
        });
    }

    next();
});

app.use(cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST']
}));

app.use(express.json({
    limit: '100kb'
}));


// ======================================================
// 3. DESTINATARIOS AUTORIZADOS
// ======================================================

const allowedRecipients = new Set(
    [
        process.env.GMAIL_USER,
        ...(process.env.EMAIL_TEST_RECIPIENTS || '').split(',')
    ]
        .map(email => email.trim().toLowerCase())
        .filter(Boolean)
);


// ======================================================
// 4. CONFIGURACIÓN DE GMAIL SMTP
// ======================================================

const transporter = nodemailer.createTransport({

    service: 'gmail',

    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
    }
});


// ======================================================
// 5. RECURSOS DEL CORREO ELECTRÓNICO
// ======================================================

// Plantilla HTML
const templatePath = path.join(
    __dirname,
    '..',
    'frontend',
    'assets',
    'email-template.html'
);

// Logo institucional del proyecto
const logoPath = path.join(
    __dirname,
    '..',
    'frontend',
    'assets',
    'logo.png'
);


// ======================================================
// 6. COLORES DE LOS NIVELES DE URGENCIA
// ======================================================

const urgencyColors = Object.freeze({
    blue: '#2563EB',
    red: '#DC2626',
    yellow: '#EAB308',
    green: '#16A34A',
    white: '#FFFFFF',
    unknown: '#94A3B8'
});

const urgencyTextColors = Object.freeze({
    blue: '#1D4ED8',
    red: '#B91C1C',
    yellow: '#854D0E',
    green: '#15803D',
    white: '#475569',
    unknown: '#475569'
});


// ======================================================
// 7. FUNCIONES AUXILIARES
// ======================================================

// Escapar contenido dinámico para evitar inyección HTML
function escapeHtml(value) {

    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}


// Generar el correo utilizando la plantilla HTML
function generateHtml(data) {

    const template = fs.readFileSync(
        templatePath,
        'utf8'
    );

    return template.replace(
        /\{\{\s*(\w+)\s*\}\}/g,

        (_, key) => {

            const value = Object.hasOwn(data, key)
                ? data[key]
                : '';

            return escapeHtml(value)
                .replace(/\r?\n/g, '<br>');
        }
    );
}


// ======================================================
// 8. VERIFICAR CONEXIÓN CON GMAIL
// ======================================================

transporter.verify()

    .then(() => {

        console.log(
            'Conexión con Gmail establecida correctamente.'
        );

    })

    .catch(error => {

        console.error(
            'Error de conexión con Gmail:',
            error.message
        );

    });


// ======================================================
// 9. ESTADO DEL SERVIDOR
// ======================================================

app.get('/', (req, res) => {

    res.json({
        service: 'CUC MedAI Email Service',
        status: 'online'
    });

});


// ======================================================
// 10. CONTROL DE FRECUENCIA DE ENVÍOS
// ======================================================

let lastSend = 0;

function checkSendLimit(req, res, next) {

    const now = Date.now();

    if (now - lastSend < 5000) {

        return res.status(429).json({
            success: false,
            message: 'Espere antes de volver a enviar.'
        });

    }

    lastSend = now;

    next();
}


// ======================================================
// 11. ENDPOINT DE PRUEBA
// ======================================================

app.post(
    '/api/email/test',
    checkSendLimit,

    async (req, res) => {

        try {

            await transporter.sendMail({

                from: `"CUC MedAI" <${process.env.GMAIL_USER}>`,

                to: process.env.GMAIL_USER,

                subject: 'CUC MedAI - Prueba de correo',

                text: 'El servicio de correo funciona correctamente.',

                html: `
                    <h1>CUC MedAI</h1>
                    <h2>Prueba de correo electrónico</h2>
                    <p>La conexión con Gmail funciona correctamente.</p>
                    <p>Prototipo académico.</p>
                `

            });

            res.json({
                success: true,
                message: 'Correo enviado correctamente.'
            });

        } catch (error) {

            console.error(
                'Error en correo de prueba:',
                error.code || 'EMAIL_ERROR'
            );

            res.status(500).json({
                success: false,
                message: 'Error al enviar el correo de prueba.'
            });

        }
    }
);


// ======================================================
// 12. ENDPOINT DE ENVÍO DE RESULTADOS
// ======================================================

app.post(
    '/api/email/send',
    checkSendLimit,

    async (req, res) => {

        try {

            const data = req.body || {};


            // ------------------------------------------
            // Validar destinatario
            // ------------------------------------------

            const recipient =
                typeof data.to_email === 'string'
                    ? data.to_email.trim().toLowerCase()
                    : '';

            const validEmail =
                /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/;

            if (!validEmail.test(recipient)) {

                return res.status(400).json({
                    success: false,
                    message: 'Correo electrónico inválido.'
                });

            }


            // ------------------------------------------
            // Verificar destinatario autorizado
            // ------------------------------------------

            if (!allowedRecipients.has(recipient)) {

                return res.status(403).json({
                    success: false,
                    message: 'Destinatario no autorizado para pruebas.'
                });

            }


            // ------------------------------------------
            // Validar consentimiento y emergencia
            // ------------------------------------------

            if (
                data.consent !== true ||
                data.emailConsent !== true ||
                data.emergency !== false
            ) {

                return res.status(403).json({
                    success: false,
                    message: 'Envío no autorizado.'
                });

            }


            // ------------------------------------------
            // Campos esperados de la plantilla
            // ------------------------------------------

            const fields = [
                'subject',
                'heading',
                'patient_name',
                'urgency_label',
                'urgency_value',
                'justification_label',
                'justification',
                'risk_label',
                'risk_factors',
                'conditions_label',
                'conditions',
                'recommendations_label',
                'recommendations',
                'sources_label',
                'sources',
                'disclaimer'
            ];

            const params = {};

            for (const field of fields) {

                if (typeof data[field] !== 'string') {

                    return res.status(400).json({
                        success: false,
                        message: 'Datos incompletos.'
                    });

                }

                params[field] = data[field];

            }


            // ------------------------------------------
            // Determinar colores de urgencia
            // ------------------------------------------

            const urgencyCode = Object.hasOwn(
                urgencyColors,
                data.urgency_code
            )
                ? data.urgency_code
                : 'unknown';

            params.urgency_color =
                urgencyColors[urgencyCode];

            params.urgency_text_color =
                urgencyTextColors[urgencyCode];


            // ------------------------------------------
            // Generar plantilla HTML
            // ------------------------------------------

            const html = generateHtml(params);


            // ------------------------------------------
            // Enviar correo electrónico
            // ------------------------------------------

            await transporter.sendMail({

                from: `"CUC MedAI" <${process.env.GMAIL_USER}>`,

                to: recipient,

                subject: params.subject
                    .replace(/[\r\n]/g, ' ')
                    .slice(0, 200),


                // Versión de texto plano
                text: [
                    params.heading,
                    params.patient_name,
                    params.urgency_label,
                    params.urgency_value,
                    params.justification_label,
                    params.justification,
                    params.risk_label,
                    params.risk_factors,
                    params.conditions_label,
                    params.conditions,
                    params.recommendations_label,
                    params.recommendations,
                    params.sources_label,
                    params.sources,
                    params.disclaimer
                ].join('\n\n'),


                // Versión HTML
                html: html,


                // Logo incorporado dentro del correo
                attachments: [
                    {
                        filename: 'logo.png',
                        path: logoPath,
                        cid: 'cuc-medai-logo'
                    }
                ]

            });


            // ------------------------------------------
            // Respuesta exitosa
            // ------------------------------------------

            res.json({
                success: true,
                message: 'Correo enviado correctamente.'
            });


        } catch (error) {

            console.error(
                'Error de envío:',
                error.code || 'EMAIL_ERROR'
            );

            res.status(500).json({
                success: false,
                message: 'No se pudo enviar el correo.'
            });

        }
    }
);


// ======================================================
// 13. INICIAR SERVIDOR LOCAL
// ======================================================

app.listen(PORT, '127.0.0.1', () => {

    console.log(
        `Servidor activo en http://localhost:${PORT}`
    );

});