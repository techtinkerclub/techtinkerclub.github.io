/* TTC course assignments: curated eligibility, deterministic selection, no question mutations. */
(function (root) {
  'use strict';
  const activities={starter:{label:'Starter',count:3},practice:{label:'Lesson practice',count:6},homework:{label:'Homework',count:8},checkpoint:{label:'Checkpoint',count:6}};
  const rank=id=>Number(id.slice(1));
  const validSeed=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,32}$/.test(s)?s:'ttc-course-v1';
  function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
  function validate(catalog,items){
    if(catalog.version!==1||catalog.modules.length!==12)throw Error('Unsupported module catalogue');
    const mods=new Map(catalog.modules.map(m=>[m.id,m]));
    const objectives=new Set(catalog.modules.flatMap(m=>m.objectives.map(o=>o.id)));
    const ids=new Set(items.map(item=>item.q.id));
    if(ids.size!==items.length||Object.keys(catalog.questions).length!==ids.size)throw Error('Module catalogue differs from available question bank');
    for(const id of ids){
      const m=catalog.questions[id];
      if(!m||!mods.has(m.module)||!objectives.has(m.objective)||!m.objective.startsWith(m.module+'.')||
         !['core','extension'].includes(m.level)||!Array.isArray(m.prerequisites)||
         m.prerequisites.some(p=>!mods.has(p)||rank(p)>=rank(m.module)))throw Error('Invalid module eligibility for '+id);
    }
    for(const module of mods.values())if(module.starterIds.some(id=>!ids.has(id)||catalog.questions[id].module!==module.id||catalog.questions[id].level!=='core'))throw Error('Invalid starter eligibility for '+module.id);
    return {mods,items:items.map(item=>({...item,course:catalog.questions[item.q.id]}))};
  }
  function assignment(index,settings){
    const module=index.mods.get(settings.module);
    if(!module)return null;
    const activity=activities[settings.activity]?settings.activity:'practice';
    const level=settings.level==='extension'?'extension':'core';
    const seed=validSeed(settings.seed);
    const count=/^(?:[3-9]|1[0-2])$/.test(String(settings.count??''))?Number(settings.count):activities[activity].count;
    const max=rank(module.id);
    const eligible=index.items.filter(e=>e.course.level===level&&rank(e.course.module)<=max&&e.course.prerequisites.every(id=>rank(id)<max));
    const current=eligible.filter(e=>e.course.module===module.id), earlier=eligible.filter(e=>rank(e.course.module)<max);
    const chosen=[],used=new Set(),objectives=new Set(),modules=new Set();
    const interactive=e=>!!e.q.makecode||['order','led-grid','block-choice','match','drag-drop'].includes(e.q.type);
    const applied=e=>['debug','modify','complete','arrange','output-drawing'].includes(e.course.skill);
    function take(pool,n,balanceModules=false){
      for(let i=0;i<n&&chosen.length<count;i++){
        const options=pool.filter(e=>!used.has(e.q.id));
        if(!options.length)break;
        options.sort((a,b)=>{
          const priority=e=>(objectives.has(e.course.objective)?2:0)+(balanceModules&&modules.has(e.course.module)?5:0);
          return priority(a)-priority(b)||hash(seed+'|'+module.id+'|'+activity+'|'+a.q.id)-hash(seed+'|'+module.id+'|'+activity+'|'+b.q.id)||a.q.id.localeCompare(b.q.id);
        });
        const e=options[0];chosen.push(e);used.add(e.q.id);objectives.add(e.course.objective);modules.add(e.course.module);
      }
    }
    const isCumulative=module.id==='m12';
    let pool=current;
    if(isCumulative){pool=eligible;take(eligible,count,true);}
    else if(activity==='starter'){
      // Current-module items here are hand-selected introductory prompts, not the full module.
      const intro=level==='core'?current.filter(e=>module.starterIds.includes(e.q.id)):[];
      pool=[...intro,...earlier];
      if(max>1){take(earlier.filter(e=>rank(e.course.module)===max-1),1);take(earlier.filter(e=>rank(e.course.module)<max-1),1);}
      take(intro,1);take(pool,count);
    }else if(activity==='practice'){
      take(current,count);
    }else{
      pool=eligible;
      const currentTarget=Math.round(count*.60);
      const retrievalTarget=Math.round(count*.25);
      take(current,currentTarget);
      take(earlier,retrievalTarget,true);
      take(eligible.filter(applied),Math.max(1,count-currentTarget-retrievalTarget));
      take(current,count);
      take(earlier,count,true);
    }
    // Keep an authentic interactive/blocks question where eligible. Do not introduce a later module.
    if(activity!=='starter'&&chosen.length&& !chosen.some(interactive)){
      const choice=pool.find(e=>interactive(e)&&!used.has(e.q.id));
      if(choice){chosen[chosen.length-1]=choice;}
    }
    const selectedCurrent=chosen.filter(e=>e.course.module===module.id).length;
    return {module,activity,level,seed,count,chosen,eligibleCount:pool.length,currentCount:current.length,currentSelected:selectedCurrent,shortfall:Math.max(0,count-chosen.length)};
  }
  function url(settings,embed=false){
    const p=new URLSearchParams({module:settings.module||'m01',activity:activities[settings.activity]?settings.activity:'practice',level:settings.level==='extension'?'extension':'core',count:String(settings.count||activities[settings.activity]?.count||6),seed:validSeed(settings.seed)});
    if(embed)p.set('embed','1');
    return '/quiz/?'+p.toString();
  }
  root.TTCModuleAssignments={activities,validate,assignment,url};
})(globalThis);
