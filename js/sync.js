import {emptyState,normalizeState,mergeStates,signature,maxClock,setRecord,clean,newId} from "./model.js?v=8";
import {FIREBASE_VERSION,readFirebaseConfig} from "./firebase-config.js";
export const STATE_KEY="sa-study-state-v2";
const DEVICE_KEY="sa-study-device-v2";
function browserStorage(){try{return globalThis.localStorage;}catch(_){return null;}}

export class ProgressStore {
  constructor(storage=browserStorage()) {
    this.storage=storage; this.listeners=new Set(); this.state=emptyState(); this.clock=0; this.persistenceError=null;
    try {
      if(!storage)throw new Error("Локальное хранилище браузера недоступно.");
      this.device=storage?.getItem(DEVICE_KEY)||newId("device"); storage?.setItem(DEVICE_KEY,this.device);
      this.state=normalizeState(JSON.parse(storage?.getItem(STATE_KEY)||"null"));
    } catch(error){this.device=newId("device");this.persistenceError=error;}
    this.clock=maxClock(this.state);
  }
  nextTime() {this.clock=Math.max(Date.now(),this.clock+1);return this.clock;}
  subscribe(fn) {this.listeners.add(fn);return ()=>this.listeners.delete(fn);}
  notify(origin) {for(const fn of this.listeners) fn(this.state,origin);}
  persist() {
    try {if(!this.storage)throw new Error("Локальное хранилище браузера недоступно.");this.storage.setItem(STATE_KEY,JSON.stringify(this.state));this.persistenceError=null;}
    catch(error){this.persistenceError=error;}
  }
  set(map,id,value,origin="local") {this.state=setRecord(this.state,map,id,value,this.nextTime(),this.device);this.persist();this.notify(origin);return this.state;}
  batch(records,origin="local") {
    for(const [map,id,value] of records) this.state=setRecord(this.state,map,id,value,this.nextTime(),this.device);
    this.persist();this.notify(origin);return this.state;
  }
  merge(raw,origin="remote") {
    const next=mergeStates(this.state,raw);this.clock=Math.max(this.clock,maxClock(next));
    if(signature(next)===signature(this.state)) return false;
    this.state=next;this.persist();this.notify(origin);return true;
  }
  exportJSON() {return JSON.stringify({format:"sa-study-progress",exportedAt:new Date().toISOString(),state:this.state});}
  exportCode(){
    const bytes=new TextEncoder().encode(this.exportJSON());
    let binary="";for(let i=0;i<bytes.length;i+=8192) binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return "SA2."+btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  }
  import(value) {
    let source=String(value).trim();
    if(!source||source.length>10_000_000) throw new Error("Файл пуст или слишком большой.");
    if(source.startsWith("SA2.")) {
      try {let text=source.slice(4).replace(/-/g,"+").replace(/_/g,"/");text=text.padEnd(Math.ceil(text.length/4)*4,"=");source=new TextDecoder().decode(Uint8Array.from(atob(text),c=>c.charCodeAt(0)));}
      catch(_){throw new Error("Некорректный код переноса.");}
    }
    let parsed;try{parsed=JSON.parse(source);}catch(_){throw new Error("Не удалось прочитать JSON.");}
    if(parsed?.format!=="sa-study-progress" || parsed.state?.schema!==2) throw new Error("Это не резервная копия SA Study.");
    return this.merge(parsed.state,"import");
  }
}

