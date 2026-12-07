import { t, label, searchCatalog, normalized } from './language.js';
import { historyGroups, historyResults } from './history.js';
import { icon } from './icons.js';
import { alertIds, stepKeys, units, evolutions, hasEmergency, durationMax, allergyIds } from './state.js';
import { configured } from './api.js';
import { config, urgencyCodes } from './config.js';
import { symptomText, validDetail } from './validation.js';
export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const e = esc;
const checked = v => v ? ' checked' : '';
const disabled = v => v ? ' disabled' : '';
const button = (text, action, { style = '', ic = '', attrs = '', off = false } = {}) => (
    `<button type="button" class="btn ${style}" data-action="${action}" ${attrs}${disabled(off)}>${e(text)}${ic ? icon(ic, 'sm') : ''}` +
    `</button>`
);
const notice = (message, style = 'info', title = '') => (
    `<div class="notice ${style}" role="${style === 'error' || style === 'emergency' ? 'alert' : 'status'}">${title ? (
    `<div class="row">${icon(style === 'emergency' ? 'warning' : 'activity')}` +
        `<strong>${e(title)}` +
        `</strong>` +
    `</div>`
) : ''}` +
        `<p>${e(message)}` +
        `</p>` +
    `</div>`
);
const section = (title, ic) => (
    `<div class="row">${icon(ic, 'lg')}` +
        `<h2>${e(title)}` +
        `</h2>` +
    `</div>`
);
const opt = (v, name, current) => (
    `<option value="${e(v)}"${v === current ? ' selected' : ''}>${e(name)}` +
    `</option>`
);
const choices = (name, options, value, inline = false, attrs = '') => (
    `<div class="choices${inline ? ' inline' : ''}">${options.map(([v, txt]) => (
    `<label class="choice">` +
        `<input type="radio" name="${e(name)}" value="${e(v)}"${checked(value === v)} ${attrs}>${e(txt)}` +
    `</label>`
)).join('')}` +
    `</div>`
);
const list = (values, empty) => values.length ? (
    `<ul class="results-list">${values.map(v => (
    `<li class="text-block">${e(v)}` +
    `</li>`
)).join('')}` +
    `</ul>`
) : (
    `<p class="muted">${e(empty)}` +
    `</p>`
);

export function nameOf(s, x, type = 'symptoms') {
    return x.custom ? x.text : label(s.catalog[type].find(c => c.id === x.id), s.lang) || x.id;
}
const T = s => key => t(s.lang, key);

export function header(s) {
    const tr = T(s);
    return (
        `<div class="row">` +
            `<div class="grow">` +
                `<img class="brand" src="assets/logo.png" alt="CUC MedAI">` +
                `<div class="brand-caption">${e(tr('brand'))}` +
                `</div>` +
            `</div>` +
            `<div class="language" aria-label="Language / Idioma">` +
                `<button type="button" data-action="lang" data-lang="es" aria-label="Español" aria-pressed="${s.lang === 'es'}">ES` +
                `</button>` +
                `<button type="button" data-action="lang" data-lang="en" aria-label="English" aria-pressed="${s.lang === 'en'}">EN` +
                `</button>` +
            `</div>` +
        `</div>` +
        `<nav class="nav" aria-label="${e(tr('home'))} / ${e(tr('analysis'))} / ${e(tr('info'))}">${['home', 'analysis', 'info'].map(p => (
        `<button type="button" data-action="page" data-page="${p}" ${s.page === p ? 'aria-current="page"' : ''}>${e(tr(p))}` +
        `</button>`
    )).join('')}` +
        `</nav>`
    );
}

export function footer(s) {
    const tr = T(s);
    return (
        `<p>CUC MedAI © 2026 | ${e(tr('academic'))}` +
        `</p>` +
        `<p>${e(tr('disclaimer'))}` +
        `</p>`
    );
}

export function home(s) {
    const tr = T(s);
    return (
        `<div class="stack">` +
            `<section class="hero">` +
                `<div class="row">` +
                    `<div class="grow stack">` +
                        `<p class="eyebrow">${e(tr('heroTag'))}` +
                        `</p>` +
                        `<h1>${e(tr('heroTitle'))}` +
                        `</h1>` +
                        `<p>${e(tr('heroText'))}` +
                        `</p>` +
                    `</div>` +
                    `<img src="assets/hero.svg" alt="">` +
                `</div>${button(tr('start'), 'start', { style: 'full', ic: 'arrow' })}` +
            `</section>` +
            `<div class="grid-3">${[['brain', 'feature1'], ['database', 'feature2'], ['heart', 'feature3']].map(([ic, k]) => (
        `<div class="panel feature">${icon(ic, 'lg')}` +
            `<span>${e(tr(k))}` +
            `</span>` +
        `</div>`
    )).join('')}` +
            `</div>` +
            `<h2>${e(tr('how'))}` +
            `</h2>${['how1', 'how2', 'how3'].map((k, i) => (
        `<div class="row">` +
            `<span class="number">${i + 1}` +
            `</span>` +
            `<p>${e(tr(k))}` +
            `</p>` +
        `</div>`
    )).join('')}${notice(tr('disclaimer'))}` +
        `</div>`
    );
}

