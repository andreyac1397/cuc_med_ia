
// ======================================================
// CUC MedAI - Control principal de la aplicación
// ======================================================

import {
    state as s,
    resetForm,
    blankDetail,
    hasEmergency,
    allergyIds
} from './state.js';

import {
    t,
    saveLanguage,
    normalized
} from './language.js';

import { config } from './config.js';

import {
    configured,
    getCatalog,
    interpretText,
    analyze
} from './api.js';

import { previewCatalog } from './mock.js';

import {
    validateStep,
    validateAll,
    payload,
    validCustom,
    languageMismatch,
    contextText,
    symptomText,
    validEmail
} from './validation.js';

import {
    header,
    footer,
    home,
    info,
    analysisView,
    results,
    catalogListView,
    modalView,
    updateDetailDisplay
} from './views.js';

import {
    emailConfigured,
    sendEmail
} from './email.js';


// ======================================================
// ELEMENTOS Y VARIABLES GLOBALES
// ======================================================

const main = document.querySelector('#main');
const head = document.querySelector('#header');
const foot = document.querySelector('#footer');
const dialog = document.querySelector('#app-modal');

let catalogController;
let interpretController;
let contextController;
let analysisController;
let emailController;

let customSequence = 0;

const tr = k => t(s.lang, k);


// ======================================================
// VENTANAS MODALES
// ======================================================

function renderModal() {
    if (!s.modal) {
        if (dialog.open) {
            dialog.close();
        }

        dialog.innerHTML = '';
        return;
    }

    dialog.innerHTML = modalView(s);

    if (!dialog.open) {
        dialog.showModal();
    }
}


function emergencyModal() {
    s.modal = {
        type: 'emergency'
    };
}


function languageModal(scope, detected) {
    if (languageMismatch(s.lang, detected)) {
        s.modal = {
            type: 'language',
            scope,
            detected
        };
    }
}


function confirmLeave(target = 'home') {
    if (s.page === 'analysis' || s.page === 'results') {
        s.modal = {
            type: 'leave',
            target
        };

        renderModal();
    } else {
        goPage(target);
    }
}


function leave(target = 'home') {
    stopTasks();
    resetForm();

    customSequence = 0;

    goPage(target);
}


// ======================================================
// RENDERIZADO DE LA INTERFAZ
// ======================================================

function render({ focus = false } = {}) {
    document.documentElement.lang = s.lang;

    document.title =
        'CUC MedAI | ' +
        tr(s.page === 'analysis' ? 'analysis' : s.page);

    document.querySelector('#skip').textContent = tr('skip');

    head.innerHTML = header(s);
    foot.innerHTML = footer(s);

    const pages = {
        home,
        info,
        analysis: analysisView,
        results
    };

    main.innerHTML = (pages[s.page] || home)(s);

    if (focus) {
        main.focus();

        window.scrollTo({
            top: 0,
            behavior: 'instant'
        });
    }

    renderModal();
}


// ======================================================
// GESTIÓN DE ERRORES
// ======================================================

function clearError() {
    s.formError = '';

    const el = document.querySelector('#form-error');

    if (el) {
        el.textContent = '';
    }
}


function showError(code) {
    s.formError = code;

    const el = document.querySelector('#form-error');

    if (el) {
        el.textContent = tr(code);

        el.scrollIntoView({
            block: 'nearest'
        });
    } else {
        render();
    }
}


// ======================================================
// CONTROL DE TAREAS Y SOLICITUDES
// ======================================================

function clearEmail() {
    emailController?.abort();

    emailController = undefined;
    s.emailStatus = 'idle';
}


function stopTasks() {
    clearEmail();

    interpretController?.abort();
    contextController?.abort();
    analysisController?.abort();

    interpretController = undefined;
    contextController = undefined;
    analysisController = undefined;

    s.interpretBusy = false;
    s.contextBusy = false;
}


// ======================================================
// NAVEGACIÓN ENTRE PÁGINAS Y PASOS
// ======================================================

function goPage(page) {
    if (
        s.analysisStatus === 'loading' &&
        page !== 'results'
    ) {
        analysisController?.abort();

        analysisController = undefined;
        s.analysisStatus = 'idle';
    }

    s.page = page;

    clearError();

    render({
        focus: true
    });

    if (page === 'analysis') {
        loadCatalog();
    }
}


