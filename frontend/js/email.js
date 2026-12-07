/**
 * CUC MedAI - Servicio de correo electrónico.
 * Envío mediante Node.js, Nodemailer y Gmail SMTP.
 * Exclusivamente para casos académicos y destinatarios autorizados.
 */

import { config } from './config.js';
import { t, label } from './language.js';
import { validEmail } from './validation.js';


// Verificar configuración del servicio
export const emailConfigured = () =>
    typeof config.email.endpoint === 'string' &&
    config.email.endpoint.trim().length > 0;


// Preparar los datos del correo
export function emailParams(form, result, catalog) {

    const tr = k => t(result.language, k);
    const u = result.urgency;

    const lines = values =>
        values.length
            ? values.join('\n')
            : tr('noInfo');

    const conditions = result.conditions.map(c => [

        label(
            catalog.conditions.find(x => x.id === c.id),
            result.language
        ) || c.id,

        tr('matching') + ': ' +
        lines(
            c.matched_symptom_ids.map(id =>
                label(
                    catalog.symptoms.find(x => x.id === id),
                    result.language
                ) || id
            )
        ),

        tr('justification') + ': ' +
        (c.explanation || tr('noInfo')),

        tr('description') + ': ' +
        (c.description || tr('noInfo'))

    ].join('\n')).join('\n\n');


    return {
        to_email: form.email.trim(),

        subject: tr('emailSubject'),
        heading: tr('emailGreeting'),

        patient_name:
            form.firstName.trim() + ' ' +
            form.lastName.trim(),

        urgency_label: tr('urgency'),
        urgency_code: u.code,

        urgency_value: tr(
            u.code === 'unknown'
                ? 'unknownColor'
                : u.code
        ),

        justification_label: tr('justification'),

        justification:
            u.justification || tr('levelsNote'),

        risk_label: tr('risk'),
        risk_factors: lines(u.risk_factors),

        conditions_label: tr('possible'),
        conditions: conditions || tr('noConditions'),

        recommendations_label: tr('recommendations'),

        recommendations: lines(
            u.validated ? result.recommendations : []
        ),

        sources_label: tr('sources'),
        sources: lines(result.sources),

        disclaimer: tr('resultNote')
    };
}


// Enviar correo mediante el servidor local
export async function sendEmail(
    form,
    result,
    catalog,
    signal
) {

    // Validaciones antes del envío
    if (
        !emailConfigured() ||
        !form.emailConsent ||
        !form.consent ||
        !validEmail(form.email) ||
        !result ||
        result.emergency
    ) {
        throw Error('emailNotAllowed');
    }

    const controller = new AbortController();

    const abort = () => controller.abort();

    signal?.addEventListener(
        'abort',
        abort,
        { once: true }
    );

    if (signal?.aborted) {
        abort();
    }

    const timer = setTimeout(abort, 20000);

    try {

        const response = await fetch(
            config.email.endpoint,
            {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    ...emailParams(form, result, catalog),
                    consent: form.consent,
                    emailConsent: form.emailConsent,
                    emergency: result.emergency
                }),

                signal: controller.signal,
                credentials: 'omit',
                cache: 'no-store',
                redirect: 'error',
                referrerPolicy: 'no-referrer'
            }
        );

        if (!response.ok) {
            throw Error('emailError');
        }

        const data = await response.json();

        if (!data.success) {
            throw Error('emailError');
        }

    } finally {

        clearTimeout(timer);

        signal?.removeEventListener('abort', abort);
    }
}