// Repositorio e integrantes del proyecto (enlaces oficiales del equipo).
const githubLinks = Object.freeze([
    { name: null, account: 'andreyac1397/cuc_med_ia', url: 'https://github.com/andreyac1397/cuc_med_ia' },
    { name: 'Acuña Gamboa, Brandon', account: 'brandonacuna1', url: 'https://github.com/brandonacuna1' },
    { name: 'Calderón Vega, Andrey', account: 'andreyac1397', url: 'https://github.com/andreyac1397' },
    { name: 'Figueroa Gómez, Caleb Eladrel', account: 'EladrelFG', url: 'https://github.com/EladrelFG' },
    { name: 'Ortiz Coronado, Mauricio', account: 'MauOrtizC', url: 'https://github.com/MauOrtizC' },
    { name: 'Víquez Guzmán, Mariana', account: 'hymari093-cmy', url: 'https://github.com/hymari093-cmy' }
]);

// Logo de GitHub integrado localmente: no depende de imágenes externas.
const githubMark = `<svg class="github-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.72 1.16 1.72 1.16 1 1.72 2.63 1.22 3.27.93.1-.73.39-1.22.71-1.5-2.5-.29-5.12-1.25-5.12-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15a10.8 10.8 0 0 1 5.64 0c2.15-1.45 3.1-1.15 3.1-1.15.62 1.55.23 2.7.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.77 1.04.77 2.09v3.1c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z"/></svg>`;

function githubCards(s) {
    const en = s.lang === 'en';

    return `<div class="github-grid">${githubLinks.map(item => {
        const isRepository = item.name === null;
        const name = item.name || (en ? 'Project repository' : 'Repositorio del proyecto');
        const action = isRepository
            ? (en ? 'View repository' : 'Ver repositorio')
            : (en ? 'View profile' : 'Ver perfil');
        const account = isRepository ? item.account : '@' + item.account;

        return `
            <a class="panel github-card" href="${e(item.url)}"
                target="_blank" rel="noopener noreferrer"
                aria-label="${e(action + ': ' + name + (en ? ' (opens in a new tab)' : ' (abre en una pestaña nueva)'))}">
                ${githubMark}
                <strong class="github-name">${e(name)}</strong>
                <span class="github-account">${e(account)}</span>
                <span class="github-action">${e(action)} <span aria-hidden="true">↗</span></span>
            </a>`;
    }).join('')}</div>`;
}

export function info(s) {
    const tr = T(s);

    return `
        <div class="stack">
            <h1>${e(tr('about'))}</h1>
            <div class="panel"><p>${e(tr('aboutText'))}</p></div>
            <hr class="section-line">

            <h2>${e(tr('technologies'))}</h2>
            <div class="grid-2">
                ${[['workflow', 'n8n'], ['database', 'PostgreSQL'], ['brain', 'Gemini AI'], ['code', 'HTML, CSS, JS']].map(([ic, n]) => `
                    <div class="panel feature">${icon(ic, 'lg')}<span>${e(n)}</span></div>
                `).join('')}
            </div>

            <h2>${e(tr('levels'))}</h2>
            <div class="panel">
                ${urgencyCodes.map(c => `
                    <div class="row">
                        <span class="status-color ${c}"></span>${e(tr(c === 'unknown' ? 'unknownColor' : c))}
                    </div>
                `).join('')}
                <p class="caption">${e(tr('levelsNote'))}</p>
            </div>
            <hr class="section-line">

            <h2>${e(tr('sources'))}</h2>
            <div class="panel">
                <p>${e(tr('dataSources'))}</p>
                <ul class="results-list">
                    <li>SympScan - Symptomps to Disease</li>
                    <li>Disease-Symptom Dataset</li>
                    <li>Disease and Symptoms dataset</li>
                    <li>Disease Symptom Prediction</li>
                    <li>Disease Symptoms and Patient Profile Dataset</li>
                </ul>
            </div>
            <hr class="section-line">

            <h2>${e(tr('team'))}</h2>
            <p>${e(tr('teamText'))}</p>
            ${githubCards(s)}
        </div>`;
}

function catalogStatus(s) {
    const tr = T(s);
    switch (s.catalog.status) {
        case 'loading': return (
            `<div role="status" class="row">` +
                `<span class="spinner">` +
                `</span>${e(tr('loadingCatalog'))}` +
            `</div>`
        );
        case 'error': return `${notice(tr('catalogError'), 'error')}${button(tr('retry'), 'retry-catalog', { style: 'outline small' })}`;
        case 'preview': return notice(tr('demoCatalog'));
        default: return '';
    }
}

function patient(s) {
    const tr = T(s), f = s.form;
    return (
        `${section(tr('patientTitle'), 'user')}` +
        `<div class="grid-2 patient-fields">${['firstName', 'lastName', 'identity', 'email'].map(k => (
        `<div class="field">` +
            `<label for="${k}">${e(tr(k))} *` +
            `</label>` +
            `<input id="${k}" name="${k}" type="${k === 'email' ? 'email' : 'text'}" maxlength="${k === 'identity' ? 25 : k === 'email' ? 254 : 80}" autocomplete="off" spellcheck="false" required value="${e(f[k])}"${k === 'identity' ? ' aria-describedby="identity-help"' : ''}>${k === 'identity' ? (
        `<p id="identity-help" class="caption">${e(tr('identityHelp'))}` +
        `</p>`
    ) : ''}` +
        `</div>`
    )).join('')}` +
        `</div>` +
        `<div class="field">` +
            `<label for="age">${e(tr('age'))} *` +
            `</label>` +
            `<input id="age" name="age" type="number" inputmode="numeric" min="0" max="120" step="1" value="${e(f.age)}" placeholder="${e(tr('agePlaceholder'))}" required aria-describedby="age-help">` +
            `<p class="caption" id="age-help">${e(tr('ageHelp'))}` +
            `</p>` +
        `</div>` +
        `<fieldset class="field">` +
            `<legend>${e(tr('sex'))}` +
            `</legend>${choices('sex', ['male', 'female', 'other', 'unknown'].map(k => [k, tr(k === 'unknown' ? 'preferNot' : k)]), f.sex)}` +
        `</fieldset>${notice(tr('privacy'))}`
    );
}