function goStep(step) {
    if (step < 0 || step > 5) {
        return;
    }

    s.step = step;

    if (step === 3 && !s.detailEntered) {
        s.expanded = s.form.symptoms.length
            ? [s.form.symptoms[0].key]
            : [];

        s.detailEntered = true;
    }

    if (step < 5) {
        s.form.consent = false;
    }

    s.visited = Math.max(s.visited, step);
    s.formError = '';

    render({
        focus: true
    });

    if (step === 2 || step === 4) {
        loadCatalog();
    }
}


function fresh() {
    stopTasks();
    resetForm();

    customSequence = 0;

    goPage('analysis');
}


function stepNavigation(step) {
    if (
        step > s.visited ||
        (hasEmergency(s) && step !== 1)
    ) {
        return;
    }

    if (step > s.step) {
        for (let i = 0; i < step; i++) {
            const err = validateStep(s, i, {
                configured: configured()
            });

            if (err) {
                goStep(i);
                showError(err);
                return;
            }
        }
    }

    goStep(step);
}


// ======================================================
// CATÁLOGO DE SÍNTOMAS Y ENFERMEDADES
// ======================================================

async function loadCatalog(force = false) {
    if (
        !force &&
        ['ready', 'preview', 'loading'].includes(s.catalog.status)
    ) {
        return;
    }

    catalogController?.abort();

    if (!configured()) {
        s.catalog = {
            ...previewCatalog,
            status: 'preview'
        };

        if (s.page === 'analysis') {
            render();
        }

        return;
    }

    const controller = new AbortController();

    catalogController = controller;
    s.catalog.status = 'loading';

    if (
        s.page === 'analysis' &&
        [2, 4].includes(s.step)
    ) {
        render();
    }

    try {
        const catalog = await getCatalog(
            s.lang,
            controller.signal
        );

        if (catalogController !== controller) {
            return;
        }

        s.catalog = {
            ...catalog,
            status: 'ready'
        };

    } catch {
        if (catalogController !== controller) {
            return;
        }

        s.catalog.status = 'error';
    }

    if (
        s.page === 'analysis' &&
        [2, 4].includes(s.step)
    ) {
        render();
    }
}


// ======================================================
// GESTIÓN DE IDIOMAS
// ======================================================

function setLanguage(lang) {
    if (
        !['es', 'en'].includes(lang) ||
        lang === s.lang
    ) {
        return;
    }

    s.lang = lang;

    saveLanguage(lang);
    clearError();
    render();
}


// ======================================================
// SELECCIÓN DE SÍNTOMAS Y ANTECEDENTES
// ======================================================

function selectedList(type) {
    return type === 'symptoms'
        ? s.form.symptoms
        : s.form.history;
}


function insertCatalog(type, id) {
    const items = selectedList(type);

    if (items.some(x => !x.custom && x.id === id)) {
        return true;
    }

    if (!s.catalog[type].some(x => x.id === id)) {
        return false;
    }

    const limit = type === 'symptoms'
        ? config.maxSymptoms
        : config.maxHistory;

    if (items.length >= limit) {
        return false;
    }

    const key = 'id:' + id;

    items.push({
        key,
        id,
        custom: false
    });

    if (type === 'symptoms') {
        s.form.details[key] = blankDetail();
    }

    return true;
}


function removeItem(type, key) {
    const items = selectedList(type);

    const index = items.findIndex(
        x => x.key === key
    );

    if (index >= 0) {
        items.splice(index, 1);
    }

    if (type === 'symptoms') {
        delete s.form.details[key];

        s.expanded = s.expanded.filter(
            x => x !== key
        );

        if (key.startsWith('custom:')) {
            invalidateInterpret();
        }
    } else {
        invalidateContext();
    }
}


