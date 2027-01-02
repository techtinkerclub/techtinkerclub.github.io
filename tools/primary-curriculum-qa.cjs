"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../primary-curriculum");
const read=(p)=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
const index=read("data/index.json");
let draftCount=0,oldCount=0,childCount=0,reviewCount=0;
for(const s of index){
  const d=read("data/"+s.id+".json");
  assert.equal(d.draft.length,s.rows,s.id);
  assert.equal(d.old.length,s.oldRows,s.id);
  assert.equal(d.draft.filter(r=>r.review).length,s.reviewed,s.id);
  draftCount+=d.draft.length;oldCount+=d.old.length;childCount+=d.draft.reduce((a,r)=>a+r.kids.length,0);
  reviewCount+=s.reviewed;
}
assert.equal(draftCount,1035);assert.equal(oldCount,657);assert.equal(childCount,769);
assert.ok(reviewCount>=84 && reviewCount<=draftCount);
const pe=read("data/physical-education.json");
assert.equal(pe.draft.length,29);assert.equal(pe.draft.reduce((a,r)=>a+r.kids.length,0),6);
assert.equal(new Set(pe.old.map(r=>r.id)).size,12);assert.equal(pe.old.length,15);
for(const [rows,target] of [[pe.draft,pe.old],[pe.old,pe.draft]]) {
  const ids=new Set(target.map(r=>r.id));
  for(const r of rows){
    assert.ok(r.review && r.review.type && r.review.notes && r.review.readiness,r.id);
    assert.ok(r.review.refs.every(id=>ids.has(id)),r.id);
    assert.ok(r.review.authority.some(a=>a.url.startsWith("https://www.gov.uk/")),r.id);
    assert.ok(r.review.authority.some(a=>a.url.startsWith("https://nationalcurriculum.uk/")),r.id);
  }
}
assert.equal(pe.old.filter(r=>r.scope==="KS1 or KS2").length,6);
assert.ok(pe.old.filter(r=>r.id.includes("range-strokes")).every(r=>r.review.type==="Moved to proposed guidance"));
// All three science views repeat the cross-science skills. Count occurrences in the
// register while preserving stable IDs and checking both directions.
const chemistry=read("data/chemistry.json"),physics=read("data/physics.json"),biology=read("data/biology.json");
assert.equal(biology.draft.length,76);assert.equal(biology.old.length,59);
assert.equal(chemistry.draft.length,38);assert.equal(physics.draft.length,47);
assert.equal(chemistry.old.length,39);assert.equal(physics.old.length,58);
const commonDraft=chemistry.draft.filter(r=>physics.draft.some(p=>p.id===r.id));
const commonOld=chemistry.old.filter(r=>physics.old.some(p=>p.id===r.id));
assert.equal(commonDraft.length,19);assert.equal(commonOld.length,21);
assert.equal(biology.draft.filter(r=>chemistry.draft.some(c=>c.id===r.id)).length,19);assert.equal(biology.old.filter(r=>chemistry.old.some(c=>c.id===r.id)).length,21);
for(const r of commonDraft){const p=physics.draft.find(x=>x.id===r.id);assert.equal(r.review.notes,p.review.notes);assert.deepEqual(r.review.refs,p.review.refs);const b=biology.draft.find(x=>x.id===r.id);assert.equal(b.review.notes,r.review.notes);assert.deepEqual(b.review.refs,r.review.refs)}
for(const r of commonOld){const p=physics.old.find(x=>x.id===r.id);assert.equal(r.review.notes,p.review.notes);assert.deepEqual(r.review.refs,p.review.refs);const b=biology.old.find(x=>x.id===r.id);assert.equal(b.review.notes,r.review.notes);assert.deepEqual(b.review.refs,r.review.refs)}
for(const science of [chemistry,physics,biology]) for(const [rows,target] of [[science.draft,science.old],[science.old,science.draft]]) for(const r of rows){
 assert.ok(r.review?.type&&r.review.notes&&r.review.readiness,r.id);
 assert.ok(r.review.authority.some(a=>a.url.startsWith("https://www.gov.uk/")),r.id);
 assert.ok(r.review.authority.some(a=>a.url.startsWith("https://nationalcurriculum.uk/")),r.id);
 for(const ref of r.review.refs)assert.ok(target.find(x=>x.id===ref)?.review.refs.includes(r.id),r.id+" missing reverse "+ref);
}
assert.equal(biology.old.find(r=>r.id==="contentdescriptor-describe-simple-functions-basic-parts").review.type,"Later explicit content");
assert.equal(biology.old.find(r=>r.id==="contentdescriptor-investigate-way-water-transported-plants").review.type,"Moved into guidance");
const circulation=biology.old.find(r=>r.id==="contentdescriptor-identify-name-main-parts-human").review;
assert.equal(circulation.type,"Later explicit content");assert.equal(circulation.refs.length,0);
assert.ok(circulation.authority.some(a=>a.url.endsWith("/ks4")));
assert.equal(biology.draft.find(r=>r.id==="contentdescriptor-observe-that-different-types-of-soil-are-made-from-0def2885").review.type,"Moved across science disciplines");
assert.equal(chemistry.old.find(r=>r.id==="contentdescriptor-compare-group-different-kinds-rocks").review.type,"Proposed omission");
assert.equal(physics.old.find(r=>r.id==="contentdescriptor-recognised-symbols-representing-simple-circuit").review.type,"Later explicit content");
assert.equal(physics.old.find(r=>r.id==="contentdescriptor-light-sun-dangerous-are-ways").review.type,"Moved into guidance");
// English partial audit: all KS1/KS2 reading, transcription and composition; KS1 and KS2 grammar, both directions.
const english=read("data/english.json");
const englishDraft=english.draft.filter(r=>r.review);
const englishOld=english.old.filter(r=>r.review);
assert.equal(englishDraft.length,110);assert.equal(englishOld.length,153);
assert.equal(englishDraft.reduce((a,r)=>a+r.kids.length,0),332);
assert.equal(english.audit.draftRows,110);assert.equal(english.audit.currentRows,153);assert.equal(english.audit.uniqueCurrentRequirements,141);
for(const r of english.draft)assert.ok(r.review,r.id);
for(const r of english.old)assert.equal(!!r.review,/(Word Reading|Comprehension)$/.test(r.group)||/(Transcription|Handwriting)$/.test(r.group)||/Composition$/.test(r.group)||/Vocabulary Grammar Punctuation$/.test(r.group),r.id);
for(const [rows,target] of [[englishDraft,[...englishOld,...english.supplement]],[[...englishOld,...english.supplement],englishDraft]])for(const r of rows){
 assert.ok(r.review.notes&&r.review.readiness,r.id);
 assert.ok(r.review.authority.some(a=>a.url.startsWith("https://www.gov.uk/")),r.id);
 assert.ok(r.review.authority.some(a=>a.url.startsWith("https://nationalcurriculum.uk/")),r.id);
 for(const ref of r.review.refs)assert.ok(target.some(t=>t.id===ref&&t.review?.refs.includes(r.id)),r.id+" missing reverse "+ref);
}
assert.equal(english.supplement.length,12);assert.equal(english.audit.supplementRows,12);assert.equal(englishDraft.filter(r=>/speaking, listening and communicating$|speak, listen and communicate$/.test(r.group)).length,22);
const ks1Composition=englishDraft.filter(r=>r.ks==="1"&&r.group.endsWith("Composition"));
assert.equal(ks1Composition.length,10);assert.equal(ks1Composition.reduce((a,r)=>a+r.kids.length,0),18);
const ks1CompositionOld=englishOld.filter(r=>r.ks==="1"&&r.group.endsWith("Composition"));
assert.equal(ks1CompositionOld.length,10);
for(const [id,link] of [["contentdescriptor-read-writing-enough-heard-peers","share-what-they-have-written"],["contentdescriptor-read-written-appropriate-intonation-meaning","present-all-or-part"]]){
 const r=englishOld.find(r=>r.id===id);
 assert.equal(r.review.type,"Moved to proposed guidance");
 assert.match(r.review.notes,/non-statutory/);assert.ok(r.review.authority.some(a=>a.url.includes(link)));
}
const ks2Composition=englishDraft.filter(r=>r.ks==="2"&&r.group.endsWith("Composition"));
assert.equal(ks2Composition.length,12);assert.equal(ks2Composition.reduce((a,r)=>a+r.kids.length,0),34);
const ks2CompositionOld=englishOld.filter(r=>r.ks==="2"&&r.group.endsWith("Composition"));assert.equal(ks2CompositionOld.length,10);
for(const [year,link] of [["3-4","26ba0c44"],["5-6","76dbce88"]]){
 const r=ks2CompositionOld.find(r=>r.year===year&&r.id==="contentdescriptor-evaluate-and-edit");
 assert.match(r.review.notes,/non-statutory/);assert.ok(r.review.authority.some(a=>a.url.endsWith(link)));
}
const precis=ks2CompositionOld.find(r=>r.year==="5-6"&&r.id==="contentdescriptor-draft-and-write");
assert.match(precis.review.notes,/précis of longer passages is not restated/);assert.ok(precis.review.authority.some(a=>a.url.endsWith("ca1579a6")));
assert.match(ks2CompositionOld.find(r=>r.year==="5-6"&&r.id==="contentdescriptor-plan-their-writing").review.notes,/non-statutory guidance on researching/);
const lowerRead=ks2CompositionOld.find(r=>r.id==="contentdescriptor-read-own-writing-group-whole");assert.equal(lowerRead.review.type,"Retained / clarified");
const upperRead=ks2CompositionOld.find(r=>r.id==="contentdescriptor-perform-own-compositions-appropriate-intonation");assert.match(upperRead.review.notes,/physical techniques.*non-statutory/);assert.ok(upperRead.review.authority.some(a=>a.url.endsWith("9e131e0a")));
for(const row of ks2Composition)for(const ref of row.review.refs)assert.ok(ks2CompositionOld.some(t=>t.id===ref&&t.year[0]===row.year[0]&&t.review.refs.includes(row.id)));
const tenseComposition=englishOld.find(r=>r.id==="contentdescriptor-simple-additions-revisions-corrections-own");
assert.match(tenseComposition.review.notes,/continuous verb forms.*non-statutory/);
assert.ok(tenseComposition.review.authority.some(a=>a.url.includes("with-support-maintaining-consistent")));
assert.match(englishOld.find(r=>r.id==="contentdescriptor-positive-attitudes-stamina-writing").review.notes,/four current statutory sub-bullets/);
const ks1Spelling=englishDraft.filter(r=>/^[12]$/.test(r.year)&&/Transcription$/.test(r.group)&&!r.text.includes("handwriting"));
assert.equal(ks1Spelling.length,9);
assert.ok(ks1Spelling.every(r=>r.review.authority.some(a=>a.url.includes("English_Appendix_1"))));
const appendix1=englishOld.filter(r=>r.id==="contentdescriptor-apply-simple-spelling-rules-guidance");
assert.ok(appendix1.find(r=>r.year==="1").review.notes.includes("Syllable division"));
assert.ok(appendix1.find(r=>r.year==="2").review.notes.includes("not two separate duties"));
assert.ok(englishOld.find(r=>r.id==="contentdescriptor-start-diagonal-horizontal-strokes-needed").review.notes.includes("Years 3–4"));
const ks2Spell=englishDraft.filter(r=>/^[35],/.test(r.year)&&/Transcription$/.test(r.group)&&!r.text.includes("handwriting"));
assert.equal(ks2Spell.length,7);
assert.ok(ks2Spell.every(r=>r.review.authority.some(a=>a.url.includes("English_Appendix_1"))));
for(const [id,page] of [["contentdescriptor-spell-by-31ea148a",16],["contentdescriptor-spell-by-b71fd2d8",23]]){
 const r=englishDraft.find(r=>r.id===id);
 assert.match(r.review.notes,/statutory 100-word list.*non-statutory/);
 assert.ok(r.review.authority.some(a=>a.url.includes("English_Appendix_1")&&a.url.endsWith("#page="+page)));
 assert.ok(r.review.authority.some(a=>a.url.includes("practising-spelling-frequently-used")));
}
assert.match(englishOld.find(r=>r.id==="contentdescriptor-further-prefixes-suffixes-guidance-adding").review.notes,/hyphen/);
const ks1Grammar=englishDraft.filter(r=>r.ks==="1"&&r.group.endsWith("Language and grammar in use"));
const ks1GrammarOld=englishOld.filter(r=>r.ks==="1"&&r.group.endsWith("Vocabulary Grammar Punctuation"));
assert.equal(ks1Grammar.length,6);assert.equal(ks1Grammar.reduce((a,r)=>a+r.kids.length,0),19);assert.equal(ks1GrammarOld.length,14);
for(const row of [...ks1Grammar,...ks1GrammarOld])assert.ok(row.review.authority.some(a=>a.url.includes("English_Appendix_2")),row.id);
for(const row of ks1Grammar)for(const ref of row.review.refs)assert.ok(ks1GrammarOld.some(t=>t.id===ref&&t.year===row.year&&t.review.refs.includes(row.id)));
const subordination=ks1GrammarOld.find(r=>r.id==="contentdescriptor-subordination-co-ordination");
assert.match(subordination.review.notes,/Years 3–4 explicitly require subordinate clauses/);assert.ok(subordination.review.authority.some(a=>a.url.endsWith("3666763f")));
const progressive=ks1GrammarOld.find(r=>r.id==="contentdescriptor-present-past-tenses-progressive-form");
assert.match(progressive.review.notes,/non-statutory guidance/);assert.ok(progressive.review.authority.some(a=>a.url.endsWith("b8e99a74")));
assert.match(ks1GrammarOld.find(r=>r.id==="contentdescriptor-familiar-new-punctuation-full-stops").review.notes,/transcription/);
const ks2Grammar=englishDraft.filter(r=>r.ks==="2"&&r.group.endsWith("Language and grammar in use"));
const ks2GrammarOld=englishOld.filter(r=>r.ks==="2"&&r.group.endsWith("Vocabulary Grammar Punctuation"));
assert.equal(ks2Grammar.length,6);assert.equal(ks2Grammar.reduce((a,r)=>a+r.kids.length,0),24);assert.equal(ks2GrammarOld.length,24);
for(const row of [...ks2Grammar,...ks2GrammarOld])assert.ok(row.review.authority.some(a=>a.url.includes("English_Appendix_2")),row.id);
for(const row of ks2Grammar)for(const ref of row.review.refs)assert.ok(ks2GrammarOld.some(t=>t.id===ref&&t.year[0]===row.year[0]&&t.review.refs.includes(row.id)));
const presentPerfect=ks2GrammarOld.find(r=>r.id==="contentdescriptor-present-perfect-form-verbs-contrast");
assert.equal(presentPerfect.review.type,"Moved to proposed guidance");assert.match(presentPerfect.review.notes,/non-statutory guidance/);assert.ok(presentPerfect.review.authority.some(a=>a.url.endsWith("6d6470a6")));
const fronted=ks2GrammarOld.find(r=>r.id==="contentdescriptor-using-fronted-adverbials");
assert.equal(fronted.review.type,"Moved to proposed guidance");assert.ok(fronted.review.authority.some(a=>a.url.endsWith("99f4a5e3")));
for(const id of ["contentdescriptor-passive-verbs-affect-presentation-information","contentdescriptor-modal-verbs-adverbs-indicate-degrees","contentdescriptor-using-hyphens-to-avoid-ambiguity","contentdescriptor-semicolons-colons-dashes-mark-boundaries"]){
 const r=ks2GrammarOld.find(r=>r.id===id);assert.equal(r.review.type,"Moved / reorganised");
 assert.match(r.review.notes,/KS3/);assert.ok(r.review.authority.some(a=>a.url.endsWith("/ks3")));
}
assert.match(ks2GrammarOld.find(r=>r.id==="contentdescriptor-indicating-possession-possessive-apostrophe-plural").review.notes,/transcription/);
assert.match(ks2GrammarOld.find(r=>r.id==="contentdescriptor-brackets-dashes-commas-indicate-parenthesis").review.notes,/Dashes.*KS3/);

