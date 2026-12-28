import assert from "node:assert/strict";
import {emptyState,mergeStates,signature,setRecord,getValue,makeQuestionSession,makeCardSession,isCorrect,scoreAttempt,exactMatch,getCourseStats,normalizeState} from "../js/model.js";
import {ProgressStore,FirebaseSync} from "../js/sync.js";
import {parseFirebaseConfig,saveFirebaseConfig,readFirebaseConfig,clearFirebaseConfig} from "../js/firebase-config.js";
import {lectures} from "../data/lectures.js";
import {questions} from "../data/questions.js";
import {flashcards} from "../data/flashcards.js";

const memory=()=>{const values=new Map();return{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};};
const chapters=lectures.flatMap(l=>l.chapters);
const qmap=Object.fromEntries(questions.map(q=>[q.id,q]));
assert.equal(new Set(chapters.map(c=>c.id)).size,chapters.length);
// All original SVGs are stored as static illustrations. Keep their source counts stable.
assert.deepEqual(chapters.map(c=>(c.content.match(/<svg\b/g)||[]).length),[12,8,19,25,14,13,13]);
assert.deepEqual(lectures.map(l=>l.chapters[0].duration),["30 мин","45–55 мин","40–45 мин","30–40 мин","35–45 мин","40–50 мин"]);
assert.ok(lectures.every(l=>l.chapters[0].content.startsWith("## ")));
assert.ok(chapters.every(c=>!/<input[^>]+type=["']range/i.test(c.content)));

assert.equal(new Set(questions.map(q=>q.id)).size,questions.length);
assert.equal(new Set(flashcards.map(c=>c.id)).size,flashcards.length);
for(const q of questions){assert.ok(chapters.some(c=>c.id===q.chapterId));assert.ok(q.options.some(o=>o.correct));assert.equal(q.options.length,new Set(q.options.map(o=>o.id)).size);}
assert.equal(questions.length,124);
assert.equal(questions.filter(q=>q.source==="Final").length,20);
assert.equal(questions.filter(q=>q.source==="Midterm").length,20);
assert.equal(questions.filter(q=>q.source==="Mock").length,84);
assert.ok(questions.every(q=>q.options.length===5&&q.explanation.trim()&&q.options.every(o=>o.explanation.trim())));
const original=questions.filter(q=>q.source==="Final");
const originalExam=makeQuestionSession("exam","final",original,{preserveOrder:true});
assert.deepEqual(originalExam.order,original.map(q=>q.id));
assert.deepEqual(originalExam.optionOrders[original[0].id],["a","b","c","d","e"]);
assert.deepEqual(original.map(q=>q.originalNumber),Array.from({length:20},(_,i)=>i+1));
assert.equal(makeQuestionSession("exam","mock",questions.filter(q=>q.source==="Mock"),{limit:40}).order.length,40);
for(const c of flashcards)assert.ok(chapters.some(ch=>ch.id===c.chapterId));

assert.equal(exactMatch(["b","a"],["a","b"]),true);
assert.equal(exactMatch(["a"],["a","b"]),false);
assert.equal(exactMatch(["a","b","c"],["a","b"]),false);
assert.equal(exactMatch([],[]),false);
const session=makeQuestionSession("exam","mixed",questions,{rng:()=>.3,limit:4,id:"exam-1"});
assert.equal(session.order.length,4);
assert.equal(new Set(session.order).size,4);
for(const id of session.order)assert.deepEqual(new Set(session.optionOrders[id]),new Set(qmap[id].options.map(o=>o.id)));
const exactAnswers=Object.fromEntries(session.order.map(id=>[id,{selected:qmap[id].options.filter(o=>o.correct).map(o=>o.id),checked:false,t:10}]));
assert.deepEqual(scoreAttempt({...session,answers:exactAnswers},qmap),{correct:4,total:4,answered:4,passed:true});
assert.equal(scoreAttempt(session,qmap).correct,0);
const subset={...exactAnswers,[session.order[0]]:{selected:[],t:11},[session.order[1]]:{selected:[],t:11}};
assert.equal(scoreAttempt({...session,answers:subset},qmap).passed,false);
assert.equal(isCorrect(qmap["final-v0-002"],["a","b","e"]),true);
assert.equal(isCorrect(qmap["final-v0-002"],["a"]),false);
assert.deepEqual(makeCardSession("all",flashcards).order,flashcards.map(c=>c.id));
assert.equal(flashcards.length,201);
assert.deepEqual(lectures.map(l=>flashcards.filter(c=>l.chapters.some(ch=>ch.id===c.chapterId)).length),[9,32,33,36,42,49]);
assert.ok(flashcards.every(c=>c.question.trim()&&c.answer.trim()&&c.question!==c.answer));

let a=emptyState(),b=emptyState();
a=setRecord(a,"readChapters","lecture-1-notes",true,10,"A");
b=setRecord(b,"readChapters","lecture-2-notes",true,11,"B");
a=setRecord(a,"ratings","lecture-1-card-001",3,12,"A");b=setRecord(b,"ratings","lecture-1-card-001",2,13,"B");
a=setRecord(a,"bookmarks","final-v0-001",true,14,"A");b=setRecord(b,"bookmarks","final-v0-001",false,15,"B");
a=setRecord(a,"attempts","left",{id:"left",score:{correct:2}},16,"A");
b=setRecord(b,"attempts","right",{id:"right",score:{correct:3}},17,"B");
a=setRecord(a,"drafts",session.id,{...session,answers:{[session.order[0]]:exactAnswers[session.order[0]]}},18,"A");
b=setRecord(b,"drafts",session.id,{...session,answers:{[session.order[1]]:exactAnswers[session.order[1]]}},19,"B");
const merged=mergeStates(a,b);
assert.equal(getValue(merged,"readChapters","lecture-1-notes"),true);
assert.equal(getValue(merged,"readChapters","lecture-2-notes"),true);
assert.equal(getValue(merged,"ratings","lecture-1-card-001"),2);
assert.equal(getValue(merged,"bookmarks","final-v0-001"),false);
assert.equal(Object.keys(merged.attempts).length,2);
assert.equal(Object.keys(merged.drafts[session.id].v.answers).length,2);
assert.equal(signature(merged),signature(mergeStates(b,a)));
assert.equal(signature(merged),signature(mergeStates(merged,merged)));
assert.equal(signature({...merged,updatedAt:123}),signature(merged));
const tombstone=setRecord(a,"drafts",session.id,null,5,"A");
assert.equal(getValue(mergeStates(tombstone,b),"drafts",session.id),null);
assert.equal(getCourseStats(merged,chapters,flashcards,questions).read,2);
const bad=normalizeState(JSON.parse('{"ratings":{"__proto__":{"v":3,"t":1,"d":"bad"}}}'));
assert.equal(Object.keys(bad.ratings).length,0);

const storage=memory(),s1=new ProgressStore(storage),s2=new ProgressStore(memory());
s1.set("readChapters","lecture-1-notes",true);
s1.set("ratings","lecture-1-card-001",3);
s1.set("settings","theme","dark");
s2.set("bookmarks","final-v0-001",true);
assert.equal(s2.import(s1.exportCode()),true);
assert.equal(getValue(s2.state,"settings","theme"),"dark");
assert.equal(getValue(s2.state,"ratings","lecture-1-card-001"),3);
assert.equal(getValue(s2.state,"bookmarks","final-v0-001"),true);
assert.equal(s2.import(s1.exportJSON()),false);
assert.throws(()=>s2.import("not a backup"));
assert.equal(getValue(new ProgressStore(storage).state,"readChapters","lecture-1-notes"),true);

const config=parseFirebaseConfig('const firebaseConfig = {apiKey:"public-web-key",authDomain:"demo-study.firebaseapp.com",projectId:"demo-study",appId:"1:2:web:abc",messagingSenderId:"123"};');
assert.equal(config.projectId,"demo-study");
assert.equal(config.messagingSenderId,"123");
assert.throws(()=>parseFirebaseConfig('{"apiKey":"x"}'));
saveFirebaseConfig(config,storage);assert.deepEqual(readFirebaseConfig(storage),config);
clearFirebaseConfig(storage);assert.equal(readFirebaseConfig(storage),null);

// Exercise the actual transaction merge path with an in-memory Firestore stub.
// No Google account or network needed; live OAuth/Firestore still require a real Firebase project.
const remoteStore=new ProgressStore(memory());remoteStore.set("quizPass","lecture-1-notes",true);
let server={state:remoteStore.state};
const cloud=new FirebaseSync(s1);
cloud.user={uid:"test-user"};cloud.docRef={};cloud.db={};cloud.dirty=true;
cloud.sdk={dbMod:{runTransaction:async(_db,callback)=>callback({get:async()=>({exists:()=>true,data:()=>server}),set:(_ref,payload)=>{server=payload;}})}};
await cloud.flush();
assert.equal(cloud.status,"synced");
assert.equal(getValue(server.state,"ratings","lecture-1-card-001"),3);
assert.equal(getValue(s1.state,"quizPass","lecture-1-notes"),true);
assert.equal(signature(server.state),signature(s1.state));
console.log("Model, progress transfer, merge, config and mocked transaction tests passed.");
