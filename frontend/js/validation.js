import {alertIds,units,evolutions,intensities,hasEmergency,durationMax,allergyIds} from './state.js';
export function validAge(age){return String(age).trim()!==''&&Number.isInteger(Number(age))&&Number(age)>=0&&Number(age)<=120;}
export const validEmail=v=>typeof v==='string'&&v.length<=254&&/^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/.test(v.trim())&&!v.trim().split('@')[0].startsWith('.')&&!v.trim().split('@')[0].endsWith('.')&&!v.trim().split('@')[0].includes('..');
export const validName=v=>typeof v==='string'&&v.trim().length<=80&&/^[\p{L}\p{M}][\p{L}\p{M} .’'-]*$/u.test(v.trim());
export const validIdentity=v=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9-]{4,24}$/.test(v.trim())&&/\d/.test(v);
export function validDetail(d){return !!d&&intensities.includes(d.intensity)&&evolutions.includes(d.evolution)&&(d.durationUnknown===true||(String(d.duration).trim()!==''&&Number.isInteger(Number(d.duration))&&Number(d.duration)>0&&Number(d.duration)<=durationMax[d.unit]&&units.includes(d.unit)));}
export function validCustom(text){return typeof text==='string'&&text.trim().length>0&&text.trim().length<=120;}
export function languageMismatch(lang,detected){return ['es','en'].includes(detected)&&lang!==detected;}
export function symptomText(f){return [f.extra,...f.symptoms.filter(x=>x.custom).map(x=>x.text)].filter(x=>x.trim()).map(x=>x.trim()).join('\n');}
export function contextText(f){return [f.allergyStatus==='yes'?f.allergies:'',f.observations,...(f.historyStatus==='yes'?f.history.filter(x=>x.custom).map(x=>x.text):[])].filter(x=>x.trim()).join('\n');}
export function validateStep(s,step,{configured=false,submit=false}={}){const f=s.form;
 if(hasEmergency(s)) return 'errorEmergency';
 if(step===0){if(!validName(f.firstName)||!validName(f.lastName))return 'errorName';if(!validIdentity(f.identity))return 'errorIdentity';if(!validEmail(f.email))return 'errorEmail';if(!validAge(f.age))return 'errorAge';}
 if(step===1&&!alertIds.every(k=>['yes','no','unknown'].includes(f.alarms[k])))return 'errorAlarms';
 if(step===2){if(symptomText(f)){
  if(configured&&(!s.interpret||s.interpret.text!==symptomText(f)||!s.interpret.reviewed))return 'errorInterpret';
  if(s.interpret&&languageMismatch(s.lang,s.interpret.language)&&s.mismatchAccepted!==s.lang)return 'errorMismatch';
 }if(!f.symptoms.length)return 'errorSymptoms';}
 if(step===3&&!f.symptoms.every(x=>validDetail(f.details[x.key])))return 'errorDetails';
 if(step===4&&![f.historyStatus,f.medicationStatus,f.allergyStatus].every(x=>['yes','no','unknown'].includes(x)))return 'errorHistoryStatus';
 if(step===4&&f.allergyStatus==='yes'&&!f.allergyTypes.some(x=>allergyIds.includes(x)))return 'errorAllergy';
 if(step===4&&f.historyStatus==='yes'&&!f.history.length)return 'errorHistory';
 if(step===5&&s.contextLanguage&&languageMismatch(s.lang,s.contextLanguage.detected)&&s.contextAccepted!==s.lang)return 'errorMismatch';
 if(step===5&&submit&&!f.consent)return 'errorConsent';
 return '';
}
export function validateAll(s,opts){for(let i=0;i<6;i++){const error=validateStep(s,i,opts);if(error)return {step:i,error};}return null;}
export function payload(s){const f=s.form;return {language:s.lang,age:Number(f.age),sex:f.sex||null,warning_signs:Object.fromEntries(alertIds.map(k=>[k,f.alarms[k]])),symptoms:f.symptoms.map(x=>{const d=f.details[x.key];return {id:x.custom?null:x.id,custom_text:x.custom?x.text:null,intensity:/^\d+$/.test(d.intensity)?Number(d.intensity):null,intensity_status:/^\d+$/.test(d.intensity)?'reported':d.intensity,duration:d.durationUnknown?null:{value:Number(d.duration),unit:d.unit},evolution:d.evolution};}),additional_information:f.extra.trim(),medical_history:{status:f.historyStatus||'unspecified',conditions:f.historyStatus==='yes'?f.history.map(x=>({id:x.custom?null:x.id,custom_text:x.custom?x.text:null})):[],medications:f.medicationStatus==='yes'?f.medications.trim():'',allergies:f.allergyStatus==='yes'?f.allergies.trim():'',medication_status:f.medicationStatus,allergy_status:f.allergyStatus,allergy_types:f.allergyStatus==='yes'?f.allergyTypes:[],observations:f.observations.trim()},fictional_data_confirmed:f.consent};}