// Languages complete: common outcomes, BUILD grammar, phonics and vocabulary.
const languages=read("data/languages.json"),langDraft=languages.draft.filter(r=>r.review),langOld=languages.old.filter(r=>r.review);
const commonLangGroups=new Set(["Listening for understanding","Spoken production and interaction","Reading for understanding","Written production","Transcription and encoding","Language and culture"]);
assert.equal(langDraft.length,175);assert.equal(langOld.length,12);
assert.equal(langDraft.filter(r=>commonLangGroups.has(r.group.split(" - ").at(-1))).length,19);
assert.equal(langDraft.filter(r=>r.text.endsWith("(BUILD)")).length,28);
assert.equal(languages.audit.draftRows,175);assert.equal(languages.audit.currentRows,12);assert.equal(languages.audit.childRows,298);
assert.equal(langDraft.reduce((a,r)=>a+r.kids.length,0),298);
for(const r of languages.draft)assert.equal(!!r.review,commonLangGroups.has(r.group.split(" - ").at(-1))||r.text.endsWith("(BUILD)")||!!r.phonics||!!r.vocabulary,r.id);
for(const [rows,target] of [[langDraft,langOld],[langOld,langDraft]])for(const r of rows){
 assert.ok(r.review.type&&r.review.notes&&r.review.readiness,r.id);
 assert.ok(r.review.authority.some(a=>a.url.startsWith("https://www.gov.uk/")),r.id);
 assert.ok(r.review.authority.some(a=>a.url.startsWith("https://nationalcurriculum.uk/")),r.id);
 for(const ref of r.review.refs)assert.ok(target.find(t=>t.id===ref)?.review.refs.includes(r.id),r.id+" missing reverse "+ref);
}
assert.match(langOld.find(r=>r.id==="contentdescriptor-broaden-vocabulary-ability-new-words").review.notes,/dictionary component is explicitly not required.*non-statutory guidance/);
assert.match(langOld.find(r=>r.id==="contentdescriptor-write-phrases-memory-adapt-create").review.notes,/memory is explicitly in non-statutory guidance/);
assert.match(langDraft.find(r=>r.id.endsWith("ef434917")).review.notes,/near future.*KS2/);
assert.match(languages.audit.notes,/does not require all three/);
assert.match(languages.audit.notes,/minimum, not a ceiling/);

