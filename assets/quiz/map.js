(() => {
  const root=document.getElementById('realm');
  const button=document.getElementById('fullscreen');
  if(!root || !button || !document.fullscreenEnabled || !root.requestFullscreen) return;
  button.hidden=false;
  const update=()=>{button.textContent=document.fullscreenElement===root?'Exit fullscreen ↙':'Fullscreen ⛶';button.setAttribute('aria-pressed',String(document.fullscreenElement===root));};
  button.addEventListener('click',async()=>{try{if(document.fullscreenElement===root)await document.exitFullscreen();else await root.requestFullscreen();}catch{button.hidden=true;}update();});
  document.addEventListener('fullscreenchange',update);
  update();
})();
