/** Optional public Firebase WEB app configuration.
 * Leave blank for fully local mode, or paste the Web App config in the account dialog.
 * NEVER put a service-account private key or admin credential here.
 */
export const firebaseConfig = {
  apiKey: "AIzaSyDJ23OAFDt-UAjZxwWrMUgoTrDD39xW2Nk",
  authDomain: "archstudy-2015c.firebaseapp.com",
  projectId: "archstudy-2015c",
  storageBucket: "archstudy-2015c.firebasestorage.app",
  messagingSenderId: "551208357296",
  appId: "1:551208357296:web:45b2bc3a6ec709deee9a75"
};
export const FIREBASE_VERSION = "13.5.1";
const CONFIG_KEYS=["apiKey","authDomain","projectId","storageBucket","messagingSenderId","appId","measurementId","databaseURL"];
const STORAGE_KEY="sa-firebase-config-v2";
function browserStorage(){try{return globalThis.localStorage;}catch(_){return null;}}
export function validateFirebaseConfig(config) {
  if(!config || typeof config!=="object" || Array.isArray(config)) throw new Error("Вставь объект firebaseConfig.");
  const safe={};
  for(const key of CONFIG_KEYS) if(typeof config[key]==="string" && config[key].trim()) safe[key]=config[key].trim();
  for(const key of ["apiKey","authDomain","projectId","appId"]) if(!safe[key]) throw new Error("Отсутствует обязательное поле "+key+".");
  if(!/^[a-z0-9][a-z0-9-]{3,61}[a-z0-9]$/i.test(safe.projectId)) throw new Error("Проверь projectId.");
  if(!/^[a-z0-9.-]+$/i.test(safe.authDomain)) throw new Error("authDomain должен быть доменом без https:// и пути.");
  return safe;
}
export function parseFirebaseConfig(text) {
  const input=String(text).trim();
  try { return validateFirebaseConfig(JSON.parse(input)); } catch(error) {
    // Firebase Console JS snippet or a bare object. Parse only quoted known strings, never eval.
    const result={}; 
    for(const key of CONFIG_KEYS) {
      const re=new RegExp('(?:^|[,{\\s])["\\x27]?'+key+'["\\x27]?\\s*:\\s*(["\\x27])([^"\\x27\\r\\n]+)\\1');
      const match=input.match(re);
      if(match) result[key]=match[2];
    }
    return validateFirebaseConfig(result);
  }
}
export function readFirebaseConfig(storage=browserStorage()) {
  try {
    const saved=storage?.getItem(STORAGE_KEY);
    if(saved==="null") return null;
    if(saved) return validateFirebaseConfig(JSON.parse(saved));
  } catch(_){}
  try {return validateFirebaseConfig(firebaseConfig);}catch(_){return null;}
}
export function saveFirebaseConfig(config,storage=browserStorage()) {
  const valid=validateFirebaseConfig(config);
  if(!storage)throw new Error("Браузер не разрешает сохранять настройки.");
  storage.setItem(STORAGE_KEY,JSON.stringify(valid));
  return valid;
}
export function clearFirebaseConfig(storage=browserStorage()) {storage?.setItem(STORAGE_KEY,"null");}