const vocabulary=langDraft.filter(r=>r.vocabulary);
assert.equal(vocabulary.length,51);
const vocabularyChildren=vocabulary.flatMap(r=>r.kids);
assert.equal(vocabularyChildren.length,298);
assert.equal(new Set(vocabularyChildren.map(k=>k.id)).size,298);
for(const k of vocabularyChildren){
 assert.equal(k.status,"DraftStatutoryContent");
 assert.deepEqual(Object.keys(k.languageLabels).sort(),["de","en","es","fr"]);
 assert.ok(Object.values(k.languageLabels).every(Boolean));
 assert.ok(Object.values(k.languageLabels).includes(k.text));
}
for(const [group,n] of Object.entries({Adjectives:6,Adverbs:5,Conjunctions:2,Determiners:3,"Language Functions":3,"Multiword units":7,Nouns:15,Prepositions:2,Pronouns:1,Verbs:7}))assert.equal(vocabulary.filter(r=>r.group.endsWith(" - "+group)).length,n);
assert.match(vocabulary.find(r=>r.text==="Subordinating").review.notes,/German denn/);
assert.match(vocabulary.find(r=>r.text==="Politeness").review.notes,/gracias/);
assert.match(vocabulary.find(r=>r.text==="Numbers").kids.map(k=>k.languageLabels.en).join(" "),/1 to 31.*1000/s);
const phonics=langDraft.filter(r=>r.phonics);
assert.equal(phonics.length,77);
const groups={Vowels:24,Consonants:29,"Semi-vowels":3,"Consonant blends":6,"German Dipthongs":3,"Spanish Dipthongs":12};
for(const [g,n] of Object.entries(groups))assert.equal(phonics.filter(r=>r.group.endsWith(" - "+g)).length,n,g);
for(const [lang,n] of Object.entries({fr:40,es:39,de:48}))assert.equal(phonics.filter(r=>r.phonics.languages[lang]).length,n,lang);
for(const r of phonics){assert.equal(r.phonics.ipa,r.text);assert.ok(Object.values(r.phonics.languages).every(v=>v.graphemes&&v.example&&v.exampleId.startsWith("example-")),r.id);assert.match(r.review.notes,/guidance/);}
assert.equal(phonics.filter(r=>r.text.startsWith("/ʃ/")).length,2);
assert.match(phonics.find(r=>r.id.endsWith("96d9820f")).review.notes,/Buch/);
assert.match(phonics.find(r=>r.id.endsWith("939bc5fa")).phonics.languages.es.graphemes,/á/);
// KS1, Year 3 and Year 4 mathematics: forward/reverse audit with occurrence-aware cross-year targets.
const mathematics=read("data/mathematics.json"),mathD=mathematics.draft.filter(r=>r.review),mathO=mathematics.old.filter(r=>r.review);
assert.equal(mathD.length,202);assert.equal(mathO.length,186);
assert.equal(mathD.reduce((n,r)=>n+r.kids.length,0),11);
assert.equal(mathematics.audit.draftRows,202);assert.equal(mathematics.audit.currentRows,186);
for(const r of mathematics.draft)assert.equal(!!r.review,r.ks==="1"||r.year==="3"||r.year==="4"||r.year==="5",r.id);
for(const r of mathD){assert.ok(r.review.notes&&r.review.readiness&&r.review.authority.length>=2,r.id);for(const id of r.review.refs){const matches=mathematics.old.filter(x=>x.id===id);const t=matches.find(x=>x.year===r.year&&x.ks===r.ks)||matches.find(x=>x.ks===r.ks)||matches[0];assert.ok(t,r.id+" "+id);if(t.review)assert.ok(t.review.refs.includes(r.id),r.id+" "+id);else assert.ok(t.ks==="2"&&r.review.authority.some(a=>a.url.endsWith("#year-"+t.year+"-programme-of-study")),r.id+" "+id);}}
for(const r of mathO){assert.ok(r.review.notes&&r.review.readiness&&r.review.authority.length>=2,r.id);for(const id of r.review.refs){const t=mathematics.draft.find(x=>x.id===id);assert.ok(t,r.id+" "+id);if(t.review)assert.ok(t.review.refs.includes(r.id),r.id+" "+id);else assert.ok(t.ks==="2"&&r.review.authority.some(a=>a.url.endsWith("/year"+t.year)),r.id);}}
assert.match(mathO.find(r=>r.id==="contentdescriptor-recall-addition-subtraction-facts-20").review.notes,/proposed Year 3/);
assert.match(mathO.find(r=>r.id==="contentdescriptor-find-name-write-fractions-length").review.notes,/Year 5/);
assert.match(mathO.find(r=>r.id==="contentdescriptor-read-write-numbers-least-100").review.notes,/number-word/);
assert.match(mathD.find(r=>r.id.endsWith("85c03654")).review.notes,/two draft child/);
assert.ok(mathematics.old.every(r=>!!r.review===(r.ks==="1"||r.year==="3"||r.year==="4"||r.year==="5")));
const oldClock=mathO.find(r=>r.id==="contentdescriptor-tell-write-time-five-minutes");
assert.match(oldClock.review.notes,/quarters and half-hours Year 3, nearest five minutes and minute Year 4/);
assert.ok(oldClock.review.refs.some(id=>mathematics.draft.some(r=>r.id===id&&r.year==="4"&&r.text.includes("nearest five minutes"))));
const oldTurns=mathO.find(r=>r.id==="contentdescriptor-mathematical-vocabulary-describe-position-direction");
assert.ok(oldTurns.review.refs.some(id=>mathematics.draft.some(r=>r.id===id&&r.year==="3"&&r.text.includes("rotation as a turn"))));
assert.equal(mathD.filter(r=>r.year==="1"&&r.group.endsWith("Statistics")).length,2);
assert.equal(mathD.filter(r=>r.year==="2"&&r.group.endsWith("Statistics")).length,4);
assert.match(mathD.find(r=>r.year==="2"&&r.text.includes("fairly represents")).review.notes,/fairly/);

