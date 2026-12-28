/** Pure model, shared by the application, persistence and automated tests. */
export const MAPS = ["readChapters","quizPass","ratings","questionResults","bookmarks","attempts","drafts","settings"];
export const SCHEMA = 2;
const own = (obj,key) => Object.hasOwn(obj || {},key);
const safeKey = key => typeof key === "string" && key.length > 0 && key.length <= 240 && !["__proto__","constructor","prototype"].includes(key);
export const clean = value => JSON.parse(JSON.stringify(value ?? null));
export function emptyState() { return { schema: SCHEMA, ...Object.fromEntries(MAPS.map(key => [key, {}])) }; }
export function normalizeState(raw) {
  const state = emptyState();
  if (!raw || typeof raw !== "object") return state;
  for (const map of MAPS) {
    const source = raw[map];
    if (!source || typeof source !== "object" || Array.isArray(source)) continue;
    for (const [id, record] of Object.entries(source)) {
      if (!safeKey(id) || !record || typeof record !== "object" || !own(record,"v") || !Number.isSafeInteger(record.t)||record.t<0||record.t>Number.MAX_SAFE_INTEGER-1000000) continue;
      state[map][id] = { v:clean(record.v), t:Math.max(0, Math.trunc(record.t)), d:String(record.d || "").slice(0,100) };
    }
  }
  return state;
}
export function stableString(value) {
  if (Array.isArray(value)) return "[" + value.map(stableString).join(",") + "]";
  if (value && typeof value === "object") return "{" + Object.keys(value).sort().map(key=>JSON.stringify(key)+":"+stableString(value[key])).join(",") + "}";
  return JSON.stringify(value ?? null);
}
export const signature = state => stableString(normalizeState(state));
export function maxClock(state) {
  let t=0;
  for(const map of MAPS) for(const record of Object.values(state[map] || {})) t=Math.max(t,record.t || 0);
  return t;
}
export function getValue(state,map,id,fallback=null) { return own(state[map],id) ? state[map][id].v : fallback; }
function newer(a,b) {
  if (!a) return b;
  if (!b) return a;
  if (a.t !== b.t) return a.t > b.t ? a : b;
  if (a.d !== b.d) return a.d > b.d ? a : b;
  return stableString(a.v) >= stableString(b.v) ? a : b;
}
function answerNewer(a,b) {
  if (!a) return b;
  if (!b) return a;
  if (!!a.checked !== !!b.checked) return a.checked ? a:b;
  if ((a.t || 0) !== (b.t || 0)) return (a.t || 0) > (b.t || 0) ? a:b;
  return stableString(a) >= stableString(b) ? a:b;
}
function mergeDraftRecord(a,b) {
  if(!a || !b) return a || b;
  // A finished or deliberately abandoned ID is never resurrected by a stale device.
  if(a.v === null || b.v === null) return a.v === null && b.v === null ? newer(a,b) : a.v === null ? a:b;
  const winner = newer(a,b);
  if(a.v?.id !== b.v?.id || a.v?.kind !== b.v?.kind || !a.v?.answers || !b.v?.answers) return winner;
  const answers = {};
  for(const key of new Set([...Object.keys(a.v.answers),...Object.keys(b.v.answers)])) {
    if(safeKey(key)) answers[key] = answerNewer(a.v.answers[key],b.v.answers[key]);
  }
  return {...winner,v:{...winner.v,answers}};
}
export function mergeStates(a,b) {
  const left=normalizeState(a),right=normalizeState(b),out=emptyState();
  for(const map of MAPS) {
    for(const key of new Set([...Object.keys(left[map]),...Object.keys(right[map])])) {
      const x=left[map][key], y=right[map][key];
      let winner;
      if(map==="drafts") winner=mergeDraftRecord(x,y);
      else if((map==="readChapters"||map==="quizPass") && (x?.v===true || y?.v===true)) winner=x?.v===true&&y?.v===true?newer(x,y):x?.v===true?x:y;
      else winner=newer(x,y);
      if(winner) out[map][key]=winner;
    }
  }
  return out;
}
export function setRecord(state,map,id,v,t,d) {
  if(!MAPS.includes(map)||!safeKey(id)) throw new Error("Invalid state record");
  return {...state,[map]:{...state[map],[id]:{v:clean(v),t,d}}};
}
export function shuffle(items,rng=Math.random) {
  const result=[...items];
  for(let i=result.length-1;i>0;i--) {const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
  return result;
}
export function exactMatch(selected,correct) {
  if(!Array.isArray(selected)||!Array.isArray(correct)) return false;
  const a=new Set(selected),b=new Set(correct);
  return a.size===b.size && a.size>0 && [...a].every(id=>b.has(id));
}
export function isCorrect(question,selected) {
  return exactMatch(selected,question.options.filter(option=>option.correct).map(option=>option.id));
}
export function scoreAttempt(session,questionMap) {
  const total=session.order.length;
  let correct=0,answered=0;
  for(const id of session.order) {
    const selected=session.answers?.[id]?.selected || [];
    if(selected.length) answered++;
    if(questionMap[id]&&isCorrect(questionMap[id],selected)) correct++;
  }
  return {correct,total,answered,passed:total>0&&correct/total>=2/3};
}
export function newId(prefix="id") {
  const random=globalThis.crypto?.randomUUID?.() || (Math.random().toString(36).slice(2)+Date.now().toString(36));
  return prefix+"-"+random;
}
export function makeQuestionSession(kind,context,questions,{limit=Infinity,rng=Math.random,id=newId(kind),name=context,subject="sa",preserveOrder=false,preserveOptionOrder=preserveOrder,feedbackMode=kind==="exam"?"deferred":"instant"}={}) {
  const pool=(preserveOrder?questions:shuffle(questions,rng)).slice(0,limit);
  return {id,kind,context,name,subject,feedbackMode,order:pool.map(q=>q.id),optionOrders:Object.fromEntries(pool.map(q=>[q.id,preserveOptionOrder?q.options.map(o=>o.id):shuffle(q.options.map(o=>o.id),rng)])),answers:{},index:0,createdAt:Date.now()};
}
export function makeCardSession(context,cards,{rng=Math.random,id=newId("cards"),name=context,subject="sa"}={}) {
  return {id,kind:"cards",context,name,subject,order:cards.map(c=>c.id),index:0,flipped:false,hint:false,filter:"all",createdAt:Date.now()};
}
export function latestDraft(state,kind,context,subject="sa") {
  return Object.values(state.drafts).filter(r=>r.v?.kind===kind && r.v.context===context&&(r.v.subject||"sa")===subject).sort((a,b)=>b.t-a.t||b.d.localeCompare(a.d))[0]?.v || null;
}
export function allActiveDrafts(state) {
  return Object.values(state.drafts).filter(r=>r.v && typeof r.v==="object").sort((a,b)=>b.t-a.t||b.d.localeCompare(a.d)).map(r=>r.v);
}
export function getCourseStats(state,chapters,flashcards,questions) {
  const read=chapters.filter(c=>getValue(state,"readChapters",c.id)===true).length;
  const quizEligible=chapters.filter(c=>questions.some(q=>q.chapterId===c.id));
  const quizzes=quizEligible.filter(c=>getValue(state,"quizPass",c.id)===true).length;
  const known=flashcards.filter(c=>getValue(state,"ratings",c.id)===3).length;
  const results=questions.map(q=>getValue(state,"questionResults",q.id)).filter(result=>result&&typeof result.correct==="boolean");
  const correct=results.filter(r=>r.correct).length, errors=results.filter(r=>!r.correct).length;
  const bookmarks=questions.filter(q=>getValue(state,"bookmarks",q.id)===true).length;
  const fractions=[[read,chapters.length],[known,flashcards.length],[quizzes,quizEligible.length]].filter(([,total])=>total>0);
  return {read,known,quizzes,correct,errors,bookmarks,totalChapters:chapters.length,totalCards:flashcards.length,totalQuizzes:quizEligible.length,progress:fractions.length?Math.round(fractions.reduce((n,[x,total])=>n+x/total,0)/fractions.length*100):0};
}