function addCustom(type) {
    const value = (
        type === 'symptoms'
            ? s.query
            : s.historyQuery
    ).trim();

    if (!validCustom(value)) {
        showError('errorCustom');
        return;
    }

    const items = selectedList(type);

    const equiv = s.catalog[type].find(x =>
        [
            x.id,
            x.es,
            x.en,
            ...(x.aliases || [])
        ].some(v =>
            normalized(v) === normalized(value)
        )
    );

    if (equiv) {
        if (!insertCatalog(type, equiv.id)) {
            showError('errorLimit');
            return;
        }

    } else {
        const duplicate = items.some(x =>
            x.custom &&
            normalized(x.text) === normalized(value)
        );

        if (duplicate) {
            showError('errorDuplicate');
            return;
        }

        const limit = type === 'symptoms'
            ? config.maxSymptoms
            : config.maxHistory;

        if (items.length >= limit) {
            showError('errorLimit');
            return;
        }

        const key = 'custom:' + (++customSequence);

        items.push({
            key,
            custom: true,
            text: value
        });

        if (type === 'symptoms') {
            s.form.details[key] = blankDetail();

            invalidateInterpret();
        } else {
            invalidateContext();
        }
    }

    if (type === 'symptoms') {
        s.query = '';
    } else {
        s.historyQuery = '';
    }

    clearError();
    render();
}


// ======================================================
// INVALIDACIÓN DE INTERPRETACIONES
// ======================================================

function invalidateInterpret() {
    interpretController?.abort();

    interpretController = undefined;

    s.interpret = null;
    s.interpretBusy = false;
    s.interpretError = '';
    s.mismatchAccepted = null;
}


function invalidateContext() {
    contextController?.abort();

    contextController = undefined;

    s.contextBusy = false;
    s.contextLanguage = null;
    s.contextError = '';
    s.contextAccepted = null;
}


function approveText() {
    return window.confirm(
        tr('consent') +
        '\n\n' +
        tr('consentText')
    );
}


// ======================================================
// INTERPRETACIÓN DE SÍNTOMAS MEDIANTE IA
// ======================================================

async function runInterpret() {
    const text = symptomText(s.form);

    if (!text || s.interpretBusy) {
        return false;
    }

    if (!configured()) {
        s.interpret = {
            text,
            language: 'unknown',
            ids: [],
            chosen: [],
            unmatched: [],
            reviewed: true
        };

        s.interpretError = 'demoInterpret';

        render();

        return true;
    }

    if (s.catalog.status !== 'ready') {
        showError('errorCatalog');
        return false;
    }

    if (!approveText()) {
        return false;
    }

    invalidateInterpret();

    const controller = new AbortController();

    interpretController = controller;
    s.interpretBusy = true;

    render();

    try {
        const r = await interpretText(
            s.lang,
            text,
            'symptoms',
            controller.signal
        );

        if (
            interpretController !== controller ||
            symptomText(s.form) !== text
        ) {
            return false;
        }

        if (r.emergency) {
            s.emergencyText = true;

            emergencyModal();

            s.interpretBusy = false;

            render({
                focus: true
            });

            return false;
        }

        const valid = r.ids.filter(id =>
            s.catalog.symptoms.some(x => x.id === id)
        );

        s.interpret = {
            text,
            language: r.language,
            ids: valid,

            chosen: valid.filter(id =>
                !s.form.symptoms.some(x => x.id === id)
            ),

            unmatched: r.unmatched,
            reviewed: false
        };

        s.interpretError = '';

        languageModal('symptoms', r.language);

    } catch (e) {
        if (interpretController !== controller) {
            return false;
        }

        s.interpretError =
            e.code || 'errorConnection';

    } finally {
        if (interpretController === controller) {
            s.interpretBusy = false;

            render();
        }
    }

    return false;
}


// ======================================================
// VERIFICACIÓN DEL CONTEXTO Y DEL IDIOMA
// ======================================================