/** The Firebase SDK is loaded only when a valid Web App config is supplied. */
export class FirebaseSync {
  constructor(store) {
    this.store=store;this.user=null;this.status="local";this.error="";this.config=null;this.sdk=null;this.statusListeners=new Set();this.remoteSignature=null;this.busy=false;this.dirty=false;this.timer=null;this.retryTimer=null;this.generation=0;
    this.store.subscribe((_state,origin)=>{if(this.user&&origin!=="remote"){this.dirty=true;this.queue();}});
    if(typeof window!=="undefined") {
      window.addEventListener("online",()=>{if(this.user){this.dirty=true;this.queue(0);}});
      window.addEventListener("offline",()=>{if(this.user)this.setStatus("offline");});
      window.addEventListener("pagehide",()=>this.flush());
      document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")this.flush();});
      window.addEventListener("storage",event=>{if(event.key===STATE_KEY&&event.newValue){try{this.store.merge(JSON.parse(event.newValue),"storage");}catch(_){}}});
    }
  }
  subscribe(fn){this.statusListeners.add(fn);return ()=>this.statusListeners.delete(fn);}
  setStatus(status,error=""){this.status=status;this.error=error;for(const fn of this.statusListeners)fn(this);}
  async start(config=readFirebaseConfig()){
    if(!config){this.setStatus("local");return;}
    if(this.sdk && this.config?.projectId===config.projectId) return;
    this.config=config; this.setStatus("connecting"); const generation=++this.generation;
    try{
      const base="https://www.gstatic.com/firebasejs/"+FIREBASE_VERSION+"/";
      const [appMod,authMod,dbMod]=await Promise.all([import(base+"firebase-app.js"),import(base+"firebase-auth.js"),import(base+"firebase-firestore.js")]);
      if(generation!==this.generation)return;
      const app=appMod.initializeApp(config,"sa-study-"+config.projectId);
      this.sdk={appMod,authMod,dbMod,app};this.auth=authMod.getAuth(app);this.db=dbMod.getFirestore(app);
      this.stopAuth=authMod.onAuthStateChanged(this.auth,user=>this.onUser(user,generation),error=>this.setStatus("error",error.message));
      try{await authMod.getRedirectResult(this.auth);}catch(error){this.setStatus("error",error.message);}
    }catch(error){if(generation===this.generation)this.setStatus("error",error.message);}
  }
  onUser(user,generation){
    if(generation!==this.generation)return;
    this.stopSnapshot?.();this.stopSnapshot=null;clearTimeout(this.timer);clearTimeout(this.retryTimer);this.remoteSignature=null;if(this.user?.uid!==user?.uid)this.busy=false;this.user=user||null;
    if(!user){this.docRef=null;this.dirty=false;this.setStatus("signed-out");return;}
    const {dbMod}=this.sdk;this.docRef=dbMod.doc(this.db,"users",user.uid,"studyProgress","main");
    this.setStatus("syncing");this.dirty=true;
    this.stopSnapshot=dbMod.onSnapshot(this.docRef,{includeMetadataChanges:true},snap=>{
      if(generation!==this.generation||this.user?.uid!==user.uid)return;
      const remote=normalizeState(snap.data()?.state);
      // Cache snapshots may be stale: merge, but only compare a server-confirmed content signature.
      this.store.merge(remote,"remote");
      if(!snap.metadata.fromCache){this.remoteSignature=signature(remote);this.dirty=signature(this.store.state)!==this.remoteSignature || !snap.exists();}
      if(snap.metadata.fromCache){this.setStatus(typeof navigator!=="undefined"&&navigator.onLine===false?"offline":"syncing");if(!this.busy)this.queue(500);}
      else if(this.dirty)this.queue(100);
      else this.setStatus("synced");
    },error=>{this.setStatus("error",error.message);});
    this.queue(700);
  }
  queue(delay=400){
    if(!this.user||!this.docRef)return;
    if(typeof navigator!=="undefined"&&navigator.onLine===false){this.setStatus("offline");return;}
    if(!this.busy)this.setStatus("syncing");
    clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),delay);
  }
  async flush(){
    clearTimeout(this.timer);
    if(!this.user||!this.docRef||!this.sdk||this.busy)return;
    if(typeof navigator!=="undefined"&&navigator.onLine===false){this.setStatus("offline");return;}
    const snapshot=this.store.state;
    if(!this.dirty&&signature(snapshot)===this.remoteSignature)return;
    const token={};this.busy=token;this.setStatus("syncing");const generation=this.generation,uid=this.user.uid,ref=this.docRef;const {dbMod}=this.sdk;
    try{
      // Transaction retries merge against the newest cloud document rather than overwriting it.
      const merged=await dbMod.runTransaction(this.db,async tx=>{
        const doc=await tx.get(ref),remote=normalizeState(doc.data()?.state),result=mergeStates(remote,snapshot);
        if(!doc.exists()||signature(result)!==signature(remote)) {
          const payload=clean({state:result}); // strips undefined recursively before every Firestore write
          tx.set(ref,payload);
        }
        return result;
      });
      if(generation!==this.generation||this.user?.uid!==uid)return;
      this.remoteSignature=signature(merged);
      this.store.merge(merged,"remote");
      this.dirty=signature(this.store.state)!==this.remoteSignature;
      this.setStatus(this.dirty?"syncing":"synced");
    }catch(error){
      if(generation!==this.generation||this.user?.uid!==uid)return;
      this.dirty=true;this.setStatus(typeof navigator!=="undefined"&&navigator.onLine===false?"offline":"error",error.message);
      clearTimeout(this.retryTimer);
      if(!["permission-denied","unauthenticated"].includes(error.code))this.retryTimer=setTimeout(()=>this.flush(),8000);
      return;
    }finally{if(this.busy===token)this.busy=false;}
    if(this.dirty)this.queue(100);
  }
  async signIn(){
    if(!this.sdk||!this.auth)throw new Error("Сначала подключи конфигурацию Firebase.");
    const {authMod}=this.sdk;
    try{await authMod.signInWithPopup(this.auth,new authMod.GoogleAuthProvider());}
    catch(error){
      if(["auth/popup-blocked","auth/operation-not-supported-in-this-environment"].includes(error.code)){
        this.store.persist();await authMod.signInWithRedirect(this.auth,new authMod.GoogleAuthProvider());
      }else throw error;
    }
  }
  async signOut(){if(this.sdk&&this.auth){await this.flush();await this.sdk.authMod.signOut(this.auth);}}
  async disconnect(){
    clearTimeout(this.timer);clearTimeout(this.retryTimer);
    ++this.generation;this.stopSnapshot?.();this.stopAuth?.();this.stopSnapshot=null;this.stopAuth=null;this.user=null;this.docRef=null;this.remoteSignature=null;this.dirty=false;this.busy=false;
    if(this.sdk){try{await this.sdk.authMod.signOut(this.auth);}catch(_){}try{await this.sdk.appMod.deleteApp(this.sdk.app);}catch(_){}}
    this.sdk=null;this.auth=null;this.db=null;this.config=null;this.setStatus("local");
  }
}
