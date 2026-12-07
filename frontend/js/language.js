
/* ======================================================
   CUC MedAI - Sistema de idiomas (ES / EN)
   ====================================================== */

const strings = {

    // IDENTIDAD Y NAVEGACIÓN

    brand: ["Asistente inteligente de orientación médica", "Intelligent medical guidance assistant"],
    home: ["Inicio", "Home"],
    analysis: ["Analizar síntomas", "Symptom analysis"],
    info: ["Información", "Information"],
    results: ["Resultados", "Results"],
    skip: ["Ir al contenido", "Skip to content"],
    academic: ["Proyecto académico", "Academic project"],
    disclaimer: ["La información proporcionada es orientativa y no sustituye una valoración médica profesional.", "The information provided is for guidance and does not replace professional medical evaluation."],


    // PÁGINA DE INICIO

    heroTag: ["INTELIGENCIA ARTIFICIAL Y SALUD", "ARTIFICIAL INTELLIGENCE AND HEALTH"],
    heroTitle: ["Comprenda sus síntomas", "Understand your symptoms"],
    heroText: ["Orientación médica preliminar mediante inteligencia artificial y análisis de datos estructurados.", "Preliminary medical guidance using artificial intelligence and structured data analysis."],
    start: ["Iniciar análisis", "Start analysis"],
    feature1: ["Análisis inteligente", "Intelligent analysis"],
    feature2: ["Datos estructurados", "Structured data"],
    feature3: ["Orientación de urgencia", "Urgency guidance"],
    how: ["¿Cómo funciona?", "How does it work?"],
    how1: ["Ingrese sus síntomas y antecedentes médicos.", "Enter your symptoms and medical history."],
    how2: ["El sistema analiza la información proporcionada.", "The system analyzes the information provided."],
    how3: ["Reciba una orientación preliminar.", "Receive preliminary guidance."],


    // INFORMACIÓN DEL PACIENTE

    analysisTitle: ["Análisis de síntomas", "Symptom analysis"],
    formIntro: ["Complete la información solicitada para iniciar la consulta.", "Complete the requested information to begin the consultation."],
    patient: ["Paciente", "Patient"],
    alerts: ["Alertas", "Alerts"],
    symptoms: ["Síntomas", "Symptoms"],
    details: ["Detalles", "Details"],
    history: ["Antecedentes", "History"],
    review: ["Confirmación", "Review"],
    step: ["Paso", "Step"],
    patientTitle: ["Información del paciente", "Patient information"],
    firstName: ["Nombre", "First name"],
    lastName: ["Primer apellido", "Last name"],
    identity: ["Cédula / identificación", "Identification number"],
    email: ["Correo electrónico", "Email address"],
    age: ["Edad", "Age"],
    agePlaceholder: ["Ingrese la edad", "Enter age"],
    ageHelp: ["Indique la edad en años cumplidos. Para menores de un año, especifique la edad en las observaciones.", "Enter the age in completed years. For infants under one year, specify the age in the observations."],
    sex: ["Sexo (opcional)", "Sex (optional)"],
    male: ["Masculino", "Male"],
    female: ["Femenino", "Female"],
    other: ["Otro", "Other"],
    preferNot: ["Prefiero no indicarlo", "Prefer not to say"],
    privacy: ["El correo electrónico se utilizará para el envío autorizado de los resultados.", "The email address will be used for authorized delivery of results. As this is an academic tool, do not enter real personal or medical information."],
    identityHelp: ["Ingrese entre 5 y 25 caracteres. Se permiten letras, números y guiones, con al menos un número.", "Enter between 5 and 25 characters. Letters, numbers and hyphens are allowed, with at least one digit."],


    // SEÑALES DE ALARMA

    alertTitle: ["Señales de alarma", "Warning signs"],
    alertQuestion: ["¿El paciente presenta alguna de las siguientes señales?", "Does the patient have any of the following warning signs?"],
    breathing: ["Dificultad grave para respirar", "Severe breathing difficulty"],
    chest: ["Dolor intenso de pecho", "Severe chest pain"],
    bleeding: ["Sangrado abundante", "Heavy bleeding"],
    consciousness: ["Pérdida de conocimiento", "Loss of consciousness"],
    yes: ["Sí", "Yes"],
    no: ["No", "No"],
    unknown: ["No sé", "Unknown"],
    alertNote: ["La ausencia de estas señales no descarta una emergencia médica.", "The absence of these signs does not rule out a medical emergency."],
    emergency: ["Señal de alarma detectada", "Warning sign detected"],
    emergencyText: ["Busque atención médica inmediata y comuníquese con el servicio de emergencias al 911 en Costa Rica. No espere los resultados del análisis.", "Seek immediate medical attention and contact emergency services at 911 in Costa Rica. Do not wait for the analysis results."],
    emergencyEdit: ["Revisar respuestas", "Review answers"],
    emergencyUnknown: ["La información disponible es insuficiente para descartar una emergencia médica.", "The available information is insufficient to rule out a medical emergency."],
    emergencyModal: ["Se ha identificado una señal de alarma. El análisis se ha detenido por seguridad. Si presenta este síntoma, solicite atención médica inmediata y comuníquese con el 911.", "A warning sign has been identified. The analysis has stopped for safety reasons. If you are experiencing this symptom, seek immediate medical attention and contact emergency services."],
    call911: ["Llamar al 911", "Call 911"],
    emergencyClose: ["Cerrar aviso", "Close notice"],
    safetyBefore: ["Ante una emergencia médica, comuníquese con el 911.", "In a medical emergency, contact emergency services."],


    // SELECCIÓN E INTERPRETACIÓN DE SÍNTOMAS

    symptomTitle: ["¿Qué síntomas presenta?", "What symptoms are you experiencing?"],
    search: ["Buscar síntomas en español o inglés…", "Search symptoms in English or Spanish…"],
    selected: ["Síntomas seleccionados", "Selected symptoms"],
    noSelected: ["No se han seleccionado síntomas.", "No symptoms have been selected."],
    noMatches: ["No se encontraron coincidencias.", "No matches found."],
    addCustom: ["Agregar síntoma adicional", "Add additional symptom"],
    custom: ["No catalogado", "Not in catalog"],
    remove: ["Quitar", "Remove"],
    extraTitle: ["Descripción adicional de los síntomas", "Additional symptom description"],
    extraPlaceholder: ["Describa los síntomas y cualquier información relevante…", "Describe the symptoms and any relevant information…"],
    extraHelp: ["La inteligencia artificial identificará posibles síntomas relacionados con su descripción. Revise y confirme las sugerencias.", "Artificial intelligence will identify possible symptoms related to your description. Review and confirm the suggestions."],
    interpret: ["Interpretar texto", "Interpret text"],
    interpreting: ["Interpretando la información…", "Interpreting information…"],
    detected: ["Síntomas identificados por la IA", "Symptoms identified by AI"],
    confirmSuggestions: ["Confirmar selección", "Confirm selection"],
    skipSuggestions: ["Continuar sin agregar", "Continue without adding"],
    noSuggestions: ["No se encontraron síntomas adicionales que coincidan con la descripción.", "No additional symptoms matching the description were found."],
    unmatched: ["Información adicional sin coincidencias", "Additional information without matches"],
    unmatchedNote: ["La información se conservará como contexto adicional para el análisis.", "The information will be retained as additional context for the analysis."],
    languageMismatch: ["Se detectó un idioma diferente", "Different language detected"],
    mismatchTextEs: ["El texto ingresado está en español, mientras que la interfaz está configurada en inglés. Puede cambiar el idioma o continuar con la configuración actual.", "The entered text is in Spanish, while the interface is configured in English. You may change the language or continue with the current settings."],
    mismatchTextEn: ["El texto ingresado está en inglés, mientras que la interfaz está configurada en español. Puede cambiar el idioma o continuar con la configuración actual.", "The entered text is in English, while the interface is configured in Spanish. You may change the language or continue with the current settings."],
    switchEs: ["Cambiar a español", "Switch to Spanish"],
    switchEn: ["Cambiar a inglés", "Switch to English"],
    continueLanguage: ["Continuar en este idioma", "Continue in this language"],
    finalLanguageCheck: ["Verificando la información proporcionada…", "Checking the information provided…"],


    // CARACTERÍSTICAS DE LOS SÍNTOMAS

    detailTitle: ["Detalles de cada síntoma", "Symptom details"],
    intensity: ["Intensidad del síntoma", "Symptom intensity"],
    select: ["Seleccionar", "Select"],
    notApplicable: ["No aplica", "Not applicable"],
    duration: ["Duración", "Duration"],
    quantity: ["Cantidad", "Quantity"],
    unit: ["Unidad de tiempo", "Time unit"],
    minutes: ["Minutos", "Minutes"],
    hours: ["Horas", "Hours"],
    days: ["Días", "Days"],
    weeks: ["Semanas", "Weeks"],
    months: ["Meses", "Months"],
    years: ["Años", "Years"],
    progression: ["Evolución del síntoma", "Symptom progression"],
    better: ["Ha mejorado", "Improved"],
    same: ["Permanece igual", "Unchanged"],
    worse: ["Ha empeorado", "Worsened"],
    mild: ["Leve", "Mild"],
    moderate: ["Moderada", "Moderate"],
    severe: ["Intensa", "Severe"],
    chooseValue: ["Sin seleccionar", "Not selected"],
    confirmValue: ["Confirmar valor", "Confirm value"],
    durationUnknown: ["Desconozco la duración", "Unknown duration"],
    completed: ["Síntomas completados", "Completed symptoms"],
    pending: ["Información pendiente", "Incomplete information"],
    expandAll: ["Expandir todos", "Expand all"],
    collapseAll: ["Contraer todos", "Collapse all"],
    collapseDetails: ["Contraer detalles", "Collapse details"],
    expandDetails: ["Expandir detalles", "Expand details"],


    // ANTECEDENTES MÉDICOS

    historyTitle: ["Antecedentes médicos", "Medical history"],
    historyQuestion: ["¿Tiene enfermedades previamente diagnosticadas?", "Do you have previously diagnosed conditions?"],
    historySearch: ["Buscar enfermedad en español o inglés…", "Search for a condition in English or Spanish…"],
    historyNote: ["Incluya los antecedentes médicos relevantes para el análisis.", "Include medical history relevant to the analysis."],
    historyUnknown: ["No especificado", "Not specified"],
    historyFilter: ["Filtrar por categoría", "Filter by category"],
    historyAll: ["Todas", "All"],
    historyResp: ["Respiratorias", "Respiratory"],
    historyCard: ["Cardiovasculares", "Cardiovascular"],
    historyMet: ["Metabólicas", "Metabolic"],
    historyNeuro: ["Neurológicas", "Neurological"],
    historyRenal: ["Renales", "Renal"],
    historyHepatic: ["Hepáticas", "Hepatic"],
    historyImmune: ["Inmunológicas", "Immune"],
    historyOncology: ["Oncológicas", "Oncology"],
    historyEndocrine: ["Endocrinas", "Endocrine"],
    historyHematology: ["Hematológicas", "Hematology"],
    historyOther: ["Otras", "Other"],
    historyUnclassified: ["Sin clasificar", "Unclassified"],
    historySelected: ["Antecedentes seleccionados", "Selected conditions"],
    historyCommon: ["Antecedentes frecuentes", "Common conditions"],
    historyAvailable: ["Enfermedades disponibles", "Available conditions"],
    historyMatches: ["Resultados de búsqueda", "Search results"],
    historyMore: ["Ver más enfermedades", "View more conditions"],
    historyLess: ["Mostrar menos", "Show less"],
    historyCustomHelp: ["Si no encuentra una enfermedad, puede agregarla manualmente mediante el buscador.", "If you cannot find a condition, you may add it manually using the search field."],
    historySearchHint: ["Ej. Asma, diabetes, hipertensión…", "E.g. Asthma, diabetes, hypertension…"],
    historySubtitle: ["Seleccione las enfermedades previamente diagnosticadas.", "Select previously diagnosed conditions."],
    historyMedicationHint: ["Indique el nombre de los medicamentos…", "Enter the names of the medications…"],
    historyAllergyHint: ["Ej. Penicilina, maní…", "E.g. Penicillin, peanuts…"],
    historyExtraHint: ["Ingrese cualquier información médica adicional relevante…", "Enter any additional relevant medical information…"],
    historyCount: ["Mostrando", "Showing"],
    addHistory: ["Agregar antecedente adicional", "Add additional condition"],
    medications: ["Medicamentos actuales (opcional)", "Current medications (optional)"],
    allergies: ["Alergias conocidas (opcional)", "Known allergies (optional)"],
    observations: ["Observaciones adicionales (opcional)", "Additional observations (optional)"],
    medQuestion: ["¿Actualmente utiliza algún medicamento?", "Do you currently take any medication?"],
    allergyQuestion: ["¿Tiene alguna alergia conocida?", "Do you have any known allergies?"],
    allergyMedication: ["Medicamentos", "Medication"],
    allergyFood: ["Alimentos", "Food"],
    allergyPollen: ["Polen", "Pollen"],
    allergyDust: ["Polvo y ácaros", "Dust and mites"],
    allergyInsect: ["Picaduras de insectos", "Insect stings"],
    allergyOther: ["Otras", "Other"],
    specifyAllergy: ["Especifique las sustancias, si las conoce (opcional)", "Specify the substances, if known (optional)"],


    // CONFIRMACIÓN Y NAVEGACIÓN

    reviewTitle: ["Revisión de la información", "Information review"],
    edit: ["Editar", "Edit"],
    notProvided: ["Sin especificar", "Not provided"],
    consent: ["Confirmo el uso exclusivo de datos de prueba y autorizo el procesamiento de la información.", "I confirm the exclusive use of test data and authorize the processing of information."],
    consentText: ["Revise la información antes de continuar. El servicio de análisis puede conservar registros de procesamiento. Esta herramienta es de uso académico y no está autorizada para procesar información médica o personal real.", "Review the information before continuing. The analysis service may retain processing logs. This tool is for academic use and is not authorized to process real medical or personal information."],
    back: ["Anterior", "Back"],
    next: ["Continuar", "Continue"],
    submit: ["Analizar síntomas", "Analyze symptoms"],
    returnHome: ["Volver al inicio", "Return home"],
    leaveTitle: ["¿Desea abandonar el análisis?", "Do you want to leave the analysis?"],
    leaveText: ["Se eliminará de la interfaz la información ingresada y los resultados de la consulta.", "The entered information and consultation results will be cleared from the interface."],
    leaveConfirm: ["Salir y eliminar datos", "Leave and clear data"],
    cancel: ["Cancelar", "Cancel"],


    // CONEXIÓN Y PROCESAMIENTO

    loadingCatalog: ["Cargando catálogo de síntomas y enfermedades…", "Loading symptom and condition catalog…"],
    demoCatalog: ["Catálogo local de referencia. El servicio de análisis no está disponible.", "Local reference catalog. The analysis service is unavailable."],
    catalogError: ["No fue posible cargar el catálogo. Intente nuevamente.", "The catalog could not be loaded. Please try again."],
    retry: ["Reintentar", "Retry"],
    notConfigured: ["El servicio de análisis no está disponible en este momento.", "The analysis service is currently unavailable."],
    demoInterpret: ["El servicio de interpretación no está disponible. La descripción se conservará como información adicional.", "The interpretation service is unavailable. The description will be retained as additional information."],
    localContinue: ["Continuar sin interpretación", "Continue without interpretation"],
    loading: ["Analizando síntomas…", "Analyzing symptoms…"],
    loadingNote: ["Procesando la información proporcionada. Mantenga esta pantalla abierta.", "Processing the information provided. Keep this screen open."],
    errorTitle: ["No se pudo completar el análisis", "The analysis could not be completed"],


    // VALIDACIONES Y MENSAJES DE ERROR

    errorConnection: ["No fue posible establecer conexión con el servicio de análisis. Intente nuevamente.", "Could not connect to the analysis service. Please try again."],
    errorTimeout: ["El servicio está tardando más de lo esperado. Intente nuevamente.", "The service is taking longer than expected. Please try again."],
    errorResponse: ["No fue posible procesar la respuesta del servicio.", "The service response could not be processed."],
    errorHttp: ["Se produjo un error durante el procesamiento de la consulta.", "An error occurred while processing the consultation."],
    errorCancelled: ["El análisis fue cancelado.", "The analysis was cancelled."],
    errorAge: ["Ingrese una edad válida entre 0 y 120 años.", "Enter a valid age between 0 and 120 years."],
    errorAlarms: ["Responda todas las preguntas relacionadas con las señales de alarma.", "Answer all questions related to warning signs."],
    errorEmergency: ["No es posible continuar mientras exista una señal de alarma activa.", "The analysis cannot continue while a warning sign is active."],
    errorSymptoms: ["Seleccione o agregue al menos un síntoma.", "Select or add at least one symptom."],
    errorInterpret: ["Interprete la descripción y revise las sugerencias antes de continuar.", "Interpret the description and review the suggestions before continuing."],
    errorMismatch: ["Seleccione el idioma en el que desea continuar.", "Select the language in which you wish to continue."],
    errorDetails: ["Complete la intensidad, duración y evolución de cada síntoma. Si desconoce algún valor, indique la opción correspondiente.", "Complete each symptom's intensity, duration and progression. If a value is unknown, select the corresponding option."],
    errorHistory: ["Seleccione al menos un antecedente médico o modifique su respuesta.", "Select at least one medical condition or change your answer."],
    errorConsent: ["Debe aceptar las condiciones de uso antes de continuar.", "You must accept the conditions of use before continuing."],
    errorLimit: ["Se ha alcanzado el límite de elementos permitidos.", "The maximum number of items has been reached."],
    errorCustom: ["Ingrese un término válido de hasta 120 caracteres.", "Enter a valid term of up to 120 characters."],
    errorDuplicate: ["Este elemento ya se encuentra seleccionado.", "This item is already selected."],
    errorCatalog: ["El catálogo no está disponible. Intente cargarlo nuevamente.", "The catalog is unavailable. Try loading it again."],
    errorName: ["Ingrese un nombre y primer apellido válidos.", "Enter a valid first and last name."],
    errorIdentity: ["Ingrese una identificación con el formato solicitado.", "Enter an identification number in the required format."],
    errorEmail: ["Ingrese una dirección de correo electrónico válida.", "Enter a valid email address."],
    errorHistoryStatus: ["Complete las preguntas sobre antecedentes médicos, medicamentos y alergias.", "Complete the questions about medical history, medications and allergies."],
    errorAllergy: ["Seleccione al menos un tipo de alergia.", "Select at least one allergy type."],


    // INFORMACIÓN DEL PROYECTO

    about: ["Acerca de CUC MedAI", "About CUC MedAI"],

    aboutText: [
        "CUC MedAI es una plataforma académica que integra inteligencia artificial, automatización y análisis de datos para explorar la orientación médica preliminar.",
        "CUC MedAI is an academic platform that integrates artificial intelligence, automation and data analysis to explore preliminary medical guidance. Its use is limited to evaluations with test data and it has not been clinically validated."
    ],

    technologies: ["Tecnologías utilizadas", "Technologies used"],

    levels: ["Niveles de urgencia", "Urgency levels"],

    levelsNote: [
        "Clasificación orientativa de prioridad médica. No constituye una clasificación clínica validada.",
        "Indicative medical priority classification. It does not constitute a validated clinical classification."
    ],

    blue: ["Emergencia crítica", "Critical emergency"],
    red: ["Emergencia", "Emergency"],
    yellow: ["Urgente", "Urgent"],
    green: ["Menos urgente", "Less urgent"],
    white: ["No urgente", "Non-urgent"],
    unknownColor: ["Información insuficiente", "Insufficient information"],

    team: ["Equipo de desarrollo", "Development team"],

    teamText: [
        "Ingeniería de datos · Bases de datos · Automatización · Inteligencia artificial · Desarrollo web e integración",
        "Data engineering · Databases · Automation · Artificial intelligence · Web development and integration"
    ],

    sources: ["Fuentes de información", "Information sources"],

    dataSources: [
        "Base de conocimiento integrada a partir de cinco conjuntos de datos de Kaggle, relacionados con síntomas, enfermedades y perfiles de pacientes. Sus asociaciones requieren validación clínica.",
        "Knowledge base integrated from five Kaggle datasets related to symptoms, conditions and patient profiles. Its associations require clinical validation."
    ],


    // RESULTADOS DEL ANÁLISIS

    resultsTitle: ["Resultados del análisis", "Analysis results"],
    downloadReport: ["Descargar informe en PDF", "Download PDF report"],

    resultNote: [
        "Los resultados tienen carácter orientativo y no constituyen un diagnóstico médico. No retrase la atención médica basándose en esta información.",
        "The results are for guidance purposes and do not constitute a medical diagnosis. Do not delay medical care based on this information."
    ],

    urgency: ["Nivel de urgencia orientativo", "Indicative urgency level"],
    notEvaluated: ["Sin evaluar", "Not evaluated"],
    justification: ["Justificación del análisis", "Analysis explanation"],
    risk: ["Factores de riesgo", "Risk factors"],
    possible: ["Posibles enfermedades", "Possible conditions"],
    matching: ["Síntomas coincidentes", "Matching symptoms"],
    description: ["Descripción", "Description"],
    noConditions: ["No se identificaron enfermedades con coincidencias respaldadas por la información disponible.", "No conditions with matches supported by the available information were identified."],
    recommendations: ["Recomendaciones", "Recommendations"],
    noInfo: ["Información no disponible", "Information unavailable"],
    newAnalysis: ["Nuevo análisis", "New analysis"],
    backReview: ["Volver a la revisión", "Back to review"],
    resultLanguage: ["Los resultados se generaron en el idioma anterior. Realice un nuevo análisis para obtenerlos en el idioma seleccionado.", "The results were generated in the previous language. Perform a new analysis to obtain them in the selected language."],
    editResult: ["Modificar información", "Edit information"],
    analysisPending: ["No se ha realizado ningún análisis.", "No analysis has been performed."],


    // CORREO ELECTRÓNICO

    emailConsent: [
        "Autorizo el envío de los resultados al correo electrónico indicado y confirmo que tengo permiso para utilizar esta dirección.",
        "I authorize delivery of the results to the specified email address and confirm that I have permission to use this address."
    ],

    emailPrivacy: [
        "El envío de resultados por correo electrónico es opcional y será procesado mediante el servicio de correo y Gmail.",
        "Email delivery of results is optional and will be processed through the email service and Gmail."
    ],

    emailTitle: ["Envío de resultados por correo electrónico", "Email delivery of results"],
    emailSending: ["Enviando resultados…", "Sending results…"],
    emailSent: ["Los resultados fueron aceptados por el servicio de correo. Revise su bandeja de entrada o correo no deseado.", "The results were accepted by the email service. Check your inbox or spam folder."],
    emailError: ["No fue posible confirmar el envío. Puede reintentar sin realizar nuevamente el análisis. Es posible recibir un duplicado.", "Email delivery could not be confirmed. You may retry without repeating the analysis. A duplicate may be received."],
    emailNotConfigured: ["El servicio de correo electrónico no está disponible. Puede consultar los resultados en pantalla.", "The email service is unavailable. You may view the results on screen."],
    emailSkipped: ["El envío de resultados por correo electrónico no fue autorizado.", "Email delivery of results was not authorized."],
    emailEmergency: ["El envío automático de resultados no está disponible ante una señal de alarma.", "Automatic delivery of results is unavailable when a warning sign is detected."],
    emailSubject: ["CUC MedAI | Resultados de la consulta", "CUC MedAI | Consultation results"],
    emailGreeting: ["Resultados de la consulta", "Consultation results"],
    emailRetryConfirm: ["¿Desea reenviar los resultados? Es posible recibir un correo duplicado.", "Do you want to resend the results? A duplicate email may be received."],
    emailRecipient: ["Destinatario", "Recipient"],
    emailStatusLabel: ["Estado del envío", "Delivery status"],
    resend: ["Reenviar resultados", "Resend results"]
};


