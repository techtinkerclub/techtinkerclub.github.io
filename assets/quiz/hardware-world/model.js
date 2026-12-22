(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./question-bank.js'):root.TTCHardwareQuiz);if(typeof module==='object'&&module.exports)module.exports=api;else root.TTCHardwareModel=api;})(typeof globalThis==='object'?globalThis:this,B=>{'use strict';
const REQUIRED=['board.usb','board.battery','board.powerpath','board.regulator','board.interface','board.target','board.button_a','board.leds','target.bus','target.cpu','target.flash','target.ram','target.gpio'];
const E=['p.usb','p.bat','p.reg','p.target','p.if','d.usb','d.swd','d.bus_flash','d.bus_ram','d.cpu_bus','c.a','functional.gpio','d.display'];
const ROUTES={'p.usb':['board.usb','board.powerpath','power'],'p.bat':['board.battery','board.powerpath','power'],'p.reg':['board.powerpath','board.regulator','power'],'p.target':['board.regulator','board.target','power'],'p.if':['board.regulator','board.interface','power'],'d.usb':['board.usb','board.interface','digital'],'d.swd':['board.interface','board.target','debug'],'d.bus_flash':['target.bus','target.flash','conceptual'],'d.bus_ram':['target.bus','target.ram','conceptual'],'d.cpu_bus':['target.cpu','target.bus','conceptual',true],'c.a':['board.button_a','target.gpio','digital'],'functional.gpio':['target.bus','target.gpio','conceptual',true],'d.display':['target.gpio','board.leds','digital']};
const chapters=['Energy','Program','Memory','Input','Output'];
const edgeNames={'p.usb':'USB supply','p.bat':'Battery supply','p.reg':'Regulate supply','p.target':'Target supply','p.if':'Interface supply','d.usb':'USB data pair','d.swd':'SWD programming/debug','d.uart':'UART serial','d.i2c.if':'Internal I²C management','d.bus_flash':'Flash memory bus','d.bus_ram':'RAM bus','d.cpu_bus':'CPU/bus connection','c.a':'Button A signal','c.b':'Button B signal','functional.gpio':'GPIO/internal bus','d.display':'LED row and column signals'};
const validate=data=>{
 if(!data||!Array.isArray(data.nodes)||!Array.isArray(data.edges))throw Error('Missing V2.21 hardware data');
 const byId=new Map(data.nodes.map(n=>[n.id,n])),byEdge=new Map(data.edges.map(e=>[e.id,e]));
 if(byId.size!==data.nodes.length||byEdge.size!==data.edges.length||REQUIRED.some(id=>!byId.has(id))||E.some(id=>!byEdge.has(id)))throw Error('Hardware graph incomplete');
 for(const e of data.edges)if(!byId.has(e.from)||!byId.has(e.to))throw Error('Unknown graph endpoint: '+e.id);
 for(const [id,[a,b,kind,reversible]] of Object.entries(ROUTES)){const e=byEdge.get(id);if(destination(e,a)!==b||e.kind!==kind||(reversible&&destination(e,b)!==a))throw Error('Mission route does not match the V2.21 contract: '+id);}
 return {...data,byId,byEdge};
};
function destination(edge,from){if(edge.from===from)return edge.to;if(edge.to===from&&edge.direction==='bidirectional')return edge.from;return null}
function neighbors(model,from){return model.edges.flatMap(e=>{let to=destination(e,from);return to?[{id:e.id,to,kind:e.kind,label:edgeNames[e.id]||e.kind+' · '+e.path}]:[]})}
function initial(){return {stage:0,phase:0,source:null,selected:'board.usb',route:[],activeEdges:[],powerBranches:[],power:false,programmed:false,ramChecked:false,button:false,prediction:null,lit:null,completed:false,feedback:'Choose how to power the virtual board.',bad:false};}
function copy(s){return {...s,route:[...s.route],activeEdges:[...s.activeEdges],powerBranches:[...s.powerBranches]};}
function msg(s,text,bad=false){s.feedback=text;s.bad=bad;return s}
function go(s,edge,to){s.selected=to;s.route.push(to);if(!s.activeEdges.includes(edge))s.activeEdges.push(edge)}
function mission(s){
 if(s.completed)return {title:'Expedition complete',text:'The real architecture is awake. You followed power, a program download, working memory, a button event and an LED output. Explore the other hardware systems at your own pace.',view:'front',choices:[{type:'restart',label:'Play another expedition'}]};
 if(s.stage===0){
  if(s.phase===0)return {title:'Bring the micro:bit to life',text:'The board is switched off. Your mission is to make its centre LED glow. Start by choosing a power source below, or tap a glowing connector on the board.',view:'rear',choices:[{type:'source',id:'board.usb',label:'Start with USB'},{type:'source',id:'board.battery',label:'Start with battery'}]};
  if(s.phase===1)return {title:'Deliver the energy',text:'Power needs to reach the circuit that selects a supply. Follow the electricity, not the information.',view:'network',from:s.source,expected:[s.source==='board.usb'?'p.usb':'p.bat']};
  if(s.phase===2)return {title:'Control the voltage',text:'Find the part that controls the supply voltage. A low battery cannot be boosted by this regulator.',view:'network',from:'board.powerpath',expected:['p.reg']};
  return {title:'Wake the two chips',text:'Both processors need power from the regulator. Choose one chip, then the other.',view:'network',from:'board.regulator',expected:['p.target','p.if'].filter(x=>!s.powerBranches.includes(x))};
 }
 if(s.stage===1){
  if(s.phase===0)return {title:'Send the program',text:'The computer has sent a program. From USB, choose the path that carries data rather than power.',view:'network',from:'board.usb',expected:['d.usb']};
  if(s.phase===1)return {title:'Send the code to the main chip',text:'The USB interface U5 has received the code. Which connection can write it into the separate main chip U2?',view:'network',from:'board.interface',expected:['d.swd']};
  if(s.phase===2)return {title:'Look inside the main chip',text:'You reached U2. Zoom in to see its internal systems. This is a functional view, not a real die photograph.',view:'rear',choices:[{type:'enter',label:'Zoom into U2'}]};
  return {title:'Store the program',text:'Which memory keeps the downloaded program even when the power is off?',view:'chip',from:'target.bus',expected:['d.bus_flash']};
 }
 if(s.stage===2){
  if(s.phase===0)return {title:'Remember a changing score',text:'A score changes while the program runs. Which memory should hold its working value?',view:'chip',from:'target.bus',expected:['d.bus_ram']};
  return {title:'Test a power cycle',text:'The simulated score is now 7. Reboot the virtual board: the program will still exist, but its working score should restart at zero.',view:'chip',choices:[{type:'reboot',label:'Restart the simulated program'}]};
 }
 if(s.stage===3){
  if(s.phase===0)return {title:'Press button A',text:'The board is ready. Tap button A on the front, or use the large button below. What happens to its signal?',view:'front',choices:[{type:'button',id:'board.button_a',label:'Press button A'}]};
  if(s.phase===1)return {title:'Follow the button signal',text:'Button A sends a digital signal into the main chip. Follow its real connection.',view:'network',from:'board.button_a',expected:['c.a']};
  if(s.phase===2)return {title:'Follow the signal inside',text:'The input has reached GPIO. Follow the internal system that lets the processor access it. This is a functional view.',view:'chip',from:'target.gpio',expected:['functional.gpio']};
  return {title:'Run the code',text:'Which part of the chip executes the instructions for the button event?',view:'chip',from:'target.bus',expected:['d.cpu_bus']};
 }
 if(s.stage===4){
  if(s.phase===0)return {title:'Which LED will glow?',text:'Read these few instructions. Choose the LED they describe. x goes across the columns, y down the rows; both start at zero.',view:'front',pixel:true};
  if(s.phase===1)return {title:'Send the light command',text:'The processor needs to reach the output pins. Find the internal route used to access the other hardware.',view:'chip',from:'target.cpu',expected:['d.cpu_bus']};
  if(s.phase===2)return {title:'Choose the output pins',text:'The display uses digital row and column signals. Which part of the chip controls those pins?',view:'chip',from:'target.bus',expected:['functional.gpio']};
  return {title:'Light the display',text:'Send the row and column signals to the LED matrix. This is a functional simulation, not exact scan timing.',view:'network',from:'target.gpio',expected:['d.display']};
 }
 throw Error('Unknown mission stage');
}
function options(model,s){let m=mission(s);if(m.choices)return m.choices;if(m.pixel)return[];let list=neighbors(model,m.from);
 // A playable route offers a small set of real outgoing alternatives. The explorer
 // always retains the full graph, without making a learner scroll through every
 // advanced peripheral when distinguishing RAM and flash.
 let wanted=new Set(m.expected),priority=['d.cpu_bus','d.bus_flash','d.bus_ram','functional.gpio','d.usb','p.usb','d.swd','d.uart','d.i2c.if','p.target','p.if'];
 list.sort((a,b)=>{let ia=priority.indexOf(a.id),ib=priority.indexOf(b.id);return(ia<0?100:ia)-(ib<0?100:ib)||a.id.localeCompare(b.id)});
 let chosen=list.slice(0,5);for(let e of list)if(wanted.has(e.id)&&!chosen.includes(e)){let i=chosen.findLastIndex(x=>!wanted.has(x.id));if(i>=0)chosen[i]=e;else chosen.push(e)}
 list=chosen.sort((a,b)=>a.id.localeCompare(b.id));
 return list.map(e=>({type:'edge',id:e.id,to:e.to,kind:e.kind,label:edgeNames[e.id]||({conceptual:'Internal functional link',power:'Power supply',digital:'Digital signal',control:'Control signal',analog:'Analog signal',debug:'Debug connection',rf:'Radio link'}[e.kind]||'Verified connection')}));
}
function step(model,old,action,pixelQuestion){let s=copy(old),m=mission(s);
 if(action.type==='restart')return initial();
 if(s.completed)return s;
 if(action.type==='source'&&s.stage===0&&s.phase===0&&['board.usb','board.battery'].includes(action.id)){s.source=action.id;s.phase=1;s.selected=action.id;s.route=[action.id];return msg(s,'Source is connected. Follow its power path.');}
 if(action.type==='enter'&&s.stage===1&&s.phase===2){s.phase=3;s.selected='target.bus';s.route.push('target.bus');return msg(s,'Entered the functional U2 cutaway. Choose the persistent memory.');}
 if(action.type==='reboot'&&s.stage===2&&s.phase===1){s.stage=3;s.phase=0;s.selected='board.button_a';s.route=[];return msg(s,'Program retained in flash; its working score restarted at 0. Now press A.');}
 if(action.type==='button'&&s.stage===3&&s.phase===0&&action.id==='board.button_a'){s.button=true;s.phase=1;s.selected='board.button_a';s.route=['board.button_a'];return msg(s,'A was clicked. Its active-low digital input reaches U2.');}
 if(action.type==='pixel'&&m.pixel){if(!pixelQuestion||pixelQuestion.id!==B.IDS.pixel)throw Error('Canonical LED question missing');if(!B.grade(pixelQuestion,[action.id]))return msg(s,'Not that LED. '+pixelQuestion.hint,true);s.prediction=action.id;s.phase=1;s.selected='target.cpu';s.route=['target.cpu'];return msg(s,pixelQuestion.explanation+' Now transmit the command to the display.');}
 if(action.type!=='edge'||!m.from)return msg(s,'Follow the current objective.',true);
 const edge=model.byEdge.get(action.id),to=edge&&destination(edge,m.from);
 if(!to)return msg(s,'That is not an outgoing connection from the current station.',true);
 if(!m.expected.includes(action.id)){
   const reason=s.stage===0?(s.powerBranches.includes(edge.id)?'That processor is already powered.':'That is a real power-related path, but the current objective is to energise the required processor or supply stage.'):edge.kind==='power'?'That path carries electrical power, not the requested information.':edge.kind==='conceptual'?'That is a real internal relationship, but it does not complete this task.':edge.kind==='debug'?'That is a programming/debug connection, not this signal.':'That is a real connection, but it is not the required route for this task.';
   return msg(s,reason+' Try another path.',true);
 }
 go(s,edge.id,to);
 if(s.stage===0){
  if(s.phase<3){s.phase++;return msg(s,s.phase===2?'Power reached source selection.':'Power reached the regulator.');}
  s.powerBranches.push(edge.id);
  if(s.powerBranches.length<2){s.selected='board.regulator';s.route.push('board.regulator');return msg(s,'One processor powered. Return to the shared supply junction and energise the other.');}
  s.power=true;s.stage=1;s.phase=0;s.selected='board.usb';s.route=['board.usb'];return msg(s,'Both chips powered. A USB computer is now attached for programming. The source selector may favour USB supply; USB data remains a separate route.');}
 if(s.stage===1){
  if(s.phase===0){s.phase=1;return msg(s,'USB data reached the interface U5.');}
  if(s.phase===1){s.phase=2;return msg(s,'SWD reached the user-program processor U2.');}
  if(s.phase===3){s.programmed=true;s.stage=2;s.phase=0;s.selected='target.bus';s.route=['target.bus'];return msg(s,'Program written into target flash. It is not stored in the USB interface’s working memory.');}
 }
 if(s.stage===2){s.ramChecked=true;s.phase=1;return msg(s,'The live score occupies RAM. It is not the stored firmware.');}
 if(s.stage===3){if(s.phase<3){s.phase++;return msg(s,s.phase===2?'Input reached target GPIO.':'Event reached the internal bus abstraction.');}s.stage=4;s.phase=0;s.selected='board.leds';s.route=[];return msg(s,'CPU executes the A event handler. Predict its output.');}
 if(s.stage===4){if(s.phase<3){s.phase++;return msg(s,s.phase===2?'Command on the internal bus.':'GPIO can drive the display’s scanning signals.');}s.lit=s.prediction;s.completed=true;s.selected='board.leds';return msg(s,'Centre LED illuminated. The successful virtual event follows real hardware roles.');}
 return s;
}
return {validate,initial,mission,options,step,neighbors,destination,chapters,edgeNames,REQUIRED,E};
});