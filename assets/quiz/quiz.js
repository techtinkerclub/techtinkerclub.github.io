/* Tech Tinker Club Quiz Engine (with post-submit lock + instructions modal)
   -----------------------------------------------------------------------
   - Works with Canva-style JSON (top-level { weeks: {...} } or direct weeks object)
   - 12-week bar: shows all weeks; greyed if no questions or locked:true
   - MCQ and Drag&Drop (Match) question types
   - DnD FIX: dropping onto a filled zone returns the prior term to the pool
   - DnD FIX: you can always drag from a zone back to the pool
   - Lock after first submission: disables options/drag and hides Submit
   - Clearer Hint / Submit / Next buttons
   - Instructions modal: fetches /assets/quiz/instructions.html into a popup
*/

(function(){
  // ---------- tiny helpers ----------
  const qs  = (sel, el=document)=>el.querySelector(sel);
  const qsa = (sel, el=document)=>Array.from(el.querySelectorAll(sel));
  const log = (...a)=>console.debug('[TTC-QUIZ]', ...a);

  // Read JSON URL from <script data-questions="...">
  const quizParams=new URLSearchParams(location.search);
  const embedMode = quizParams.get('embed')==='1';
  const adventureRequested=quizParams.get('adventure')==='1';
  const adventureId=quizParams.get('qid'), adventureToken=quizParams.get('attempt');
  const adventureMode=(()=>{try{
    const ref=new URL(document.referrer);
    return adventureRequested&&embedMode&&window.parent!==window&&ref.origin===location.origin&&ref.pathname.replace(/\/$/,'')==='/quiz/adventure'&&
      quizParams.get('module')==='m11'&&quizParams.get('activity')==='practice'&&quizParams.get('level')==='core'&&
      ['w8-q1','cs-q111','cs-q112'].includes(adventureId)&&/^[A-Za-z0-9_-]{12,80}$/.test(adventureToken||'');
  }catch{return false;}})();
  const adventureMessage=(type,correct)=>{if(adventureMode)window.parent.postMessage({type,id:adventureId,attemptId:adventureToken,correct},location.origin);};
  if(embedMode)document.documentElement.classList.add('tqc-embed');
  const dataURL = document.currentScript.getAttribute('data-questions') || '/assets/quiz/questions.json';

  // ---------- state ----------
  const state = {
    weeks: {},
    currentWeek: null,
    mode: 'weeks',
    topics: null,
    modules:null,
    moduleSession:null,
    moduleSettings:null,
    moduleResults:[],
    topicSession: null,
    topicSettings: {topic:'all',skill:'all',length:'12'},
    idx: 0,
    score: 0,
    selected: null,     // MCQ selected index
    dragAnswers: {},    // for Match: defIndex -> termIndex
    order: [],
    leds: new Set(),
    hintUsed: false,
    locked: false       // lock current question after first submit
  };

  /* =========================
     Instructions modal (popup)
     ========================= */

  function ensureModalRoot(){
    let root = document.getElementById('tqc-modal-root');
    if (!root){
      root = document.createElement('div');
      root.id = 'tqc-modal-root';
      root.innerHTML = `
        <div class="tqc-modal" role="dialog" aria-modal="true" aria-labelledby="tqc-modal-title" hidden>
          <div class="tqc-modal__backdrop" data-close></div>
          <div class="tqc-modal__dialog" role="document">
            <button class="tqc-modal__close" type="button" aria-label="Close" data-close>&times;</button>
            <div class="tqc-card tqc-modal__card">
              <h2 id="tqc-modal-title" class="tqc-title">Instructions</h2>
              <div class="tqc-modal__content">
                <div class="tqc-loading">Loading…</div>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(root);

      // close on backdrop or X
      root.addEventListener('click', (e)=>{
        if (e.target.matches('[data-close]')) closeInstructionsModal();
      });

      // close on Esc
      document.addEventListener('keydown', (e)=>{
        const open = document.querySelector('.tqc-modal:not([hidden])');
        if (open && e.key === 'Escape') closeInstructionsModal();
      });
    }
    return root.querySelector('.tqc-modal');
  }

  function openInstructionsModalFromURL(url){
    const modal = ensureModalRoot();
    const content = modal.querySelector('.tqc-modal__content');
    content.innerHTML = '<div class="tqc-loading">Loading…</div>';
    modal.hidden = false;
    document.documentElement.classList.add('tqc-no-scroll');

    fetch(url, { cache: 'no-store' })
      .then(r => r.text())
      .then(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html');

        // Prefer <article class="tqi-article">, else <main>, else body
        const src = doc.querySelector('article.tqi-article') ||
                    doc.querySelector('main') ||
                    doc.body;

        content.innerHTML = '';

        // Wrap to inherit quiz look-and-feel
        const inner = document.createElement('div');
        inner.className = 'tqc-instructions-inner';
        inner.innerHTML = src.innerHTML;
        content.appendChild(inner);
      })
      .catch(err => {
        console.error('Failed to load instructions:', err);
        content.innerHTML = '<p>Sorry, the instructions could not be loaded right now.</p>';
      });
  }

  function closeInstructionsModal(){
    const modal = document.querySelector('.tqc-modal');
    if (!modal) return;
    modal.hidden = true;
    document.documentElement.classList.remove('tqc-no-scroll');
  }

  // Add "Instructions" button (opens modal and loads external page)
  function addInstructionsButtonTo(headerEl){
    if (!headerEl || headerEl.querySelector('.tqc-info-btn')) return;

    // ensure header is positioned for the absolute button
    if (getComputedStyle(headerEl).position === 'static'){
      headerEl.style.position = 'relative';
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'Instructions';
    btn.className = 'tqc-btn tqc-info-btn';
    btn.style.position = 'absolute';
    btn.style.top = '8px';
    btn.style.right = '16px';

    // open modal and fetch /assets/quiz/instructions.html
    btn.addEventListener('click', ()=>{
      const ver = 'v=20251023-quiz'; // change this string whenever you update instructions.html
      openInstructionsModalFromURL(`/assets/quiz/instructions.html?${ver}`);
    });

    headerEl.appendChild(btn);
  }

  // ---------- data load & normalize ----------
  async function loadData(){
    const res = await fetch(dataURL, { cache: 'no-store' });
    if(!res.ok) throw new Error('Cannot load questions.json');
    const json = await res.json();
    const weeksObj = json.weeks || json;
    state.weeks = normalizeWeeks(weeksObj);
    log('Loaded weeks:', Object.keys(state.weeks));
  }

  function normalizeWeeks(weeksObj){
    const out = {};
    for (const weekKey of Object.keys(weeksObj)){
      const w = weeksObj[weekKey] || {};
      out[weekKey] = {
        title:       w.title || `Week ${weekKey}`,
        description: w.description || '',
        locked:      !!w.locked,
        questions:   (w.questions || []).map(q => normalizeQuestion(q))
      };
    }
    return out;
  }

  function normalizeQuestion(q){
    const qq = { ...q };

    // type normalisation
    const t = (qq.type || '').toLowerCase().trim();
    if (t === 'multiple-choice' || t === 'mcq') qq.type = 'mcq';
    else if (t === 'drag-drop' || t === 'match') qq.type = 'match';

    // answer normalisation (mcq)
    if (typeof qq.answer === 'undefined' && typeof qq.correct !== 'undefined'){
      qq.answer = qq.correct;
    }

    if (qq.type === 'mcq'){
      qq.options = qq.options || [];
      if (typeof qq.answer !== 'number') qq.answer = 0;
    } else if (qq.type === 'match'){
      qq.terms = qq.terms || [];
      qq.definitions = qq.definitions || [];
      qq.correctMatches = qq.correctMatches || []; // defIndex -> termIndex
    }

    // optional fields
    qq.hint = qq.hint || '';
    qq.explanation = qq.explanation || '';
    qq.definition  = qq.definition || '';
    qq.code = qq.code || '';

    return qq;
  }

  // ---------- DOM helpers ----------
  function el(tag, cls, html){
    const e = document.createElement(tag);
    if (cls)  e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function getParam(name){
    const p = new URLSearchParams(location.search);
    return p.get(name);
  }


  // ---------- topic-based practice: same bank, separate metadata ----------
  const skillLabels = {
    knowledge:'Knowledge', 'trace/predict':'Trace / predict', debug:'Debug',
    arrange:'Arrange', modify:'Modify', complete:'Complete', match:'Match',
    'output-drawing':'Draw output'
  };
  let topicLoad = null;

  function currentSet(){
    return state.mode==='topics' ? state.topicSession : state.mode==='modules' ? state.moduleSession : state.weeks[state.currentWeek];
  }

  async function loadTopicData(){
    if (state.topics) return state.topics;
    if (topicLoad) return topicLoad;
    topicLoad = (async()=>{
      const paths=['/assets/quiz/topic-index.json','/assets/quiz/topic-questions.json'];
      const docs=await Promise.all(paths.map(async path=>{
        const response=await fetch(path,{cache:'no-store'});
        if (!response.ok) throw new Error('Could not load topic practice');
        return response.json();
      }));
      const [index,extension]=docs;
      if (index.version!==1 || extension.version!==1 || !Array.isArray(index.groups) || !Array.isArray(extension.questions))
        throw new Error('Unsupported topic index');
      const topicList=index.groups.flatMap(g=>g.topics);
      const topics=new Map(topicList.map(t=>[t.id,t]));
      if (topics.size!==topicList.length) throw new Error('Duplicate topic');
      const allQuestions=new Map(), available=[];
      for (const [week,w] of Object.entries(state.weeks)){
        for (const q of w.questions){
          if (allQuestions.has(q.id)) throw new Error('Duplicate question ID');
          allQuestions.set(q.id,q);
          if (!w.locked) available.push({q,origin:'Week '+week});
        }
      }
      for (const raw of extension.questions){
        const q=normalizeQuestion(raw);
        if (!q.id || allQuestions.has(q.id)) throw new Error('Duplicate extension ID');
        allQuestions.set(q.id,q);
        available.push({q,origin:'CS extension'});
      }
      for(const id of allQuestions.keys()){
        const m=index.questions?.[id];
        if (!m || !topics.has(m.topic) || !skillLabels[m.skill] ||
            (m.secondary||[]).some(t=>!topics.has(t)))
          throw new Error('Missing or invalid metadata for '+id);
      }
      if (Object.keys(index.questions).length!==allQuestions.size)
        throw new Error('Topic index does not match the question bank');
      state.topics={groups:index.groups,topics,items:available.map(item=>({...item,meta:index.questions[item.q.id]}))};
      return state.topics;
    })();
    try{return await topicLoad;} finally {topicLoad=null;}
  }

  function matchingItems(topic='all',skill='all'){
    return state.topics.items.filter(item=>
      (topic==='all'||item.meta.topic===topic||(item.meta.secondary||[]).includes(topic)) &&
      (skill==='all'||item.meta.skill===skill));
  }

  function mixedPractice(items,max){
    const ranks={easy:0,medium:1,'medium-hard':2,hard:3};
    const sorted=[...items].sort((a,b)=>(ranks[a.meta.difficulty]??1)-(ranks[b.meta.difficulty]??1));
    const buckets=new Map();
    for(const item of sorted){
      if (!buckets.has(item.meta.skill)) buckets.set(item.meta.skill,[]);
      buckets.get(item.meta.skill).push(item);
    }
    const chosen=[];
    while(chosen.length<max && Array.from(buckets.values()).some(bucket=>bucket.length)){
      for(const bucket of buckets.values()){
        if (bucket.length && chosen.length<max) chosen.push(bucket.shift());
      }
    }
    return chosen;
  }

  function writePracticeURL(){
    try {
      const url=new URL(location.href);
      cleanModuleURL(url);
      if (state.mode==='topics'){
        url.searchParams.delete('week');
        url.searchParams.set('topic',state.topicSettings.topic);
        url.searchParams.set('skill',state.topicSettings.skill);
        url.searchParams.set('length',state.topicSettings.length);
      } else {
        url.searchParams.delete('topic');
        url.searchParams.delete('skill');
        url.searchParams.delete('length');
        url.searchParams.set('week',state.currentWeek);
      }
      history.replaceState(null,'',url);
    } catch(error){log('Practice URL unchanged',error);}
  }

  function startTopic(settings,container,updateURL=true){
    const topic=state.topics.topics.has(settings.topic)?settings.topic:'all';
    let skill=skillLabels[settings.skill]?settings.skill:'all';
    let items=matchingItems(topic,skill);
    if (!items.length){skill='all';items=matchingItems(topic);}
    if (!items.length) return false;
    const length=['8','12','all'].includes(settings.length)?settings.length:'12';
    const max=length==='all'?items.length:Math.min(Number(length),items.length);
    const selected=mixedPractice(items,max);
    const title=topic==='all'?'Mixed topic practice':state.topics.topics.get(topic).label;
    const summary=topic==='all'?'A mix of computing concepts and question formats.':state.topics.topics.get(topic).summary;
    state.mode='topics';
    state.topicSettings={topic,skill,length};
    state.topicSession={title,description:summary+' '+selected.length+' of '+items.length+' available questions.',
      questions:selected.map(item=>item.q),items:selected};
    state.idx=0;state.score=0;state.selected=null;state.dragAnswers={};state.hintUsed=false;state.locked=false;
    if(updateURL)writePracticeURL();
    render(container);
    return true;
  }

  // ---------- teacher-facing curated course modules ----------
  let moduleLoad=null;
  async function loadModuleData(){
    if(state.modules)return state.modules;
    if(moduleLoad)return moduleLoad;
    moduleLoad=(async()=>{
      await loadTopicData();
      const response=await fetch('/assets/quiz/module-index.json',{cache:'no-store'});
      if(!response.ok)throw Error('Could not load module catalogue');
      state.modules=TTCModuleAssignments.validate(await response.json(),state.topics.items);
      return state.modules;
    })();
    try{return await moduleLoad;}finally{moduleLoad=null;}
  }
  function cleanModuleURL(url){
    for(const key of ['module','activity','level','count','seed','view','embed'])url.searchParams.delete(key);
  }
  function showModuleCatalogue(container,updateURL=true){
    state.mode='module-catalogue';
    if(updateURL){
      try{const url=new URL(location.href);cleanModuleURL(url);for(const k of ['week','topic','skill','length'])url.searchParams.delete(k);url.searchParams.set('view','modules');history.replaceState(null,'',url);}catch(e){log(e);}
    }
    container.replaceChildren();
    const card=el('div','tqc-card ttc-quiz');
    const header=el('div','tqc-header');header.appendChild(el('h1','tqc-title','Tech Tinker Club'));
    header.appendChild(el('p','tqc-sub','Physical computing course · 12 modules'));card.appendChild(header);
    modeBar(card,container);
    const panel=el('section','tqc-module-catalogue');
    panel.append(el('h2','tqc-topic-heading','Teaching modules'),el('p','tqc-topic-note','Choose a module, then open or share a fixed assignment. Core follows the taught sequence; extension is optional and never mixed in automatically. No account or pupil details are required.'));
    const fields=el('div','tqc-topic-fields');
    function field(label,id,tag){
      const holder=el('div','tqc-topic-field'),l=el('label','');l.textContent=label;l.htmlFor=id;
      const control=el(tag,'');control.id=id;holder.append(l,control);fields.appendChild(holder);return control;
    }
    const moduleSelect=field('Module','tqc-module-select','select');
    for(const m of state.modules.mods.values()){const o=el('option','');o.value=m.id;o.textContent=m.id.toUpperCase()+' — '+m.title;moduleSelect.append(o);}
    const level=field('Level','tqc-module-level','select');
    for(const [v,label] of [['core','Core'],['extension','Optional extension only']]){const o=el('option','');o.value=v;o.textContent=label;level.append(o);}
    const count=field('Question count','tqc-module-count','select');
    for(const [v,label] of [['','Activity default'],...Array.from({length:10},(_,i)=>[String(i+3),String(i+3)])]){const o=el('option','');o.value=v;o.textContent=label;count.append(o);}
    const seed=field('Assignment code (same code = same questions)','tqc-module-seed','input');seed.type='text';seed.maxLength=32;seed.value='ttc-course-v1';
    seed.pattern='[A-Za-z0-9_-]{1,32}';seed.required=true;seed.title='1–32 letters, numbers, hyphens or underscores';
    panel.append(fields);
    const detail=el('div','tqc-module-detail');panel.append(detail);
    function refresh(){
      const m=state.modules.mods.get(moduleSelect.value);
      detail.replaceChildren();
      const title=el('h3','');title.textContent=m.id.toUpperCase()+' · '+m.title;
      const summary=el('p','');summary.textContent=m.summary;detail.append(title,summary);
      const objectives=el('ul','tqc-module-objectives');
      m.objectives.forEach(o=>{const li=el('li','');li.textContent=o.label;objectives.append(li);});detail.append(objectives);
      if(m.id==='m12')detail.append(el('p','tqc-topic-note','Cumulative review after the eleven teaching modules. The independent project and teacher observation are separate assessment evidence.'));
      const lessons=el('p','tqc-module-lessons','Original project resources: ');
      m.lessonLinks.forEach((l,i)=>{if(i)lessons.append(document.createTextNode(' · '));const a=el('a','');a.href=l.url;a.textContent=l.label;lessons.append(a);});detail.append(lessons);
      const actions=el('div','tqc-module-activities');
      for(const [activity,value] of Object.entries(TTCModuleAssignments.activities)){
        const set=TTCModuleAssignments.assignment(state.modules,{module:m.id,activity,level:level.value,count:count.value,seed:seed.value});
        const group=el('div','tqc-module-activity');const button=el('a','tqc-btn');button.textContent=value.label;
        button.href=TTCModuleAssignments.url({module:m.id,activity,level:set.level,count:set.count,seed:set.seed});
        const desc=el('span','');desc.textContent=set.chosen.length+' / '+set.count+' questions'+(set.shortfall?' · shortfall '+set.shortfall:'')+(activity==='practice'&&m.id!=='m12'?' · current module only':'');
        if(!set.chosen.length||!seed.validity.valid){button.removeAttribute('href');button.setAttribute('aria-disabled','true');}
        group.append(button,desc);actions.append(group);
      }
      detail.append(actions);
      if(!seed.validity.valid)detail.append(el('p','tqc-topic-note','Use 1–32 letters, numbers, hyphens or underscores for the assignment code.'));
      const note=el('p','tqc-topic-note','Copy an activity link to assign the same question order to every learner. If a pool is thin, the quiz reports its actual size rather than borrowing untaught questions.');detail.append(note);
    }
    for(const control of [moduleSelect,level,count,seed])control.addEventListener('input',refresh);
    card.append(panel);container.append(card);refresh();
  }
  function startModule(settings,container,updateURL=true){
    const set=TTCModuleAssignments.assignment(state.modules,settings);
    if(!set)return false;
    if(adventureMode){const chosen=set.chosen.find(e=>e.q.id===adventureId&&e.course.module==='m11'&&e.course.level==='core');if(!chosen)return false;set.chosen=[chosen];set.count=1;set.shortfall=0;set.currentSelected=1;}
    state.mode='modules';state.moduleSettings=set;state.moduleResults=[];
    const activity=TTCModuleAssignments.activities[set.activity].label;
    const scope=set.module.id==='m12'?'Cumulative taught modules.':set.activity==='practice'?'Current module only.':set.currentSelected+' current-module question(s); remaining questions are retrieval of earlier modules.';
    const desc=adventureMode?'One core crystal challenge. Read the explanation before returning to the mine.':scope+' '+set.chosen.length+' of '+set.count+' requested. '+(set.shortfall?'Shortfall: '+set.shortfall+'; no untaught questions added. ':'')+(set.level==='extension'?'Optional extension only.':'Core learning.');
    state.moduleSession={title:set.module.id.toUpperCase()+' — '+set.module.title+' · '+activity,description:desc,questions:set.chosen.map(e=>e.q),items:set.chosen};
    state.idx=0;state.score=0;state.selected=null;state.dragAnswers={};state.hintUsed=false;state.locked=false;
    if(updateURL&&!adventureMode){try{history.replaceState(null,'',TTCModuleAssignments.url({module:set.module.id,activity:set.activity,level:set.level,count:set.count,seed:set.seed},embedMode));}catch(e){log(e);}}
    if(!set.chosen.length){
      container.replaceChildren();const card=el('div','tqc-card ttc-quiz');
      card.append(el('h2','',escapeText(state.moduleSession.title)),el('p','',escapeText(desc)));
      const back=el('a','tqc-btn','Try core learning');back.href=TTCModuleAssignments.url({module:set.module.id,activity:set.activity,level:'core',count:set.count,seed:set.seed},embedMode);
      if(set.level==='extension')card.append(back);
      if(!embedMode){const catalogue=el('a','tqc-btn','Module catalogue');catalogue.href='/quiz/?view=modules';card.append(catalogue);}
      container.append(card);return true;
    }
    render(container);return true;
  }

  function modeBar(card,container){
    const bar=el('div','tqc-mode-bar');
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label','Quiz practice mode');
    const weekBtn=el('button','tqc-btn','By week');
    const topicBtn=el('button','tqc-btn','By topic');
    const moduleBtn=el('button','tqc-btn','By module');
    weekBtn.type=topicBtn.type=moduleBtn.type='button';
    weekBtn.setAttribute('aria-pressed',String(state.mode==='weeks'));
    topicBtn.setAttribute('aria-pressed',String(state.mode==='topics'));
    moduleBtn.setAttribute('aria-pressed',String(state.mode==='modules'||state.mode==='module-catalogue'));
    const status=el('span','tqc-mode-status');
    status.setAttribute('role','status');
    weekBtn.addEventListener('click',()=>{
      if(state.mode!=='weeks')selectWeek(state.currentWeek,container);
    });
    topicBtn.addEventListener('click',async()=>{
      if(state.mode==='topics')return;
      topicBtn.disabled=true;
      status.textContent='Loading topic index…';
      try{
        await loadTopicData();
        if (bar.isConnected) startTopic(state.topicSettings,container);
      }catch(error){
        if(bar.isConnected)status.textContent='Topic practice is unavailable. You can still use every week.';
        console.error(error);
      }finally{topicBtn.disabled=false;}
    });
    moduleBtn.addEventListener('click',async()=>{
      if(state.mode==='module-catalogue')return;
      moduleBtn.disabled=true;status.textContent='Loading modules…';
      try{await loadModuleData();if(bar.isConnected)showModuleCatalogue(container);}catch(e){status.textContent='Module catalogue unavailable. Use the topic or week quizzes.';console.error(e);}finally{moduleBtn.disabled=false;}
    });
    bar.append(moduleBtn,topicBtn,weekBtn,status);
    card.appendChild(bar);
  }

  function topicControls(card,container){
    const panel=el('div','tqc-topic-panel');
    const title=el('h2','tqc-topic-heading','Computing learning pathway');
    const note=el('p','tqc-topic-note','Choose a topic from the pathway, or mix all topics. The original weekly quizzes are still available.');
    panel.append(title,note);
    const fields=el('div','tqc-topic-fields');
    function field(label,id){
      const holder=el('div','tqc-topic-field');
      const tag=el('label','');tag.textContent=label;tag.htmlFor=id;
      const select=el('select','');select.id=id;holder.append(tag,select);fields.appendChild(holder);return select;
    }
    function option(parent,value,label){
      const o=document.createElement('option');o.value=value;o.textContent=label;parent.appendChild(o);return o;
    }
    const topic=field('Topic','tqc-topic-select');
    option(topic,'all','All topics ('+matchingItems().length+')');
    for(const group of state.topics.groups){
      const optGroup=document.createElement('optgroup');optGroup.label=group.title;
      for(const t of group.topics){
        const count=matchingItems(t.id).length;
        const opt=option(optGroup,t.id,t.label+' ('+count+')');
        opt.disabled=count===0;
      }
      topic.appendChild(optGroup);
    }
    topic.value=state.topicSettings.topic;
    const skill=field('Question skill','tqc-skill-select');
    const length=field('Practice length','tqc-length-select');
    const start=el('button','tqc-btn tqc-topic-start','Start practice');
    start.type='button';
    const coverage=el('p','tqc-topic-coverage');
    coverage.setAttribute('role','status');
    function fillSkills(){
      const previous=skill.value||state.topicSettings.skill;
      skill.replaceChildren();
      option(skill,'all','All skills');
      const eligible=matchingItems(topic.value);
      for(const [id,label] of Object.entries(skillLabels)){
        const n=eligible.filter(x=>x.meta.skill===id).length;
        if(n)option(skill,id,label+' ('+n+')');
      }
      skill.value=Array.from(skill.options).some(o=>o.value===previous)?previous:'all';
      fillLengths();
    }
    function fillLengths(){
      const previous=length.value||state.topicSettings.length;
      const n=matchingItems(topic.value,skill.value).length;
      length.replaceChildren();
      if(n>=8)option(length,'8','8 questions');
      if(n>=12)option(length,'12','12 questions');
      option(length,'all','All '+n+' available');
      length.value=Array.from(length.options).some(o=>o.value===previous)?previous:'all';
      coverage.textContent=n+' questions available. '+(length.value==='all'?'Use all of them.':'Mixed skills where available. Choose All for the full set.');
      start.disabled=n===0;
    }
    topic.addEventListener('change',fillSkills);
    skill.addEventListener('change',fillLengths);
    length.addEventListener('change',()=>{coverage.textContent=matchingItems(topic.value,skill.value).length+' questions available.';});
    start.addEventListener('click',()=>startTopic({topic:topic.value,skill:skill.value,length:length.value},container));
    panel.append(fields,coverage,start);
    const pathway=el('details','tqc-pathway');
    pathway.appendChild(el('summary','','Browse pathway and coverage'));
    for(const group of state.topics.groups){
      const section=el('div','tqc-pathway-group');
      const h=el('h3','');h.textContent=group.title;section.appendChild(h);
      for(const t of group.topics){
        const count=matchingItems(t.id).length;
        const b=el('button','tqc-btn tqc-pathway-topic');
        b.type='button';
        b.textContent=t.label+' · '+count;
        b.disabled=!count;
        b.title=t.summary;
        b.addEventListener('click',()=>{topic.value=t.id;fillSkills();topic.focus();});
        section.appendChild(b);
      }
      pathway.appendChild(section);
    }
    const ext=el('p','tqc-topic-note','CS extension is introductory enrichment for upper KS2 / early KS3, not a claim of full curriculum coverage. Testing & debugging includes cross-topic questions, so some counts overlap.');
    pathway.appendChild(ext);
    panel.appendChild(pathway);
    card.appendChild(panel);
    fillSkills();
  }

  // ---------- render root ----------
  function render(container){
    container.innerHTML = '';

    const card = el('div','tqc-card ttc-quiz');

    // Header
    const header = el('div','tqc-header');
    header.appendChild(el('h1','tqc-title','Tech Tinker Club'));
    header.appendChild(el('p','tqc-sub',state.mode==='modules'?'Physical computing course':state.mode==='topics'?'Micro:bit and computer science — practise by topic!':'Micro:bit learning adventures — choose a week!'));
    if(!embedMode){card.appendChild(header);addInstructionsButtonTo(header);modeBar(card,container);}
    if(state.mode==='modules'){
      if(!embedMode){const link=el('a','tqc-module-back','Module catalogue / change assignment');link.href='/quiz/?view=modules';card.append(link);}
    }else if(state.mode==='topics'){
      topicControls(card,container);
    }else{
   // Weeks bar – show all 14; greyed if locked or no questions
   const weeksBar = el('div','tqc-weeks');
   
   // change this number if you ever want more / fewer weeks
   const maxWeeks = 14;
   const allWeeks = Array.from({ length: maxWeeks }, (_, i) => String(i + 1));
   
   allWeeks.forEach((wk) => {
     const exists = !!state.weeks[wk];
     const hasQs  = exists && Array.isArray(state.weeks[wk].questions) && state.weeks[wk].questions.length > 0;
     const locked = exists && state.weeks[wk].locked === true;
   
     const b = el('button', 'tqc-btn', `Week ${wk}`);
     if (String(state.currentWeek) === wk) b.setAttribute('aria-current', 'true');
   
     if (!exists || !hasQs || locked) {
       b.disabled = true;
       b.title = locked ? 'Coming soon (locked)' : 'Coming soon';
     } else {
       b.addEventListener('click', () => selectWeek(wk, container));
     }
     weeksBar.appendChild(b);
   });

    card.appendChild(weeksBar);
    }

    // Active week or topic exercise
    const w = currentSet();
    const info=el('div','tqc-info');
    const infoTitle=el('strong','');infoTitle.textContent=w.title;
    const infoText=el('div','');infoText.textContent=w.description||'';
    info.append(infoTitle,infoText);
    card.appendChild(info);

    // Score strip
    const score = el('div','tqc-score');
    score.innerHTML = `
      <div class="item"><div class="num" id="qcur">${state.idx+1}</div><div class="label">Question</div></div>
      <div class="item"><div class="num" id="qtot">${w.questions.length}</div><div class="label">Total</div></div>
      <div class="item"><div class="num" id="qscore">${state.score}</div><div class="label">Score</div></div>
      <div class="item"><div class="num" id="qprog">0%</div><div class="label">Progress</div></div>
    `;
    card.appendChild(score);

    // Progress
    const prog = el('div','tqc-progress');
    const bar  = el('div','tqc-progress-bar');
    const fill = el('span','tqc-progress-fill'); fill.id = 'tqc-fill';
    bar.appendChild(fill);
    prog.appendChild(bar);
    card.appendChild(prog);

    // Question host
    const qwrap = el('div'); qwrap.id = 'tqc-qwrap';
    card.appendChild(qwrap);

    container.appendChild(card);
    renderQuestion();
  }

  function pct(){
    const w = currentSet();
    return Math.round(((state.idx+1)/w.questions.length)*100);
  }


  // ---------- MakeCode Blocks pilot ----------
  // Only explicitly paired, author-reviewed programs are sent to the official
  // micro:bit renderer. Pseudocode stays available if rendering is unavailable.

  const makeCodeOrigin = 'https://makecode.microbit.org';
  const renderedBlocks = new Map();
  const pendingBlocks = new Map();
  let blockFrame = null, blockReady = false, blockSequence = 0;
  let blockStartupTimer = null, activeBlockId = null;
  let preferredCodeView = 'blocks';

  function pumpBlockQueue(){
    if (!blockReady || !blockFrame || activeBlockId !== null || !pendingBlocks.size) return;
    const [id,entry] = pendingBlocks.entries().next().value;
    activeBlockId = id;
    // The timeout starts when this request is actually sent, not while the
    // iframe is starting or another snippet is being rendered.
    entry.timer = setTimeout(()=>{
      if (activeBlockId !== id) return;
      pendingBlocks.delete(id);
      activeBlockId = null;
      entry.reject(new Error('MakeCode render timed out.'));
      pumpBlockQueue();
    },30000);
    blockFrame.contentWindow.postMessage({
      type:'renderblocks', id, code:entry.code, ...(entry.snippet?{options:{snippetMode:true}}:{})
    }, makeCodeOrigin);
  }

  function onMakeCodeMessage(event){
    if (!blockFrame || event.origin !== makeCodeOrigin || event.source !== blockFrame.contentWindow) return;
    const msg = event.data;
    if (!msg || msg.source !== 'makecode') return;
    if (msg.type === 'renderready'){
      if (blockReady) return;
      clearTimeout(blockStartupTimer);
      blockStartupTimer = null;
      blockReady = true;
      pumpBlockQueue();
      return;
    }
    if (msg.type !== 'renderblocks' || msg.id !== activeBlockId || !pendingBlocks.has(msg.id)) return;
    const entry = pendingBlocks.get(msg.id);
    clearTimeout(entry.timer);
    pendingBlocks.delete(msg.id);
    activeBlockId = null;
    // Use only an image data URI in an <img>, never insert remote SVG markup.
    if (msg.error || typeof msg.uri !== 'string' ||
        !/^data:image\/(?:svg\+xml|png)(?:;[^,]*)?,/i.test(msg.uri) ||
        msg.uri.length > 2000000){
      entry.reject(new Error('MakeCode could not render these blocks.'));
      pumpBlockQueue();
      return;
    }
    const result = {uri:msg.uri,
      width:Number.isFinite(msg.width) && msg.width > 0 ? msg.width : null,
      height:Number.isFinite(msg.height) && msg.height > 0 ? msg.height : null};
    renderedBlocks.set(entry.key,result);
    entry.resolve(result);
    pumpBlockQueue();
  }

  function requestBlocks(code,snippet=false){
    const key = JSON.stringify([snippet,code]);
    if (renderedBlocks.has(key)) return Promise.resolve(renderedBlocks.get(key));
    for (const entry of pendingBlocks.values()){
      if (entry.key === key) return entry.promise;
    }
    const id = 'ttc-blocks-' + (++blockSequence);
    const entry = {code,key,snippet};
    entry.promise = new Promise((resolve,reject)=>{
      entry.resolve = resolve;
      entry.reject = reject;
    });
    pendingBlocks.set(id,entry);
    if (!blockFrame){
      blockReady = false;
      window.addEventListener('message',onMakeCodeMessage);
      blockFrame = document.createElement('iframe');
      blockFrame.title = 'Microsoft MakeCode block renderer';
      blockFrame.setAttribute('aria-hidden','true');
      blockFrame.tabIndex = -1;
      blockFrame.style.cssText = 'position:absolute;width:1px;height:1px;border:0;left:-10000px;top:0;';
      blockFrame.src = makeCodeOrigin + '/--docs?render=1&lang=en';
      // The official iframe may need to download its compiler and block
      // definitions on a cold connection; give that startup its own limit.
      blockStartupTimer = setTimeout(()=>{
        if (blockReady) return;
        pendingBlocks.forEach(item=>item.reject(new Error('MakeCode renderer startup timed out.')));
        pendingBlocks.clear();
        if (blockFrame) blockFrame.remove();
        blockFrame = null;
        blockStartupTimer = null;
        window.removeEventListener('message',onMakeCodeMessage);
      },75000);
      document.body.appendChild(blockFrame);
    }
    pumpBlockQueue();
    return entry.promise;
  }

  function appendProgram(card,q){
    const code = el('pre','tqc-code');
    code.textContent = q.code;
    if (typeof q.makecode !== 'string' || !q.makecode.trim()){
      card.appendChild(code);
      return;
    }
    const controls = el('div','tqc-code-toggle');
    const blocksBtn = el('button','tqc-btn','MakeCode Blocks');
    const pseudoBtn = el('button','tqc-btn','Pseudocode');
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','Program representation');
    blocksBtn.type = pseudoBtn.type = 'button';
    controls.append(blocksBtn,pseudoBtn);
    const pane = el('div','tqc-blocks-view');
    const status = el('p','tqc-blocks-status');
    status.setAttribute('role','status');
    pane.appendChild(status);
    card.append(controls,pane,code);
    let view = q.preferredView === 'pseudo' || q.preferredView === 'blocks'
      ? q.preferredView : preferredCodeView;
    let ticket = 0;
    async function show(next,remember=false){
      view = next;
      if (remember) preferredCodeView = next;
      const current = ++ticket;
      blocksBtn.setAttribute('aria-pressed',String(next==='blocks'));
      pseudoBtn.setAttribute('aria-pressed',String(next==='pseudo'));
      if (next === 'pseudo'){
        pane.hidden = true;
        code.hidden = false;
        return;
      }
      pane.hidden = false;
      code.hidden = false;
      pane.replaceChildren(status);
      status.textContent = 'Loading real MakeCode blocks… Pseudocode is shown below while you wait.';
      try {
        const result = await requestBlocks(q.makecode);
        if (ticket !== current || !card.isConnected || view !== 'blocks') return;
        const img = document.createElement('img');
        img.src = result.uri;
        img.alt = 'MakeCode block programme. Select Pseudocode for its text equivalent.';
        img.addEventListener('error',()=>{
          if (ticket !== current || !card.isConnected || view !== 'blocks') return;
          pane.replaceChildren(status);
          status.textContent = 'The block image could not load. Use the equivalent pseudocode below.';
          code.hidden = false;
        },{once:true});
        await img.decode();
        if (ticket !== current || !card.isConnected || view !== 'blocks') return;
        // Fit the complete programme in the question by default. An enlarged
        // view uses the source resolution without stretching an image or making
        // the answers move an entire screen below the code.
        const controls = el('div','tqc-blocks-tools');
        const zoom = el('button','tqc-btn','Enlarge blocks');
        zoom.type = 'button';
        zoom.setAttribute('aria-expanded','false');
        controls.appendChild(zoom);
        const scroll = el('div','tqc-blocks-scroll');
        scroll.setAttribute('aria-label','MakeCode programme image');
        scroll.appendChild(img);
        // Use the dimensions reported by MakeCode (which can be smaller
        // than its high-density bitmap). Never stretch above the source size.
        const logicalWidth = Math.min(img.naturalWidth,result.width || img.naturalWidth);
        const logicalHeight = Math.min(img.naturalHeight,result.height || img.naturalHeight);
        img.style.setProperty('--tqc-native-width',logicalWidth + 'px');
        img.style.setProperty('--tqc-native-height',logicalHeight + 'px');
        img.style.setProperty('--tqc-detail-width',
          Math.min(img.naturalWidth,Math.max(320,Math.round(logicalWidth * 1.5),
            Math.round(img.naturalWidth / 2))) + 'px');
        pane.dataset.expanded = 'false';
        zoom.addEventListener('click',()=>{
          const enlarged = pane.dataset.expanded !== 'true';
          pane.dataset.expanded = String(enlarged);
          zoom.textContent = enlarged ? 'Fit blocks' : 'Enlarge blocks';
          zoom.setAttribute('aria-expanded',String(enlarged));
          scroll.tabIndex = enlarged ? 0 : -1;
          if (!enlarged) { scroll.scrollTop = 0; scroll.scrollLeft = 0; }
        });
        const credit = el('p','tqc-blocks-credit','Rendered by Microsoft MakeCode for micro:bit.');
        pane.replaceChildren(controls,scroll,credit);
        code.hidden = true;
      } catch (error){
        if (ticket !== current || !card.isConnected || view !== 'blocks') return;
        status.textContent = 'Blocks are temporarily unavailable. Use the equivalent pseudocode below or select MakeCode Blocks to retry.';
        code.hidden = false;
      }
    }
    blocksBtn.addEventListener('click',()=>show('blocks',true));
    pseudoBtn.addEventListener('click',()=>show('pseudo',true));
    // The question card is appended synchronously by the caller.
    queueMicrotask(()=>show(view));
  }


  // ---------- Code Workshop interactive question types ----------
  function miniBlock(label,source,snippetMode=true){
    const box = el('span','tqc-mini-block');
    const text = el('span','tqc-mini-label');
    text.textContent = label;
    box.appendChild(text);
    if (typeof source !== 'string' || !source.trim()) return box;
    const status = el('span','tqc-mini-status','Loading blocks…');
    box.appendChild(status);
    requestBlocks(source,snippetMode).then(async result=>{
      const image = document.createElement('img');
      image.alt = ''; // The equivalent, always-visible text names the instruction.
      image.draggable = false;
      image.src = result.uri;
      await image.decode();
      if (!box.isConnected) return;
      image.style.maxWidth = 'min(100%, ' + Math.min(image.naturalWidth,result.width || image.naturalWidth) + 'px)';
      status.replaceWith(image);
    }).catch(()=>{
      if (box.isConnected) status.textContent = 'Block picture unavailable';
    });
    return box;
  }

  function renderOrdering(card,q){
    const slots=Array.isArray(q.orderSlots)&&q.orderSlots.length===q.pieces.length?q.orderSlots:null;
    const intro = el('p','tqc-workshop-help',slots?'Drag or use Move up / Move down to put each instruction in its labelled program slot.':'Drag a block to reorder it, or use Move up / Move down. The program runs from top to bottom.');
    const list = el('ol','tqc-order-list');
    list.setAttribute('aria-label','Program block order');
    const live = el('p','tqc-workshop-status');
    live.setAttribute('role','status');
    const rows = new Map();
    state.order = q.pieces.map(p=>p.id);
    function update(){
      state.order.forEach((id,index)=>{
        const row = rows.get(id);
        list.appendChild(row);
        row.querySelector('.tqc-order-position').textContent = String(index+1);
        const slot=row.querySelector('.tqc-order-slot');if(slot)slot.textContent=slots[index];
        row.querySelector('.tqc-move-up').disabled = state.locked || index===0;
        row.querySelector('.tqc-move-down').disabled = state.locked || index===state.order.length-1;
      });
    }
    function move(id,to,focusButton){
      if (state.locked) return;
      const from = state.order.indexOf(id);
      if (from<0 || to<0 || to>=state.order.length || from===to) return;
      state.order.splice(from,1);
      state.order.splice(to,0,id);
      update();
      live.textContent = 'Moved ' + q.pieces.find(p=>p.id===id).label + ' to position ' + (to+1) + '.';
      if (focusButton){
        const row=rows.get(id);
        const target=row.querySelector(focusButton);
        const alternate=row.querySelector(focusButton==='.tqc-move-up'?'.tqc-move-down':'.tqc-move-up');
        (target.disabled ? alternate : target).focus();
      }
    }
    q.pieces.forEach(piece=>{
      const row = el('li','tqc-order-row');
      row.dataset.pieceId = piece.id;
      const grip = el('span','tqc-order-grip','☰');
      grip.setAttribute('aria-hidden','true');
      const pos = el('span','tqc-order-position');
      const content = miniBlock(piece.label,piece.makecode);
      if(slots){const label=el('small','tqc-order-slot');label.style.cssText='display:block;font-weight:700;color:inherit;margin-bottom:.25rem';content.prepend(label);}
      const buttons = el('div','tqc-move-tools');
      const up = el('button','tqc-btn tqc-move-up','↑ Up');
      const down = el('button','tqc-btn tqc-move-down','↓ Down');
      up.type = down.type = 'button';
      up.setAttribute('aria-label','Move ' + piece.label + ' up');
      down.setAttribute('aria-label','Move ' + piece.label + ' down');
      up.addEventListener('click',()=>move(piece.id,state.order.indexOf(piece.id)-1,'.tqc-move-up'));
      down.addEventListener('click',()=>move(piece.id,state.order.indexOf(piece.id)+1,'.tqc-move-down'));
      buttons.append(up,down);
      row.append(grip,pos,content,buttons);
      row.draggable = true;
      row.addEventListener('dragstart',event=>{
        if (state.locked){event.preventDefault();return;}
        event.dataTransfer.setData('text/plain',piece.id);
        event.dataTransfer.effectAllowed='move';
        row.classList.add('tqc-order-dragging');
      });
      row.addEventListener('dragend',()=>row.classList.remove('tqc-order-dragging'));
      row.addEventListener('dragover',event=>{if (!state.locked) event.preventDefault();});
      row.addEventListener('drop',event=>{
        if (state.locked) return;
        event.preventDefault();
        const id=event.dataTransfer.getData('text/plain');
        if (rows.has(id)) move(id,state.order.indexOf(piece.id));
      });
      rows.set(piece.id,row);
    });
    card.append(intro,list,live);
    update();
  }

  function renderLedGrid(card,q){
    const intro = el('p','tqc-workshop-help','Tap or click LEDs to switch them on and off. You can also use Tab and Space.');
    const labels = el('div','tqc-led-label','x → 0 to 4; y ↓ 0 to 4');
    const grid = el('div','tqc-led-grid');
    grid.setAttribute('role','group');
    grid.setAttribute('aria-label','5 by 5 micro:bit LED display');
    const live = el('p','tqc-workshop-status','0 LEDs on');
    live.setAttribute('role','status');
    state.leds = new Set();
    for (let n=0;n<25;n++){
      const x=n%5, y=Math.floor(n/5);
      const cell=el('button','tqc-led-cell');
      cell.type='button';
      cell.dataset.led=String(n);
      cell.setAttribute('aria-label','LED x ' + x + ', y ' + y);
      cell.setAttribute('aria-pressed','false');
      cell.addEventListener('click',()=>{
        if (state.locked) return;
        if (state.leds.has(n)) state.leds.delete(n); else state.leds.add(n);
        cell.setAttribute('aria-pressed',String(state.leds.has(n)));
        live.textContent=state.leds.size + ' LEDs on';
      });
      grid.appendChild(cell);
    }
    const reset=el('button','tqc-btn tqc-led-reset','Clear LEDs');
    reset.type='button';
    reset.addEventListener('click',()=>{
      if (state.locked) return;
      state.leds.clear();
      qsa('.tqc-led-cell',grid).forEach(cell=>cell.setAttribute('aria-pressed','false'));
      live.textContent='0 LEDs on';
    });
    card.append(intro,labels,grid,reset,live);
  }

  function renderBlockChoices(card,q){
    const grid=el('div','tqc-options tqc-block-choices');
    grid.setAttribute('role','group');
    grid.setAttribute('aria-label','Choose a MakeCode block');
    q.options.forEach((label,i)=>{
      const button=el('button','tqc-option tqc-block-choice');
      button.type='button';
      button.setAttribute('aria-pressed','false');
      // A complete candidate program must retain its startup wrapper. Bare replacement
      // instructions and assembly pieces continue to use the renderer's snippet mode.
      const snippetMode = q.blockOptionModes?.[i] !== 'program';
      button.appendChild(miniBlock(label,q.blockOptions[i],snippetMode));
      button.addEventListener('click',()=>{
        if (state.locked) return;
        qsa('.tqc-option',grid).forEach(x=>{
          x.removeAttribute('aria-selected');
          x.setAttribute('aria-pressed','false');
        });
        button.setAttribute('aria-selected','true');
        button.setAttribute('aria-pressed','true');
        state.selected=i;
      });
      grid.appendChild(button);
    });
    card.appendChild(grid);
  }

  // ---------- render a question ----------
  function renderQuestion(){
    const w = currentSet();
    const q = w.questions[state.idx];

    // reset per-question state
    state.locked = false;
    state.selected = null;
    state.hintUsed = false;

    qs('#qcur').textContent = state.idx+1;
    qs('#qtot').textContent = w.questions.length;
    qs('#qscore').textContent = state.score;
    qs('#qprog').textContent  = `${pct()}%`;
    qs('#tqc-fill').style.width = `${pct()}%`;

    const box = qs('#tqc-qwrap'); box.innerHTML = '';
    const card = el('div','tqc-qcard');

    card.appendChild(el('div','tqc-qnum',`Question ${state.idx+1}`));
    // Topic metadata remains available to filters and the learning pathway, not on student question cards.
    card.appendChild(el('div','tqc-qtext', q.question));

    if (q.code) appendProgram(card,q);

    // hint panel region (empty until clicked)
    const hintHost = el('div',''); hintHost.id = 'tqc-hint';
    card.appendChild(hintHost);

    if (q.type === 'order'){
      renderOrdering(card,q);
    } else if (q.type === 'led-grid'){
      renderLedGrid(card,q);
    } else if (q.type === 'block-choice'){
      renderBlockChoices(card,q);
    } else if (q.type === 'match'){
      // --------- DRAG & DROP ----------
      const dd = el('div','tqc-dd');

      // LEFT (pool)
      const left = el('div','tqc-col');
      left.appendChild(el('div','tqc-col-h','📝 Terms'));
      const pool = el('div','tqc-pool'); pool.id = 'tqc-pool';
      const order = [...q.terms.keys()];
      for (let i=order.length-1; i>0; i--){
        const j = Math.floor(Math.random()*(i+1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      order.forEach(idx=>{
        const t = el('div','tqc-term', q.terms[idx]);
        t.draggable = true;
        t.dataset.termIndex = String(idx);
        t.addEventListener('dragstart', onDragStart);
        t.addEventListener('dragend', onDragEnd);
        pool.appendChild(t);
      });
      left.appendChild(pool);

      // Make the pool a valid drop target (to return terms)
      pool.addEventListener('dragover', evt => { if (!state.locked) evt.preventDefault(); });
      pool.addEventListener('drop', (evt)=>{
        if (state.locked) return;
        evt.preventDefault();
        const termIndex = evt.dataTransfer.getData('text/plain');
        if (termIndex === '' || termIndex == null) return;
        const dragged = qs(`.tqc-term[data-term-index="${termIndex}"]`);
        if (dragged) pool.appendChild(dragged);
      });

      // RIGHT (defs)
      const right = el('div','tqc-col');
      right.appendChild(el('div','tqc-col-h','📖 Definitions'));
      const rwrap = el('div');
      q.definitions.forEach((d, i)=>{
        const z = el('div','tqc-drop', d);
        z.dataset.defIndex = String(i);
        z.addEventListener('dragover', e => { if (!state.locked) e.preventDefault(); });
        z.addEventListener('dragenter', e => { if (!state.locked) z.classList.add('drag-over'); });
        z.addEventListener('dragleave', e => z.classList.remove('drag-over'));
        z.addEventListener('drop', e => { if (!state.locked) onDropZone(e, pool); });
        rwrap.appendChild(z);
      });
      right.appendChild(rwrap);

      dd.appendChild(left);
      dd.appendChild(right);
      card.appendChild(dd);

      state.dragAnswers = {}; // reset
    } else {
      // --------- MCQ ----------
      const grid = el('div','tqc-options');
      q.options.forEach((opt, i)=>{
        const o = el('div','tqc-option', opt);
        o.addEventListener('click', ()=>{
          if (state.locked) return;
          qsa('.tqc-option', grid).forEach(x=>x.removeAttribute('aria-selected'));
          o.setAttribute('aria-selected','true');
          state.selected = i;
        });
        grid.appendChild(o);
      });
      card.appendChild(grid);
    }

    // Actions: Hint (only if exists) + Submit
    const actions = el('div','tqc-actions');

    if (q.hint && q.hint.trim().length && !(state.mode==='modules'&&state.moduleSettings.activity==='checkpoint')){
      const hintBtn = el('button','tqc-hint','💡 Hint');
      hintBtn.addEventListener('click', ()=>{
        if (state.hintUsed || state.locked) return;
        state.hintUsed = true;
        hintBtn.disabled = true;
        const hp = el('div','tqc-hint-panel', `<strong>Hint:</strong> ${q.hint}`);
        qs('#tqc-hint').appendChild(hp);
      });
      actions.appendChild(hintBtn);
    }

    const submitBtn = el('button','tqc-submit','Submit Answer');
    submitBtn.addEventListener('click', submitAnswer);
    actions.appendChild(submitBtn);

    card.appendChild(actions);

    const fb = el('div','tqc-feedback'); fb.id = 'tqc-fb';
    card.appendChild(fb);

    box.appendChild(card);
  }

  // ---------- DnD handlers ----------
  function onDragStart(e){
    if (state.locked) { e.preventDefault(); return; }
    e.dataTransfer.setData('text/plain', e.target.dataset.termIndex);
    e.target.classList.add('dragging');
  }
  function onDragEnd(e){
    e.target.classList.remove('dragging');
  }

  // Drop onto a definition zone
  function onDropZone(evt, poolEl){
    evt.preventDefault();
    const z = evt.currentTarget;
    z.classList.remove('drag-over');

    const termIndex = evt.dataTransfer.getData('text/plain');
    if (termIndex === '' || termIndex == null) return;

    const dragged = qs(`.tqc-term[data-term-index="${termIndex}"]`);
    if (!dragged) return;

    // If zone already has a term, return it to pool
    const existing = z.querySelector('.tqc-term');
    if (existing) poolEl.appendChild(existing);

    z.appendChild(dragged);
  }

  // ---------- submit & feedback ----------
  function submitAnswer(){
    if (state.locked) return; // block double submit

    const w = currentSet();
    const q = w.questions[state.idx];
    let isCorrect = false;

    if (q.type === 'order'){
      isCorrect = state.order.length===q.correctOrder.length && state.order.every((id,i)=>id===q.correctOrder[i]);
      qsa('.tqc-order-row').forEach((row,i)=>{
        row.classList.add(state.order[i]===q.correctOrder[i]?'correct':'incorrect');
        row.draggable=false;
      });
      qsa('.tqc-move-tools button').forEach(button=>button.disabled=true);
    } else if (q.type === 'led-grid'){
      const wanted = new Set(q.lit);
      isCorrect = state.leds.size===wanted.size && Array.from(state.leds).every(n=>wanted.has(n));
      qsa('.tqc-led-cell').forEach(cell=>{
        const n=Number(cell.dataset.led), on=state.leds.has(n), correct=wanted.has(n);
        if (on!==correct) cell.classList.add(correct?'tqc-led-missed':'tqc-led-extra');
        cell.disabled=true;
        cell.setAttribute('aria-label',cell.getAttribute('aria-label') + (correct?', should be on':', should be off'));
      });
      qs('.tqc-led-reset').disabled=true;
      const key=el('p','tqc-workshop-help','Yellow outline: missed LED. Pink outline: LED that should be off.');
      qs('.tqc-led-grid').after(key);
    } else if (q.type === 'match'){
      // Build answers from zones
      const zones = qsa('.tqc-drop');
      state.dragAnswers = {};
      zones.forEach(z=>{
        const defIndex = Number(z.dataset.defIndex);
        const term = z.querySelector('.tqc-term');
        if (term){
          state.dragAnswers[defIndex] = Number(term.dataset.termIndex);
        }
      });

      // Must fill all zones correctly
      isCorrect = zones.every((z, i)=>{
        const user = state.dragAnswers[i];
        return typeof user === 'number' && user === q.correctMatches[i];
      });

      // Zone feedback
      zones.forEach((z, i)=>{
        z.classList.remove('correct','incorrect');
        const user = state.dragAnswers[i];
        if (typeof user === 'number'){
          z.classList.add(user === q.correctMatches[i] ? 'correct' : 'incorrect');
        }
      });

    } else {
      // MCQ
      if (state.selected === null) return; // nothing picked
      isCorrect = state.selected === q.answer;

      const opts = qsa('.tqc-option');
      opts.forEach((o,i)=>{
        o.classList.remove('correct','incorrect');
        if (i === q.answer) o.classList.add('correct');
        else if (i === state.selected && !isCorrect) o.classList.add('incorrect');
      });
    }

    if (isCorrect) state.score++;
    if(state.mode==='modules')state.moduleResults.push({id:q.id,correct:isCorrect,objective:w.items[state.idx].course.objective});
    qs('#qscore').textContent = state.score;

    // ---- lock the UI so the user can’t change & resubmit ----
    state.locked = true;

    // 1) Disable/Hide Submit
    const submitBtn = qs('.tqc-submit');
    if (submitBtn){
      submitBtn.disabled = true;
      submitBtn.classList.add('tqc-hidden');
      submitBtn.setAttribute('aria-disabled','true');
    }

    // 2) Disable Hint (if present)
    const hintBtn = qs('.tqc-hint');
    if (hintBtn){
      hintBtn.disabled = true;
      hintBtn.setAttribute('aria-disabled','true');
    }

    // 3) Lock MCQ options (visual + a11y)
    qsa('.tqc-option').forEach(o=>{
      o.classList.add('tqc-locked');
      o.setAttribute('aria-disabled','true');
      o.tabIndex = -1;
      if (o.tagName === 'BUTTON') o.disabled = true;
    });

    // 4) Lock Drag & Drop
    qsa('.tqc-term').forEach(t=>{
      t.draggable = false;
      t.classList.add('tqc-locked');
    });
    qsa('.tqc-drop').forEach(z=>{
      z.classList.add('tqc-locked');
    });

    // ---- feedback + Next button ----
    const fb = qs('#tqc-fb');
    const exp = q.explanation ? `<div class="tqc-exp"><strong>Why:</strong> ${q.explanation}</div>` : '';
    const defn = q.definition  ? `<div class="tqc-def"><strong>Definition:</strong> ${q.definition}</div>` : '';
    fb.innerHTML = `
      <div class="tqc-feedback-inner ${isCorrect ? 'ok':'nope'}">
        ${isCorrect ? '🎉 Correct!' : '❌ Not quite.'}
        ${exp}${defn}
        <div class="tqc-next-row">
          ${adventureMode?(isCorrect?'<button class="tqc-next">Collect crystal →</button>':'<button class="tqc-next">Try again →</button>'):state.idx < w.questions.length-1
            ? '<button class="tqc-next">Next Question →</button>'
            : '<button class="tqc-next">See Final Score →</button>'}
        </div>
      </div>
    `;

    const nextBtn = qs('.tqc-next', fb);
    if(adventureMode)adventureMessage('ttc-adventure-result',isCorrect);
    nextBtn.addEventListener('click', ()=>{
      if(adventureMode){adventureMessage('ttc-adventure-continue',isCorrect);return;}
      if (state.idx < w.questions.length-1){
        state.idx++;
        renderQuestion();
      } else {
        renderFinal();
      }
    });
  }

  function escapeText(value){const e=el('span','');e.textContent=value;return e.innerHTML;}

  function renderFinal(){
    const w = currentSet();
    const percent = Math.round((state.score / w.questions.length) * 100);
    let msg = '';
    if (percent >= 95) msg = "🏆 Phenomenal!";
    else if (percent >= 90) msg = "🌟 Outstanding!";
    else if (percent >= 80) msg = "👏 Excellent!";
    else if (percent >= 70) msg = "👍 Great job!";
    else if (percent >= 60) msg = "😊 Good work!";
    else if (percent >= 50) msg = "🌱 Nice effort!";
    else msg = "🌟 Keep going!";

    const box = qs('#tqc-qwrap'); box.innerHTML = '';
    const card = el('div','tqc-final');
    card.innerHTML = `
      <h2>🎉 ${escapeText(w.title)} Complete!</h2>
      <div class="tqc-big">${percent}%</div>
      <p><strong>You got ${state.score} out of ${w.questions.length} correct.</strong></p>
      <p><strong>${msg}</strong></p>
      <div class="tqc-final-actions">
        <button class="tqc-restart">${state.mode==='modules'?'Try This Assignment Again':state.mode==='topics'?'Try This Topic Again':'Try This Week Again'}</button>
        ${state.mode==='weeks' && Number(state.currentWeek) < Math.max(...Object.keys(state.weeks).map(n=>Number(n)))
          ? '<button class="tqc-next-week">Next Week →</button>' : ''}
      </div>
    `;
    if(state.mode==='modules'){
      const counts=new Map();for(const result of state.moduleResults){const c=counts.get(result.objective)||{total:0,correct:0};c.total++;if(result.correct)c.correct++;counts.set(result.objective,c);}
      const list=el('ul','tqc-module-results');for(const [objective,c] of counts){const li=el('li','');const m=state.modules.mods.get(objective.split('.')[0]);li.textContent=(m?.objectives.find(o=>o.id===objective)?.label||objective)+': '+c.correct+' / '+c.total;list.append(li);}card.append(el('h3','','Objectives practised'),list);
    }
    box.appendChild(card);

    qs('.tqc-restart', card).addEventListener('click', ()=>{
      state.idx = 0; state.score = 0; state.moduleResults=[]; renderQuestion();
    });
    const nx = qs('.tqc-next-week', card);
    if (nx){
      nx.addEventListener('click', ()=>{
        const next = String(Number(state.currentWeek)+1);
        if (state.weeks[next]) selectWeek(next, qs('#tqc-root'));
      });
    }
  }

  // ---------- select week ----------
  function selectWeek(weekKey, container){
    const leavingTopics=state.mode!=='weeks';
    state.mode='weeks';
    state.currentWeek = String(weekKey);
    if(leavingTopics)writePracticeURL();
    state.idx = 0;
    state.score = 0;
    state.selected = null;
    state.dragAnswers = {};
    state.hintUsed = false;
    state.locked = false;
    render(container);
  }

  // ---------- bootstrap ----------
  (async function init(){
    try {
      await loadData();
      const container = document.getElementById('tqc-root');
      if (!container){
        console.error('Missing #tqc-root container.');
        return;
      }
      const wkParam = getParam('week');
      // choose initial week: ?week=… or first available with questions
      const weekKeys = Object.keys(state.weeks).sort((a,b)=>Number(a)-Number(b));
      let initial = wkParam && state.weeks[wkParam] ? wkParam : weekKeys.find(k => state.weeks[k].questions.length > 0 && !state.weeks[k].locked);
      if (!initial) initial = weekKeys[0]; // fallback
      state.currentWeek=String(initial);
      if(adventureRequested&&!adventureMode){container.textContent='This crystal challenge must be opened from the Mine Adventure.';return;}
      const requestedModule=getParam('module');
      if(requestedModule!==null||getParam('view')==='modules'){
        try{
          await loadModuleData();
          if(requestedModule!==null&&startModule({module:requestedModule,activity:getParam('activity'),level:getParam('level'),count:getParam('count'),seed:getParam('seed')},container,false))return;
          if(adventureMode){container.textContent='The requested crystal question is unavailable.';return;}
          showModuleCatalogue(container,false);return;
        }catch(error){console.error(error);if(embedMode){container.textContent='The requested module is unavailable. Open the quiz again or try later.';return;}}
      }
      selectWeek(initial, container);
      const requestedTopic=getParam('topic');
      if(requestedTopic!==null){
        try{
          await loadTopicData();
          startTopic({topic:requestedTopic,skill:getParam('skill')||'all',length:getParam('length')||'all'},container,false);
        }catch(error){console.error(error);}
      }
    } catch (e){
      console.error(e);
    }
  })();

})();