/* ======================================================
   FUNCIONES DEL SISTEMA DE IDIOMAS
   ====================================================== */


/**
 * Obtiene el texto correspondiente al idioma seleccionado.
 */
export const t = (lang, key) => {
    return strings[key]?.[lang === 'en' ? 1 : 0] ?? key;
};


/**
 * Recupera el idioma seleccionado por el usuario.
 */
export function getLanguage() {
    try {
        return localStorage.getItem('medai-language') === 'en'
            ? 'en'
            : 'es';
    } catch {
        return 'es';
    }
}


/**
 * Guarda la preferencia de idioma.
 */
export function saveLanguage(lang) {
    try {
        localStorage.setItem('medai-language', lang);
    } catch {
        // El almacenamiento local puede estar deshabilitado.
    }
}


/**
 * Normaliza el texto para facilitar las búsquedas.
 */
export function normalized(value) {
    return String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim();
}


/**
 * Obtiene el nombre de un elemento según el idioma.
 */
export function label(item, lang) {
    return item?.[lang]
        || item?.es
        || item?.en
        || item?.id
        || '';
}


/**
 * Busca coincidencias dentro del catálogo bilingüe.
 */
export function searchCatalog(items, query) {
    const q = normalized(query);

    return items.filter(item =>
        [
            item.id,
            item.es,
            item.en,
            ...(item.aliases || [])
        ].some(value =>
            normalized(value).includes(q)
        )
    );
}