assert.equal(mathematics.audit.uniqueCurrentRequirements,182);
assert.equal(mathD.filter(r=>r.year==="3").length,37);
assert.equal(mathO.filter(r=>r.year==="3").length,33);
const mental=mathD.find(r=>r.id.endsWith("1e6ff6a4"));
assert.equal(mental.kids.length,4);
assert.ok(mental.kids.every(k=>k.status==="DraftStatutoryContent"));
assert.match(mental.review.notes,/compensation|difference/);
const area=mathD.find(r=>r.id.endsWith("b207ac19"));
assert.match(area.review.notes,/currently appears in Year 4/);
assert.ok(area.review.refs.some(id=>mathematics.old.some(r=>r.id===id&&r.year==="4"&&r.text.includes("area of rectilinear"))));
const fractions=mathO.find(r=>r.id==="contentdescriptor-fractions-add-subtract-fractions-same-denominator"&&r.year==="3");
assert.ok(fractions.review.refs.some(id=>mathematics.draft.some(r=>r.id===id&&r.year==="4"&&r.text.includes("add and subtract fractions"))));
assert.ok(mathematics.old.filter(r=>r.id==="contentdescriptor-identify-represent-estimate-numbers-different").map(r=>r.year).join(",")==="2,3,4");


assert.equal(mathD.filter(r=>r.year==="4").length,42);
assert.equal(mathO.filter(r=>r.year==="4").length,42);
const tables=mathD.find(r=>r.id.endsWith("d949eefa"));
assert.equal(tables.kids.length,5);assert.ok(tables.kids.every(k=>k.status==="DraftStatutoryContent"));
assert.ok(tables.kids.every(k=>new RegExp("deriving facts for (6|7|9|11|12)").test(k.text)));
assert.match(tables.review.notes,/five statutory child strategies/);
const binary=mathD.find(r=>r.id.endsWith("0dae193f"));
assert.equal(binary.review.type,"Added / more explicit");assert.deepEqual(binary.review.refs,[]);
const probability=mathD.find(r=>r.id.endsWith("7b881a51"));
assert.equal(probability.review.type,"Added / more explicit");assert.match(probability.review.notes,/not numerical probability/);
const negative=mathO.find(r=>r.id==="contentdescriptor-count-0-negative-numbers");
assert.match(negative.review.notes,/proposed Year 6/);
assert.equal(negative.review.refs.length,2);
assert.ok(negative.review.refs.every(id=>mathematics.draft.find(r=>r.id===id).year==="6"));
assert.match(mathO.find(r=>r.id==="contentdescriptor-read-roman-numerals-100-c").review.notes,/not repeated/);
assert.match(mathO.find(r=>r.id==="contentdescriptor-complete-simple-symmetric-figure-respect").review.notes,/not separately named/);
assert.match(mathO.find(r=>r.id==="contentdescriptor-multiply-two-digit-three-digit").review.notes,/proposed Year 5/);
assert.match(mathO.find(r=>r.id==="contentdescriptor-round-decimals-1-decimal-place").review.notes,/Year 5/);


