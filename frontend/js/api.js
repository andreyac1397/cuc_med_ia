/**
 * CUC MedAI | Contrato propuesto del webhook (v1.0)
 * -------------------------------------------------
 * Ejecutar: desde frontend/, python -m http.server 5500
 * Abrir http://localhost:5500/ (o VS Code Live Server).
 * Configurar js/config.js -> config.webhookUrl. Usar el webhook activo,
 * no una URL de editor de n8n. No incluir claves de Gemini ni contraseñas.
 *
 * Todas las llamadas: POST, Content-Type: application/json, sin credenciales.
 * El cuerpo incluye { action, version: "1.0", language: "es" | "en", ... }.
 * Responder HTTP 2xx con objeto JSON { ok: true, ... } (no array ni texto).
 * En otro origen, permitir OPTIONS y POST, Content-Type y el origen exacto
 * del frontend con CORS. Usar HTTPS fuera de localhost. No utilizar datos reales.
 *
 * action: "catalog"
 * Request: { action, version, language }
 * Response: { ok: true, symptoms: Item[], conditions: Item[] }
 * Item = { id: string, es: string, en: string, aliases?: string[], category?: string }
 * Optional category for conditions: resp, card, met, neuro, renal, hepatic,
 * immune, oncology, endocrine, hematology, other, unclassified.
 * Unknown or missing category is supported; the UI groups exact known names
 * locally, otherwise shows unclassified. No category is a clinical rule.
 * IDs únicos y estables del dataset, iguales en ambos idiomas. Entregar ambos
 * nombres en la misma respuesta; no traducir los IDs. Catálogo sin asociaciones
 * inventadas. Las traducciones y equivalencias deben revisarse antes de usarse.
 *
 * action: "interpret"
 * Request: { action, version, language, text, mode: "symptoms" | "context",
 *            fictional_data_confirmed: true }
 * Response: { ok: true, detected_language: "es" | "en" | "mixed" | "unknown",
 *             emergency: boolean, suggested_symptom_ids: string[],
 *             unmatched_text: string[] }
 * En mode context, devolver suggested_symptom_ids: [] si no corresponde.
 * Detectar idioma solo cuando sea suficientemente claro. Interpretar negación,
 * temporalidad e incertidumbre; no convertir antecedentes en síntomas actuales.
 * Las sugerencias requieren confirmación humana. Para alertas en texto, usar
 * reglas médicas validadas y no únicamente una decisión libre de Gemini.
 * El usuario autoriza el envío del texto antes de llamar al webhook.
 *
 * action: "analyze"
 * Request: { action, version, language, patient: {
 *   language, age: number, sex: "male" | "female" | "other" | "unknown" | null,
 *   warning_signs: { breathing, chest, bleeding, consciousness },
 *     cada valor: "yes" | "no" | "unknown",
 *   symptoms: [{ id: string | null, custom_text: string | null,
 *     intensity: number | null,
 *     intensity_status: "reported" | "unknown" | "not_applicable",
 *     duration: { value: number, unit: "minutes" | "hours" | "days" |
 *                 "weeks" | "months" | "years" } | null,
 *     evolution: "better" | "same" | "worse" | "unknown" }],
 *   additional_information: string,
 *   medical_history: { status: "yes" | "no" | "unknown" | "unspecified",
 *      conditions: [{ id: string | null, custom_text: string | null }],
 *      medications: string, allergies: string, observations: string,
 *      medication_status: "yes" | "no" | "unknown", allergy_status: "yes" | "no" | "unknown",
 *      allergy_types: string[] },
 *   fictional_data_confirmed: true } }
 * Response: { ok: true, language: "es" | "en", emergency?: boolean,
 *   urgency: { code: "blue" | "red" | "yellow" | "green" | "white" | "unknown",
 *      validated: boolean, justification: string, risk_factors: string[] },
 *   conditions: [{ id: string, matched_symptom_ids: string[],
 *       explanation: string, description: string }],
 *   recommendations: string[], sources: string[] }
 * Identidad, nombre y correo quedan en la UI; no se envían a n8n.
 * Los valores de duración son enteros positivos; los estados desconocidos se conservan.
 * No enviar probabilidades inventadas, tratamientos automáticos ni diagnósticos.
 * matched_symptom_ids deben pertenecer al catálogo y a la selección confirmada;
 * el backend debe comprobar además que cada relación existe en el dataset.
 * Sin coincidencias, conditions: []. Sin información complementaria, usar ""
 * o [] según el tipo. Los textos de salida deben estar en el idioma solicitado.
 * Las reglas de prioridad deben estar en n8n y apoyarse en fuentes validadas.
 * urgency.validated solo puede ser true si se aplicó un criterio validado; si no,
 * devolver code: "unknown". Nunca inferir baja prioridad por información ausente.
 * Si hay alarma, devolver emergency: true y evitar resultados de enfermedades.
 * No sustituye triaje clínico. En la UI, un aviso de alarma detiene el flujo;
 * n8n debe volver a validar todos los datos y no confiar en el navegador.
 * El frontend no guarda datos del paciente; limitar o desactivar el historial
 * de ejecución y revisar el tratamiento de datos en n8n/Gemini.
 *
 * El contrato debe ser acordado por el equipo 2, 3, 4 y 5; el flujo real de n8n
 * no forma parte de esta entrega. Cambiar únicamente la URL funciona si ese
 * flujo implementa este contrato y CORS correctamente.
 */