function alarms(s) {
    const tr = T(s);
    return (
        `${section(tr('alertTitle'), 'warning')}` +
        `<p class="caption">${e(tr('alertQuestion'))}` +
        `</p>${alertIds.map(k => (
        `<fieldset class="panel">` +
            `<legend class="sr-only">${e(tr(k))}` +
            `</legend>` +
            `<strong aria-hidden="true">${e(tr(k))}` +
            `</strong>${choices('alarm-' + k, ['yes', 'no', 'unknown'].map(v => [v, tr(v)]), s.form.alarms[k], true, `data-alarm="${k}"`)}` +
        `</fieldset>`
    )).join('')}` +
        `<p class="caption">${e(tr('alertNote'))}` +
        `</p>${Object.values(s.form.alarms).includes('unknown') ? notice(tr('emergencyUnknown'), 'warning') : ''}`
    );
}

export function catalogListView(s, type) {
    if (type === 'conditions')
        return historyOptions(s);
    const tr = T(s), isSym = type === 'symptoms', query = isSym ? s.query : s.historyQuery, selected = isSym ? s.form.symptoms : s.form.history, items = searchCatalog(s.catalog[type], query), shown = items.slice(0, 150);
    return `${shown.map((x, i) => (
        `<label class="choice">` +
            `<input type="checkbox" data-catalog="${type}" data-id="${e(x.id)}"${checked(selected.some(z => !z.custom && z.id === x.id))}>` +
            `<span class="grow">${e(label(x, s.lang))}` +
                `<span class="caption"> · ${e(label(x, s.lang === 'es' ? 'en' : 'es'))}` +
                `</span>` +
            `</span>` +
        `</label>`
    )).join('') || (
        `<p class="empty">${e(tr('noMatches'))}` +
        `</p>`
    )}${items.length > 150 ? (
        `<p class="caption">${shown.length} / ${items.length}` +
        `</p>`
    ) : ''}${query.trim() && !items.some(x => [x.es, x.en, x.id, ...(x.aliases || [])].some(v => normalized(v) === normalized(query))) ? button(`${tr(isSym ? 'addCustom' : 'addHistory')}: ${query.trim()}`, 'add-custom', { style: 'outline small', attrs: `data-type="${type}"`, ic: 'plus' }) : ''}`;
}

function chips(s, type) {
    const tr = T(s), selected = type === 'symptoms' ? s.form.symptoms : s.form.history;
    return (
        `<div class="chip-list">${selected.map(x => (
        `<button type="button" class="chip" data-action="remove-item" data-type="${type}" data-key="${e(x.key)}" aria-label="${e(tr('remove') + ' ' + nameOf(s, x, type))}">${e(nameOf(s, x, type))}${x.custom ? (
        ` ` +
        `<span class="caption">(${e(tr('custom'))})` +
        `</span>`
    ) : ''}${icon('x', 'sm')}` +
        `</button>`
    )).join('') || (
        `<p class="empty">${e(tr('noSelected'))}` +
        `</p>`
    )}` +
        `</div>`
    );
}

function interpretation(s) {
    const tr = T(s), r = s.interpret;
    if (s.interpretBusy)
        return notice(tr('interpreting'));
    if (s.interpretError)
        return notice(tr(s.interpretError), 'error');
    if (!r)
        return '';
    return `${r.reviewed ? notice(tr('confirmSuggestions') + ' ✓') : (
        `<div class="panel">` +
            `<h3>${e(tr('detected'))}` +
            `</h3>${r.ids.length ? r.ids.map(id => (
        `<label class="choice">` +
            `<input type="checkbox" data-suggestion="${e(id)}"${checked(r.chosen.includes(id))}>${e(label(s.catalog.symptoms.find(x => x.id === id), s.lang))}` +
        `</label>`
    )).join('') : (
        `<p class="caption">${e(tr('noSuggestions'))}` +
        `</p>`
    )}${r.unmatched.length ? (
        `<h3>${e(tr('unmatched'))}` +
        `</h3>${list(r.unmatched, tr('noInfo'))}` +
        `<p class="caption">${e(tr('unmatchedNote'))}` +
        `</p>`
    ) : ''}${button(tr('confirmSuggestions'), 'confirm-suggestions', { style: 'teal', ic: 'check' })}${button(tr('skipSuggestions'), 'skip-suggestions', { style: 'outline' })}` +
        `</div>`
    )}`;
}

function symptoms(s) {
    const tr = T(s);
    return (
        `${section(tr('symptomTitle'), 'search')}${catalogStatus(s)}` +
        `<div class="field">` +
            `<label for="symptom-search" class="sr-only">${e(tr('search'))}` +
            `</label>` +
            `<input id="symptom-search" type="search" maxlength="120" placeholder="${e(tr('search'))}" value="${e(s.query)}">` +
        `</div>` +
        `<p class="caption">${e(tr('selected'))} (${s.form.symptoms.length})` +
        `</p>${chips(s, 'symptoms')}` +
        `<div class="panel option-list" id="symptoms-list">${catalogListView(s, 'symptoms')}` +
        `</div>` +
        `<div class="field">` +
            `<label for="extra">${e(tr('extraTitle'))}` +
            `</label>` +
            `<textarea id="extra" rows="3" maxlength="${config.textLimit}" placeholder="${e(tr('extraPlaceholder'))}">${e(s.form.extra)}` +
            `</textarea>` +
            `<p class="caption" id="extra-count">${s.form.extra.length}/${config.textLimit}` +
            `</p>` +
            `<p class="caption">${e(tr('extraHelp'))}` +
            `</p>` +
        `</div>${button(tr('interpret'), 'interpret', { style: 'outline', ic: 'spark', off: s.interpretBusy || !symptomText(s.form) || s.catalog.status === 'error' || s.catalog.status === 'loading' })}` +
        `<div id="interpretation" class="stack">${interpretation(s)}` +
        `</div>`
    );
}