assert.equal(mathD.filter(r=>r.year==="5").length,59);
assert.equal(mathO.filter(r=>r.year==="5").length,49);
assert.equal(mathD.filter(r=>r.year==="5").reduce((n,r)=>n+r.kids.length,0),0);
assert.match(mathD.find(r=>r.id.endsWith("1c2e6cc1")).review.notes,/currently appears in Year 6/);
assert.equal(mathD.find(r=>r.id.endsWith("1f826ade")).review.type,"Moved / reorganised");
assert.match(mathD.find(r=>r.id.endsWith("1f826ade")).review.notes,/current Year 6/);
assert.equal(mathD.find(r=>r.id.endsWith("8127fb7d")).review.type,"Added / more explicit");
assert.deepEqual(mathD.find(r=>r.id.endsWith("8127fb7d")).review.refs,[]);
assert.match(mathD.find(r=>r.id.endsWith("1214ad02")).review.notes,/median and mode/);
for(const id of ["contentdescriptor-vocabulary-prime-numbers-prime-factors","contentdescriptor-establish-number-100-prime-recall","contentdescriptor-multiply-proper-fractions-mixed-numbers","contentdescriptor-solve-problems-require-percentage-decimal"]){
 const r=mathO.find(r=>r.id===id);assert.equal(r.review.type,"Partly retained / less explicit");
 assert.ok(r.review.authority.some(a=>a.url.endsWith("/ks3")));
}
assert.match(mathO.find(r=>r.id==="contentdescriptor-read-roman-numerals-1000-m").review.notes,/not separately named/);
assert.match(mathO.find(r=>r.id==="contentdescriptor-approximate-equivalences-metric-units-common").review.notes,/not explicitly named/);
assert.match(mathO.find(r=>r.id==="contentdescriptor-complete-read-interpret-information-tables").review.notes,/guidance/);
assert.match(mathematics.audit.notes,/58 linked non-statutory examples/);