async function checkContext() {
    const text = contextText(s.form);

    if (!text.trim() || !configured()) {
        return true;
    }

    if (s.contextLanguage?.text === text) {
        const detected = s.contextLanguage.detected;

        if (
            languageMismatch(s.lang, detected) &&
            s.contextAccepted !== s.lang
        ) {
            languageModal('context', detected);
            render();

            return false;
        }

        return true;
    }

    const controller = new AbortController();

    contextController = controller;
    s.contextBusy = true;
    s.contextError = '';

    render();

    try {
        const r = await interpretText(
            s.lang,
            text,
            'context',
            controller.signal
        );

        if (
            contextController !== controller ||
            contextText(s.form) !== text
        ) {
            return false;
        }

        if (r.emergency) {
            s.emergencyText = true;

            emergencyModal();

            return false;
        }

        s.contextLanguage = {
            text,
            detected: r.language
        };

        if (languageMismatch(s.lang, r.language)) {
            languageModal('context', r.language);

            return false;
        }

        return true;

    } catch (e) {
        if (contextController === controller) {
            s.contextError =
                e.code || 'errorConnection';
        }

        return false;

    } finally {
        if (contextController === controller) {
            s.contextBusy = false;

            render();
        }
    }
}


// ======================================================
// VALIDACIÓN Y AVANCE DEL FORMULARIO
// ======================================================

async function next() {
    if (
        hasEmergency(s) ||
        s.interpretBusy ||
        s.contextBusy
    ) {
        return;
    }

    clearError();

    if (
        s.step === 2 &&
        configured() &&
        symptomText(s.form) &&
        (
            !s.interpret ||
            s.interpret.text !== symptomText(s.form)
        )
    ) {
        await runInterpret();
        return;
    }

    if (
        s.step === 2 &&
        s.interpret &&
        languageMismatch(s.lang, s.interpret.language) &&
        s.mismatchAccepted !== s.lang
    ) {
        languageModal(
            'symptoms',
            s.interpret.language
        );

        render();

        return;
    }

    const error = validateStep(s, s.step, {
        configured: configured(),
        submit: s.step === 5
    });

    if (error) {
        showError(error);
        return;
    }

    if (s.step === 5) {
        if (
            s.interpret &&
            languageMismatch(s.lang, s.interpret.language) &&
            s.mismatchAccepted !== s.lang
        ) {
            languageModal(
                'symptoms',
                s.interpret.language
            );

            render();

            return;
        }

        if (!await checkContext()) {
            return;
        }

        await submit();

        return;
    }

    goStep(s.step + 1);
}


// ======================================================
// ENVÍO DEL ANÁLISIS A N8N
// ======================================================

async function submit() {
    if (!configured()) {
        showError('notConfigured');
        return;
    }

    if (!s.form.consent) {
        s.page = 'analysis';

        goStep(5);
        showError('errorConsent');

        return;
    }

    if (
        s.interpret &&
        languageMismatch(s.lang, s.interpret.language) &&
        s.mismatchAccepted !== s.lang
    ) {
        s.page = 'analysis';
        s.step = 5;

        languageModal(
            'symptoms',
            s.interpret.language
        );

        render();

        return;
    }

    if (!await checkContext()) {
        return;
    }

    const invalid = validateAll(s, {
        configured: true,
        submit: true
    });

    if (invalid) {
        s.page = 'analysis';

        goStep(invalid.step);
        showError(invalid.error);

        return;
    }

    if (s.catalog.status !== 'ready') {
        s.page = 'analysis';

        goStep(2);
        showError('errorCatalog');

        return;
    }

    clearEmail();

    analysisController?.abort();

    const controller = new AbortController();

    analysisController = controller;

    s.analysisStatus = 'loading';
    s.analysisError = '';
    s.result = null;
    s.page = 'results';

    const language = s.lang;
    const data = payload(s);

    render({
        focus: true
    });

    try {
        const result = await analyze(
            language,
            data,
            s.catalog,
            controller.signal
        );

        if (analysisController !== controller) {
            return;
        }

        s.result = result;
        s.resultLang = language;
        s.analysisStatus = 'done';

        if (result.emergency) {
            s.emergencyText = true;

            emergencyModal();
        }

    } catch (e) {
        if (analysisController !== controller) {
            return;
        }

        s.analysisStatus = 'error';

        s.analysisError =
            e.code || 'errorConnection';
    }

    if (analysisController === controller) {
        analysisController = undefined;

        render({
            focus: true
        });

        if (s.analysisStatus === 'done') {
            void deliverEmail();
        }
    }
}


// ======================================================
// ENVÍO DE RESULTADOS POR CORREO ELECTRÓNICO
// ======================================================

