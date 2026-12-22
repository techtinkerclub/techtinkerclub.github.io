(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const root=$('realm'), map=$('map-view'), quiz=$('quiz-view'), frame=$('quest-frame');
  const directory=$('directory'), places=$('directory-open'), closePlaces=$('directory-close');
  const back=$('return-map'), fullscreen=$('fullscreen'), questFullscreen=$('quest-fullscreen');
  const hint=$('map-hint'), scroll=$('map-scroll'), explorer=$('explorer');
  const landmarkList=[...document.querySelectorAll('a.landmark[data-module]')];
  const byId=new Map(landmarkList.map(link=>[link.dataset.module,link]));
  const message='Choose a numbered landmark to practise. Every place is open.';
  let selected=null, loaded=null, returnFocus=null, scrollPosition=[0,0];

  function showDirectory(open,focus=false){
    directory.hidden=!open;
    places.setAttribute('aria-expanded',String(open));
    if(open&&focus) closePlaces.focus();
    if(!open&&focus) places.focus();
  }
  function setHint(link){
    hint.textContent=link?link.dataset.place+' · '+link.dataset.curriculum:message;
  }
  function rememberPosition(){
    scrollPosition=[scroll.scrollLeft,scroll.scrollTop];
  }
  function focusOrigin(){
    const next=returnFocus&&returnFocus.isConnected&&!returnFocus.closest('[hidden]')?returnFocus:(byId.get(selected)||places);
    if(next)next.focus({preventScroll:true});
  }
  function openModule(id,{record=false,origin=null}={}){
    const link=byId.get(id);
    if(!link)return;
    if(!map.hidden)rememberPosition();
    if(origin) returnFocus=origin.closest('#directory')?places:origin;
    selected=id;
    quiz.dataset.module=id;
    showDirectory(false);
    $('quest-place').textContent=link.dataset.place;
    $('quest-subtitle').textContent=link.dataset.curriculum;
    const standalone=new URL(link.getAttribute('href'),location.origin);
    $('standalone').href=standalone.href;
    const embed=new URL(standalone.href);
    embed.searchParams.set('embed','1');
    frame.title=link.dataset.curriculum+' — practice';
    if(loaded!==id){
      // Same-origin practice remains in the existing frame. replace avoids adding
      // a child-frame history entry every time a different place is selected.
      try{frame.contentWindow.location.replace(embed.href);}
      catch{frame.src=embed.href;}
      loaded=id;
    }
    map.hidden=true;
    quiz.hidden=false;
    if(record){
      const url=new URL(location.href);url.hash=id;
      history.pushState({realmModule:id,realmFromMap:true},'',url.href);
    }
    back.focus({preventScroll:true});
    updateFullscreen();
  }
  function showMap(){
    if(quiz.hidden)return;
    quiz.hidden=true;
    map.hidden=false;
    if(selected){
      const link=byId.get(selected);
      // Position the explorer at the last visited path. This is a map marker,
      // not a simulated walking route or completion badge.
      explorer.setAttribute('transform','translate('+link.dataset.standX+' '+link.dataset.standY+')');
    }
    requestAnimationFrame(()=>{
      scroll.scrollLeft=scrollPosition[0];
      scroll.scrollTop=scrollPosition[1];
      focusOrigin();
    });
    setHint(null);
    updateFullscreen();
  }
  function returnToMap(){
    // Return visibly immediately; history keeps the previous map entry where
    // it was created by the current app. A direct #mXX deep link is replaced.
    showMap();
    if(history.state?.realmFromMap&&history.state.realmModule===selected){history.back();}
    else {
      const url=new URL(location.href);url.hash='';
      history.replaceState({realmMap:true},'',url.href);
    }
  }
  function openFromLocation(){
    const id=location.hash.slice(1);
    if(byId.has(id)){
      openModule(id,{origin:byId.get(id)});
    }else showMap();
  }
  document.addEventListener('click',event=>{
    const target=event.target instanceof Element?event.target:null;
    const link=target?.closest('a[data-module]');
    if(!link||!byId.has(link.dataset.module)||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    openModule(link.dataset.module,{record:true,origin:link});
  });
  landmarkList.forEach(link=>{
    link.addEventListener('pointerenter',()=>setHint(link));
    link.addEventListener('pointerleave',()=>setHint(null));
    link.addEventListener('focus',()=>setHint(link));
    link.addEventListener('blur',()=>setHint(null));
  });
  places.addEventListener('click',()=>showDirectory(directory.hidden,true));
  closePlaces.addEventListener('click',()=>showDirectory(false,true));
  document.querySelector('.skip-link').addEventListener('click',event=>{event.preventDefault();showDirectory(true);directory.querySelector('a[data-module]').focus();});
  back.addEventListener('click',returnToMap);
  window.addEventListener('popstate',openFromLocation);
  window.addEventListener('hashchange',openFromLocation);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      if(!directory.hidden){event.preventDefault();showDirectory(false,true);}
      else if(!quiz.hidden&&!document.fullscreenElement){event.preventDefault();returnToMap();}
    }
  });

  function updateFullscreen(){
    const active=document.fullscreenElement===root;
    const available=!!(document.fullscreenEnabled&&root.requestFullscreen);
    [fullscreen,questFullscreen].forEach(button=>{
      button.hidden=!available;
      button.textContent=active?'Exit fullscreen ↙':'Fullscreen ⛶';
      button.setAttribute('aria-pressed',String(active));
    });
  }
  async function toggleFullscreen(){
    try{
      if(document.fullscreenElement===root)await document.exitFullscreen();
      else if(document.fullscreenEnabled&&root.requestFullscreen)await root.requestFullscreen();
    }catch{ /* Browser or device denied fullscreen; normal viewport still works. */ }
    updateFullscreen();
  }
  fullscreen.addEventListener('click',toggleFullscreen);
  questFullscreen.addEventListener('click',toggleFullscreen);
  document.addEventListener('fullscreenchange',updateFullscreen);
  // Keep the visible course titles and accessible link descriptions in step
  // with the canonical module catalogue. Static text remains a usable fallback
  // if the catalogue has not loaded or is unavailable.
  async function syncModuleTitles(){
    try{
      const response=await fetch('/assets/quiz/module-index.json',{cache:'no-cache'});
      if(!response.ok)return;
      const catalogue=await response.json();
      if(!Array.isArray(catalogue.modules))return;
      for(const entry of catalogue.modules){
        if(!entry||typeof entry.title!=='string'||!entry.title.trim())continue;
        const link=byId.get(entry.id);
        if(!link)continue;
        const title=entry.title.trim();
        link.dataset.curriculum=title;
        const number=Number(entry.id.slice(1));
        link.setAttribute('aria-label',number+'. '+link.dataset.place+' — '+title+'. Open practice.');
        const svgTitle=link.querySelector('title');
        if(svgTitle)svgTitle.textContent=link.dataset.place+' · '+title;
        const small=directory.querySelector('a[data-module="'+entry.id+'"] small');
        if(small)small.textContent=title;
        if(!quiz.hidden&&selected===entry.id){$('quest-subtitle').textContent=title;frame.title=title+' — practice';}
        if(map.contains(document.activeElement)&&document.activeElement===link)setHint(link);
      }
    }catch{/* Keep static fallback; the quiz remains independently usable. */}
  }
  updateFullscreen();
  openFromLocation();
  void syncModuleTitles();
})();