const server=http.createServer((req,res)=>{
  const name=decodeURIComponent(req.url.split("?")[0]).replace(/^\/+|\/+$/g,"")||"index.html";
  const f=path.resolve(root,name);
  if(!f.startsWith(root+path.sep)){res.writeHead(404);return res.end();}
  try{res.setHeader("Content-Type",{".js":"text/javascript",".json":"application/json",".css":"text/css",".html":"text/html"}[path.extname(f)]||"application/octet-stream");res.end(fs.readFileSync(f));}
  catch{res.writeHead(404);res.end();}
});
async function main(){
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
  try{
    for(const width of [1440,390]){
      const page=await browser.newPage({viewport:{width,height:900},acceptDownloads:true});
      const failures=[];page.on("pageerror",e=>failures.push(e.message));
      await page.goto("http://127.0.0.1:"+server.address().port+"/");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("41 of 41"));
      await page.selectOption("#subject","physical-education");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("29 of 29")&&document.querySelector("#count").textContent.includes("29 with reviewed"));
      assert.match(await page.locator("#records").innerText(),/Readiness prompt/);
      await page.selectOption("#stage","1");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("13 of 29"));
      await page.selectOption("#stage","2");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("16 of 29"));
      await page.selectOption("#review","unreviewed");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("0 of 29"));
      await page.selectOption("#review","reviewed");
      await page.selectOption("#stage","");
      await page.selectOption("#view","old");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("15 of 15")&&document.querySelector("#count").textContent.includes("15 with reviewed"));
      assert.match(await page.locator("#records").innerText(),/Moved to proposed guidance/);
      assert.match(await page.locator("#records").innerText(),/KS1 or KS2/);
      assert.match(await page.locator("#records").innerText(),/Draft reference, KS2/);
      await page.locator("#query").fill("range-strokes");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("2 of 15"));
      assert.equal(await page.locator("#records tbody tr").count(),2);
      const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#export").click()]);
      const csv=fs.readFileSync(await download.path(),"utf8");
      assert.match(csv,/"draft_reference_ids"/);assert.match(csv,/"readiness_prompt"/);assert.match(csv,/Moved to proposed guidance/);
      await page.locator("#query").fill("");
      await page.selectOption("#review","");
      for(const [subject,draftCount,currentCount,query,finding] of [
        ["chemistry",38,39,"compare-group-different-kinds-rocks","Proposed omission"],
        ["physics",47,58,"recognised-symbols-representing-simple-circuit","Later explicit content"],
        ["biology",76,59,"describe-simple-functions-basic-parts","Later explicit content"]
      ]){
        await page.selectOption("#subject",subject);
        await page.selectOption("#view","draft");
        await page.waitForFunction(n=>document.querySelector("#count").textContent.includes(n+" of "+n)&&document.querySelector("#count").textContent.includes(n+" with reviewed"),draftCount);
        assert.match(await page.locator("#modeNotice").innerText(),/not three separate obligations/);
        await page.selectOption("#view","old");
        await page.waitForFunction(n=>document.querySelector("#count").textContent.includes(n+" of "+n)&&document.querySelector("#count").textContent.includes(n+" with reviewed"),currentCount);
        await page.locator("#query").fill(query);
        await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of "));
        assert.match(await page.locator("#records tbody").innerText(),new RegExp(finding));
        await page.locator("#query").fill("");
      }
      await page.selectOption("#subject","english");
      await page.selectOption("#view","draft");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("110 of 110")&&document.querySelector("#count").textContent.includes("110 with reviewed"));
      await page.selectOption("#review","reviewed");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("110 of 110"));
      // Same Oak ID occurs in Years 3–4 and 5–6. Draft reference must pick its own year band.
      await page.locator("#query").fill("contentdescriptor-apply-their-phonic-knowledge-and-skills-and-growing-ee48af74");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 110"));
      assert.match(await page.locator("#records tbody").innerText(),/Current reference, KS2 · Year 5-6/);
      assert.doesNotMatch(await page.locator("#records tbody").innerText(),/Current reference, KS2 · Year 3-4/);
      await page.locator("#query").fill("");
      await page.selectOption("#view","old");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("153 of 153")&&document.querySelector("#count").textContent.includes("153 with reviewed"));
      assert.match(await page.locator("#overview").innerText(),/110\/110 · 153 current extract records reviewed/);
      await page.selectOption("#view","supplement");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("12 of 12")&&document.querySelector("#count").textContent.includes("12 with reviewed"));
      assert.match(await page.locator("#records tbody").innerText(),/Years 1–6 · KS1 and KS2/);
      assert.equal(await page.locator("#stage").isDisabled(),true);
      assert.ok(await page.locator('#records a[href*="#spoken-language--years-1-to-6"]').count()>=12);
      await page.selectOption("#view","old");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("153 of 153"));

      for(const [id,link] of [["contentdescriptor-read-writing-enough-heard-peers","share-what-they-have-written"],["contentdescriptor-read-written-appropriate-intonation-meaning","present-all-or-part"]]){
        await page.locator("#query").fill(id);
        await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 153"));
        assert.match(await page.locator("#records tbody").innerText(),/Moved to proposed guidance/);
        assert.match(await page.locator("#records tbody").innerText(),/non-statutory/);
        assert.ok(await page.locator('#records a[href*="'+link+'"]').count()>=1);
      }
      for(const [id,link,finding] of [["contentdescriptor-subordination-co-ordination","3666763f","Years 3–4 explicitly require subordinate clauses"],["contentdescriptor-present-past-tenses-progressive-form","b8e99a74","non-statutory guidance"]]){
        await page.locator("#query").fill(id);
        await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 153"));
        assert.match(await page.locator("#records tbody").innerText(),new RegExp(finding));
        assert.ok(await page.locator('#records a[href*="'+link+'"]').count()>=1);
      }
      for(const [id,link,finding] of [["contentdescriptor-present-perfect-form-verbs-contrast","6d6470a6","non-statutory guidance"],["contentdescriptor-modal-verbs-adverbs-indicate-degrees","/ks3","proposed KS3"],["contentdescriptor-semicolons-colons-dashes-mark-boundaries","/ks3","proposed KS3"]]){
        await page.locator("#query").fill(id);
        await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 153"));
        assert.match(await page.locator("#records tbody").innerText(),new RegExp(finding));
        assert.ok(await page.locator('#records a[href*="'+link+'"]').count()>=1);
      }
      await page.locator("#query").fill("contentdescriptor-draft-and-write");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("2 of 153"));
      const upperComposition=page.locator("#records tbody tr").filter({hasText:"English Year Group 5 & 6 Composition"});
      assert.match(await upperComposition.innerText(),/précis of longer passages is not restated/);
      assert.ok(await upperComposition.locator('a[href*="ca1579a6"]').count()>=1);
      await page.locator("#query").fill("contentdescriptor-evaluate-and-edit");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("2 of 153"));
      assert.ok(await page.locator('#records a[href*="26ba0c44"]').count()>=1);
      assert.ok(await page.locator('#records a[href*="76dbce88"]').count()>=1);
      await page.locator("#query").fill("contentdescriptor-apply-simple-spelling-rules-guidance");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("2 of 153"));
      assert.match(await page.locator("#records tbody").innerText(),/Syllable division/);
      assert.match(await page.locator("#records tbody").innerText(),/not two separate duties/);
      assert.ok(await page.locator('#records a[href*="English_Appendix_1"]').count()>=2);
      await page.locator("#query").fill("contentdescriptor-start-diagonal-horizontal-strokes-needed");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 153"));
      assert.match(await page.locator("#records tbody").innerText(),/Years 3–4/);
      await page.locator("#query").fill("contentdescriptor-spell-words-misspelt");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 153"));
      assert.match(await page.locator("#records tbody").innerText(),/statutory 100-word list.*non-statutory/);
      assert.ok(await page.locator('#records a[href*="practising-spelling-frequently-used"]').count()>=1);
      await page.locator("#query").fill("contentdescriptor-apply-growing-root-words-prefixes");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("2 of 153"));
      const upper=page.locator("#records tbody tr").filter({hasText:"English Year Group 5 & 6 Word Reading"});
      assert.match(await upper.innerText(),/Draft reference, KS2 · Year 5, 6/);
      const lower=page.locator("#records tbody tr").filter({hasText:"English Year Group 3 & 4 Word Reading"});
      assert.match(await lower.innerText(),/Draft reference, KS2 · Year 3, 4/);
      await page.locator("#query").fill("");
      await page.selectOption("#review","");
      await page.selectOption("#subject","languages");
      await page.selectOption("#view","draft");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("175 of 175")&&document.querySelector("#count").textContent.includes("175 with reviewed"));
      assert.match(await page.locator("#overview").innerText(),/175\/175 · 12 current bullets reviewed/);
      await page.selectOption("#review","reviewed");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("175 of 175"));
      await page.locator("#query").fill("ef434917");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 175"));
      assert.match(await page.locator("#records tbody").innerText(),/near future/);
      await page.locator("#query").fill("");
      await page.selectOption("#review","unreviewed");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("0 of 175"));
      assert.match(await page.locator("#modeNotice").innerText(),/does not require all three/);
      await page.selectOption("#review","");
      await page.locator("#query").fill("d8a5eeec");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 175")&&document.querySelector("#records tbody").textContent.includes("d8a5eeec"));
      const vocabRow=page.locator("#records tbody");
      assert.match(await vocabRow.innerText(),/English identifies the concept; use the chosen language only/);
      assert.match(await vocabRow.innerText(),/new.*French: nouveau \/ nouvelle.*Spanish: nuevo.*German: neu/s);
      const vocabDownloadPromise=page.waitForEvent("download");
      await page.locator("#export").click();
      const vocabCsv=fs.readFileSync(await (await vocabDownloadPromise).path(),"utf8");
      assert.match(vocabCsv,/English concept: new; French: nouveau \/ nouvelle; Spanish: nuevo; German: neu/);
      await page.locator("#query").fill("número");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("Numbers"));
      await page.selectOption("#review","");
      await page.locator("#query").fill("939bc5fa");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 175"));
      const soundRow=page.locator("#records tbody");
      assert.match(await soundRow.innerText(),/IPA above: teacher guidance/);
      assert.match(await soundRow.innerText(),/French: a, à, â/);
      assert.match(await soundRow.innerText(),/Spanish: a, á/);
      assert.match(await soundRow.innerText(),/German: a \(followed by two consonants/);
      assert.match(await soundRow.innerText(),/Non-statutory examples:/);
      const soundDownloadPromise=page.waitForEvent("download");
      await page.locator("#export").click();
      const soundCsv=fs.readFileSync(await (await soundDownloadPromise).path(),"utf8");
      assert.match(soundCsv,/language_sound_spelling_and_guidance/);
      assert.match(soundCsv,/Spanish: a, á; guidance examples:/);
      await page.locator("#query").fill("4387714d");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 175")&&document.querySelector("#records tbody").textContent.includes("4387714d"));
      assert.match(await soundRow.innerText(),/French: Not listed in this draft row/);
      await page.locator("#query").fill("");
      await page.selectOption("#view","old");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("12 of 12")&&document.querySelector("#count").textContent.includes("12 with reviewed"));
      await page.locator("#query").fill("contentdescriptor-broaden-vocabulary-ability-new-words");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 12"));
      assert.match(await page.locator("#records tbody").innerText(),/dictionary component is explicitly not required/);
      await page.locator("#query").fill("");
      await page.selectOption("#subject","mathematics");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("235 of 235")&&document.querySelector("#count").textContent.includes("186 with reviewed"));
      assert.match(await page.locator("#records tbody").innerText(),/Awaiting review/);
      await page.locator("#query").fill("contentdescriptor-recall-addition-subtraction-facts-20");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 235"));
      assert.match(await page.locator("#records tbody").innerText(),/proposed Year 3/);
      await page.locator("#query").fill("contentdescriptor-tell-write-time-five-minutes");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 235")&&document.querySelector("#records tbody").textContent.includes("contentdescriptor-tell-write-time-five-minutes"));
      assert.match(await page.locator("#records tbody").innerText(),/nearest five minutes and minute Year 4/);
      assert.match(await page.locator("#records tbody").innerText(),/proposed: Year 4/);
      await page.locator("#query").fill("contentdescriptor-find-name-write-fractions-length");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("contentdescriptor-find-name-write-fractions-length"));
      assert.match(await page.locator("#records tbody").innerText(),/Year 5/);
      await page.locator("#query").fill("");
      await page.selectOption("#view","draft");
      await page.selectOption("#review","reviewed");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("202 of 244"));
      await page.locator("#query").fill("85c03654");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 244")&&document.querySelector("#records tbody").textContent.includes("85c03654"));
      assert.match(await page.locator("#records tbody").innerText(),/two draft child requirements/);
      assert.equal(await page.locator("#records tbody .child li").count(),2);
      const moneyDownloadPromise=page.waitForEvent("download");await page.locator("#export").click();
      const moneyCSV=fs.readFileSync(await (await moneyDownloadPromise).path(),"utf8");assert.match(moneyCSV,/add and subtract to find money totals, differences and change/);
      await page.locator("#query").fill("1e6ff6a4");
      await page.waitForFunction(()=>document.querySelector("#count").textContent.includes("1 of 244")&&document.querySelector("#records tbody").textContent.includes("1e6ff6a4"));
      assert.equal(await page.locator("#records tbody .child li").count(),4);
      assert.match(await page.locator("#records tbody").innerText(),/maintaining a difference/);
      await page.locator("#query").fill("b207ac19");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("b207ac19"));
      assert.match(await page.locator("#records tbody").innerText(),/Current reference, KS2 · Year 4/);
      await page.locator("#query").fill("2f57382c");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("2f57382c"));
      assert.match(await page.locator("#records tbody").innerText(),/Current reference, KS2 · Year 3/);
      assert.doesNotMatch(await page.locator("#records tbody").innerText(),/Current reference, KS2 · Year 4/);
      await page.locator("#query").fill("");
      await page.selectOption("#review","");
      await page.selectOption("#view","old");
      await page.locator("#query").fill("contentdescriptor-fractions-add-subtract-fractions-same-denominator");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("contentdescriptor-fractions-add-subtract-fractions-same-denominator"));
      assert.match(await page.locator("#records tbody").innerText(),/Same-denominator addition\/subtraction moves to proposed Year 4/);

      await page.locator("#query").fill("contentdescriptor-count-0-negative-numbers");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("contentdescriptor-count-0-negative-numbers"));
      assert.match(await page.locator("#records tbody").innerText(),/proposed Year 6/);
      assert.match(await page.locator("#records tbody").innerText(),/Draft reference, KS2 · Year 6/);
      await page.locator("#query").fill("contentdescriptor-read-roman-numerals-100-c");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("contentdescriptor-read-roman-numerals-100-c"));
      assert.match(await page.locator("#records tbody").innerText(),/not repeated/);
      await page.locator("#query").fill("");
      await page.selectOption("#view","draft");
      await page.locator("#query").fill("d949eefa");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("d949eefa"));
      assert.equal(await page.locator("#records tbody .child li").count(),5);
      assert.match(await page.locator("#records tbody").innerText(),/five statutory child strategies/);
      await page.locator("#query").fill("0dae193f");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("0dae193f"));
      assert.match(await page.locator("#records tbody").innerText(),/newly explicit in primary mathematics/);
      await page.locator("#query").fill("7b881a51");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("7b881a51"));
      assert.match(await page.locator("#records tbody").innerText(),/not numerical probability/);

      await page.locator("#query").fill("1f826ade");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("1f826ade"));
      assert.match(await page.locator("#records tbody").innerText(),/current Year 6/);
      assert.match(await page.locator("#records tbody").innerText(),/Current reference, KS2 · Year 6/);
      await page.locator("#query").fill("8127fb7d");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("8127fb7d"));
      assert.match(await page.locator("#records tbody").innerText(),/no separate probability programme/);
      await page.locator("#query").fill("");
      await page.selectOption("#view","old");
      await page.locator("#query").fill("contentdescriptor-establish-number-100-prime-recall");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("contentdescriptor-establish-number-100-prime-recall"));
      assert.match(await page.locator("#records tbody").innerText(),/Neither determining primality/);
      assert.match(await page.locator("#records tbody").innerText(),/DfE proposed: KS3/);
      await page.locator("#query").fill("contentdescriptor-approximate-equivalences-metric-units-common");
      await page.waitForFunction(()=>document.querySelector("#records tbody").textContent.includes("contentdescriptor-approximate-equivalences-metric-units-common"));
      assert.match(await page.locator("#records tbody").innerText(),/not explicitly named/);
      await page.locator("#query").fill("");
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,"page width "+width);
      assert.deepEqual(failures,[]);
      await page.close();
    }
  }finally{await browser.close();}
  console.log("PASS primary curriculum: "+draftCount+" draft, "+childCount+" child, "+oldCount+" current, "+reviewCount+" reviewed; PE and shared-science views both directions, stages, reviewed filters, CSV, desktop and phone.");
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
