(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.TTCHardwareModel=api;})(typeof globalThis==='object'?globalThis:this,()=>{'use strict';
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
  if(s.phase===0)return {title:'Restore the power rail',text:'The board is sleeping. Choose the virtual power source to start this expedition. USB also carries data; a battery only supplies electricity.',view:'rear',choices:[{type:'source',id:'board.usb',label:'Connect USB'},{type:'source',id:'board.battery',label:'Connect battery'}]};
  if(s.phase===1)return {title:'Deliver the energy',text:'Find where the selected supply enters source selection and protection. Follow electricity, not information.',view:'network',from:s.source,expected:[s.source==='board.usb'?'p.usb':'p.bat']};
  if(s.phase===2)return {title:'Regulate the supply',text:'Route the combined supply to the part which limits the supply voltage. A regulator cannot boost a low battery to 3.3 V.',view:'network',from:'board.powerpath',expected:['p.reg']};
  return {title:'Power both processors',text:'The V2.21 board has two separate chips. Send energy to both from VREG before downloading the program. Their power supply is not the programming link.',view:'network',from:'board.regulator',expected:['p.target','p.if'].filter(x=>!s.powerBranches.includes(x))};
 }
 if(s.stage===1){
  if(s.phase===0)return {title:'Send the program',text:'A computer has sent a program over USB. From the connector, take the path that carries the data, not the supply voltage.',view:'network',from:'board.usb',expected:['d.usb']};
  if(s.phase===1)return {title:'Find the programming channel',text:'U5 is the USB interface. Deliver the program to the separate U2 target using its programming/debug connection, not ordinary serial or management messages.',view:'network',from:'board.interface',expected:['d.swd']};
  if(s.phase===2)return {title:'Enter the target chip',text:'We reached U2. The remainder is INSIDE one chip, not another wire across the PCB. Enter the functional cutaway; it is not a physical die layout.',view:'rear',choices:[{type:'enter',label:'Zoom into U2'}]};
  return {title:'Store the program',text:'Choose the memory where the downloaded firmware remains when power is removed.',view:'chip',from:'target.bus',expected:['d.bus_flash']};
 }
 if(s.stage===2){
  if(s.phase===0)return {title:'Prepare working memory',text:'The program will keep a score that changes while it runs. Where should its live working value be stored?',view:'chip',from:'target.bus',expected:['d.bus_ram']};
  return {title:'Test a power cycle',text:'The simulated score is now 7. Reboot the virtual board: the program will still exist, but its working score should restart at zero.',view:'chip',choices:[{type:'reboot',label:'Restart the simulated program'}]};
 }
 if(s.stage===3){
  if(s.phase===0)return {title:'Wake an input',text:'Press physical button A on the front board (not B or the rear reset). This normal click generates a digital event.',view:'front',choices:[{type:'button',id:'board.button_a',label:'Press button A'}]};
  if(s.phase===1)return {title:'Follow the input signal',text:'Button A is wired to a particular digital pin on the target. Follow that event into U2.',view:'network',from:'board.button_a',expected:['c.a']};
  if(s.phase===2)return {title:'Inside the event route',text:'The GPIO signal is available to the target event/software system. Follow the functional internal pathway towards the processor; it is not an external PCB trace.',view:'chip',from:'target.gpio',expected:['functional.gpio']};
  return {title:'Execute the user program',text:'Which internal destination executes the instructions for the event handler?',view:'chip',from:'target.bus',expected:['d.cpu_bus']};
 }
 if(s.stage===4){
  if(s.phase===0)return {title:'Decode the LED command',text:'The normal A event runs the small program below. Predict which single LED it illuminates. Coordinates start at zero, x along columns and y down rows.',view:'front',pixel:true};
  if(s.phase===1)return {title:'Route the output',text:'The processor must reach the peripheral that drives the external pins. Follow the internal bus to the GPIO interface.',view:'chip',from:'target.cpu',expected:['d.cpu_bus']};
  if(s.phase===2)return {title:'Choose the output peripheral',text:'The LED matrix uses row and column digital signals. Which hardware peripheral controls these pins?',view:'chip',from:'target.bus',expected:['functional.gpio']};
  return {title:'Light the matrix',text:'Deliver the row and column signals to the actual display. This is a simplified functional simulation, not exact LED scan timing.',view:'network',from:'target.gpio',expected:['d.display']};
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
function step(model,old,action){let s=copy(old),m=mission(s);
 if(action.type==='restart')return initial();
 if(s.completed)return s;
 if(action.type==='source'&&s.stage===0&&s.phase===0&&['board.usb','board.battery'].includes(action.id)){s.source=action.id;s.phase=1;s.selected=action.id;s.route=[action.id];return msg(s,'Source is connected. Follow its power path.');}
 if(action.type==='enter'&&s.stage===1&&s.phase===2){s.phase=3;s.selected='target.bus';s.route.push('target.bus');return msg(s,'Entered the functional U2 cutaway. Choose the persistent memory.');}
 if(action.type==='reboot'&&s.stage===2&&s.phase===1){s.stage=3;s.phase=0;s.selected='board.button_a';s.route=[];return msg(s,'Program retained in flash; its working score restarted at 0. Now press A.');}
 if(action.type==='button'&&s.stage===3&&s.phase===0&&action.id==='board.button_a'){s.button=true;s.phase=1;s.selected='board.button_a';s.route=['board.button_a'];return msg(s,'A was clicked. Its active-low digital input reaches U2.');}
 if(action.type==='pixel'&&m.pixel){if(action.id!==12)return msg(s,'Not that LED. Trace the two stored coordinate values after both changes.',true);s.prediction=12;s.phase=1;s.selected='target.cpu';s.route=['target.cpu'];return msg(s,'Correct prediction. Now transmit the command to the display.');}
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