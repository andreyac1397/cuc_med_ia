import {getLanguage} from './language.js';
export const alertIds=['breathing','chest','bleeding','consciousness'];
export const stepKeys=['patient','alerts','symptoms','details','history','review'];
export const units=['minutes','hours','days','weeks','months','years'];
export const durationMax={minutes:59,hours:23,days:30,weeks:52,months:12,years:100};
export const allergyIds=['medication','food','pollen','dust','insect','other'];
export const evolutions=['better','same','worse','unknown'];
export const intensities=['unknown','not_applicable',...Array.from({length:10},(_,i)=>String(i+1))];
export function initialForm(){return {firstName:'',lastName:'',identity:'',email:'',emailConsent:false,age:'',sex:'',alarms:{},symptoms:[],details:{},extra:'',historyStatus:'',history:[],medicationStatus:'',medications:'',allergyStatus:'',allergyTypes:[],allergies:'',observations:'',consent:false};}
export const state={lang:getLanguage(),page:'home',step:0,visited:0,form:initialForm(),catalog:{symptoms:[],conditions:[],status:'idle'},query:'',historyQuery:'',historyCategory:'all',historyLimit:8,interpret:null,interpretBusy:false,interpretError:'',mismatchAccepted:null,contextLanguage:null,contextBusy:false,contextError:'',contextAccepted:null,formError:'',result:null,resultLang:null,analysisStatus:'idle',analysisError:'',emergencyText:false,expanded:[],detailEntered:false,modal:null,emailStatus:'idle',emailResult:null};
export function blankDetail(){return {intensity:'',duration:'',unit:'days',durationUnknown:false,evolution:''};}
export function resetForm(){Object.assign(state,{step:0,visited:0,form:initialForm(),query:'',historyQuery:'',historyCategory:'all',historyLimit:8,interpret:null,interpretBusy:false,interpretError:'',mismatchAccepted:null,contextLanguage:null,contextBusy:false,contextError:'',contextAccepted:null,formError:'',result:null,resultLang:null,analysisStatus:'idle',analysisError:'',emergencyText:false,expanded:[],detailEntered:false,modal:null,emailStatus:'idle',emailResult:null});}
export function hasEmergency(s=state){return s.emergencyText||alertIds.some(k=>s.form.alarms[k]==='yes');}
export function selectedCatalog(items,id){return items.find(x=>x.id===id);}