function detailSummary(s, x) {
    const tr = T(s), d = s.form.details[x.key] || {};
    return validDetail(d) ? `${/^\d+$/.test(d.intensity) ? d.intensity + '/10' : tr(d.intensity === 'not_applicable' ? 'notApplicable' : 'unknown')} · ${d.durationUnknown ? tr('durationUnknown') : d.duration + ' ' + tr(d.unit)} · ${tr(d.evolution)}` : tr('pending');
}

export function detailProgress(s) {
    const count = s.form.symptoms.filter(x => validDetail(s.form.details[x.key])).length;
    return { count, total: s.form.symptoms.length };
}

function detail(s) {
    const tr = T(s), { count, total } = detailProgress(s);
    return (
        `${section(tr('detailTitle'), 'activity')}` +
        `<div class="panel detail-progress">` +
            `<div class="row between">` +
                `<strong>${e(tr('completed'))}` +
                `</strong>` +
                `<strong id="detail-count">${count}/${total}` +
                `</strong>` +
            `</div>` +
            `<progress id="detail-progress" value="${count}" max="${total || 1}" aria-label="${e(tr('completed'))}">` +
            `</progress>` +
        `</div>` +
        `<div class="row wrap detail-controls">${button(tr('expandAll'), 'expand-all', { style: 'outline small', ic: 'down' })}${button(tr('collapseAll'), 'collapse-all', { style: 'outline small', ic: 'up' })}` +
        `</div>${s.form.symptoms.map((x, i) => {
        const d = s.form.details[x.key] || {}, key = e(x.key), open = s.expanded.includes(x.key), complete = validDetail(d), numeric = /^\d+$/.test(d.intensity), max = durationMax[d.unit] || 30;
        return (
            `<div class="panel accordion" data-detail-panel="${key}">` +
                `<button type="button" class="accordion-toggle" data-action="toggle-detail" data-key="${key}" aria-expanded="${open}" aria-controls="detail-body-${i}">` +
                    `<span class="detail-symbol">${icon('activity')}` +
                    `</span>` +
                    `<span class="grow">` +
                        `<strong>${i + 1}. ${e(nameOf(s, x))}` +
                        `</strong>` +
                        `<span class="caption detail-summary">${e(detailSummary(s, x))}` +
                        `</span>` +
                    `</span>` +
                    `<span class="detail-status ${complete ? 'done' : ''}" aria-label="${e(tr(complete ? 'completed' : 'pending'))}">${icon(complete ? 'check' : 'circle')}` +
                    `</span>${icon(open ? 'up' : 'down')}` +
                `</button>` +
                `<div id="detail-body-${i}" class="accordion-body"${open ? '' : ' hidden'}>` +
                    `<div class="field">` +
                        `<div class="row between">` +
                            `<label for="intensity-${i}">${e(tr('intensity'))}` +
                            `</label>` +
                            `<output class="range-value" data-output="intensity">${e(numeric ? d.intensity + '/10' : d.intensity ? tr(d.intensity === 'not_applicable' ? 'notApplicable' : 'unknown') : tr('chooseValue'))}` +
                            `</output>` +
                        `</div>` +
                        `<input id="intensity-${i}" type="range" min="1" max="10" step="1" data-detail="${key}" data-field="intensity" value="${numeric ? d.intensity : 1}"${disabled(!!d.intensity && !numeric)}>` +
                        `<div class="row between caption">` +
                            `<span>1 · ${e(tr('mild'))}` +
                            `</span>` +
                            `<span>5 · ${e(tr('moderate'))}` +
                            `</span>` +
                            `<span>10 · ${e(tr('severe'))}` +
                            `</span>` +
                        `</div>${!d.intensity ? button(tr('confirmValue'), 'confirm-range', { style: 'outline small', attrs: `data-key="${key}" data-field="intensity"` }) : ''}` +
                        `<label class="choice">` +
                            `<input type="checkbox" data-detail="${key}" data-field="intensityUnknown"${checked(!!d.intensity && !numeric)}>${e(tr('unknown'))} / ${e(tr('notApplicable'))}` +
                        `</label>` +
                    `</div>` +
                    `<hr class="section-line">` +
                    `<div class="field">` +
                        `<label for="unit-${i}">${e(tr('unit'))}` +
                        `</label>` +
                        `<select id="unit-${i}" data-detail="${key}" data-field="unit"${disabled(d.durationUnknown)}>${units.map(v => opt(v, tr(v), d.unit || 'days')).join('')}` +
                        `</select>` +
                        `<div class="row between">` +
                            `<label for="duration-${i}">${e(tr('duration'))}` +
                            `</label>` +
                            `<output class="range-value" data-output="duration">${e(d.durationUnknown ? tr('unknown') : d.duration ? d.duration + ' ' + tr(d.unit) : tr('chooseValue'))}` +
                            `</output>` +
                        `</div>` +
                        `<input id="duration-${i}" type="range" min="1" max="${max}" step="1" data-detail="${key}" data-field="duration" value="${e(d.duration || 1)}"${disabled(d.durationUnknown)}>` +
                        `<div class="row between caption">` +
                            `<span>1` +
                            `</span>` +
                            `<span>${max} ${e(tr(d.unit))}` +
                            `</span>` +
                        `</div>${!d.duration && !d.durationUnknown ? button(tr('confirmValue'), 'confirm-range', { style: 'outline small', attrs: `data-key="${key}" data-field="duration"` }) : ''}` +
                        `<label class="choice">` +
                            `<input type="checkbox" data-detail="${key}" data-field="durationUnknown"${checked(d.durationUnknown)}>${e(tr('durationUnknown'))}` +
                        `</label>` +
                    `</div>` +
                    `<hr class="section-line">` +
                    `<fieldset class="field">` +
                        `<legend>${e(tr('progression'))}` +
                        `</legend>${choices('evolution-' + i, evolutions.map(v => [v, tr(v)]), d.evolution, true, `data-detail="${key}" data-field="evolution"`)}` +
                    `</fieldset>${button(tr('collapseDetails'), 'toggle-detail', { style: 'outline full', attrs: `data-key="${key}"`, ic: 'up' })}` +
                `</div>` +
            `</div>`
        );
    }).join('') || (
        `<p>${e(tr('noSelected'))}` +
        `</p>`
    )}`
    );
}
const groupKey = k => 'history' + k[0].toUpperCase() + k.slice(1);