async function deliverEmail() {
    if (
        s.emailStatus === 'sending' ||
        !s.result
    ) {
        return;
    }

    const result = s.result;

    if (result.emergency) {
        s.emailStatus = 'emergency';

        render();

        return;
    }

    if (!s.form.emailConsent) {
        s.emailStatus = 'skipped';

        render();

        return;
    }

    if (!emailConfigured()) {
        s.emailStatus = 'unconfigured';

        render();

        return;
    }

    if (
        !validEmail(s.form.email) ||
        !s.form.consent
    ) {
        s.emailStatus = 'error';

        render();

        return;
    }

    emailController?.abort();

    const controller = new AbortController();

    emailController = controller;
    s.emailStatus = 'sending';

    render();

    try {
        await sendEmail(
            s.form,
            result,
            s.catalog,
            controller.signal
        );

        if (
            emailController === controller &&
            s.result === result
        ) {
            s.emailStatus = 'sent';
        }

    } catch {
        if (
            emailController === controller &&
            s.result === result
        ) {
            s.emailStatus = 'error';
        }

    } finally {
        if (emailController === controller) {
            emailController = undefined;

            render();
        }
    }
}


// ======================================================
// EVENTOS DE BOTONES
// ======================================================

document.addEventListener('click', async event => {
    const el = event.target.closest('[data-action]');

    if (!el || el.disabled) {
        return;
    }

    const a = el.dataset.action;

    switch (a) {

        // Idioma y navegación

        case 'lang':
            setLanguage(el.dataset.lang);
            break;


        case 'page':
            if (el.dataset.page !== s.page) {
                confirmLeave(el.dataset.page);
            }
            break;


        case 'start':
            goPage('analysis');
            break;


        case 'step':
        case 'edit-step':
            stepNavigation(Number(el.dataset.step));
            break;


        case 'back':
            if (s.step === 0) {
                confirmLeave('home');
            } else {
                goStep(s.step - 1);
            }
            break;


        case 'next':
            await next();
            break;


        // Antecedentes médicos

        case 'history-filter':
            s.historyCategory = el.dataset.category;
            s.historyLimit = 8;

            render();
            break;


        case 'history-more':
            s.historyLimit =
                s.historyQuery.trim() ||
                s.historyCategory !== 'all'
                    ? Math.max(150, s.historyLimit) + 150
                    : s.historyLimit === 8
                        ? 150
                        : s.historyLimit + 150;

            render();
            break;


        case 'history-less':
            s.historyLimit = 8;

            render();
            break;


        // Catálogo y selección

        case 'retry-catalog':
            await loadCatalog(true);
            break;


        case 'add-custom':
            addCustom(el.dataset.type);
            break;


        case 'remove-item':
            removeItem(
                el.dataset.type,
                el.dataset.key
            );

            clearError();
            render();
            break;


        case 'interpret':
            await runInterpret();
            break;


        // Ventanas modales e idioma

        case 'accept-language':
            if (el.dataset.scope === 'context') {
                s.contextAccepted = s.lang;
            } else {
                s.mismatchAccepted = s.lang;
            }

            s.modal = null;

            clearError();
            render();
            break;


        case 'switch-modal-language':
            s.modal = null;

            setLanguage(el.dataset.lang);
            break;


        case 'return-home':
            confirmLeave('home');
            break;


        case 'confirm-leave':
            leave(s.modal?.target || 'home');
            break;


        case 'close-modal':
            s.modal = null;

            renderModal();
            break;


        // Emergencias

        case 'emergency-home':
            leave('home');
            break;


        case 'show-emergency':
            emergencyModal();
            renderModal();
            break;


        // Detalles de síntomas

        case 'expand-all':
            s.expanded = s.form.symptoms.map(
                x => x.key
            );

            render();
            break;


        case 'collapse-all':
            s.expanded = [];

            render();
            break;


        case 'toggle-detail': {
            const key = el.dataset.key;

            s.expanded = s.expanded.includes(key)
                ? s.expanded.filter(x => x !== key)
                : [...s.expanded, key];

            render();
            break;
        }


        case 'confirm-range': {
            const key = el.dataset.key;
            const field = el.dataset.field;

            const panel = [
                ...document.querySelectorAll(
                    '[data-detail-panel]'
                )
            ].find(x =>
                x.dataset.detailPanel === key
            );

            const range = panel?.querySelector(
                'input[type=range][data-field=' +
                field +
                ']'
            );

            if (range) {
                s.form.details[key][field] = range.value;

                clearError();
                updateDetailDisplay(s);
            }

            break;
        }


        // Correo electrónico

        case 'resend-email':
            if (
                !s.result?.emergency &&
                s.form.emailConsent &&
                window.confirm(tr('emailRetryConfirm'))
            ) {
                await deliverEmail();
            }
            break;


        // Sugerencias de inteligencia artificial

        case 'confirm-suggestions':
        case 'skip-suggestions':

            if (s.interpret) {

                if (a === 'confirm-suggestions') {
                    const newIds = s.interpret.chosen.filter(id =>
                        !s.form.symptoms.some(x => x.id === id)
                    );

                    if (
                        newIds.length +
                        s.form.symptoms.length >
                        config.maxSymptoms
                    ) {
                        showError('errorLimit');
                        return;
                    }

                    for (const id of newIds) {
                        insertCatalog('symptoms', id);
                    }
                }

                s.interpret.reviewed = true;

                clearError();
                render();
            }

            break;


        // Control del análisis

        case 'cancel-analysis':
            analysisController?.abort();

            analysisController = undefined;

            s.analysisStatus = 'error';
            s.analysisError = 'errorCancelled';

            render({
                focus: true
            });

            break;


        case 'retry-analysis':
            await submit();
            break;


        case 'back-review':
            clearEmail();

            s.analysisStatus = 'idle';
            s.page = 'analysis';

            goStep(5);
            break;


        // Descargar informe en PDF

        case 'download-report':
            if (
                s.page === 'results' &&
                s.analysisStatus === 'done' &&
                s.result &&
                !s.modal
            ) {
                window.print();
            }
            break;


        // Iniciar un nuevo análisis

        case 'new-analysis':
            fresh();
            break;
    }
});


