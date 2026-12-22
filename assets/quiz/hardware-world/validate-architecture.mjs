import {readFileSync} from 'node:fs';
function verify(m) {
 let count=0; const assert=(x,msg)=>{count++;if(!x)throw Error(msg)};
 const uniq=(a)=>new Set(a).size===a.length;
 const byId=(a)=>new Map(a.map(x=>[x.id,x]));
 const n=byId(m.nodes),s=byId(m.sources),e=byId(m.edges),c=new Map(m.components.map(x=>[x.ref,x]));
 const extra=new Set(m.schematicOnly.map(x=>x.ref));
 assert(m.schemaVersion===1&&m.revision.id==="V2.21","Wrong schema/revision");
 assert(m.revision.target==="nRF52833-QIAA-R"&&m.revision.interface==="nRF52820-QDAA-R","Wrong processor variant");
 assert(m.bom.rowCount===51&&m.bom.referenceCount===143&&m.bom.populatedPlacementCount===142,"Wrong BOM counts");
 assert(m.components.length===143&&c.size===143,"BOM refs missing or duplicated");
 // Reference fixture transcribed from official BOM Location column, independently of subsystem classification.
 assert([...c.keys()].sort().join(" ")==="C1 C10 C11 C14 C15 C16 C17 C19 C2 C20 C21 C23 C25 C26 C28 C29 C30 C31 C32 C34 C36 C37 C38 C39 C4 C40 C41 C42 C43 C47 C5 C52 C54 C56 C57 C58 C59 C6 C7 C8 C9 D1 D10 D12 D14 D16 D18 D2 D20 D22 D24 D26 D28 D30 D32 D34 D36 D38 D4 D40 D42 D44 D46 D48 D5 D50 D51 D57 D59 D6 D60 D61 D62 D70 D71 D72 D73 D74 D8 J2 J3 L1 L2 L3 L5 L7 PCB1 R1 R11 R13 R15 R16 R17 R19 R2 R22 R24 R27 R28 R3 R37 R38 R39 R4 R45 R46 R47 R48 R49 R5 R50 R51 R52 R53 R54 R55 R58 R59 R6 R60 R61 R62 R63 R7 R8 R9 SP1 SW1 SW2 SW3 T1 T2 T3 T4 T5 T7 U2 U3 U4 U5 U6 X1 X2","BOM reference set differs from official V2.21 BOM");
 assert(m.components.filter(x=>x.fitStatus==="fitted").length===142,"Fitted-placement count");
 assert(c.get("PCB1").fitStatus==="structural","PCB1 classification");
 assert(new Set(m.components.map(x=>x.bomLine)).size===51,"BOM line coverage");
 assert(uniq(m.schematicOnly.map(x=>x.ref))&&!m.schematicOnly.some(x=>c.has(x.ref)),"Non-BOM features overlapped");
 assert(m.schematicOnly.filter(x=>x.fitStatus==="not-fitted").map(x=>x.ref).sort().join(" ")==="C27 C3 C33 U1","DNP set");
 assert(m.testPoints.length===17&&uniq(m.testPoints.map(x=>x.ref)),"Test-pad count");
 for(const item of m.sources) assert(/^https:\/\//.test(item.url),"Non-HTTPS source");
 assert(s.size===m.sources.length,"duplicate sources"); assert(n.size===m.nodes.length,"duplicate node"); assert(e.size===m.edges.length,"duplicate edge");
 const sources=(item)=>assert(item.sourceIds?.length>0&&item.sourceIds.every(x=>s.has(x)),"Missing source:"+JSON.stringify(item).slice(0,100));
 for(const item of [...m.nodes,...m.edges,...m.components,...m.schematicOnly,...m.testPoints,...m.pins,...m.peripherals])sources(item);
 for(const item of m.nodes){assert(["board","on-chip"].includes(item.scope)&&["core","stretch","advanced"].includes(item.layer)&&typeof item.placement==="string","Invalid node metadata:"+item.id);
 assert(item.refs.every(x=>c.has(x)||extra.has(x)),"Dangling component reference:"+item.id);
 assert(item.scope!=="on-chip"||item.refs.length===1&&item.refs[0]==="U2","On-chip node must be inside U2: "+item.id)}
 for(const item of m.components){assert(item.group&&item.value&&item.partNumber&&item.manufacturer,"Missing BOM item detail:"+item.ref);
 assert(item.nodeIds.length>0&&item.nodeIds.every(x=>n.has(x)&&n.get(x).refs.includes(item.ref)),"Dangling component/node:"+item.ref)}
 for(const item of m.edges){assert(n.has(item.from)&&n.has(item.to)&&item.from!==item.to,"Dangling/self edge:"+item.id);
 assert(["analog","digital","control","power","rf","debug","conceptual"].includes(item.kind)&&["directed","bidirectional"].includes(item.direction)&&item.path&&item.condition&&item.revision==="V2.21","Invalid edge:"+item.id);
 if(item.kind==="conceptual")assert(n.get(item.from).scope==="on-chip"&&n.get(item.to).scope==="on-chip","Conceptual bus not an external trace:"+item.id)}
 const expect=(id,from,to,kind)=>{const x=e.get(id);assert(x?.from===from&&x?.to===to&&x?.kind===kind,"Critical path mismatch:"+id)};
 expect("p.usb","board.usb","board.powerpath","power");expect("p.bat","board.battery","board.powerpath","power");
 expect("p.reg","board.powerpath","board.regulator","power");expect("p.target","board.regulator","board.target","power");expect("p.if","board.regulator","board.interface","power");
 expect("d.usb","board.usb","board.interface","digital");expect("d.swd","board.interface","board.target","debug");
 expect("d.i2c.if","board.target","board.interface","digital");expect("d.i2c.motion","board.target","board.motion","digital");expect("d.ext_i2c","target.twi","board.edge","digital");
 expect("c.a","board.button_a","target.gpio","digital");expect("c.b","board.button_b","target.gpio","digital");expect("d.display","target.gpio","board.leds","digital");expect("d.audio_in","board.microphone","target.saadc","analog");expect("d.audio_out","target.pwm","board.speaker","digital");expect("d.air","target.radio","board.antenna","rf");
 expect("d.cpu_bus","target.cpu","target.bus","conceptual");expect("d.bus_flash","target.bus","target.flash","conceptual");expect("d.bus_ram","target.bus","target.ram","conceptual");
 assert(!m.edges.some(x=>x.kind!=="power"&&x.from==="board.usb"&&x.to!=="board.interface"),"Invented USB data route");
 assert(!m.edges.some(x=>x.from==="target.usbd"&&x.to==="board.usb"),"Invented native target USB");
 assert(m.edges.filter(x=>x.to==="board.antenna"&&x.kind==="rf").length===1,"Antenna path count");
 const pins=m.pins.map(x=>x.label+":"+x.mcuPin).join(" ");
 assert(pins==="P0:P0.02 P1:P0.03 P2:P0.04 P3:P0.31 P4:P0.28 P5:P0.14 P6:P1.05 P7:P0.11 P8:P0.10 P9:P0.09 P10:P0.30 P11:P0.23 P12:P0.12 P13:P0.17 P14:P0.01 P15:P0.13 P16:P1.02 P19:P0.26 P20:P1.00","Exact pin fixture mismatch");
 assert(m.pins.filter(x=>x.analogInput).map(x=>x.label).join(" ")==="P0 P1 P2 P3 P4 P10","ADC pin coverage");
 assert(m.pins.filter(x=>x.conditions.includes("LED column")).map(x=>x.label).join(" ")==="P3 P4 P6 P7 P10","LED column sharing");
 assert(m.pins.filter(x=>x.ring).map(x=>x.label).join(" ")==="P0 P1 P2","GPIO rings");
 assert(m.edgePower.physicalContacts===25&&m.edgePower.userGpioCount===19&&m.edgePower.classroomExternalMaxmA===100,"Edge metadata");
 const blocks=m.peripherals.flatMap(x=>x.blocks);
 assert(uniq(blocks),"Duplicate peripheral block");assert(m.peripherals.every(x=>n.get(x.nodeId)?.scope==="on-chip"),"Peripheral not on chip");
 const required="Cortex-M4 FPU NVIC SysTick FLASH NVMC RAM AHB EasyDMA FICR UICR ACL MWU CTRL-AP SWD DWT ETM ITM PMU POWER CLOCK GPIO GPIOTE PPI EGU SWI TIMER RTC WDT SAADC COMP LPCOMP PWM SPI SPIM SPIS UART UARTE TWI TWIM TWIS RADIO AAR CCM ECB RNG TEMP I2S PDM NFCT QDEC USBD".split(" ");
 assert(required.every(x=>blocks.includes(x)||x==="AHB"&&blocks.includes("AHB multilayer")),"Named peripheral coverage");
 assert(["uart-labels","coordinates","runtime","revision-other","physical"].every(x=>m.gaps.some(g=>g.id===x)),"Uncertainty lost");
 return {assertions:count,nodes:n.size,edges:e.size,bomRefs:c.size,pins:m.pins.length,peripheralBlocks:blocks.length};
}
const m=JSON.parse(readFileSync(new URL('./architecture-v2.21.json',import.meta.url),'utf8'));
console.log(JSON.stringify(verify(m),null,2));