function historyOptions(s) {
    const tr = T(s), query = s.historyQuery, group = s.historyCategory, items = historyResults(s.catalog.conditions, query, group), limit = query.trim() || group !== 'all' ? Math.max(150, s.historyLimit) : s.historyLimit, shown = items.slice(0, limit), exact = s.catalog.conditions.some(x => [x.id, x.es, x.en, ...(x.aliases || [])].some(v => normalized(v) === normalized(query))), custom = s.form.history.some(x => x.custom && normalized(x.text) === normalized(query));
    return (
        `<p class="field-label">${e(tr(query.trim() ? 'historyMatches' : group === 'all' && s.historyLimit === 8 ? 'historyCommon' : 'historyAvailable'))}` +
        `</p>` +
        `<div class="panel history-options option-list">` +
            `<div class="grid-2 history-grid">${shown.map(x => (
        `<label class="choice">` +
            `<input type="checkbox" data-catalog="conditions" data-id="${e(x.id)}"${checked(s.form.history.some(z => !z.custom && z.id === x.id))}>` +
            `<span>${e(label(x, s.lang))}` +
            `</span>` +
        `</label>`
    )).join('') || (
        `<p class="empty">${e(tr('noMatches'))}` +
        `</p>`
    )}` +
            `</div>` +
        `</div>` +
        `<p class="caption">${e(tr('historyCount'))} ${shown.length} / ${items.length}` +
        `</p>${items.length > shown.length ? button(tr('historyMore'), 'history-more', { style: 'outline full', ic: 'down' }) : ''}${!query.trim() && group === 'all' && s.historyLimit > 8 ? button(tr('historyLess'), 'history-less', { style: 'outline full', ic: 'up' }) : ''}${query.trim() && !exact && !custom ? button(`${tr('addHistory')}: «${query.trim()}»`, 'add-custom', { style: 'outline full', attrs: 'data-type="conditions"', ic: 'plus' }) : ''}` +
        `<p class="caption">${e(tr('historyCustomHelp'))}` +
        `</p>`
    );
}

function history(s) {
    const tr = T(s), f = s.form, question = (k, title) => (
        `<fieldset class="field">` +
            `<legend>${e(tr(title))}` +
            `</legend>${choices(k, ['yes', 'no', 'unknown'].map(v => [v, tr(v)]), f[k], true)}` +
        `</fieldset>`
    );
    return (
        `${section(tr('historyTitle'), 'clipboard')}` +
        `<p class="caption">${e(tr('historySubtitle'))}` +
        `</p>` +
        `<div class="panel history-panel">${question('historyStatus', 'historyQuestion')}${f.historyStatus === 'yes' ? (
        `${catalogStatus(s)}` +
        `<hr class="section-line">` +
        `<div class="row">${icon('search')}` +
            `<strong>${e(tr('historySearch'))}` +
            `</strong>` +
        `</div>` +
        `<div class="field">` +
            `<label class="sr-only" for="history-search">${e(tr('historySearch'))}` +
            `</label>` +
            `<input id="history-search" type="search" value="${e(s.historyQuery)}" maxlength="120" placeholder="${e(tr('historySearchHint'))}">` +
        `</div>` +
        `<p class="field-label">${e(tr('historyFilter'))}` +
        `</p>` +
        `<div class="history-filters" role="group" aria-label="${e(tr('historyFilter'))}">${historyGroups.map(k => button(tr(groupKey(k)), 'history-filter', { style: `small ${s.historyCategory === k ? 'teal' : 'outline'}`, attrs: `data-category="${k}" aria-pressed="${s.historyCategory === k}"` })).join('')}` +
        `</div>` +
        `<div class="panel history-selection">` +
            `<div class="row">` +
                `<strong class="grow">${e(tr('historySelected'))}` +
                `</strong>` +
                `<strong class="history-count">${f.history.length}` +
                `</strong>` +
            `</div>${chips(s, 'conditions')}` +
        `</div>` +
        `<div class="stack history-list" id="conditions-list">${historyOptions(s)}` +
        `</div>`
    ) : ''}` +
        `</div>` +
        `<div class="panel history-panel">` +
            `<div class="row">${icon('pill', 'lg')}` +
                `<h3>${e(tr('medications'))}` +
                `</h3>` +
            `</div>${question('medicationStatus', 'medQuestion')}${f.medicationStatus === 'yes' ? (
        `<div class="field">` +
            `<label class="sr-only" for="medications">${e(tr('medications'))}` +
            `</label>` +
            `<textarea id="medications" maxlength="${config.shortTextLimit}" rows="2" placeholder="${e(tr('historyMedicationHint'))}">${e(f.medications)}` +
            `</textarea>` +
        `</div>`
    ) : ''}` +
        `</div>` +
        `<div class="panel history-panel">` +
            `<div class="row">${icon('shield', 'lg')}` +
                `<h3>${e(tr('allergies'))}` +
                `</h3>` +
            `</div>${question('allergyStatus', 'allergyQuestion')}${f.allergyStatus === 'yes' ? (
        `<div class="grid-2 history-grid">${allergyIds.map(k => (
        `<label class="choice">` +
            `<input type="checkbox" data-allergy="${k}"${checked(f.allergyTypes.includes(k))}>${e(tr('allergy' + k[0].toUpperCase() + k.slice(1)))}` +
        `</label>`
    )).join('')}` +
        `</div>${f.allergyTypes.length ? (
        `<div class="field">` +
            `<label for="allergies">${e(tr('specifyAllergy'))}` +
            `</label>` +
            `<textarea id="allergies" maxlength="${config.shortTextLimit}" rows="2" placeholder="${e(tr('historyAllergyHint'))}">${e(f.allergies)}` +
            `</textarea>` +
        `</div>`
    ) : ''}`
    ) : ''}` +
        `</div>` +
        `<div class="panel history-panel">` +
            `<div class="row">${icon('message', 'lg')}` +
                `<h3>${e(tr('observations'))}` +
                `</h3>` +
            `</div>` +
            `<div class="field">` +
                `<label class="sr-only" for="observations">${e(tr('observations'))}` +
                `</label>` +
                `<textarea id="observations" maxlength="${config.textLimit}" rows="3" placeholder="${e(tr('historyExtraHint'))}">${e(f.observations)}` +
                `</textarea>` +
            `</div>` +
            `<p class="caption">${e(tr('historyNote'))}` +
            `</p>` +
        `</div>`
    );
}