// ======================================================
// EVENTOS DE ENTRADA DE DATOS
// ======================================================

document.addEventListener('input', event => {
    const el = event.target;

    // Información del paciente

    if (
        [
            'age',
            'firstName',
            'lastName',
            'identity',
            'email'
        ].includes(el.id)
    ) {
        s.form[el.id] = el.value;

        if (el.id === 'email') {
            s.form.emailConsent = false;
        }

        clearError();


    // Búsqueda de síntomas y antecedentes

    } else if (
        el.id === 'symptom-search' ||
        el.id === 'history-search'
    ) {
        const type = el.id === 'symptom-search'
            ? 'symptoms'
            : 'conditions';

        if (type === 'symptoms') {
            s.query = el.value;
        } else {
            s.historyQuery = el.value;
            s.historyLimit = 8;
        }

        const list = document.querySelector(
            '#' + type + '-list'
        );

        if (list) {
            list.innerHTML = catalogListView(s, type);
        }


    // Descripción adicional de síntomas

    } else if (el.id === 'extra') {
        s.form.extra = el.value;

        invalidateInterpret();
        clearError();

        document.querySelector(
            '#interpretation'
        ).innerHTML = '';

        document.querySelector(
            '#extra-count'
        ).textContent =
            el.value.length + '/' + config.textLimit;

        const btn = document.querySelector(
            '[data-action="interpret"]'
        );

        if (btn) {
            btn.disabled =
                !symptomText(s.form) ||
                ['loading', 'error'].includes(
                    s.catalog.status
                );
        }


    // Medicamentos, alergias y observaciones

    } else if (
        [
            'medications',
            'allergies',
            'observations'
        ].includes(el.id)
    ) {
        s.form[el.id] = el.value;

        invalidateContext();
        clearError();


    // Controles deslizantes

    } else if (
        el.type === 'range' &&
        el.dataset.detail
    ) {
        const d = s.form.details[el.dataset.detail];

        d[el.dataset.field] = el.value;

        clearError();
        updateDetailDisplay(s);
    }
});


