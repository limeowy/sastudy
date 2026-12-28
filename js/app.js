import {lectures as saLectures,DEMO_CONTENT} from "../data/lectures.js";
import {flashcards as saFlashcards} from "../data/flashcards.js";
import {questions as saQuestions} from "../data/questions.js";
import {materials as saMaterials} from "../data/materials.js";
import {aaLectures,aaFlashcards,aaQuestions,aaMaterials} from "../data/algorithms.js?v=9";
import {escapeHTML,formatMarkdown,renderMarkdown,renderTOC,renderInline,safeURL} from "./format.js?v=8";
import {ProgressStore,FirebaseSync} from "./sync.js?v=8";
import {readFirebaseConfig,parseFirebaseConfig,saveFirebaseConfig,clearFirebaseConfig} from "./firebase-config.js";
import {getValue,getCourseStats,latestDraft,allActiveDrafts,makeCardSession,makeQuestionSession,isCorrect,scoreAttempt,shuffle,exactMatch} from "./model.js?v=8";

const E=escapeHTML;
const enc=encodeURIComponent;
const $=(query,root=document)=>root.querySelector(query);
const $$=(query,root=document)=>[...root.querySelectorAll(query)];
const store=new ProgressStore();
const sync=new FirebaseSync(store);
const getChapters=lectures=>lectures.flatMap(lecture=>lecture.chapters.map(chapter=>({...chapter,lectureId:lecture.id,lectureTitle:lecture.title})));
const subjects={
  sa:{title:"Software Architecture",short:"SA",lectures:saLectures,flashcards:saFlashcards,questions:saQuestions,materials:saMaterials,sources:["Final","Midterm","Mock"],examModes:[["final","Final · Version 0","20 оригинальных вопросов в исходном порядке."],["midterm","Midterm","20 вопросов из сохранённого варианта мидки."],["mock","Mock Exam","40 случайных тренировочных вопросов."],["mixed","Смешанная тренировка","40 случайных вопросов из всех источников."]],examSources:{final:"Final",midterm:"Midterm",mock:"Mock"}},
  aa:{title:"Analysis of Algorithms",short:"AA",lectures:aaLectures,flashcards:aaFlashcards,questions:aaQuestions,materials:aaMaterials,sources:["Practice","Midterm","Final2025","Version0","MockFinal"],examModes:[["midterm","Midterm · Fall 2026","Оригинальные вопросы мидтерма, учебный ключ."],["final2025","Final · Fall 2025","Прошлогодний экзамен в исходном порядке."],["version0","Final · Version 0","Оригинальный нулевой вариант."],["mock","Mock Final","40 вопросов из подготовленного пробного экзамена."],["mixed","Смешанная тренировка","40 случайных вопросов из всех источников."]],examSources:{midterm:"Midterm",final2025:"Final2025",version0:"Version0",mock:"MockFinal"}}
};
for(const subject of Object.values(subjects))subject.chapters=getChapters(subject.lectures);
const byId=items=>Object.fromEntries(items.map(item=>[item.id,item]));
const all=key=>Object.values(subjects).flatMap(subject=>subject[key]);
const chapterMap=byId(all("chapters")),lectureMap=byId(all("lectures")),cardMap=byId(all("flashcards")),questionMap=byId(all("questions"));
const renderedChapters={};
function renderedChapter(id){return renderedChapters[id]??=formatMarkdown(chapterMap[id].content);}
let activeSubject="sa",subject=subjects.sa;
let {lectures,chapters,flashcards,questions,materials,sources}=subject;
const sourceLabel=source=>({Final:"Final · Version 0",Midterm:"Midterm",Mock:"Тренировочные (AI)",Practice:"Вопросы лекций",Final2025:"Final · Fall 2025",Version0:"Final · Version 0",MockFinal:"Mock Final"})[source]||source||"Вопрос";
function setSubject(next){
  if(next===activeSubject)return;
  activeSubject=next;subject=subjects[next];
  ({lectures,chapters,flashcards,questions,materials,sources}=subject);
  Object.assign(ui,{librarySearch:"",libraryFilter:"all",practiceSource:"all",practiceMode:"all",materialSearch:"",search:""});
}
const itemSubject=id=>typeof id==="string"&&id.startsWith("aa-")?"aa":"sa";
const sessionSubject=d=>d?.subject||itemSubject(d?.order?.[0]);
const lastLocationKey=()=>activeSubject==="sa"?"lastLocation":"lastLocation-aa";
const app=$("#app"), main=$("#main"), html=document.documentElement;
const ui={librarySearch:"",libraryFilter:"all",practiceSource:"all",practiceMode:"all",modal:null,restoreFocus:null,search:"",materialSearch:""};
const labels={dashboard:"Обзор",library:"Библиотека",chapter:"Библиотека",flashcards:"Карточки",cards:"Карточки",practice:"Практика",quiz:"Мини-квиз",exam:"Экзамен",result:"Результаты",materials:"Материалы"};
const iconPaths={
  book:'<path d="M4 19V5a2 2 0 0 1 2-2h14v17H6a2 2 0 0 1-2-2zM4 17h16M8 7h8M8 11h6"/>',
  cards:'<rect x="5" y="4" width="16" height="13" rx="2"/><path d="M15 20H5a2 2 0 0 1-2-2V9M11 10h4"/>',
  practice:'<path d="m4 7 2 2 4-4M4 15l2 2 4-4M13 7h7M13 15h7"/>',
  exam:'<path d="M9 3h6m-6 0v3h6V3M7 5H5a2 2 0 0 0-2 2v13h18V7a2 2 0 0 0-2-2h-2M7 11h10M7 15h7"/>',
  check:'<path d="m5 12 4 4L19 6"/>',error:'<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>',
  bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  file:'<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 13h6M9 16h6"/>',
  user:'<circle cx="12" cy="8" r="3"/><path d="M5 20v-1a7 7 0 0 1 14 0v1"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  shuffle:'<path d="M4 7h3c3 0 6 10 9 10h4m-3-3 3 3-3 3M4 17h3c1 0 2-2 4-5m3-5h6m-3-3 3 3-3 3"/>'
};
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(iconPaths[name]||iconPaths.book)+'</svg>';}
function button(label,action,id="",classes="button-secondary",options={}){
  return '<button type="button" class="button '+classes+'" data-action="'+E(action)+'"'+(id?' data-id="'+E(id)+'"':'')+(options.disabled?' disabled':'')+(options.title?' title="'+E(options.title)+'"':'')+'>'+label+'</button>';
}
function link(label,href,classes="button-secondary"){return '<a class="button '+classes+'" href="'+E(href)+'">'+label+'</a>';}
function routeURL(route,id="",query="",course=activeSubject){return "#/"+(course==="aa"?"aa/":"")+route+(id?"/"+enc(id):"")+(query?"?"+query:"");}
function parseRoute(){
  const hash=location.hash.replace(/^#\/?/,""), [path,search=""]=hash.split("?",2);
  const parts=path.split("/");let course="sa";if(Object.hasOwn(subjects,parts[0]))course=parts.shift();
  let [route="dashboard",id=""]=parts;
  if(!Object.hasOwn(labels,route))route="dashboard";
  try{id=decodeURIComponent(id);}catch(_){id="";}
  if(id){
    if(route==="chapter"&&chapterMap[id])course=itemSubject(id);
    else if(route==="result"){const attempt=val("attempts",id);if(attempt)course=sessionSubject(attempt);}
    else if(["cards","practice","quiz","exam"].includes(route)){const draft=val("drafts",id);if(draft)course=sessionSubject(draft);}
  }
  return {route,id,course,params:new URLSearchParams(search)};
}
function go(route,id="",query="",course=activeSubject){
  const target=routeURL(route,id,query,course);
  if(location.hash===target){render();return;}
  location.hash=target;
}
function val(map,id,fallback=null){return getValue(store.state,map,id,fallback);}
function stateStats(){return getCourseStats(store.state,chapters,flashcards,questions);}
const pct=(n,d)=>d?Math.max(0,Math.min(100,Math.round(n/d*100))):0;
const lectureTone=lecture=>(["blue","violet","success","warning","accent"].includes(lecture.color)?lecture.color:"blue")+"-soft";
const dateLabel=time=>{const d=new Date(time);return Number.isNaN(d.getTime())?"Дата неизвестна":d.toLocaleString("ru-RU",{dateStyle:"medium",timeStyle:"short"});};
function pageHeading(title,description="",action=""){
  return '<div class="page-heading"><div><h1>'+E(title)+'</h1>'+(description?'<p class="page-description">'+E(description)+'</p>':"")+'</div>'+action+'</div>';
}
function empty(title,description="",action=""){return '<section class="card empty-state"><div class="feature-icon accent-soft">'+icon("book")+'</div><h2>'+E(title)+'</h2>'+(description?'<p>'+E(description)+'</p>':"")+action+'</section>';}
function progressBar(n,total){return '<div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct(n,total)+'"><div class="progress-fill" style="--progress:'+pct(n,total)+'%"></div></div>';}
function toast(message,type="info"){
  const node=document.createElement("div");node.className="toast "+(type==="error"?"toast-error":"");node.textContent=message;$("#toast-root").append(node);setTimeout(()=>node.remove(),4000);
}
function chapterStatus(chapter){
  if(val("quizPass",chapter.id)===true)return '<span class="status-pill success-soft">Квиз пройден</span>';
  if(val("readChapters",chapter.id)===true)return '<span class="status-pill blue-soft">Прочитано</span>';
  return '<span class="status-pill"><span class="status-dot"></span>Не начато</span>';
}
function examBankNotice(){if(activeSubject==="aa")return '<div class="demo-notice"><span>Оригинальные варианты и пробный экзамен.</span><span>Version 0 и Midterm: учебные ключи, официального ключа нет. Final 2025: ключ из сохранённой формы, спорные вопросы отмечены. Mock Final: тренировочный вариант.</span></div>';return '<div class="demo-notice"><span>Оригинальные варианты и тренировочные вопросы.</span><span>Ключ к Final Version 0 составлен по материалам курса; официального ключа нет. Midterm перенесён из предыдущего разбора. Mock — задания для подготовки.</span></div>';}
function demoNotice(){return DEMO_CONTENT?'<div class="demo-notice"><span>Демонстрационные данные</span><span>Реальные материалы курса добавим на следующих этапах.</span></div>':"";}
function renderDashboard(){
  const stats=stateStats(),last=val("settings",lastLocationKey()),drafts=allActiveDrafts(store.state).filter(d=>validDraft(d)&&!d.done&&sessionSubject(d)===activeSubject);
  const recent=drafts[0];
  let continueAction=link("Открыть библиотеку →",routeURL("library"),"button-primary");
  let continueTitle="Начни с библиотеки курса",continueText="Изучай главы в удобном темпе, а затем переходи к карточкам и вопросам.";
  if(recent){continueTitle=recent.name||"Незавершённое занятие";continueText="Продолжи там, где остановилась.";continueAction=button("Продолжить →","resume",recent.id,"button-primary");}
  else if(last?.route==="chapter"&&chapterMap[last.id]){continueTitle=chapterMap[last.id].title;continueText=chapterMap[last.id].lectureTitle;continueAction=link("Продолжить →",routeURL("chapter",last.id,last.heading?"heading="+enc(last.heading):""),"button-primary");}
  const metric=(name,value,ico,style)=>'<article class="stat-card card"><div class="stat-icon '+style+'">'+icon(ico)+'</div><div><p>'+name+'</p><strong>'+value+'</strong></div></article>';
  const mode=(title,desc,ico,style,route)=>'<a class="card mode-card" href="'+routeURL(route)+'"><span class="feature-icon '+style+'">'+icon(ico)+'</span><h3>'+title+'</h3><p>'+desc+'</p><span class="mode-link">Открыть →</span></a>';
  return pageHeading(subject.title,"Конспекты, карточки и практика в одном месте.")+demoNotice()+(store.persistenceError?'<div class="demo-notice"><span>Браузер не сохраняет прогресс.</span> Открой аккаунт, чтобы скачать резервную копию.</div>':"")+
    '<section class="dashboard-grid"><article class="card progress-card"><div class="card-header"><h2>Общий прогресс</h2><span class="status-pill"><span class="status-dot"></span>'+(stats.progress===100?"Освоено":stats.progress>0?"В процессе":"Не начато")+'</span></div><div class="progress-body"><div class="progress-ring" role="img" aria-label="Общий прогресс: '+stats.progress+'%" style="--progress:'+stats.progress+'"><div class="progress-ring-label"><strong>'+stats.progress+'<span>%</span></strong><small>освоено</small></div></div><div class="progress-details"><div class="progress-detail"><span>Прочитано глав</span><strong>'+stats.read+' / '+stats.totalChapters+'</strong></div><div class="progress-detail"><span>Выучено карточек</span><strong>'+stats.known+' / '+stats.totalCards+'</strong></div><div class="progress-detail"><span>Пройдено квизов</span><strong>'+stats.quizzes+' / '+stats.totalQuizzes+'</strong></div></div></div></article><article class="card next-card"><div class="card-header"><h2>Продолжить обучение</h2></div><div class="next-content"><div class="feature-icon accent-soft">'+icon("book")+'</div><h3>'+E(continueTitle)+'</h3><p>'+E(continueText)+'</p>'+continueAction+'</div></article></section>'+
    '<section class="metrics-grid">'+metric("Верные ответы",stats.correct,"check","success-soft")+metric("Ошибки",stats.errors,"error","warning-soft")+metric("Закладки",stats.bookmarks,"bookmark","blue-soft")+'</section>'+
    '<section class="section-block"><div class="section-header"><h2>Режимы обучения</h2></div><div class="mode-grid">'+mode("Флеш-карточки","Повторяй определения и ключевые паттерны.","cards","violet-soft","flashcards")+mode("Практика","Решай вопросы и разбирай варианты ответов.","practice","success-soft","practice")+mode("Пробный экзамен","Проверь готовность в экзаменационном режиме.","exam","blue-soft","exam")+'</div></section>';
}
function renderLibrary(){
  return pageHeading("Библиотека","Лекции, главы и их конспекты.")+demoNotice()+
    '<div class="toolbar"><label class="sr-only" for="library-search">Поиск в библиотеке</label><input class="field" id="library-search" value="'+E(ui.librarySearch)+'" placeholder="Найти лекцию, главу или термин…"><label class="sr-only" for="library-filter">Статус главы</label><select class="filter-control" id="library-filter" style="width:auto"><option value="all">Все главы</option><option value="new">Не начато</option><option value="read">Прочитано</option><option value="passed">Квиз пройден</option></select></div><div id="lecture-results" class="lecture-list">'+renderLectureResults()+'</div>';
}
function renderLectureResults(){
  const query=ui.librarySearch.trim().toLocaleLowerCase();
  const html=lectures.map(lecture=>{
    const filtered=lecture.chapters.filter(c=>{
      const status=val("quizPass",c.id)?"passed":val("readChapters",c.id)?"read":"new";
      return (ui.libraryFilter==="all"||ui.libraryFilter===status)&&(!query||(lecture.title+" "+lecture.description+" "+c.title+" "+(c.summary||"")+" "+c.content).toLocaleLowerCase().includes(query));
    });
    if(!filtered.length)return "";
    const done=lecture.chapters.filter(c=>val("readChapters",c.id)).length;
    return '<article class="card lecture-card"><div class="lecture-title"><span class="feature-icon '+lectureTone(lecture)+'">'+icon("book")+'</span><div class="grow"><p class="eyebrow">Лекция '+E(lecture.number??"")+'</p><h2>'+E(lecture.title)+'</h2><p class="muted">'+E(lecture.description||"")+'</p></div><span class="caption">'+done+' / '+lecture.chapters.length+'</span></div>'+progressBar(done,lecture.chapters.length)+'<div class="chapter-list">'+filtered.map(c=>'<a class="chapter-link" href="'+routeURL("chapter",c.id)+'"><span class="chapter-link-copy"><strong>'+E(c.title)+'</strong>'+(c.summary?'<small>'+E(c.summary)+'</small>':"")+'</span>'+chapterStatus(c)+'<span aria-hidden="true">→</span></a>').join("")+'</div></article>';
  }).join("");
  return html||empty("Ничего не найдено","Измени поиск или фильтр.");
}
function chapterTOC(chapter){
  const headings=renderedChapter(chapter.id).headings;
  return '<h2>В этой главе</h2>'+(renderTOC(headings)||'<p class="caption">Нет подзаголовков</p>')+ '<div class="divider toc-divider"></div><h2>Главы курса</h2><nav aria-label="Главы курса">'+lectures.map(lecture=>'<details class="toc-lecture"'+(lecture.id===chapter.lectureId?' open':'')+'><summary>'+E(lecture.title)+'</summary>'+lecture.chapters.map(c=>'<a href="'+routeURL("chapter",c.id)+'"'+(c.id===chapter.id?' aria-current="true"':"")+'>'+E(c.title)+'</a>').join("")+'</details>').join("")+'</nav>';
}
function chapterBody(chapter,modal=false){
  const body=renderedChapter(chapter.id).html;
  return (chapter.duration?'<div class="reading-time">'+icon("clock")+'<span>'+E(chapter.duration)+'</span></div>':"")+'<div class="prose">'+body+'</div>'+(modal?'':'<div class="chapter-actions">'+(val("readChapters",chapter.id)?'<span class="status-pill success-soft">'+icon("check")+' Прочитано</span>':button(icon("check")+" Отметить прочитанной","read",chapter.id,"button-primary"))+button("Карточки главы","start-deck","chapter:"+chapter.id,"button-secondary",{disabled:!flashcards.some(c=>c.chapterId===chapter.id)})+button("Мини-квиз","start-quiz",chapter.id,"button-secondary",{disabled:!questions.some(q=>q.chapterId===chapter.id)})+'</div>');
}
function renderChapter(id){
  const chapter=Object.hasOwn(chapterMap,id)?chapterMap[id]:null;if(!chapter)return empty("Глава не найдена","Возможно, учебный банк был обновлён.",link("В библиотеку",routeURL("library")));
  const index=chapters.findIndex(c=>c.id===id),prev=chapters[index-1],next=chapters[index+1];
  return '<div class="chapter-top"><a class="subtle-link" href="'+routeURL("library")+'">← Библиотека</a><span class="caption">'+E(chapter.lectureTitle)+'</span></div>'+pageHeading(chapter.title,chapter.summary||"",chapterStatus(chapter))+
    '<details class="toc mobile-toc"><summary>Оглавление главы и навигация</summary><div class="toc-inner">'+chapterTOC(chapter)+'</div></details><div class="reader-layout"><article class="card lecture-content">'+chapterBody(chapter)+'<div class="chapter-pagination">'+(prev?link("← "+E(prev.title),routeURL("chapter",prev.id)):"<span></span>")+(next?link(E(next.title)+" →",routeURL("chapter",next.id)):"<span></span>")+'</div></article><aside class="toc desktop-toc" aria-label="Оглавление">'+chapterTOC(chapter)+'</aside></div>';
}
const kindLabels={all:"Все карточки",new:"Новые",review:"На повторение",known:"Знаю"};
function ratingMatches(id,filter){
  const r=val("ratings",id,0);
  return filter==="all"||(filter==="new"&&!r)||(filter==="review"&&(r===1||r===2))||(filter==="known"&&r===3);
}
function deckPool(context){
  if(context.startsWith("chapter:"))return flashcards.filter(c=>c.chapterId===context.slice(8));
  if(context.startsWith("lecture:"))return flashcards.filter(c=>chapterMap[c.chapterId]?.lectureId===context.slice(8));
  if(context.startsWith("card:"))return flashcards.filter(c=>c.id===context.slice(5));
  return flashcards.filter(c=>ratingMatches(c.id,context));
}
function deckName(context){
  if(context.startsWith("chapter:"))return chapterMap[context.slice(8)]?.title||"Карточки главы";
  if(context.startsWith("lecture:"))return lectureMap[context.slice(8)]?.title||"Карточки лекции";
  if(context.startsWith("card:"))return "Карточка";
  return kindLabels[context]||"Карточки";
}
function renderFlashcards(){
  const count=key=>deckPool(key).length;
  const filters=[["all","Все карточки"],["new","Новые"],["review","На повторение"],["known","Выученные"]];
  const deckRows=lectures.map(l=>{
    const pool=deckPool("lecture:"+l.id),known=pool.filter(c=>val("ratings",c.id)===3).length;
    return '<article class="card deck-list-item"><span class="deck-number">L'+E(l.number)+'</span><div class="deck-list-body"><h2>'+E(l.title)+'</h2><div class="deck-list-progress"><span class="caption">'+known+' / '+pool.length+' выучено</span>'+progressBar(known,pool.length)+'</div></div>'+button("Открыть →","start-deck","lecture:"+l.id,"button-primary",{disabled:!pool.length})+'</article>';
  }).join("");
  return pageHeading("Флеш-карточки","Оригинальные карточки из подготовки к экзамену.")+
    '<div class="deck-quick-filters">'+filters.map(([key,title])=>button(E(title)+' <span class="deck-count">'+count(key)+'</span>',"start-deck",key,"button-secondary",{disabled:!count(key)})).join("")+'</div>'+
    '<section class="section-block"><div class="section-header"><h2>По лекциям</h2></div><div class="lecture-list">'+deckRows+'</div></section>';
}
function validDraft(d){
  if(!d||typeof d!=="object"||!["cards","quiz","practice","exam"].includes(d.kind)||!Array.isArray(d.order)||typeof d.id!=="string")return false;
  const map=d.kind==="cards"?cardMap:questionMap;
  return d.order.length>0&&d.order.every(id=>typeof id==="string"&&Object.hasOwn(map,id))&&Number.isInteger(d.index)&&d.index>=0&&d.index<d.order.length&&typeof d.context==="string"&&(d.kind==="cards"||(d.answers&&typeof d.answers==="object"&&!Array.isArray(d.answers)&&d.optionOrders&&typeof d.optionOrders==="object"&&d.order.every(id=>Array.isArray(d.optionOrders[id])&&(!d.answers[id]||Array.isArray(d.answers[id].selected)))));
}
function saveDraft(d){store.set("drafts",d.id,d);}
function getDraft(id){const d=val("drafts",id);return validDraft(d)?d:null;}
function resumeDraft(d){if(!validDraft(d)){toast("Занятие недоступно: учебный банк изменился.","error");return;}go(d.kind==="cards"?"cards":d.kind,d.id,"",sessionSubject(d));}
function startDeck(context,force=false){
  const old=latestDraft(store.state,"cards",context,activeSubject);
  if(!force&&validDraft(old)){resumeDraft(old);return;}
  const pool=deckPool(context);
  if(!pool.length){toast("В этой колоде пока нет карточек.");return;}
  const d=makeCardSession(context,pool,{name:deckName(context),subject:activeSubject});
  if(old&&force)store.batch([["drafts",old.id,null],["drafts",d.id,d]]);else saveDraft(d);
  resumeDraft(d);
}
function visibleCards(d){return d.order.filter(id=>ratingMatches(id,d.filter||"all"));}
function currentCard(d){const visible=visibleCards(d),id=d.order[d.index];return visible.includes(id)?id:visible.find(key=>d.order.indexOf(key)>d.index)||visible[0]||null;}
function renderCardSession(id){
  const d=getDraft(id);
  if(!d||d.kind!=="cards")return empty("Колода не найдена","Открой новую колоду.",link("К карточкам",routeURL("flashcards")));
  const visible=visibleCards(d),current=currentCard(d),card=cardMap[current],position=visible.indexOf(current);
  const known=d.order.filter(key=>val("ratings",key)===3).length;
  const filter='<div class="segmented card-session-filter" aria-label="Фильтр карточек">'+Object.entries(kindLabels).map(([key,label])=>'<button type="button" data-action="card-filter" data-id="'+key+'" aria-pressed="'+String((d.filter||"all")===key)+'">'+(key==="all"?"Все":label)+'</button>').join("")+'</div>';
  let content;
  if(d.done||!card)content=empty(d.done?"Колода завершена":"Нет карточек с этим статусом",known+" из "+d.order.length+" карточек выучено.",'<div class="toolbar center">'+button("Начать заново","card-restart",id,"button-primary")+link("К колодам",routeURL("flashcards"))+'</div>');
  else {
    const chapter=chapterMap[card.chapterId],status=val("ratings",card.id,0);
    const plainAnswer=card.answer??[card.short,card.detail,card.example,card.exam].filter(Boolean).join("\n\n");
    const side=d.flipped?"Ответ":"Термин / вопрос";
    const text=d.flipped?plainAnswer:card.question;
    const face='<button type="button" class="card-face'+(d.flipped?' is-answer':'')+'" id="flashcard-surface" data-action="card-flip" data-id="'+E(id)+'" aria-label="'+(d.flipped?'Вернуться к вопросу':'Показать ответ')+'"><span class="card-face-label">'+side+' · '+(position+1)+' из '+visible.length+'</span><span class="card-face-text">'+E(text)+'</span><span class="card-face-hint">Нажми, чтобы перевернуть</span></button>';
    const nav='<div class="card-session-nav">'+button("←","card-prev",id,"button-secondary card-arrow",{disabled:position===0,title:"Предыдущая карточка"})+button(icon("check")+' '+(status===3?"Выучено":"Отметить как выученное"),"card-rate","3",status===3?"button-secondary":"button-primary",{disabled:!d.flipped,title:"Переверни карточку, чтобы отметить ответ"})+button("→","card-next",id,"button-secondary card-arrow",{disabled:position===visible.length-1,title:"Следующая карточка"})+'</div>';
    const ratings='<div class="card-secondary-actions">'+button("Ещё учу · 1","card-rate","1","button-quiet",{disabled:!d.flipped})+button("Повторить · 2","card-rate","2","button-quiet",{disabled:!d.flipped})+(chapter?button("Конспект","notes",card.chapterId,"button-quiet"):"")+'</div>';
    content='<article class="card study-deck"><div class="study-deck-header"><strong>Прогресс</strong><span class="caption">'+known+' / '+d.order.length+' выучено</span></div>'+progressBar(known,d.order.length)+face+nav+ratings+'<div class="study-deck-footer">'+button(icon("shuffle")+" Перемешать","card-shuffle",id,"button-quiet")+button("Сбросить","card-reset",id,"button-quiet")+'</div></article>';
  }
  return '<section class="card-study-page"><a class="subtle-link" href="'+routeURL("flashcards")+'">← Все колоды</a>'+pageHeading(d.name||"Флеш-карточки")+filter+content+'<p class="caption center-text desktop-hint">Пробел — перевернуть · ← / → — листать · 1 / 2 / 3 — оценить</p></section>';
}
function updateCard(action,id){
  const d=getDraft(parseRoute().id);if(!d||d.kind!=="cards")return;
  const ids=visibleCards(d),current=currentCard(d),position=ids.indexOf(current);
  let next={...d};
  if(action==="card-flip")next.flipped=!next.flipped;
  if(action==="card-hint")next.hint=!next.hint;
  if(action==="card-filter"){next.filter=id;next.done=false;next.flipped=false;next.hint=false;const first=visibleCards(next)[0];next.index=first?next.order.indexOf(first):0;}
  if(action==="card-prev"||action==="card-next"){
    const target=ids[position+(action==="card-next"?1:-1)];
    if(!target)return;next.index=d.order.indexOf(target);next.done=false;next.flipped=false;next.hint=false;
  }
  if(action==="card-shuffle"){next.order=shuffle(d.order);next.index=0;next.done=false;next.flipped=false;next.hint=false;}
  if(action==="card-restart"){next.index=0;next.done=false;next.flipped=false;next.hint=false;}
  if(action==="card-reset"){
    if(!confirm("Сбросить оценки всех карточек этой колоды? Это повлияет на прогресс."))return;
    next.index=0;next.filter="all";next.done=false;next.flipped=false;next.hint=false;
    store.batch([...d.order.map(key=>["ratings",key,0]),["drafts",d.id,next]]);render();return;
  }
  if(action==="card-rate"){
    const rating=Number(id);if(!current||!d.flipped||![1,2,3].includes(rating))return;
    const target=ids[position+1];next.index=target?d.order.indexOf(target):d.index;next.done=!target;next.flipped=false;next.hint=false;
    store.batch([["ratings",current,rating],["drafts",d.id,next]]);render();return;
  }
  saveDraft(next);render();
}
function practicePool(mode,source){
  return questions.filter(q=>(source==="all"||q.source===source)&&(mode==="all"||(mode==="errors"&&val("questionResults",q.id)?.correct===false)||(mode==="bookmarks"&&val("bookmarks",q.id)===true)));
}
function attemptHistory(kind){
  const history=Object.values(store.state.attempts).map(r=>r.v).filter(a=>validAttempt(a)&&a.kind===kind&&sessionSubject(a)===activeSubject).sort((a,b)=>b.submittedAt-a.submittedAt);
  return '<section class="section-block"><div class="section-header"><h2>История попыток</h2></div>'+(history.length?'<div class="lecture-list">'+history.map(a=>'<article class="card row-card"><div><h3>'+E(a.name||"Тест")+'</h3><p class="caption">'+E(dateLabel(a.submittedAt))+'</p></div><div class="row-end"><strong class="score-number">'+E(a.score.correct)+' / '+E(a.score.total)+'</strong>'+link("Разобрать",routeURL("result",a.id),"button-secondary button-sm")+'</div></article>').join("")+'</div>':empty("Пока нет завершённых тестов","Результаты и разбор появятся здесь после первой попытки."))+'</section>';
}
function renderPractice(){
  const modes=[["all","Все вопросы","Случайная последовательность для закрепления знаний.","practice","accent-soft"],["errors","Работа над ошибками","Повтори вопросы, где последний ответ был неверным.","error","warning-soft"],["bookmarks","Закладки","Сохрани сложные вопросы и возвращайся к ним.","bookmark","blue-soft"]];
  return pageHeading("Практика","Выбирай ответы и сразу получай обратную связь.")+
    '<div class="toolbar"><label for="practice-source" class="caption">Источник</label><select id="practice-source" class="filter-control" style="width:auto"><option value="all">Все источники</option>'+sources.map(source=>'<option value="'+source+'"'+(source===ui.practiceSource?' selected':'')+'>'+E(sourceLabel(source))+'</option>').join("")+'</select></div><div class="deck-grid" id="practice-modes">'+renderPracticeModes(modes)+'</div>'+
    '<section class="section-block"><div class="section-header"><h2>По главам</h2></div><div class="lecture-list">'+chapters.map(c=>'<article class="card row-card"><div><h3>'+E(c.title)+'</h3><p class="caption">'+questions.filter(q=>q.chapterId===c.id&&(activeSubject==="sa"||q.source==="Practice")).length+' вопросов</p></div>'+button("Мини-квиз","start-quiz",c.id,"button-secondary",{disabled:!questions.some(q=>q.chapterId===c.id)})+'</article>').join("")+'</div></section>'+attemptHistory("practice");
}
function renderPracticeModes(modes=[["all","Все вопросы","Случайная последовательность для закрепления знаний.","practice","accent-soft"],["errors","Работа над ошибками","Повтори вопросы, где последний ответ был неверным.","error","warning-soft"],["bookmarks","Закладки","Сохрани сложные вопросы и возвращайся к ним.","bookmark","blue-soft"]]){
  return modes.map(([key,title,desc,ico,style])=>{
    const n=practicePool(key,ui.practiceSource).length,context=key+":"+ui.practiceSource,old=latestDraft(store.state,"practice",context,activeSubject);
    return '<article class="card deck-card"><span class="feature-icon '+style+'">'+icon(ico)+'</span><h2>'+title+'</h2><p class="muted">'+desc+'</p><div class="deck-footer"><span class="caption">'+n+' вопросов</span>'+button(validDraft(old)?"Продолжить →":"Начать →","start-practice",context,"button-primary",{disabled:!n&&!validDraft(old)})+'</div></article>';
  }).join("");
}
function examPool(mode){return mode==="mixed"?questions:questions.filter(q=>q.source===subject.examSources[mode]);}
function examLimit(mode){return mode==="mixed"||(activeSubject==="sa"&&mode==="mock")?40:Infinity;}
function renderExam(){
  const modes=subject.examModes;
  const mode=val("settings","examFeedbackMode","instant")==="deferred"?"deferred":"instant";
  return pageHeading("Пробный экзамен","Один балл за точное совпадение всех правильных вариантов.")+examBankNotice()+
    '<div class="toolbar"><label for="exam-feedback" class="caption">Проверка новых попыток</label><select id="exam-feedback" class="filter-control" style="width:auto"><option value="instant"'+(mode==="instant"?' selected':'')+'>Сразу после выбора</option><option value="deferred"'+(mode==="deferred"?' selected':'')+'>После сдачи экзамена</option></select></div>'+
    '<div class="deck-grid">'+modes.map(([key,title,desc])=>{
      const n=Math.min(examLimit(key),examPool(key).length),old=latestDraft(store.state,"exam",key,activeSubject),has=validDraft(old);
      return '<article class="card deck-card"><span class="feature-icon blue-soft">'+icon("exam")+'</span><h2>'+title+'</h2><p class="muted">'+desc+'</p><div class="deck-footer"><span class="caption">'+n+' вопросов</span>'+button(has?"Продолжить →":"Начать →","start-exam",key,"button-primary",{disabled:!n&&!has})+'</div>'+(has?button("Новая попытка","new-exam",key,"button-secondary button-sm"):"")+'</article>';
    }).join("")+'</div>'+attemptHistory("exam");
}
function startQuestion(kind,context,force=false){
  const old=latestDraft(store.state,kind,context,activeSubject);
  if(!force&&validDraft(old)){resumeDraft(old);return;}
  let pool=[],name="",limit=Infinity;
  if(kind==="quiz"){pool=questions.filter(q=>q.chapterId===context&&(activeSubject==="sa"||q.source==="Practice"));name="Мини-квиз · "+(chapterMap[context]?.title||"Глава");}
  if(kind==="practice"){
    if(context.startsWith("question:")){pool=questions.filter(q=>q.id===context.slice(9));name="Разбор вопроса";}
    else {const [mode,source]=context.split(":");pool=practicePool(mode,source);name=({all:"Все вопросы",errors:"Работа над ошибками",bookmarks:"Закладки"})[mode]||"Практика";}
  }
  if(kind==="exam"){pool=examPool(context);name=subject.examModes.find(mode=>mode[0]===context)?.[1]||"Экзамен";limit=examLimit(context);}
  if(!pool.length){toast("В этом режиме пока нет вопросов.");return;}
  const d=makeQuestionSession(kind,context,pool,{name,limit,subject:activeSubject,preserveOrder:activeSubject==="aa"?(kind==="quiz"||kind==="exam"&&context!=="mixed"):kind==="exam"&&(context==="final"||context==="midterm"),preserveOptionOrder:activeSubject==="aa"||kind==="exam"&&(context==="final"||context==="midterm"),feedbackMode:kind==="exam"&&val("settings","examFeedbackMode","instant")==="deferred"?"deferred":"instant"});
  if(old&&force)store.batch([["drafts",old.id,null],["drafts",d.id,d]]);else saveDraft(d);
  resumeDraft(d);
}
// Legacy drafts receive the new default without losing answers. Explicitly deferred exams remain blind.
function hasInstantFeedback(d){return d.feedbackMode!=="deferred";}
function questionOptions(q,order,selected,feedback=false,correctIds=null,instant=false){
  const ids=Array.isArray(order)?order.filter(id=>q.options.some(o=>o.id===id)):[];
  for(const o of q.options)if(!ids.includes(o.id))ids.push(o.id);
  const selectedSet=new Set(Array.isArray(selected)?selected:[]);
  return ids.map((id,index)=>{
    const o=q.options.find(opt=>opt.id===id),checked=selectedSet.has(id),correct=Array.isArray(correctIds)?correctIds.includes(id):o.correct;
    const reveal=feedback||(instant&&checked);
    const outcome=reveal?(correct?"correct":checked?"incorrect":"neutral"):"";
    return '<label class="answer-option"'+(outcome?' data-result="'+outcome+'"':"")+'><input type="checkbox" data-answer="'+E(id)+'" '+(checked?"checked ":"")+(feedback?"disabled":"")+'><div class="answer-copy"><div class="answer-line"><span class="answer-letter">'+String.fromCharCode(65+index)+'.</span><span>'+renderInline(o.text)+'</span>'+(instant&&checked&&!feedback?'<span class="answer-indicator '+(correct?"text-success":"text-danger")+'" aria-hidden="true">'+(correct?"✓":"×")+'</span>':"")+'</div>'+(reveal?'<div class="answer-explanation"><strong class="'+(correct?"text-success":"text-danger")+'">'+(correct?"Верно":"Неверно")+'</strong> · '+renderInline(o.explanation||(q.explanation?"Смотри общий разбор вопроса.":"Объяснение отсутствует."))+'</div>':"")+'</div></label>';
  }).join("");
}
function instantStatus(q,selected){
  if(!selected.length)return '<div class="instant-feedback" role="status" aria-live="polite"></div>';
  const correct=isCorrect(q,selected),wrong=selected.some(id=>!q.options.some(o=>o.id===id&&o.correct));
  const title=correct?"Правильный ответ":wrong?"Есть неверный вариант":"Верно, но выбраны не все правильные варианты";
  return '<div class="instant-feedback '+(correct?"instant-correct":wrong?"instant-incorrect":"instant-partial")+'" role="status" aria-live="polite"><strong>'+title+'</strong>'+(correct?'<div class="prose">'+renderMarkdown(q.explanation||"")+refsHtml(q)+'</div>':"")+'</div>';
}

function refsHtml(q){return (q.refs||[]).map(ref=>{const href=safeURL(ref.url||"");return href?'<a class="source-badge" target="_blank" rel="noopener noreferrer" href="'+E(href)+'">'+E(ref.label||"Источник")+'</a>':"";}).join(" ");}
function questionPrompt(q){
  return q.questionMarkdown?'<div class="prose question-prompt">'+renderMarkdown(q.questionMarkdown)+'</div>':'<h2 class="question-title">'+renderInline(q.question)+'</h2>';
}
function questionNav(d,exam){
  return '<div class="question-nav" aria-label="Навигация по вопросам">'+d.order.map((id,i)=>{
    const answer=d.answers?.[id],answered=!!answer?.selected?.length,checked=!!answer?.checked;
    return '<button type="button" data-action="question-goto" data-id="'+i+'" '+(i===d.index?'aria-current="step" ':'')+'data-answered="'+String(answered||checked)+'" aria-label="Вопрос '+(i+1)+(answered?", отвечен":", пропущен")+'">'+(i+1)+'</button>';
  }).join("")+'</div>';
}
function bookmarkButton(id){
  const saved=val("bookmarks",id)===true;
  return '<button class="icon-button bookmark-button'+(saved?' is-bookmarked':'')+'" type="button" data-action="bookmark" data-id="'+E(id)+'" aria-label="'+(saved?"Убрать закладку":"Добавить закладку")+'" aria-pressed="'+String(saved)+'">'+icon("bookmark")+'</button>';
}
function renderQuestionSession(id,kind){
  const d=getDraft(id);if(!d||d.kind!==kind)return empty("Попытка не найдена","Начни новое занятие.",link("Назад",routeURL(kind==="quiz"?"library":kind)));
  const exam=kind==="exam",quiz=kind==="quiz",i=Math.max(0,Math.min(d.index,d.order.length-1)),qid=d.order[i],q=questionMap[qid];
  const instant=hasInstantFeedback(d);
  const answer=d.answers?.[qid]||{selected:[],checked:false},selected=Array.isArray(answer.selected)?answer.selected:[],checked=instant&&!!answer.checked,result=checked&&isCorrect(q,selected);
  const answered=d.order.filter(key=>d.answers?.[key]?.selected?.length).length;
  const feedback=checked?'<div class="callout '+(result?"callout-remember":"callout-exam")+'"><div class="callout-title">'+(result?"Правильный ответ":"Есть ошибка")+'</div><div class="callout-body prose">'+renderMarkdown(q.explanation||"")+refsHtml(q)+'</div></div>':instant?instantStatus(q,selected):'';
  const checkButton=instant&&!checked?button("Показать разбор","question-check",id,"button-secondary",{disabled:!selected.length,title:"Показать все правильные варианты и зафиксировать текущий ответ"}):"";
  const submitLabel=instant?"Завершить тест":"Сдать экзамен";
  const footer='<div class="toolbar between">'+button("← Назад","question-prev",id,"button-secondary",{disabled:i===0})+'<div class="toolbar">'+checkButton+(i<d.order.length-1?button("Далее →","question-next",id,"button-primary"):button(submitLabel,"question-submit",id,"button-primary"))+'</div></div>';
  return '<a class="subtle-link" href="'+routeURL(quiz?"library":kind)+'">← '+(quiz?"Библиотека":exam?"Экзамены":"Практика")+'</a>'+pageHeading(d.name||"Вопросы",instant?(quiz?"Проверка сразу. Для прохождения нужно не менее 2/3 правильных ответов.":"Проверка сразу после выбора. Балл считается по итоговым ответам."):"Ответы скрыты до сдачи.")+
    '<div class="question-layout"><article class="card question-card"><div class="card-header"><div><span class="caption">Вопрос '+(i+1)+' из '+d.order.length+'</span><div class="tag">'+E(sourceLabel(q.source)+(q.originalNumber?" · №"+q.originalNumber:""))+'</div></div>'+bookmarkButton(qid)+'</div>'+questionPrompt(q)+'<p class="muted question-instruction">Выбери подходящие варианты. Правильных ответов может быть несколько.</p><div class="question-options">'+questionOptions(q,d.optionOrders?.[qid],selected,checked,null,instant)+'</div>'+feedback+((checked||(instant&&isCorrect(q,selected)))?button("Открыть конспект","notes",q.chapterId,"button-secondary",{disabled:!chapterMap[q.chapterId]}):"")+'<div class="question-footer">'+footer+'</div></article><aside class="card exam-sidebar"><h3>Навигатор</h3><p class="caption">'+answered+' / '+d.order.length+' отвечено</p>'+progressBar(answered,d.order.length)+questionNav(d,exam)+button(submitLabel,"question-submit",id,"button-primary")+button("Отказаться от попытки","question-discard",id,"button-secondary button-sm")+'</aside></div>';
}
function updateQuestionAnswer(optionId,checked){
  const {id}=parseRoute(),d=getDraft(id);if(!d||d.kind==="cards")return;
  const qid=d.order[d.index],q=questionMap[qid],old=d.answers?.[qid]||{};
  if(!q||old.checked||!q.options.some(o=>o.id===optionId))return;
  const values=new Set(old.selected||[]);if(checked)values.add(optionId);else values.delete(optionId);
  const answer={selected:[...values],checked:false,t:store.nextTime()};
  saveDraft({...d,answers:{...d.answers,[qid]:answer}});
  if(hasInstantFeedback(d)){
    render();
    // Keep keyboard and touch interaction focused on the selected option.
    $('[data-answer="'+optionId+'"]')?.focus({preventScroll:true});
    return;
  }
  // Keep the current checkbox focused instead of rerendering the entire question.
  const check=$('[data-action="question-check"]');if(check)check.disabled=!values.size;
  const nav=$$("[data-action=question-goto]")[d.index];nav?.setAttribute("data-answered",String(values.size>0));nav?.setAttribute("aria-label","Вопрос "+(d.index+1)+(values.size?", отвечен":", пропущен"));
  const answered=d.order.filter(key=>key===qid?values.size:d.answers?.[key]?.selected?.length).length;
  const sidebar=$(".exam-sidebar");if(sidebar){$(".caption",sidebar).textContent=answered+" / "+d.order.length+" отвечено";const track=$(".progress-track",sidebar);track?.setAttribute("aria-valuenow",String(pct(answered,d.order.length)));$(".progress-fill",sidebar)?.style.setProperty("--progress",pct(answered,d.order.length)+"%");}
}
function resultRecord(q,selected,sessionId){return {correct:isCorrect(q,selected),selected:[...selected],sessionId,answered:!!selected.length};}
function updateQuestion(action,id){
  const d=getDraft(parseRoute().id);if(!d||d.kind==="cards")return;
  const qid=d.order[d.index],q=questionMap[qid];
  if(action==="question-goto"||action==="question-prev"||action==="question-next"){
    const target=action==="question-goto"?Number(id):d.index+(action==="question-next"?1:-1);
    if(Number.isInteger(target)&&target>=0&&target<d.order.length){
      const answer=d.answers[qid];
      if(d.kind!=="exam"&&hasInstantFeedback(d)&&answer?.selected?.length)store.batch([["drafts",d.id,{...d,index:target}],["questionResults",qid,resultRecord(q,answer.selected,d.id)]]);
      else saveDraft({...d,index:target});
      render();window.scrollTo(0,0);
    }return;
  }
  if(action==="question-check"){
    const answer=d.answers[qid];if(!hasInstantFeedback(d)||!answer?.selected?.length||answer.checked)return;
    const updated={...answer,checked:true,t:store.nextTime()};
    const records=[["drafts",d.id,{...d,answers:{...d.answers,[qid]:updated}}]];
    if(d.kind!=="exam")records.push(["questionResults",qid,resultRecord(q,updated.selected,d.id)]);
    store.batch(records);render();return;
  }
  if(action==="question-discard"){
    if(!confirm("Отказаться от незавершённой попытки? Уже проверенные ответы в практике останутся в прогрессе."))return;
    store.set("drafts",d.id,null);go(d.kind==="quiz"?"library":d.kind);return;
  }
  if(action==="question-submit")finishQuestions(d);
}
function finishQuestions(d){
  const score=scoreAttempt(d,questionMap),missing=score.total-score.answered;
  if(!confirm("Завершить "+(d.kind==="exam"?"экзамен":d.kind==="quiz"?"квиз":"тест")+"? "+(missing?"Не отвечено: "+missing+". ":"")+"Изменить ответы после завершения нельзя."))return;
  const correctKeys=Object.fromEntries(d.order.map(id=>[id,questionMap[id].options.filter(o=>o.correct).map(o=>o.id)]));
  const attempt={id:d.id,subject:sessionSubject(d),kind:d.kind,context:d.context,name:d.name,feedbackMode:hasInstantFeedback(d)?"instant":"deferred",order:d.order,optionOrders:d.optionOrders,answers:d.answers,correctKeys,score,submittedAt:Date.now()};
  const results=d.order.filter(id=>d.kind!=="practice"||d.answers[id]?.selected?.length||d.answers[id]?.checked);
  const records=[["attempts",d.id,attempt],["drafts",d.id,null],...results.map(id=>["questionResults",id,resultRecord(questionMap[id],d.answers[id]?.selected||[],d.id)])];
  if(d.kind==="quiz"&&score.passed)records.push(["quizPass",d.context,true]);
  store.batch(records);go("result",d.id);
}
function validAttempt(a){return !!(a&&["exam","quiz","practice"].includes(a.kind)&&typeof a.id==="string"&&Array.isArray(a.order)&&a.order.every(id=>typeof id==="string")&&a.score&&["correct","total","answered"].every(key=>Number.isSafeInteger(a.score[key])&&a.score[key]>=0)&&a.score.correct<=a.score.total&&a.score.answered<=a.score.total);}
function renderResult(id){
  const a=val("attempts",id);if(!validAttempt(a))return empty("Результат не найден","Открой историю экзаменов.",link("К экзаменам",routeURL("exam")));
  const score=a.score||{correct:0,total:a.order.length,answered:0,passed:false},percent=pct(score.correct,score.total),quiz=a.kind==="quiz",practice=a.kind==="practice";
  const review=a.order.map((qid,i)=>{
    const q=Object.hasOwn(questionMap,qid)?questionMap[qid]:null,selected=Array.isArray(a.answers?.[qid]?.selected)?a.answers[qid].selected:[],keys=Array.isArray(a.correctKeys?.[qid])?a.correctKeys[qid]:q?.options.filter(o=>o.correct).map(o=>o.id)||[],correct=exactMatch(selected,keys);
    if(!q)return '<article class="card"><h3>Вопрос '+(i+1)+'</h3><p class="muted">Этот вопрос отсутствует в текущей версии банка. Итоговый балл сохранён.</p></article>';
    return '<details class="card review-card"'+(!correct&&selected.length?' open':'')+'><summary><span class="review-index">'+(i+1)+'.</span><span class="review-title">'+renderInline(q.question)+'</span><span class="status-pill '+(correct?"success-soft":"danger-soft")+'">'+(correct?"Верно":selected.length?"Ошибка":"Пропущено")+'</span></summary><div class="review-body">'+(q.questionMarkdown?questionPrompt(q):"")+questionOptions(q,a.optionOrders?.[qid],selected,true,keys)+'<div class="prose">'+renderMarkdown(q.explanation||"")+refsHtml(q)+'</div><div class="toolbar">'+button("Открыть конспект","notes",q.chapterId,"button-secondary",{disabled:!chapterMap[q.chapterId]})+bookmarkButton(qid)+'</div></div></details>';
  }).join("");
  return pageHeading(a.name||"Результаты","Разбор сданной попытки.")+'<article class="card result-summary"><div class="progress-ring" style="--progress:'+percent+'"><div class="progress-ring-label"><strong>'+percent+'<span>%</span></strong><small>результат</small></div></div><div class="grow"><h2>'+score.correct+' / '+score.total+' баллов</h2><p class="muted">'+(quiz?(score.passed?"Квиз пройден":"Квиз пока не пройден")+" · ":"")+E(dateLabel(a.submittedAt))+'</p><p class="caption">Отвечено: '+score.answered+' · Ошибок: '+Math.max(0,score.answered-score.correct)+' · Пропущено: '+(score.total-score.answered)+'</p></div>'+link(quiz?"К главе":practice?"К практике":"К экзаменам",quiz?routeURL("chapter",a.context):routeURL(practice?"practice":"exam"))+'</article><section class="section-block"><div class="section-header"><h2>Разбор вопросов</h2></div><div class="lecture-list">'+review+'</div></section>';
}
function renderMaterials(){
  return pageHeading("Материалы","Лекции, книги, силлабус и полезные ссылки.")+demoNotice()+'<div class="toolbar"><label for="material-search" class="sr-only">Поиск материалов</label><input id="material-search" class="field" placeholder="Найти материал…" value="'+E(ui.materialSearch)+'"></div><div id="material-results">'+renderMaterialResults()+'</div>';
}
function renderMaterialResults(){
  const query=ui.materialSearch.trim().toLocaleLowerCase();
  const filtered=materials.filter(item=>!query||(item.title+" "+item.category+" "+(item.description||"")).toLocaleLowerCase().includes(query));
  const groups=[...new Set(filtered.map(item=>item.category||"Другие материалы"))];
  return groups.map(category=>'<section class="section-block material-section"><div class="section-header"><h2>'+E(category)+'</h2></div><div class="lecture-list">'+filtered.filter(item=>(item.category||"Другие материалы")===category).map(item=>{
    const url=safeURL(item.url||"");
    return '<article class="card row-card material-row"><span class="feature-icon blue-soft">'+icon("file")+'</span><div class="grow"><h3>'+E(item.title)+'</h3><p class="caption">'+E([item.type,item.pages?item.pages+" стр.":null,item.description].filter(Boolean).join(" · "))+'</p></div>'+(url?'<a class="button button-secondary button-sm" href="'+E(url)+'" target="_blank" rel="noopener noreferrer">Открыть ↗</a>':'<span class="status-pill">Нет файла</span>')+'</article>';
  }).join("")+'</div></section>').join("")||empty("Материалы не найдены","Попробуй другое название.");
}
function render(){
  const {route,id,params,course}=parseRoute();
  setSubject(course);
  const active=({chapter:"library",cards:"flashcards",quiz:"library",result:val("attempts",id)?.kind==="quiz"?"library":val("attempts",id)?.kind==="practice"?"practice":"exam"})[route]||route;
  $("#breadcrumb").textContent=subject.title+" / "+(labels[route]||"Обзор");
  $("#course-icon").textContent=subject.short;$("#course-title").textContent=subject.title;
  $(".brand").setAttribute("href",routeURL("dashboard"));
  $$("[data-subject]").forEach(link=>{if(link.dataset.subject===activeSubject)link.setAttribute("aria-current","true");else link.removeAttribute("aria-current");});
  $$("[data-route]").forEach(link=>{link.setAttribute("href",routeURL(link.dataset.route));if(link.dataset.route===active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current");});
  document.title=(labels[route]||"Обзор")+" — "+subject.title+" | SA Study";
  let body="";
  if(route==="dashboard")body=renderDashboard();
  if(route==="library")body=renderLibrary();
  if(route==="chapter")body=renderChapter(id);
  if(route==="flashcards")body=renderFlashcards();
  if(route==="cards")body=renderCardSession(id);
  if(route==="practice")body=id?renderQuestionSession(id,"practice"):renderPractice();
  if(route==="quiz")body=renderQuestionSession(id,"quiz");
  if(route==="exam")body=id?renderQuestionSession(id,"exam"):renderExam();
  if(route==="result")body=renderResult(id);
  if(route==="materials")body=renderMaterials();
  app.innerHTML=body||renderDashboard();
  if($("#library-filter"))$("#library-filter").value=ui.libraryFilter;
  if($("#practice-source"))$("#practice-source").value=ui.practiceSource;
  if(route==="chapter"&&params.has("heading"))requestAnimationFrame(()=>document.getElementById(params.get("heading"))?.scrollIntoView({block:"start"}));
  updateAccountChip();
}
function openModal(title,body,{kind="generic",wide=false}={}){
  if(!ui.modal)ui.restoreFocus=document.activeElement;
  ui.modal=kind;
  $("#modal-root").innerHTML='<div class="modal-backdrop" data-action="modal-backdrop"><section class="modal '+(wide?"modal-wide":"")+'" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1"><div class="modal-header"><h2 id="modal-title">'+E(title)+'</h2><button type="button" class="icon-button" data-action="close-modal" aria-label="Закрыть">'+icon("close")+'</button></div>'+body+'</section></div>';
  $(".app-shell").inert=true;document.body.classList.add("modal-open");
  requestAnimationFrame(()=>{const target=kind==="search"?$("#global-search"):$(".modal");target?.focus();});
}
function closeModal(){
  if(!ui.modal)return;
  $("#modal-root").innerHTML="";ui.modal=null;$(".app-shell").inert=false;document.body.classList.remove("modal-open");
  if(ui.restoreFocus?.isConnected)ui.restoreFocus.focus();ui.restoreFocus=null;
}
function notesModal(id){
  const c=Object.hasOwn(chapterMap,id)?chapterMap[id]:null;if(!c){toast("Конспект пока не добавлен.");return;}
  openModal(c.title,'<div class="caption modal-subtitle">'+E(c.lectureTitle)+'</div>'+chapterBody(c,true),{kind:"notes",wide:true});
}
function searchEntries(){
  const list=[];
  for(const l of lectures)list.push({type:"Лекция",title:l.title,detail:l.description||"",text:l.title+" "+l.description,action:"search-lecture",id:l.id});
  for(const c of chapters){list.push({type:"Глава",title:c.title,detail:c.lectureTitle,text:c.title+" "+c.content,action:"search-chapter",id:c.id});for(const h of renderedChapter(c.id).headings)if(h.level>=2)list.push({type:"Термин / раздел",title:h.title,detail:c.title,text:h.title,action:"search-heading",id:c.id,heading:h.id});}
  for(const c of flashcards)list.push({type:"Карточка",title:c.question,detail:chapterMap[c.chapterId]?.title||"",text:[c.question,c.answer,c.short,c.detail,c.example,c.exam].join(" "),action:"search-card",id:c.id});
  for(const q of questions)list.push({type:"Вопрос",title:q.question,detail:sourceLabel(q.source),text:[q.question,q.questionMarkdown,q.explanation,...q.options.map(o=>o.text+" "+o.explanation)].join(" "),action:"search-question",id:q.id});
  return list;
}
const searchable=searchEntries();
function searchResults(query){
  const q=query.trim().toLocaleLowerCase();if(!q)return '<p class="muted search-empty">Введи тему, термин или часть вопроса.</p>';
  const words=q.split(/\s+/);
  const results=searchable.filter(item=>words.every(w=>item.text.toLocaleLowerCase().includes(w))).sort((a,b)=>Number(b.title.toLocaleLowerCase().includes(q))-Number(a.title.toLocaleLowerCase().includes(q))).slice(0,40);
  return results.length?results.map(item=>'<button class="search-result" type="button" data-action="'+E(item.action)+'" data-id="'+E(item.id)+'"'+(item.heading?' data-heading="'+E(item.heading)+'"':"")+'><span class="tag blue-soft">'+E(item.type)+'</span><span class="search-result-copy"><strong>'+E(item.title)+'</strong><small>'+E(item.detail)+'</small></span><span aria-hidden="true">→</span></button>').join(""):'<p class="muted search-empty">Ничего не найдено.</p>';
}
function openSearch(){ui.search="";openModal("Поиск по курсу",'<input id="global-search" class="field" placeholder="Найти главу, карточку, термин или вопрос…" aria-label="Глобальный поиск" autocomplete="off"><div class="search-results" id="search-results">'+searchResults("")+'</div>',{kind:"search"});}
function statusLabel(){return ({local:"Локальный режим","signed-out":"Не выполнен вход",connecting:"Подключение…",syncing:"Синхронизация…",synced:"Синхронизировано",offline:"Офлайн",error:"Ошибка синхронизации"})[sync.status]||"Локальный режим";}
function statusClass(){return sync.status==="synced"?"success-soft":sync.status==="error"?"danger-soft":["connecting","syncing","offline"].includes(sync.status)?"warning-soft":"";}
function updateAccountChip(){
  const trigger=$("#account-trigger");if(!trigger)return;
  const user=sync.user;const safePhoto=user?.photoURL&&/^https:\/\//i.test(user.photoURL)?safeURL(user.photoURL):"";
  trigger.innerHTML=(safePhoto?'<img class="avatar" src="'+E(safePhoto)+'" alt="" referrerpolicy="no-referrer">':icon("user"))+'<span>'+E(user?.displayName?.split(" ")[0]||"Войти")+'</span><span title="'+E(statusLabel())+'" class="account-dot '+E(sync.status)+'"></span>'+(user?'<span class="account-status-text">'+E(statusLabel())+'</span>':"");
  trigger.title=statusLabel();
}
function accountBody(){
  const config=readFirebaseConfig(),user=sync.user;
  return '<div class="account-status"><span class="status-pill '+statusClass()+'"><span class="status-dot"></span>'+E(statusLabel())+'</span>'+(user?'<p class="muted">'+E(user.displayName||user.email||"Google account")+'</p>':'<p class="muted">Прогресс сохраняется локально без входа. Подключи Firebase, чтобы синхронизироваться между устройствами.</p>')+(sync.error?'<p class="error-text">'+E(sync.error)+'</p>':"")+'</div>'+
    '<div class="toolbar account-controls">'+(user?button("Выйти из Google","sign-out","", "button-secondary"):button("Войти через Google","sign-in","","button-primary",{disabled:!config||["connecting"].includes(sync.status)}))+(user?button("Синхронизировать","sync-now","","button-secondary"):"")+'</div>'+
    '<details class="settings-details"'+(!config?" open":"")+'><summary>Настройка Firebase</summary><div class="settings-body"><p class="caption">Вставь публичный объект Web App firebaseConfig из Firebase Console. Не вставляй приватные ключи или сервисные аккаунты.</p><label for="firebase-input">Firebase config</label><textarea id="firebase-input" class="field textarea" rows="6" placeholder="const firebaseConfig = { ... };">'+E(config?JSON.stringify(config,null,2):"")+'</textarea><div class="toolbar">'+button("Сохранить и подключить","save-config","","button-primary")+(config?button("Отключить Firebase","clear-config","","button-secondary"):"")+'</div><p class="caption">Настрой Google Authentication, Firestore и правила доступа по инструкции README.md.</p></div></details>'+
    '<div class="divider"></div><h3>Перенос и резервная копия</h3><p class="muted">Импорт объединяет прогресс, не сбрасывая существующие данные.</p><div class="toolbar">'+button("Копировать код","copy-progress","","button-secondary")+button("Скачать JSON","download-progress","","button-secondary")+'</div><label for="import-text" class="caption">Код переноса или JSON</label><textarea id="import-text" class="field textarea" rows="3" placeholder="SA2.…"></textarea><div class="toolbar">'+button("Импортировать","import-progress","","button-primary")+'<label class="button button-secondary file-button">Выбрать JSON<input type="file" id="import-file" accept=".json,application/json"></label></div>'+(store.persistenceError?'<p class="error-text">Не удалось записать данные в браузере. Скачай резервную копию.</p>':"");
}
function openAccount(){openModal("Аккаунт и синхронизация",accountBody(),{kind:"account"});}
function updateAccountStatus(){
  updateAccountChip();
  // Preserve typed config/import data while sync status changes; update only its status area.
  if(ui.modal==="account") {
    const area=$(".account-status");if(area){const temp=document.createElement("template");temp.innerHTML=accountBody();area.replaceWith(temp.content.querySelector(".account-status"));}
    const control=$(".account-controls");if(control){const temp=document.createElement("template");temp.innerHTML=accountBody();control.replaceWith(temp.content.querySelector(".account-controls"));}
  }
}
async function accountAction(action){
  try{
    if(action==="save-config"){
      const config=parseFirebaseConfig($("#firebase-input").value);
      if(sync.user&&!confirm("Сменить конфигурацию Firebase? Текущий аккаунт выйдет из облачной синхронизации. Локальный прогресс сохранится."))return;
      saveFirebaseConfig(config);await sync.disconnect();await sync.start(config);openAccount();toast("Конфигурация сохранена.");
    }
    if(action==="clear-config"){
      if(!confirm("Отключить Firebase на этом устройстве? Локальные данные останутся."))return;
      clearFirebaseConfig();await sync.disconnect();openAccount();toast("Firebase отключён.");
    }
    if(action==="sign-in"){if(!sync.sdk)await sync.start();await sync.signIn();openAccount();}
    if(action==="sign-out"){await sync.signOut();openAccount();toast("Выход выполнен. Локальный прогресс сохранён.");}
    if(action==="sync-now"){sync.dirty=true;await sync.flush();toast(sync.status==="synced"?"Прогресс синхронизирован.":"Локальный прогресс сохранён; проверь статус синхронизации.");}
    if(action==="copy-progress"){
      const code=store.exportCode();
      try{await navigator.clipboard.writeText(code);toast("Код скопирован.");}
      catch(_){$("#import-text").value=code;$("#import-text").select();toast("Выделен код — скопируй его вручную.");}
    }
    if(action==="download-progress"){
      const blob=new Blob([store.exportJSON()],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="sa-study-progress-"+new Date().toISOString().slice(0,10)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Резервная копия подготовлена.");
    }
    if(action==="import-progress"){const changed=store.import($("#import-text").value);render();toast(changed?"Прогресс объединён.":"Эта копия не содержит новых данных.");}
  }catch(error){toast(error.message||"Не удалось выполнить действие.","error");}
}
const accountActions=new Set(["save-config","clear-config","sign-in","sign-out","sync-now","copy-progress","download-progress","import-progress"]);
function handleAction(action,id,target,event){
  if(action==="close-modal"){closeModal();return;}
  if(action==="modal-backdrop"){if(event.target===target)closeModal();return;}
  if(accountActions.has(action)){accountAction(action);return;}
  if(action==="read"){store.set("readChapters",id,true);render();toast("Глава отмечена прочитанной.");return;}
  if(action==="notes"){notesModal(id);return;}
  if(action==="start-deck"){startDeck(id);return;}
  if(action==="start-quiz"){startQuestion("quiz",id);return;}
  if(action==="start-practice"){startQuestion("practice",id);return;}
  if(action==="start-exam"){startQuestion("exam",id);return;}
  if(action==="new-exam"){if(confirm("Начать новую попытку? Предыдущая незавершённая попытка будет закрыта."))startQuestion("exam",id,true);return;}
  if(action==="resume"){resumeDraft(getDraft(id));return;}
  if(action==="bookmark"){const saved=val("bookmarks",id)===true;store.set("bookmarks",id,!saved);for(const b of $$("[data-action=bookmark]").filter(b=>b.dataset.id===id)){b.classList.toggle("is-bookmarked",!saved);b.setAttribute("aria-pressed",String(!saved));b.setAttribute("aria-label",saved?"Добавить закладку":"Убрать закладку");}toast(saved?"Закладка удалена.":"Вопрос сохранён в закладках.");return;}
  if(action.startsWith("card-")){updateCard(action,id);return;}
  if(action.startsWith("question-")){updateQuestion(action,id);return;}
  if(action.startsWith("search-")){
    const heading=target.dataset.heading;closeModal();
    if(action==="search-lecture"){ui.librarySearch=lectureMap[id]?.title||"";ui.libraryFilter="all";go("library");}
    if(action==="search-chapter")go("chapter",id);
    if(action==="search-heading")go("chapter",id,"heading="+enc(heading));
    if(action==="search-card")startDeck("card:"+id);
    if(action==="search-question")startQuestion("practice","question:"+id);
  }
}
document.addEventListener("click",event=>{
  const toc=event.target.closest("a[data-heading-id]");
  if(toc){event.preventDefault();document.getElementById(toc.dataset.headingId)?.scrollIntoView({behavior:"smooth",block:"start"});if(toc.closest("details"))toc.closest("details").open=false;return;}
  const target=event.target.closest("[data-action]");if(target&&!target.disabled)handleAction(target.dataset.action,target.dataset.id||"",target,event);
});
document.addEventListener("input",event=>{
  const target=event.target;
  if(target.id==="library-search"){ui.librarySearch=target.value;$("#lecture-results").innerHTML=renderLectureResults();}
  if(target.id==="material-search"){ui.materialSearch=target.value;$("#material-results").innerHTML=renderMaterialResults();}
  if(target.id==="global-search"){ui.search=target.value;$("#search-results").innerHTML=searchResults(ui.search);}
});
document.addEventListener("change",async event=>{
  const target=event.target;
  if(target.matches("input[data-answer]"))updateQuestionAnswer(target.dataset.answer,target.checked);
  if(target.id==="library-filter"){ui.libraryFilter=target.value;$("#lecture-results").innerHTML=renderLectureResults();}
  if(target.id==="practice-source"){ui.practiceSource=target.value;$("#practice-modes").innerHTML=renderPracticeModes();}
  if(target.id==="exam-feedback"&&["instant","deferred"].includes(target.value))store.set("settings","examFeedbackMode",target.value);
  if(target.id==="import-file"&&target.files[0]){
    try{if(target.files[0].size>10_000_000)throw new Error("Файл слишком большой.");$("#import-text").value=await target.files[0].text();toast("Файл загружен. Нажми «Импортировать».");}catch(error){toast(error.message,"error");}
  }
});
function applyTheme(){
  const theme=val("settings","theme")||html.dataset.theme||"light";
  html.dataset.theme=theme==="dark"?"dark":"light";
  try{localStorage.setItem("sa-theme",html.dataset.theme);}catch(_){}
  const dark=html.dataset.theme==="dark";
  $("#theme-label").textContent=dark?"Светлая тема":"Тёмная тема";
  $("#theme-toggle").setAttribute("aria-pressed",String(dark));
  $(".theme-icon").innerHTML=dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/>':'<path d="M20.7 14.5A8.8 8.8 0 0 1 9.5 3.3 9 9 0 1 0 20.7 14.5Z"/>';
  $('meta[name="theme-color"]').content=dark?"#17191f":"#f7f8fb";
}
$("#theme-toggle").addEventListener("click",()=>store.set("settings","theme",html.dataset.theme==="dark"?"light":"dark"));
$("#search-trigger").addEventListener("click",openSearch);
$("#account-trigger").addEventListener("click",openAccount);
$("#search-shortcut").textContent=/Mac|iPhone|iPad/i.test(navigator.platform)?"⌘ K":"Ctrl K";
const sidebar=$("#sidebar"),menu=$("#menu-toggle"),overlay=$("#sidebar-backdrop"),mobile=matchMedia("(max-width: 760px)");
function setMenu(open){
  sidebar.classList.toggle("is-open",open);overlay.hidden=!open;menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню");document.body.classList.toggle("menu-open",open);sidebar.inert=mobile.matches&&!open;
}
setMenu(false);menu.addEventListener("click",()=>setMenu(!sidebar.classList.contains("is-open")));overlay.addEventListener("click",()=>{setMenu(false);menu.focus();});mobile.addEventListener("change",()=>setMenu(false));
$(".skip-link").addEventListener("click",event=>{event.preventDefault();main.focus();});
$$(".nav-link[data-route]").forEach(a=>a.addEventListener("click",()=>setMenu(false)));
document.addEventListener("keydown",event=>{
  if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"){event.preventDefault();if(ui.modal)closeModal();openSearch();return;}
  if(event.key==="Escape"){
    if(ui.modal){closeModal();return;}
    if(sidebar.classList.contains("is-open")){setMenu(false);menu.focus();return;}
  }
  if(ui.modal){
    if(event.key==="Tab"){
      const nodes=$$('button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), select:not(:disabled), summary, [tabindex="0"]',$(".modal")).filter(node=>node.getClientRects().length);
      if(nodes.length){const first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
    }return;
  }
  if(event.target.closest?.("input,textarea,select,[contenteditable]"))return;
  if(event.key===" "&&event.target.closest?.("button,a,summary"))return;
  const r=parseRoute(),d=getDraft(r.id);
  if(r.route==="cards"&&d){
    const action=({" ":"card-flip","ArrowLeft":"card-prev","ArrowRight":"card-next","1":"card-rate","2":"card-rate","3":"card-rate"})[event.key];
    if(action){event.preventDefault();updateCard(action,/^[123]$/.test(event.key)?event.key:d.id);}
  }
});
let swipeStart=null;
app.addEventListener("touchstart",event=>{if(event.target.closest("#flashcard-surface")){const touch=event.changedTouches[0];swipeStart={x:touch.clientX,y:touch.clientY};}},{passive:true});
app.addEventListener("touchend",event=>{if(!swipeStart)return;const t=event.changedTouches[0],dx=t.clientX-swipeStart.x,dy=t.clientY-swipeStart.y;swipeStart=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4&&parseRoute().route==="cards")updateCard(dx<0?"card-next":"card-prev",parseRoute().id);},{passive:true});
app.addEventListener("touchcancel",()=>{swipeStart=null;},{passive:true});
function onRoute(){
  setMenu(false);if(ui.modal)closeModal();
  const r=parseRoute();setSubject(r.course);
  if((r.route==="chapter"&&chapterMap[r.id])||(["cards","practice","quiz","exam"].includes(r.route)&&getDraft(r.id)))store.set("settings",lastLocationKey(),{route:r.route,id:r.id,...(r.route==="chapter"&&r.params.has("heading")?{heading:r.params.get("heading")}:{})});
  if(!r.params.has("heading"))window.scrollTo(0,0);
  render();
}
window.addEventListener("hashchange",onRoute);
let readerTimer=null;
window.addEventListener("scroll",()=>{
  clearTimeout(readerTimer);
  readerTimer=setTimeout(()=>{
    const r=parseRoute();if(r.route!=="chapter"||!chapterMap[r.id])return;
    const headings=renderedChapter(r.id).headings.map(h=>document.getElementById(h.id)).filter(Boolean);
    const current=headings.filter(node=>node.getBoundingClientRect().top<=115).at(-1);
    const prior=val("settings",lastLocationKey());
    if(prior?.route==="chapter"&&prior.id===r.id&&(prior.heading||"")===(current?.id||""))return;
    store.set("settings",lastLocationKey(),{route:"chapter",id:r.id,...(current?{heading:current.id}:{})});
  },250);
},{passive:true});
store.subscribe((_state,origin)=>{applyTheme();if(origin!=="local"){render();}if(store.persistenceError)updateAccountStatus();});
sync.subscribe(updateAccountStatus);
applyTheme();onRoute();sync.start();
if("serviceWorker" in navigator&&(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1"))navigator.serviceWorker.register("./sw.js?v=9").catch(()=>{});