function summary(s) {
    const tr = T(s), f = s.form;
    const item = (title, value, step) => (
        `<div class="summary-item">` +
            `<div class="row between">` +
                `<dt>${e(title)}` +
                `</dt>${button(tr('edit'), 'edit-step', { style: 'outline small', attrs: `data-step="${step}"` })}` +
            `</div>` +
            `<dd>${value}` +
            `</dd>` +
        `</div>`
    );
    const txt = v => e(v || tr('notProvided'));
    return (
        `${section(tr('reviewTitle'), 'clipboard')}` +
        `<div class="panel summary">` +
            `<dl>${item(tr('patientTitle'), (
        `${['firstName', 'lastName', 'identity', 'email'].map(k => `${e(tr(k))}: ${txt(f[k])}`).join('<br>')}` +
        `<br>${e(tr('age'))}: ${txt(f.age)}` +
        `<br>${e(tr('sex'))}: ${e(f.sex ? tr(f.sex === 'unknown' ? 'preferNot' : f.sex) : tr('notProvided'))}`
    ), 0)}${item(tr('alerts'), alertIds.map(k => `${e(tr(k))}: ${e(f.alarms[k] ? tr(f.alarms[k]) : tr('notProvided'))}`).join('<br>'), 1)}${item(tr('symptoms'), f.symptoms.map(x => {
        const d = f.details[x.key] || {};
        return (
            `<div class="text-block">` +
                `<strong>${e(nameOf(s, x))}` +
                `</strong>${x.custom ? ` (${e(tr('custom'))})` : ''}` +
                `<br>${e(tr('intensity'))}: ${e(/^\d+$/.test(d.intensity) ? d.intensity + '/10' : d.intensity === 'not_applicable' ? tr('notApplicable') : d.intensity === 'unknown' ? tr('unknown') : tr('notProvided'))} · ${e(tr('duration'))}: ${e(d.durationUnknown ? tr('unknown') : d.duration ? d.duration + ' ' + tr(d.unit) : tr('notProvided'))} · ${e(tr('progression'))}: ${e(d.evolution ? tr(d.evolution) : tr('notProvided'))}` +
            `</div>`
        );
    }).join('<br>') || txt(''), 3)}${item(tr('extraTitle'), txt(f.extra), 2)}${item(tr('history'), (
        `${e(f.historyStatus ? tr(f.historyStatus) : tr('notProvided'))}${f.historyStatus === 'yes' ? '<br>' + e(f.history.map(x => nameOf(s, x, 'conditions')).join(', ')) : ''}` +
        `<br>${e(tr('medications'))}: ${e(tr(f.medicationStatus || 'notProvided'))}${f.medicationStatus === 'yes' ? ' · ' + txt(f.medications) : ''}` +
        `<br>${e(tr('allergies'))}: ${e(tr(f.allergyStatus || 'notProvided'))}${f.allergyStatus === 'yes' ? ' · ' + e(f.allergyTypes.map(k => tr('allergy' + k[0].toUpperCase() + k.slice(1))).join(', ')) + ' · ' + txt(f.allergies) : ''}` +
        `<br>${e(tr('observations'))}: ${txt(f.observations)}`
    ), 4)}` +
            `</dl>` +
        `</div>` +
        `<div class="notice">` +
            `<p>${e(tr('consentText'))}` +
            `</p>` +
            `<label class="choice">` +
                `<input id="consent" type="checkbox"${checked(f.consent)}>${e(tr('consent'))}` +
            `</label>` +
        `</div>` +
        `<div class="notice">` +
            `<p>${e(tr('emailPrivacy'))}` +
            `</p>` +
            `<label class="choice">` +
                `<input id="emailConsent" type="checkbox"${checked(f.emailConsent)}>${e(tr('emailConsent'))}` +
            `</label>` +
        `</div>${s.contextBusy ? notice(tr('finalLanguageCheck')) : ''}${s.contextError ? notice(tr(s.contextError), 'error') : ''}${!configured() ? notice(tr('notConfigured'), 'warning') : ''}`
    );
}

