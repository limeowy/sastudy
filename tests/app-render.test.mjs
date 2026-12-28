/** DOM-independent smoke test for application routes and event handlers using a small stub.
 * This checks actual rendered markup and persisted state. It is not a visual browser test.
 */
import assert from "node:assert/strict";
import {questions} from "../data/questions.js";
import {aaLectures,aaFlashcards,aaQuestions} from "../data/algorithms.js";
const qmap=Object.fromEntries(questions.map(q=>[q.id,q]));
const listeners={};
function listen(type,fn){(listeners[type]??=[]).push(fn);}
class Element{
  constructor(){this.innerHTML="";this.textContent="";this.dataset={};this.style={setProperty(){}};this.classList={toggle(){},add(){},remove(){},contains(){return false;}};this.attributes={};this.isConnected=true;this.files=[];}
  addEventListener(){} querySelector(selector){return get(selector);} querySelectorAll(){return [];}
  setAttribute(k,v){this.attributes[k]=v;} removeAttribute(k){delete this.attributes[k];}
  focus(){} append(){} remove(){} scrollIntoView(){} select(){} getClientRects(){return[1];}
}
const nodes=new Map();
const get=selector=>{if(!nodes.has(selector))nodes.set(selector,new Element());return nodes.get(selector);};
const values=new Map();
globalThis.localStorage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
globalThis.document={documentElement:get("html"),body:get("body"),activeElement:null,visibilityState:"visible",querySelector:get,querySelectorAll:()=>[],addEventListener:listen,createElement:()=>new Element(),getElementById:get};
globalThis.document.documentElement.dataset.theme="light";
globalThis.window={addEventListener:listen,scrollTo(){}};
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
globalThis.requestAnimationFrame=fn=>fn();
globalThis.confirm=()=>true;
Object.defineProperty(globalThis,"navigator",{value:{platform:"MacIntel",onLine:true},configurable:true});
let hash="#/dashboard";
globalThis.location={get hash(){return hash;},set hash(value){hash=value;(listeners.hashchange||[]).forEach(fn=>fn());},protocol:"http:",hostname:"localhost"};
const nativeTimer=globalThis.setTimeout;globalThis.setTimeout=(...args)=>{const timer=nativeTimer(...args);timer.unref?.();return timer;};

function click(action,id="",heading=""){
  const target={dataset:{action,id,heading},closest:selector=>selector==="[data-action]"?target:null};
  for(const fn of listeners.click||[])fn({target});
}
function answer(optionId,checked=true){
  const target={id:"",dataset:{answer:optionId},checked,matches:selector=>selector==="input[data-answer]"};
  for(const fn of listeners.change||[])fn({target});
}
function select(id,value){
  for(const fn of listeners.change||[])fn({target:{id,value,matches:()=>false}});
}
function state(){return JSON.parse(localStorage.getItem("sa-study-state-v2")||"null");}
function currentDraft(){return state().drafts[decodeURIComponent(location.hash.split("/").at(-1))].v;}
const markup=()=>get("#app").innerHTML;
await import("../js/app.js");
assert.match(markup(),/Software Architecture/);
location.hash="#/library";
assert.match(markup(),/Introduction, Architectural Thinking &amp; Modularity/);
location.hash="#/chapter/lecture-1-notes";
assert.match(markup(),/Что вообще такое Software Architecture/);
assert.match(markup(),/class="reading-time"/);
assert.match(markup(),/30 мин/);
assert.match(markup(),/Оглавление/);
click("read","lecture-1-notes");assert.equal(state().readChapters["lecture-1-notes"].v,true);