import {config,urgencyCodes} from './config.js';
export const configured=()=>Boolean(config.webhookUrl.trim());
export class ApiError extends Error{constructor(code){super(code);this.code=code;}}
const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const str=x=>typeof x==='string';
const textList=x=>Array.isArray(x)&&x.every(str);
const requireValid=(condition)=>{if(!condition)throw new ApiError('errorResponse');};
export async function request(action,language,data={},signal){
 if(!configured())throw new ApiError('notConfigured');
 let url;try{url=new URL(config.webhookUrl);if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error();}catch{throw new ApiError('errorConnection');}
 const controller=new AbortController();let timedOut=false;
 const abort=()=>controller.abort();signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort();
 const timer=setTimeout(()=>{timedOut=true;controller.abort();},config.timeoutMs);
 try{
  const response=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({action,version:config.version,language,...data}),signal:controller.signal,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});
  if(!response.ok)throw new ApiError('errorHttp');
  let result;try{result=await response.json();}catch{if(timedOut)throw new ApiError('errorTimeout');if(controller.signal.aborted)throw new ApiError('errorCancelled');throw new ApiError('errorResponse');}
  requireValid(object(result)&&result.ok===true);
  return result;
 }catch(e){if(e instanceof ApiError)throw e;if(timedOut)throw new ApiError('errorTimeout');if(controller.signal.aborted)throw new ApiError('errorCancelled');throw new ApiError('errorConnection');}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
function catalogList(items){requireValid(Array.isArray(items));const seen=new Set();return items.map(x=>{requireValid(object(x)&&str(x.id)&&x.id.trim()&&str(x.es)&&x.es.trim()&&str(x.en)&&x.en.trim()&&!seen.has(x.id)&&(x.aliases===undefined||textList(x.aliases)));seen.add(x.id);return {id:x.id,es:x.es,en:x.en,aliases:x.aliases||[],category:typeof x.category==='string'?x.category:undefined};});}
export async function getCatalog(lang,signal){const r=await request('catalog',lang,{},signal);return {symptoms:catalogList(r.symptoms),conditions:catalogList(r.conditions)};}
export async function interpretText(lang,text,mode='symptoms',signal){const r=await request('interpret',lang,{text,mode,fictional_data_confirmed:true},signal);requireValid(['es','en','mixed','unknown'].includes(r.detected_language)&&typeof r.emergency==='boolean'&&textList(r.suggested_symptom_ids)&&textList(r.unmatched_text));return {language:r.detected_language,emergency:r.emergency,ids:[...new Set(r.suggested_symptom_ids)],unmatched:r.unmatched_text};}
export async function analyze(lang,data,catalog,signal){const r=await request('analyze',lang,{patient:data},signal);
 requireValid(r.language===lang&&object(r.urgency)&&urgencyCodes.includes(r.urgency.code)&&typeof r.urgency.validated==='boolean'&&str(r.urgency.justification)&&textList(r.urgency.risk_factors)&&Array.isArray(r.conditions)&&textList(r.recommendations)&&textList(r.sources));
 const conditions=r.conditions.map(x=>{requireValid(object(x)&&str(x.id)&&catalog.conditions.some(c=>c.id===x.id)&&textList(x.matched_symptom_ids)&&x.matched_symptom_ids.length>0&&x.matched_symptom_ids.every(id=>catalog.symptoms.some(c=>c.id===id)&&data.symptoms.some(s=>s.id===id))&&str(x.explanation)&&str(x.description));return {...x,matched_symptom_ids:[...new Set(x.matched_symptom_ids)]};});
 requireValid(new Set(conditions.map(x=>x.id)).size===conditions.length);
 // Fail closed: the backend must explicitly attest that urgency uses validated rules.
 requireValid(r.emergency===undefined||typeof r.emergency==='boolean');
 const emergency=r.emergency===true||['blue','red'].includes(r.urgency.code);
 const urgency=r.urgency.validated&&r.urgency.justification.trim()&&(!emergency||['blue','red'].includes(r.urgency.code))?r.urgency:{code:'unknown',validated:false,justification:'',risk_factors:[]};
 return {language:r.language,emergency,urgency,conditions:emergency?[]:conditions,recommendations:emergency?[]:r.recommendations,sources:r.sources};
}