export function analysisView(s) {
    const tr = T(s);
    const body = [patient, alarms, symptoms, detail, history, summary][s.step](s);
    return (
        `<div class="stack">` +
            `<h1>${e(tr('analysisTitle'))}` +
            `</h1>` +
            `<p class="caption">${e(tr('formIntro'))}` +
            `</p>` +
            `<nav class="progress" aria-label="${e(tr('step'))}">${stepKeys.map((k, i) => (
        `<button type="button" class="${i === s.step ? 'current' : i < s.step ? 'complete' : ''}" data-action="step" data-step="${i}" ${i === s.step ? 'aria-current="step"' : ''}${disabled(i > s.visited || hasEmergency(s) && i !== 1)}>` +
            `<span class="bar">` +
            `</span>` +
            `<span>${i + 1}. ${e(tr(k))}` +
            `</span>` +
        `</button>`
    )).join('')}` +
            `</nav>` +
            `<p class="caption">${e(tr('step'))} ${s.step + 1}/6` +
            `</p>` +
            `<hr class="section-line">${hasEmergency(s) ? `${notice(tr('emergencyText'), 'emergency', tr('emergency'))}${button(tr('emergency'), 'show-emergency', { style: 'outline' })}${s.step !== 1 && !s.emergencyText ? button(tr('emergencyEdit'), 'edit-step', { style: 'outline', attrs: 'data-step="1"' }) : ''}${s.emergencyText ? button(tr('newAnalysis'), 'new-analysis', { style: 'outline' }) : ''}` : ''}${body}` +
            `<div id="form-error" role="alert" class="field-error">${e(s.formError ? tr(s.formError) : '')}` +
            `</div>` +
            `<div class="footer-actions">` +
                `<div class="row wrap">${button(tr('returnHome'), 'return-home', { style: 'outline', ic: 'home' })}${button(tr('back'), 'back', { style: 'outline', ic: 'back', off: s.interpretBusy || s.contextBusy })}` +
                `</div>${button(tr(s.step === 5 ? 'submit' : 'next'), 'next', { ic: s.step === 5 ? 'spark' : 'arrow', off: hasEmergency(s) || s.interpretBusy || s.contextBusy || (s.step === 5 && !configured()) })}` +
            `</div>` +
        `</div>`
    );
}

export function processing(s) {
    const tr = T(s);
    return (
        `<div class="loading" role="status" aria-live="polite">` +
            `<span class="spinner">` +
            `</span>` +
            `<h1>${e(tr('loading'))}` +
            `</h1>` +
            `<p class="muted">${e(tr('loadingNote'))}` +
            `</p>${button(tr('cancel'), 'cancel-analysis', { style: 'outline' })}` +
        `</div>`
    );
}

export function results(s) {
    const tr = T(s), r = s.result;
    if (s.analysisStatus === 'loading')
        return processing(s);
    if (s.analysisStatus === 'error')
        return (
            `<div class="stack">` +
                `<h1>${e(tr('errorTitle'))}` +
                `</h1>${notice(tr(s.analysisError), 'error')}` +
                `<div class="row wrap">${button(tr('backReview'), 'back-review', { style: 'outline', ic: 'back' })}${button(tr('retry'), 'retry-analysis', { ic: 'refresh' })}` +
                `</div>` +
            `</div>`
        );
    if (!r)
        return (
            `<div class="stack">` +
                `<h1>${e(tr('resultsTitle'))}` +
                `</h1>${notice(tr('analysisPending'))}${button(tr('start'), 'start')}` +
            `</div>`
        );
    const u = r.urgency, c = u.code;
    return (
        `<div class="stack">` +
            `<h1>${e(tr('resultsTitle'))}` +
            `</h1>` +
            `<p class="caption">${e(tr('resultNote'))}` +
            `</p>${r.language !== s.lang ? notice(tr('resultLanguage'), 'warning') : ''}${r.emergency ? notice(tr('emergencyText'), 'emergency') : ''}` +
            `<div class="panel">` +
                `<div class="row">` +
                    `<div class="urgency-mark ${c}">${icon('heart', 'lg')}` +
                    `</div>` +
                    `<div class="grow">` +
                        `<p class="caption">${e(tr('urgency'))}` +
                        `</p>` +
                        `<h2>${e(tr(c === 'unknown' ? 'unknownColor' : c))}` +
                        `</h2>` +
                    `</div>` +
                `</div>` +
                `<h3>${e(tr('justification'))}` +
                `</h3>` +
                `<p class="text-block">${e(u.justification || tr('levelsNote'))}` +
                `</p>` +
                `<h3>${e(tr('risk'))}` +
                `</h3>${list(u.risk_factors, tr('noInfo'))}` +
            `</div>` +
            `<h2>${e(tr('possible'))}` +
            `</h2>${r.conditions.map(x => (
        `<div class="panel">` +
            `<div class="row">${icon('stethoscope', 'lg')}` +
                `<h3>${e(label(s.catalog.conditions.find(z => z.id === x.id), r.language))}` +
                `</h3>` +
            `</div>` +
            `<p class="caption">${e(tr('matching'))}` +
            `</p>` +
            `<div class="chip-list">${x.matched_symptom_ids.map(id => (
        `<span class="chip">${e(label(s.catalog.symptoms.find(z => z.id === id), r.language))}` +
        `</span>`
    )).join('')}` +
            `</div>` +
            `<h3>${e(tr('justification'))}` +
            `</h3>` +
            `<p class="text-block">${e(x.explanation || tr('noInfo'))}` +
            `</p>` +
            `<h3>${e(tr('description'))}` +
            `</h3>` +
            `<p class="text-block">${e(x.description || tr('noInfo'))}` +
            `</p>` +
        `</div>`
    )).join('') || notice(tr('noConditions'))}` +
            `<div class="panel">` +
                `<h3>${e(tr('recommendations'))}` +
                `</h3>${list(u.validated ? r.recommendations : [], tr('noInfo'))}` +
                `<h3>${e(tr('sources'))}` +
                `</h3>${list(r.sources, tr('noInfo'))}` +
            `</div>${emailPanel(s)}` +
            `<div class="row wrap no-print">` +
                `${button(tr('downloadReport'), 'download-report', { ic: 'download' })}` +
                `${button(tr('editResult'), 'back-review', { style: 'outline', ic: 'back' })}` +
                `${button(tr('newAnalysis'), 'new-analysis', { style: 'teal', ic: 'refresh' })}` +
            `</div>` +
        `</div>`
    );
}