click("start-deck","chapter:lecture-1-notes");
assert.match(location.hash,/#\/cards\//);assert.match(markup(),/Показать ответ/);
const card=currentDraft().order[0];
assert.match(markup(),/Queue/);
click("card-flip");assert.match(markup(),/Один заказ/);
click("card-rate","3");assert.equal(state().ratings[card].v,3);
location.hash="#/flashcards";assert.match(markup(),/На повторение/);

click("start-quiz","lecture-1-notes");
const quizId=currentDraft().id,count=currentDraft().order.length;
for(let i=0;i<count;i++){
  const d=currentDraft(),q=qmap[d.order[d.index]];
  q.options.filter(o=>o.correct).forEach(o=>answer(o.id));
  assert.match(markup(),/Правильный ответ/);
  if(i<count-1)click("question-next",d.id);
}
click("question-submit",quizId);
assert.equal(state().quizPass["lecture-1-notes"].v,true);
assert.equal(state().attempts[quizId].v.score.correct,count);
assert.equal(state().drafts[quizId].v,null);
assert.match(markup(),/Квиз пройден/);

location.hash="#/exam";
assert.match(markup(),/Сразу после выбора/);
assert.match(markup(),/После сдачи экзамена/);
// Ensure the original blind exam is still available.
select("exam-feedback","deferred");
click("start-exam","final");
assert.equal(currentDraft().feedbackMode,"deferred");
const examId=currentDraft().id,examCount=currentDraft().order.length,originalOrder=[...currentDraft().order];
location.hash="#/dashboard";click("resume",examId);assert.deepEqual(currentDraft().order,originalOrder);
for(let i=0;i<examCount;i++){
  const d=currentDraft(),q=qmap[d.order[d.index]];
  if(i===0)answer(q.options.find(o=>!o.correct).id);
  else q.options.filter(o=>o.correct).forEach(o=>answer(o.id));
  assert.doesNotMatch(markup(),/answer-explanation/);
  if(i<examCount-1)click("question-next",d.id);
}
click("question-submit",examId);
const attempt=state().attempts[examId].v;
assert.equal(attempt.score.correct,examCount-1);
assert.match(markup(),/answer-explanation/);
assert.match(markup(),/Разбор вопросов/);
location.hash="#/exam";assert.match(markup(),/История попыток/);assert.match(markup(),/Разобрать/);
location.hash="#/practice";assert.match(markup(),/Работа над ошибками/);
click("start-practice","errors:all");
const practice=currentDraft(),wrong=qmap[practice.order[0]];
const incorrectOption=wrong.options.find(o=>!o.correct);
const correctOptions=wrong.options.filter(o=>o.correct);
answer(incorrectOption.id);
assert.match(markup(),/data-result="incorrect"/);
assert.match(markup(),/Есть неверный вариант/);
assert.equal((markup().match(/answer-explanation/g)||[]).length,1);
answer(incorrectOption.id,false);
assert.doesNotMatch(markup(),/data-result="incorrect"/);
answer(correctOptions[0].id);
assert.match(markup(),/data-result="correct"/);
if(correctOptions.length>1)assert.match(markup(),/выбраны не все правильные варианты/);
correctOptions.slice(1).forEach(o=>answer(o.id));
assert.match(markup(),/Правильный ответ/);
assert.match(markup(),/Завершить тест/);
click("bookmark",wrong.id);assert.equal(state().bookmarks[wrong.id].v,true);
click("question-submit",practice.id);
assert.equal(state().questionResults[wrong.id].v.correct,true);
assert.equal(state().attempts[practice.id].v.score.correct,1);
assert.equal(state().attempts[practice.id].v.kind,"practice");
assert.match(location.hash,/#\/result\//);
assert.match(markup(),/1 \/ 1 баллов/);
assert.match(markup(),/К практике/);
location.hash="#/practice";
assert.match(markup(),/История попыток/);
assert.match(markup(),/Разобрать/);

// Instant exam mode preserves multi-answer feedback and produces normal statistics.
location.hash="#/exam";
select("exam-feedback","instant");
click("start-exam","final");
const live=currentDraft(),liveQuestion=qmap[live.order[0]],liveCorrect=liveQuestion.options.filter(o=>o.correct);
assert.equal(live.feedbackMode,"instant");
assert.doesNotMatch(markup(),/answer-explanation/);
answer(liveCorrect[0].id);
assert.match(markup(),/выбраны не все правильные варианты/);
assert.equal((markup().match(/answer-explanation/g)||[]).length,1);
liveCorrect.slice(1).forEach(o=>answer(o.id));
assert.match(markup(),/Правильный ответ/);
click("question-next",live.id);
answer(qmap[live.order[1]].options.find(o=>!o.correct).id);
assert.match(markup(),/Есть неверный вариант/);
click("question-submit",live.id);
assert.equal(state().attempts[live.id].v.score.correct,1);
assert.equal(state().attempts[live.id].v.score.answered,2);
assert.equal(state().attempts[live.id].v.score.total,20);
assert.match(markup(),/1 \/ 20 баллов/);
assert.match(markup(),/Ошибок: 1 · Пропущено: 18/);
location.hash="#/materials";assert.match(markup(),/Руководство по SA Study/);
for(const fn of listeners.keydown||[])fn({metaKey:true,ctrlKey:false,key:"k",preventDefault(){}});
assert.match(get("#modal-root").innerHTML,/Поиск по курсу/);
for(const fn of listeners.input||[])fn({target:{id:"global-search",value:"quality"}});
assert.match(get("#search-results").innerHTML,/Architecture Characteristics/);
click("search-chapter","lecture-2-notes");assert.match(location.hash,/#\/chapter\/lecture-2-notes/);
console.log("Application route/action smoke tests passed (stub DOM).");


// Multiple subjects retain original route IDs, separate drafts and separate history.
location.hash="#/aa/dashboard";
assert.match(markup(),/Analysis of Algorithms/);
assert.match(markup(),/0 \/ 466/);
assert.doesNotMatch(markup(),/Software Architecture/);
location.hash="#/aa/library";
for(const lecture of aaLectures)assert.match(markup(),new RegExp(lecture.chapters[0].id));
location.hash="#/aa/chapter/aa-lecture-1-notes";
assert.match(markup(),/What is Algorithm Analysis/);
assert.match(markup(),/20 минут/);
click("read","aa-lecture-1-notes");
assert.equal(state().readChapters["aa-lecture-1-notes"].v,true);
assert.equal(state().readChapters["lecture-1-notes"].v,true);
location.hash="#/flashcards";click("start-deck","all");
const saDeck=currentDraft();
assert.equal(saDeck.subject,"sa");
assert.equal(saDeck.order.length,201);
location.hash="#/aa/flashcards";click("start-deck","all");
const aaDeck=currentDraft();
assert.equal(aaDeck.subject,"aa");
assert.equal(aaDeck.order.length,466);
assert.notEqual(aaDeck.id,saDeck.id);
assert.ok(aaDeck.order.every(id=>id.startsWith("aa-")));
location.hash="#/flashcards";click("start-deck","all");
assert.equal(currentDraft().id,saDeck.id);
location.hash="#/aa/flashcards";click("start-deck","all");
assert.equal(currentDraft().id,aaDeck.id);
location.hash="#/aa/exam";
assert.match(markup(),/Final · Fall 2025/);
assert.match(markup(),/Mock Final/);
for(const [mode,source,count] of [["midterm","Midterm",20],["final2025","Final2025",40],["version0","Version0",20],["mock","MockFinal",40]]){
  location.hash="#/aa/exam";
  click("start-exam",mode);
  const draft=currentDraft(),pool=aaQuestions.filter(q=>q.source===source);
  assert.equal(draft.subject,"aa");
  assert.equal(draft.order.length,count);
  assert.deepEqual(draft.order,pool.map(q=>q.id));
  assert.deepEqual(draft.optionOrders[draft.order[0]],pool[0].options.map(o=>o.id));
}
const mock=currentDraft();
const first=aaQuestions.find(q=>q.id===mock.order[0]);
first.options.filter(o=>o.correct).forEach(o=>answer(o.id));
assert.match(markup(),/Правильный ответ/);
click("question-submit",mock.id);
assert.match(location.hash,/#\/aa\/result\//);
assert.equal(state().attempts[mock.id].v.score.correct,1);
assert.equal(state().attempts[mock.id].v.score.total,40);
assert.match(markup(),/1 \/ 40 баллов/);
location.hash="#/exam";
assert.doesNotMatch(markup(),/Mock Final|Final · Fall 2025/);
location.hash="#/aa/exam";
assert.match(markup(),/1 \/ 40/);
location.hash="#/aa/library";click("start-quiz","aa-lecture-1-notes");
const aaQuiz=currentDraft();
assert.equal(aaQuiz.order.length,10);
assert.ok(aaQuiz.order.every(id=>aaQuestions.find(q=>q.id===id).source==="Practice"));
console.log("Subject switching, original exam order, independent progress and AA scoring passed.");

// Lecture 9 uses the standard chapter, card and quiz flows, including progress.
const bookChapter="aa-lecture-9-notes";
location.hash="#/aa/chapter/aa-lecture-8-notes";
assert.match(markup(),/aa-lecture-9-notes/);
location.hash="#/aa/chapter/"+bookChapter;
assert.match(markup(),/Book Supplement/);
assert.match(markup(),/Floyd–Warshall/);
assert.match(markup(),/12–15 минут/);
click("read",bookChapter);
assert.equal(state().readChapters[bookChapter].v,true);
click("start-deck","chapter:"+bookChapter);
const bookDeck=currentDraft();
assert.equal(bookDeck.order.length,24);
assert.ok(bookDeck.order.every(id=>id.startsWith("aa-lecture-9-card-")));
click("card-flip");
click("card-rate","3");
assert.equal(state().ratings[bookDeck.order[0]].v,3);
location.hash="#/aa/chapter/"+bookChapter;
click("start-quiz",bookChapter);
const bookQuiz=currentDraft(),bookPool=aaQuestions.filter(q=>q.chapterId===bookChapter);
assert.equal(bookQuiz.order.length,12);
assert.deepEqual(bookQuiz.order,bookPool.map(q=>q.id));
for(const [i,q] of bookPool.entries()){
  assert.equal(q.source,"Practice");
  assert.equal(q.options.length,5);
  assert.ok(q.options.every(o=>o.explanation));
  for(const option of q.options.filter(o=>o.correct))answer(option.id);
  assert.match(markup(),/Правильный ответ/);
  if(i+1<bookPool.length)click("question-next",bookQuiz.id);
}
click("question-submit",bookQuiz.id);
assert.equal(state().quizPass[bookChapter].v,true);
assert.equal(state().attempts[bookQuiz.id].v.score.correct,12);
assert.equal(state().attempts[mock.id].v.score.correct,1);
assert.equal(state().readChapters["lecture-1-notes"].v,true);
console.log("Lecture 9, chapter cards, quiz feedback and independent progress passed.");
