import assert from "node:assert/strict";
import {aaLectures,aaFlashcards,aaQuestions} from "../data/algorithms.js";
import {aaMathML} from "../data/aa-math.js";
import {lectures} from "../data/lectures.js";
import {questions} from "../data/questions.js";
import {flashcards} from "../data/flashcards.js";
const chapters=aaLectures.flatMap(l=>l.chapters);
assert.equal(aaLectures.length,9);
assert.equal(aaFlashcards.length,466);
assert.equal(aaQuestions.length,247);
assert.equal(chapters.reduce((n,c)=>n+(c.content.match(/~~~svg\n/g)||[]).length,0),65);
assert.equal(Object.keys(aaMathML).length,600);
assert.equal(aaQuestions.filter(q=>q.source==="Practice").length,127);
for(const [source,n] of [["Version0",20],["Midterm",20],["Final2025",40],["MockFinal",40]]){
  const bank=aaQuestions.filter(q=>q.source===source);
  assert.equal(bank.length,n);
  assert.deepEqual(bank.map(q=>q.originalNumber),Array.from({length:n},(_,i)=>i+1));
  assert.ok(bank.every(q=>q.options.length===(source==="Midterm"?4:5)));
}
const ids=new Set([...lectures,...lectures.flatMap(l=>l.chapters),...questions,...flashcards].map(x=>x.id));
for(const row of [...aaLectures,...chapters,...aaFlashcards,...aaQuestions]){
  assert.match(row.id,/^aa-/);
  assert.ok(!ids.has(row.id),row.id);
  ids.add(row.id);
}
for(const q of aaQuestions){
  assert.ok(chapters.some(c=>c.id===q.chapterId),q.id);
  assert.ok(q.question && q.explanation && q.options.every(o=>o.text),q.id);
  assert.ok(q.options.some(o=>o.correct),q.id);
  assert.equal(new Set(q.options.map(o=>o.id)).size,q.options.length);
}
for(const c of aaFlashcards)assert.ok(c.question&&c.answer&&chapters.some(ch=>ch.id===c.chapterId));
console.log("All 9 lectures, 466 flashcards, 247 questions, exam counts and IDs verified.");