function emailPanel(s) {
    const tr = T(s), status = s.emailStatus, keys = { sending: 'emailSending', sent: 'emailSent', error: 'emailError', unconfigured: 'emailNotConfigured', skipped: 'emailSkipped', emergency: 'emailEmergency' };
    if (!keys[status])
        return '';
    return (
        `<section class="panel no-print">` +
            `<h3>${e(tr('emailTitle'))}` +
            `</h3>${s.form.emailConsent ? (
        `<p class="caption">${e(tr('emailRecipient'))}: ${e(s.form.email)}` +
        `</p>`
    ) : ''}` +
            `<div role="status" aria-live="polite">${notice(tr(keys[status]), status === 'error' ? 'error' : status === 'unconfigured' ? 'warning' : 'info')}` +
            `</div>${['sent', 'error'].includes(status) ? button(tr('resend'), 'resend-email', { style: 'outline', ic: 'mail' }) : ''}` +
        `</section>`
    );
}

export function modalView(s) {
    const tr = T(s), m = s.modal;
    if (!m)
        return '';
    let title, body, actions, ic = 'warning';
    if (m.type === 'emergency') {
        title = tr('emergency');
        body = tr('emergencyModal');
        actions = (
            `<a class="btn full emergency-call" href="tel:911">${e(tr('call911'))}` +
            `</a>${button(tr('returnHome'), 'emergency-home', { style: 'outline full', ic: 'home' })}${s.emergencyText ? '' : button(tr('emergencyClose'), 'close-modal', { style: 'outline full' })}`
        );
    }
    else if (m.type === 'leave') {
        title = tr('leaveTitle');
        body = tr('leaveText');
        actions = `${button(tr('cancel'), 'close-modal', { style: 'outline' })}${button(tr('leaveConfirm'), 'confirm-leave', { style: 'teal' })}`;
    }
    else if (m.type === 'language') {
        title = tr('languageMismatch');
        body = tr(m.detected === 'es' ? 'mismatchTextEs' : 'mismatchTextEn');
        ic = 'globe';
        actions = `${button(tr(m.detected === 'es' ? 'switchEs' : 'switchEn'), 'switch-modal-language', { style: 'full', attrs: `data-lang="${m.detected}"` })}${button(tr('continueLanguage'), 'accept-language', { style: 'outline full', attrs: `data-scope="${m.scope}"` })}`;
    }
    else
        return '';
    return (
        `<div class="dialog-content ${m.type === 'emergency' ? 'emergency-dialog' : ''}">` +
            `<div class="row">${icon(ic, 'lg')}` +
                `<h2 id="modal-title">${e(title)}` +
                `</h2>` +
            `</div>` +
            `<p id="modal-description">${e(body)}` +
            `</p>` +
            `<div class="modal-actions">${actions}` +
            `</div>` +
        `</div>`
    );
}

export function updateDetailDisplay(s) {
    const tr = T(s), { count, total } = detailProgress(s);
    const c = document.querySelector('#detail-count'), p = document.querySelector('#detail-progress');
    if (c)
        c.textContent = `${count}/${total}`;
    if (p)
        p.value = count;
    for (const panel of document.querySelectorAll('[data-detail-panel]')) {
        const x = s.form.symptoms.find(x => x.key === panel.dataset.detailPanel), d = x && s.form.details[x.key];
        if (!d)
            continue;
        const numeric = /^\d+$/.test(d.intensity);
        panel.querySelector('[data-output="intensity"]').textContent = numeric ? d.intensity + '/10' : d.intensity ? tr(d.intensity === 'not_applicable' ? 'notApplicable' : 'unknown') : tr('chooseValue');
        panel.querySelector('[data-output="duration"]').textContent = d.durationUnknown ? tr('unknown') : d.duration ? d.duration + ' ' + tr(d.unit) : tr('chooseValue');
        panel.querySelector('.detail-summary').textContent = detailSummary(s, x);
        const done = validDetail(d), status = panel.querySelector('.detail-status');
        status.classList.toggle('done', done);
        status.setAttribute('aria-label', tr(done ? 'completed' : 'pending'));
        status.innerHTML = icon(done ? 'check' : 'circle');
        for (const b of panel.querySelectorAll('[data-action="confirm-range"]')) {
            b.hidden = Boolean(d[b.dataset.field]);
        }
    }
}