// ======================================================
// EVENTOS DE CAMBIO DE SELECCIÓN
// ======================================================

document.addEventListener('change', event => {
    const el = event.target;

    // Sexo del paciente

    if (el.name === 'sex') {
        s.form.sex = el.value;

        clearError();


    // Señales de alarma

    } else if (el.dataset.alarm) {
        s.form.alarms[el.dataset.alarm] = el.value;

        if (el.value === 'yes') {
            emergencyModal();
        }

        clearError();
        render();


    // Selección de elementos del catálogo

    } else if (el.dataset.catalog) {
        const type = el.dataset.catalog;
        const id = el.dataset.id;

        if (
            el.checked &&
            !insertCatalog(type, id)
        ) {
            el.checked = false;

            showError('errorLimit');

            return;
        }

        if (!el.checked) {
            removeItem(type, 'id:' + id);
        }

        if (type === 'conditions') {
            invalidateContext();
        }

        clearError();
        render();


    // Sugerencias de síntomas

    } else if (
        el.dataset.suggestion &&
        s.interpret
    ) {
        const id = el.dataset.suggestion;

        s.interpret.chosen = el.checked
            ? [
                ...new Set([
                    ...s.interpret.chosen,
                    id
                ])
            ]
            : s.interpret.chosen.filter(x => x !== id);


    // Intensidad, duración y evolución

    } else if (el.dataset.detail) {
        const d = s.form.details[el.dataset.detail];

        if (!d) {
            return;
        }

        const field = el.dataset.field;

        if (field === 'intensityUnknown') {
            d.intensity = el.checked
                ? 'unknown'
                : '';

            clearError();
            render();

        } else if (field === 'unit') {
            d.unit = el.value;
            d.duration = '';

            clearError();
            render();

        } else if (field === 'durationUnknown') {
            d.durationUnknown = el.checked;
            d.duration = '';

            clearError();
            render();

        } else {
            d[field] = el.value;

            clearError();
            updateDetailDisplay(s);
        }


    // Antecedentes, medicamentos y alergias

    } else if (
        [
            'historyStatus',
            'medicationStatus',
            'allergyStatus'
        ].includes(el.name)
    ) {
        s.form[el.name] = el.value;

        if (el.value !== 'yes') {

            if (el.name === 'historyStatus') {
                s.form.history = [];
                s.historyQuery = '';
                s.historyCategory = 'all';
                s.historyLimit = 8;
            }

            if (el.name === 'medicationStatus') {
                s.form.medications = '';
            }

            if (el.name === 'allergyStatus') {
                s.form.allergies = '';
                s.form.allergyTypes = [];
            }
        }

        invalidateContext();
        clearError();
        render();


    // Tipos de alergias

    } else if (el.dataset.allergy) {
        const k = el.dataset.allergy;

        if (allergyIds.includes(k)) {
            s.form.allergyTypes = el.checked
                ? [
                    ...new Set([
                        ...s.form.allergyTypes,
                        k
                    ])
                ]
                : s.form.allergyTypes.filter(
                    x => x !== k
                );

            if (!s.form.allergyTypes.length) {
                s.form.allergies = '';
            }

            invalidateContext();
            clearError();
            render();
        }


    // Autorización de correo electrónico

    } else if (el.id === 'emailConsent') {
        s.form.emailConsent = el.checked;

        clearError();


    // Consentimiento del análisis

    } else if (el.id === 'consent') {
        s.form.consent = el.checked;

        clearError();
    }
});


// ======================================================
// EVENTOS GENERALES
// ======================================================

// Control de cierre de ventanas modales.

dialog.addEventListener('cancel', event => {
    event.preventDefault();

    if (s.modal?.type === 'leave') {
        s.modal = null;

        renderModal();
    }
});


// Evitar envíos accidentales al presionar Enter.

document.addEventListener('keydown', e => {
    if (
        e.key === 'Enter' &&
        [
            'symptom-search',
            'history-search'
        ].includes(e.target.id)
    ) {
        e.preventDefault();
    }
});


// Cancelar solicitudes al abandonar la aplicación.

window.addEventListener('pagehide', () => {
    catalogController?.abort();

    stopTasks();
});


// ======================================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ======================================================

render();
