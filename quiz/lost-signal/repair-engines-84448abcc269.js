/* 99 Studio upstream engine copies. Original modules follow verbatim.
 * Upstream techtinkerclub/99club @ 844972216acfe71d251b6699c77c43ec3d57544c
 */

/* upstream: assets/99club/games-number-logic.js | Git blob 9f92c67d9ca27de9713f62a9890f238dd3225525 */
/* 99 Club Studio · Numeric logic puzzle engines
 * v1.0.0 — Kakuro / Futoshiki / Arithmetic Cages / Nonograms / Number Paths.
 * Pure client-side deterministic generators. No DOM dependency.
 */
(function(global){
  'use strict';

  const VERSION='1.1.2';
  const TOPICS=['number_place_value','calculation','geometry','algebra'];
  const choiceOptions=values=>values.map(([value,label])=>({value,label}));
  const compat=(excellent=[],reasonable=[])=>Object.fromEntries(['number_place_value','calculation','fractions','decimals_percentages','ratio_proportion','measurement','geometry','statistics','algebra'].map(t=>[t,excellent.includes(t)?'excellent':reasonable.includes(t)?'reasonable':'poor']));

  const DEFINITIONS={
    kakuro:{id:'kakuro',title:'Kakuro · Cross Sums',group:'Numeric logic',kind:'independent',printableMode:'grid',answerSheetSupport:true,workedExampleSupport:true,needsCutting:false,needsDice:false,needsPartner:false,
      supportedAnswerTypes:['number','logic'],difficultyOptions:['easy','standard','challenge'],defaultSettings:{difficulty:'standard',gridSize:'auto',givenLevel:'auto'},
      settingsSchema:[{id:'difficulty',type:'difficulty',label:'Difficulty'},{id:'gridSize',type:'select',label:'Grid size',options:choiceOptions([['auto','Auto'],['5','5 × 5'],['6','6 × 6'],['7','7 × 7'],['9','9 × 9']])},{id:'givenLevel',type:'select',label:'Starting digits',options:choiceOptions([['auto','Auto'],['more','More'],['balanced','Balanced'],['minimum','Minimum needed for one solution']])}],
      difficultyDescriptions:{easy:'Small cross-sums + a few starting digits',standard:'More intersections, fewer starting digits',challenge:'Can use a 9 × 9 grid with the minimum starter digits needed for one solution'},topicYearMin:{calculation:3},compatibility:compat(['calculation'],[])},

    futoshiki:{id:'futoshiki',title:'Futoshiki · Inequality Grid',group:'Numeric logic',kind:'independent',printableMode:'grid',answerSheetSupport:true,workedExampleSupport:true,needsCutting:false,needsDice:false,needsPartner:false,
      supportedAnswerTypes:['number','logic'],difficultyOptions:['easy','standard','challenge'],defaultSettings:{difficulty:'standard',gridSize:'auto',signLevel:'auto',givenLevel:'auto'},
      settingsSchema:[{id:'difficulty',type:'difficulty',label:'Difficulty'},{id:'gridSize',type:'select',label:'Grid size',options:choiceOptions([['auto','Auto'],['4','4 × 4'],['5','5 × 5'],['6','6 × 6']])},{id:'signLevel',type:'select',label:'Inequality signs',options:choiceOptions([['auto','Auto'],['more','More signs'],['balanced','Balanced'],['fewer','Fewer signs']])},{id:'givenLevel',type:'select',label:'Given numbers',options:choiceOptions([['auto','Auto'],['more','More numbers'],['balanced','Balanced'],['fewer','Fewer numbers']])}],
      difficultyDescriptions:{easy:'4 × 4 with more clues',standard:'Balanced inequalities + givens',challenge:'Larger grids with fewer givens'},topicYearMin:{number_place_value:2,calculation:2},compatibility:compat(['number_place_value'],['calculation'])},

    arithmeticcages:{id:'arithmeticcages',title:'Arithmetic Cages',group:'Numeric logic',kind:'independent',printableMode:'grid',answerSheetSupport:true,workedExampleSupport:true,needsCutting:false,needsDice:false,needsPartner:false,
      supportedAnswerTypes:['number','logic','arithmetic'],difficultyOptions:['easy','standard','challenge'],defaultSettings:{difficulty:'standard',gridSize:'auto',operations:'auto',cageSize:'auto'},
      settingsSchema:[{id:'difficulty',type:'difficulty',label:'Difficulty'},{id:'gridSize',type:'select',label:'Grid size',options:choiceOptions([['auto','Auto'],['4','4 × 4'],['5','5 × 5'],['6','6 × 6']])},{id:'operations',type:'select',label:'Cage operations',options:choiceOptions([['auto','Auto for year'],['add','Addition only'],['addsub','Addition + subtraction'],['mixed','+ − × ÷']])},{id:'cageSize',type:'select',label:'Cage size',options:choiceOptions([['auto','Auto'],['small','Mostly 1–2 cells'],['balanced','Balanced'],['larger','More 2–3 cell cages']])}],
      difficultyDescriptions:{easy:'Small grid and mostly addition',standard:'Mixed +/− and some multiplication',challenge:'Larger cages and mixed operations'},topicYearMin:{calculation:3,algebra:6},compatibility:compat(['calculation'],['algebra'])},

    nonogram:{id:'nonogram',title:'Nonogram · Number Picture',group:'Numeric logic',kind:'independent',printableMode:'grid',answerSheetSupport:true,workedExampleSupport:true,needsCutting:false,needsDice:false,needsPartner:false,
      supportedAnswerTypes:['pattern','logic'],difficultyOptions:['easy','standard','challenge'],defaultSettings:{difficulty:'standard',gridSize:'auto',pictureStyle:'auto'},
      settingsSchema:[{id:'difficulty',type:'difficulty',label:'Difficulty'},{id:'gridSize',type:'select',label:'Grid size',options:choiceOptions([['auto','Auto'],['5','5 × 5'],['7','7 × 7'],['10','10 × 10']])},{id:'pictureStyle',type:'select',label:'Picture style',options:choiceOptions([['auto','Auto'],['symmetric','Symmetric pattern'],['geometric','Geometric pattern'],['random','Abstract pattern']])}],
      difficultyDescriptions:{easy:'5 × 5 and simpler clue runs',standard:'7 × 7 picture',challenge:'Can use 10 × 10'},topicYearMin:{number_place_value:2,geometry:2},compatibility:compat(['number_place_value'],['geometry'])},

    numberpath:{id:'numberpath',title:'Number Path',group:'Numeric logic',kind:'independent',printableMode:'grid',answerSheetSupport:true,workedExampleSupport:true,needsCutting:false,needsDice:false,needsPartner:false,
      supportedAnswerTypes:['sequence','logic'],difficultyOptions:['easy','standard','challenge'],defaultSettings:{difficulty:'standard',gridSize:'auto',clueLevel:'auto'},
      settingsSchema:[{id:'difficulty',type:'difficulty',label:'Difficulty'},{id:'gridSize',type:'select',label:'Grid size',options:choiceOptions([['auto','Auto'],['4','4 × 4'],['5','5 × 5'],['6','6 × 6']])},{id:'clueLevel',type:'select',label:'Numbers shown',options:choiceOptions([['auto','Auto'],['more','More shown'],['balanced','Balanced'],['fewer','Fewer shown']])}],
      difficultyDescriptions:{easy:'Shorter path with many anchors',standard:'5 × 5 with balanced anchors',challenge:'Larger path with fewer anchors'},topicYearMin:{number_place_value:1,calculation:2,algebra:6},compatibility:compat(['number_place_value'],['calculation','algebra'])}
  };

  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function hashString(s){let h=2166136261>>>0;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
  function rngFromSeed(seed){let a=hashString(seed)||0x6d2b79f5;return function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
  function randInt(rng,a,b){return Math.floor(rng()*(b-a+1))+a;}
  function shuffle(arr,rng){const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
  function choose(arr,rng){return arr[Math.floor(rng()*arr.length)];}
  function fmt(v){const n=Number(v);if(!Number.isFinite(n))return String(v??'');const r=Math.round(n*1000)/1000;return Number.isInteger(r)?String(r):String(r).replace(/0+$/,'').replace(/\.$/,'');}
  function years(settings){return {min:clamp(Number(settings?.minYear)||1,1,6),max:clamp(Number(settings?.maxYear)||6,1,6)};}
  function normalise(id,raw={}){const d=DEFINITIONS[id]?.defaultSettings||{},out={...d,...raw};out.difficulty=['easy','standard','challenge'].includes(out.difficulty)?out.difficulty:'standard';return out;}
  function latinSolution(n,rng){const symbols=shuffle(Array.from({length:n},(_,i)=>i+1),rng),rows=shuffle(Array.from({length:n},(_,i)=>i),rng),cols=shuffle(Array.from({length:n},(_,i)=>i),rng),shift=randInt(rng,0,n-1);return rows.map(r=>cols.map(c=>symbols[(r+c+shift)%n]));}
  function cells(n){return Array.from({length:n*n},(_,i)=>[Math.floor(i/n),i%n]);}
  function neighbours(r,c,n){return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([rr,cc])=>rr>=0&&cc>=0&&rr<n&&cc<n);}

  // ---------- Futoshiki ----------
  function futoshikiSize(settings,o){const y=years(settings).max;if(o.gridSize!=='auto')return Number(o.gridSize);if(o.difficulty==='easy'||y<=2)return 4;if(o.difficulty==='challenge'&&y>=5)return 6;return 5;}
  function inequalityH(a,b){return a<b?'<':'>';}
  function inequalityV(a,b){return a<b?'^':'v';} // ^ means upper is smaller; v means lower is smaller
  function countFutoshiki(n,givens,hSigns,vSigns,limit=2){
    const grid=Array.from({length:n},()=>Array(n).fill(0));for(const g of givens)grid[g.r][g.c]=g.v;let count=0;
    function valid(r,c,v){for(let i=0;i<n;i++){if(i!==c&&grid[r][i]===v)return false;if(i!==r&&grid[i][c]===v)return false;}
      const checks=[[r,c-1,'h',c-1],[r,c+1,'h',c],[r-1,c,'v',r-1],[r+1,c,'v',r]];
      for(const [rr,cc,type,idx] of checks){if(rr<0||cc<0||rr>=n||cc>=n||!grid[rr][cc])continue;let sign;if(type==='h')sign=hSigns[r]?.[idx];else sign=vSigns[idx]?.[c];if(!sign)continue;const other=grid[rr][cc];if(type==='h'){const left=cc<c?other:v,right=cc<c?v:other;if(sign==='<'&&!(left<right))return false;if(sign==='>'&&!(left>right))return false;}else{const top=rr<r?other:v,bottom=rr<r?v:other;if(sign==='^'&&!(top<bottom))return false;if(sign==='v'&&!(top>bottom))return false;}}
      return true;}
    function nextCell(){let best=null,bestCand=null;for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!grid[r][c]){const cand=[];for(let v=1;v<=n;v++)if(valid(r,c,v))cand.push(v);if(!cand.length)return [r,c,[]];if(!bestCand||cand.length<bestCand.length){best=[r,c];bestCand=cand;if(cand.length===1)return [r,c,cand];}}return best?[...best,bestCand]:null;}
    function rec(){if(count>=limit)return;const nxt=nextCell();if(!nxt){count++;return;}const [r,c,cand]=nxt;if(!cand.length)return;for(const v of cand){grid[r][c]=v;rec();grid[r][c]=0;if(count>=limit)return;}}
    rec();return count;
  }
  function generateFutoshiki(settings,seed){const rng=rngFromSeed(seed),o=normalise('futoshiki',settings?.engineSettings?.futoshiki),n=futoshikiSize(settings,o),solution=latinSolution(n,rng),allH=[],allV=[];for(let r=0;r<n;r++)for(let c=0;c<n-1;c++)allH.push({r,c,s:inequalityH(solution[r][c],solution[r][c+1])});for(let r=0;r<n-1;r++)for(let c=0;c<n;c++)allV.push({r,c,s:inequalityV(solution[r][c],solution[r+1][c])});
    const signRatio=o.signLevel==='more'?.38:o.signLevel==='fewer'?.16:o.difficulty==='easy'?.34:o.difficulty==='challenge'?.16:.24,hPick=shuffle(allH,rng).slice(0,Math.max(2,Math.round(allH.length*signRatio))),vPick=shuffle(allV,rng).slice(0,Math.max(2,Math.round(allV.length*signRatio))),hSigns=Array.from({length:n},()=>Array(n-1).fill('')),vSigns=Array.from({length:n-1},()=>Array(n).fill(''));hPick.forEach(x=>hSigns[x.r][x.c]=x.s);vPick.forEach(x=>vSigns[x.r][x.c]=x.s);
    const givenRatio=o.givenLevel==='more'?.38:o.givenLevel==='fewer'?.12:o.difficulty==='easy'?.34:o.difficulty==='challenge'?.12:.22,order=shuffle(cells(n),rng),givens=order.slice(0,Math.max(2,Math.round(n*n*givenRatio))).map(([r,c])=>({r,c,v:solution[r][c]}));
    // Add givens until the puzzle is unique.
    const givenSet=new Set(givens.map(g=>`${g.r}:${g.c}`));for(const [r,c] of order){if(countFutoshiki(n,givens,hSigns,vSigns,2)===1)break;const k=`${r}:${c}`;if(givenSet.has(k))continue;givens.push({r,c,v:solution[r][c]});givenSet.add(k);}
    const display=Array.from({length:n},()=>Array(n).fill(0));givens.forEach(g=>display[g.r][g.c]=g.v);return {engineId:'futoshiki',title:'Futoshiki · Inequality Grid',difficulty:o.difficulty,size:n,solutionGrid:solution,displayGrid:display,hSigns,vSigns,givens,instruction:`Fill the ${n} × ${n} grid with 1–${n}. Use each number once in every row and column. The point of each inequality sign faces the smaller number.`,seed,options:o};}

  // ---------- Arithmetic cages ----------
  function cageTarget(values,op){if(op==='=')return values[0];if(op==='+')return values.reduce((a,b)=>a+b,0);if(op==='×')return values.reduce((a,b)=>a*b,1);if(op==='−')return Math.abs(values[0]-values[1]);if(op==='÷')return Math.max(...values)/Math.min(...values);return values[0];}
  function cageOp(values,allowed,rng){if(values.length===1)return '=';if(values.length===2){const opts=['+'];if(allowed.includes('−'))opts.push('−');if(allowed.includes('×'))opts.push('×');const hi=Math.max(...values),lo=Math.min(...values);if(allowed.includes('÷')&&hi%lo===0)opts.push('÷');return choose(opts,rng);}return allowed.includes('×')&&rng()<.28?'×':'+';}
  function arithmeticAllowed(settings,o){const y=years(settings).max;if(o.operations==='add')return ['+'];if(o.operations==='addsub')return ['+','−'];if(o.operations==='mixed')return ['+','−','×','÷'];if(y<=2)return ['+'];if(y===3)return ['+','−','×'];return ['+','−','×','÷'];}
  function buildCages(solution,settings,o,rng){const n=solution.length,unassigned=new Set(cells(n).map(x=>x.join(':'))),cages=[],allowed=arithmeticAllowed(settings,o);while(unassigned.size){const first=choose([...unassigned],rng).split(':').map(Number);let targetSize=o.cageSize==='small'?choose([1,2],rng):o.cageSize==='larger'?choose([2,2,3],rng):(o.difficulty==='easy'?choose([1,1,2],rng):choose([1,2,2,3],rng));const group=[first];unassigned.delete(first.join(':'));while(group.length<targetSize){const frontier=[];for(const [r,c] of group)for(const p of neighbours(r,c,n))if(unassigned.has(p.join(':')))frontier.push(p);if(!frontier.length)break;const p=choose(frontier,rng);group.push(p);unassigned.delete(p.join(':'));}const vals=group.map(([r,c])=>solution[r][c]),op=cageOp(vals,allowed,rng),target=cageTarget(vals,op);cages.push({cells:group,op,target});}return cages;}
  function cageAllows(cage,grid,n){const vals=cage.cells.map(([r,c])=>grid[r][c]),filled=vals.filter(Boolean);if(cage.op==='=')return !filled.length||filled[0]===cage.target;if(cage.op==='+'){const s=filled.reduce((a,b)=>a+b,0);return s<=cage.target&&(filled.length<cage.cells.length||s===cage.target);}if(cage.op==='×'){const p=filled.reduce((a,b)=>a*b,1);return p<=cage.target&&cage.target%p===0&&(filled.length<cage.cells.length||p===cage.target);}if(filled.length<2)return true;return Math.abs(filled[0]-filled[1])===cage.target||Math.max(...filled)/Math.min(...filled)===cage.target;}
  function countCageSolutions(n,cages,limit=2){const grid=Array.from({length:n},()=>Array(n).fill(0)),cellCage=new Map();cages.forEach((cg,i)=>cg.cells.forEach(([r,c])=>cellCage.set(`${r}:${c}`,i)));let count=0;function valid(r,c,v){for(let i=0;i<n;i++){if(grid[r][i]===v||grid[i][c]===v)return false;}grid[r][c]=v;const ok=cageAllows(cages[cellCage.get(`${r}:${c}`)],grid,n);grid[r][c]=0;return ok;}function rec(pos=0){if(count>=limit)return;if(pos===n*n){count++;return;}let best=null,bestCand=null;for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!grid[r][c]){const cand=[];for(let v=1;v<=n;v++)if(valid(r,c,v))cand.push(v);if(!cand.length)return;if(!bestCand||cand.length<bestCand.length){best=[r,c];bestCand=cand;if(cand.length===1)break;}}if(!best){count++;return;}const [r,c]=best;for(const v of bestCand){grid[r][c]=v;if(cageAllows(cages[cellCage.get(`${r}:${c}`)],grid,n))rec(pos+1);grid[r][c]=0;if(count>=limit)return;}}rec();return count;}
  function arithmeticCageSize(settings,o){const y=years(settings).max;if(o.gridSize!=='auto')return Number(o.gridSize);if(o.difficulty==='easy'||y<=3)return 4;if(o.difficulty==='challenge'&&y>=5)return 6;return 5;}
  function generateArithmeticCages(settings,seed){const rng=rngFromSeed(seed),o=normalise('arithmeticcages',settings?.engineSettings?.arithmeticcages),n=arithmeticCageSize(settings,o),solution=latinSolution(n,rng);let cages=null;for(let attempt=0;attempt<80;attempt++){cages=buildCages(solution,settings,o,rngFromSeed(`${seed}:cages:${attempt}`));if(countCageSolutions(n,cages,2)===1)break;cages=null;}if(!cages){ // Guaranteed unique fallback: split random cages until enough singleton anchors exist.
      cages=buildCages(solution,settings,{...o,cageSize:'small'},rngFromSeed(`${seed}:fallback`));const singles=new Set(cages.filter(c=>c.cells.length===1).flatMap(c=>c.cells.map(x=>x.join(':'))));for(const [r,c] of shuffle(cells(n),rng)){if(countCageSolutions(n,cages,2)===1)break;const idx=cages.findIndex(c=>c.cells.some(([rr,cc])=>rr===r&&cc===c));if(idx<0||cages[idx].cells.length===1)continue;const old=cages[idx],rest=old.cells.filter(([rr,cc])=>rr!==r||cc!==c),vals=rest.map(([rr,cc])=>solution[rr][cc]),op=cageOp(vals,arithmeticAllowed(settings,o),rng);cages.splice(idx,1,{cells:[[r,c]],op:'=',target:solution[r][c]},{cells:rest,op,target:cageTarget(vals,op)});}
    }
    return {engineId:'arithmeticcages',title:'Arithmetic Cages',difficulty:o.difficulty,size:n,solutionGrid:solution,cages,instruction:`Fill the grid with 1–${n}, using each number once in every row and column. Each outlined cage must make its target using the operation shown.`,seed,options:o};}

  // ---------- Nonogram ----------
  function lineClue(line){const out=[];let run=0;for(const v of line){if(v)run++;else if(run){out.push(run);run=0;}}if(run)out.push(run);return out.length?out:[0];}
  function linePatterns(n,clue){if(clue.length===1&&clue[0]===0)return [Array(n).fill(0)];const out=[];function rec(i,pos,row){if(i===clue.length){out.push(row.concat(Array(n-row.length).fill(0)));return;}const len=clue[i],remaining=clue.slice(i+1).reduce((a,b)=>a+b,0)+Math.max(0,clue.length-i-1),maxStart=n-len-remaining;for(let s=pos;s<=maxStart;s++){const next=row.concat(Array(s-row.length).fill(0),Array(len).fill(1));if(i<clue.length-1)next.push(0);rec(i+1,next.length,next);}}rec(0,0,[]);return out;}
  function countNonogramSolutions(rowClues,colClues,limit=2){const n=rowClues.length,rowP=rowClues.map(c=>linePatterns(n,c)),colP=colClues.map(c=>linePatterns(n,c)),grid=[];let count=0;function prefixOK(r){for(let c=0;c<n;c++){const prefix=grid.map(row=>row[c]);if(!colP[c].some(p=>prefix.every((v,i)=>p[i]===v)))return false;}return true;}function rec(r){if(count>=limit)return;if(r===n){count++;return;}for(const p of rowP[r]){grid.push(p);if(prefixOK(r))rec(r+1);grid.pop();if(count>=limit)return;}}rec(0);return count;}
  function nonogramSize(settings,o){const y=years(settings).max;if(o.gridSize!=='auto')return Number(o.gridSize);if(o.difficulty==='easy'||y<=3)return 5;if(o.difficulty==='challenge'&&y>=5)return 10;return 7;}
  function makeNonogramPattern(n,style,rng){const grid=Array.from({length:n},()=>Array(n).fill(0));if(style==='geometric'){const mode=randInt(rng,0,2);for(let r=0;r<n;r++)for(let c=0;c<n;c++){if(mode===0)grid[r][c]=(r===Math.floor(n/2)||c===Math.floor(n/2))?1:0;else if(mode===1)grid[r][c]=(Math.abs(r-Math.floor(n/2))+Math.abs(c-Math.floor(n/2))<=Math.floor(n/2)-1)?1:0;else grid[r][c]=(r===c||r+c===n-1)?1:0;}}else{const symmetric=style==='symmetric'||rng()<.55,p=.32+rng()*.18;for(let r=0;r<n;r++)for(let c=0;c<(symmetric?Math.ceil(n/2):n);c++){const v=rng()<p?1:0;grid[r][c]=v;if(symmetric)grid[r][n-1-c]=v;}}
    return grid;}
  function generateNonogram(settings,seed){const rng=rngFromSeed(seed),o=normalise('nonogram',settings?.engineSettings?.nonogram),n=nonogramSize(settings,o);for(let attempt=0;attempt<120;attempt++){let style=o.pictureStyle==='auto'?choose(['symmetric','geometric','random'],rng):o.pictureStyle,solution=makeNonogramPattern(n,style,rngFromSeed(`${seed}:pic:${attempt}`)),filled=solution.flat().reduce((a,b)=>a+b,0);if(filled<Math.max(3,n)||filled>n*n*.7)continue;const rowClues=solution.map(lineClue),colClues=Array.from({length:n},(_,c)=>lineClue(solution.map(row=>row[c])));if(countNonogramSolutions(rowClues,colClues,2)!==1)continue;return {engineId:'nonogram',title:'Nonogram · Number Picture',difficulty:o.difficulty,size:n,solutionGrid:solution,rowClues,colClues,pictureStyle:style,instruction:'Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.',seed,options:o};}
    // deterministic unique 5x5 fallback plus-sign, scaled into selected size by centre lines.
    const solution=Array.from({length:n},(_,r)=>Array.from({length:n},(_,c)=>(r===Math.floor(n/2)||c===Math.floor(n/2))?1:0)),rowClues=solution.map(lineClue),colClues=Array.from({length:n},(_,c)=>lineClue(solution.map(row=>row[c])));return {engineId:'nonogram',title:'Nonogram · Number Picture',difficulty:o.difficulty,size:n,solutionGrid:solution,rowClues,colClues,pictureStyle:'geometric',instruction:'Use the number clues to decide which squares to shade. Each number is a consecutive block; separate blocks have at least one empty square between them.',seed,options:o};}

  // ---------- Number Path ----------
  function pathSize(settings,o){const y=years(settings).max;if(o.gridSize!=='auto')return Number(o.gridSize);if(o.difficulty==='easy'||y<=2)return 4;if(o.difficulty==='challenge'&&y>=5)return 6;return 5;}
  function snakePath(n){const out=[];for(let r=0;r<n;r++){const cs=Array.from({length:n},(_,i)=>i);if(r%2)cs.reverse();for(const c of cs)out.push([r,c]);}return out;}
  function transformPath(path,n,rng){let pts=path.map(x=>x.slice());const turns=randInt(rng,0,3);for(let k=0;k<turns;k++)pts=pts.map(([r,c])=>[c,n-1-r]);if(rng()<.5)pts=pts.map(([r,c])=>[r,n-1-c]);if(rng()<.5)pts.reverse();return pts;}
  function countNumberPathSolutions(n,givens,limit=2){const N=n*n,givenPos=new Map(givens.map(g=>[g.v,[g.r,g.c]])),used=new Set(),pos=Array(N+1).fill(null);for(const [v,p] of givenPos){pos[v]=p;used.add(p.join(':'));}let count=0;function rec(v){if(count>=limit)return;if(v>N){count++;return;}if(pos[v]){if(v>1&&pos[v-1]){const [a,b]=pos[v-1],[c,d]=pos[v];if(Math.abs(a-c)+Math.abs(b-d)!==1)return;}rec(v+1);return;}const prev=pos[v-1];if(!prev)return;for(const [r,c] of neighbours(prev[0],prev[1],n)){const k=`${r}:${c}`;if(used.has(k))continue;const nextGiven=pos[v+1];if(nextGiven&&Math.abs(r-nextGiven[0])+Math.abs(c-nextGiven[1])!==1)continue;pos[v]=[r,c];used.add(k);rec(v+1);used.delete(k);pos[v]=null;if(count>=limit)return;}}
    if(!pos[1]){for(const [r,c] of cells(n)){pos[1]=[r,c];used.add(`${r}:${c}`);rec(2);used.delete(`${r}:${c}`);pos[1]=null;if(count>=limit)break;}}else rec(2);return count;}
  function generateNumberPath(settings,seed){const rng=rngFromSeed(seed),o=normalise('numberpath',settings?.engineSettings?.numberpath),n=pathSize(settings,o),path=transformPath(snakePath(n),n,rng),solution=Array.from({length:n},()=>Array(n).fill(0));path.forEach(([r,c],i)=>solution[r][c]=i+1);const ratio=o.clueLevel==='more'?.58:o.clueLevel==='fewer'?.34:o.difficulty==='easy'?.62:o.difficulty==='challenge'?.34:.46,all=Array.from({length:n*n},(_,i)=>i+1),must=new Set([1,n*n]),givens=all.filter(v=>must.has(v)||rng()<ratio).map(v=>{const [r,c]=path[v-1];return {r,c,v};});const present=new Set(givens.map(g=>g.v));
    // Add anchors until unique. For 6x6 this stays intentionally clue-rich for print use.
    for(const v of shuffle(all,rng)){if(countNumberPathSolutions(n,givens,2)===1)break;if(present.has(v))continue;const [r,c]=path[v-1];givens.push({r,c,v});present.add(v);}const display=Array.from({length:n},()=>Array(n).fill(0));givens.forEach(g=>display[g.r][g.c]=g.v);return {engineId:'numberpath',title:'Number Path',difficulty:o.difficulty,size:n,solutionGrid:solution,displayGrid:display,givens,instruction:`Fill the missing numbers from 1 to ${n*n}. Consecutive numbers must touch along an edge — up, down, left or right.`,seed,options:o};}

  // ---------- Kakuro ----------
  const KAKURO_MASKS={
    5:[[0,0,0,0,0],[0,0,1,1,1],[0,0,1,1,1],[0,1,1,1,0],[0,1,1,1,0]],
    6:[[0,0,0,0,0,0],[0,1,1,0,1,1],[0,1,1,1,1,1],[0,0,1,1,1,0],[0,1,1,1,1,1],[0,1,1,0,1,1]],
    7:[[0,0,0,0,0,0,0],[0,0,1,1,1,0,0],[0,0,1,1,1,1,1],[0,1,1,0,1,1,1],[0,1,1,1,1,1,1],[0,0,1,1,1,1,1],[0,0,1,1,0,1,1]],
    9:[[0,0,0,0,0,0,0,0,0],[0,0,1,1,1,0,1,1,0],[0,1,1,1,1,0,1,1,1],[0,1,1,0,1,1,1,1,1],[0,0,1,1,1,1,1,1,1],[0,1,1,1,0,1,1,1,0],[0,1,1,1,1,1,0,1,1],[0,0,1,1,1,1,1,1,1],[0,0,1,1,0,1,1,1,0]]
  };
  function kakuroSize(settings,o){const y=years(settings).max;if(o.gridSize!=='auto')return Number(o.gridSize);if(o.difficulty==='easy'||y<=3)return 5;if(o.difficulty==='challenge'&&y>=5)return 7;return 6;}
  function kakuroRuns(mask){const n=mask.length,runs=[];for(let r=0;r<n;r++){let c=0;while(c<n){if(!mask[r][c]){c++;continue;}const start=c,cs=[];while(c<n&&mask[r][c]){cs.push([r,c]);c++;}if(cs.length>=2)runs.push({dir:'across',cells:cs,clueCell:[r,start-1]});}}for(let c=0;c<n;c++){let r=0;while(r<n){if(!mask[r][c]){r++;continue;}const start=r,cs=[];while(r<n&&mask[r][c]){cs.push([r,c]);r++;}if(cs.length>=2)runs.push({dir:'down',cells:cs,clueCell:[start-1,c]});}}return runs;}
  function fillKakuro(mask,seed){const rng=rngFromSeed(seed),n=mask.length,grid=Array.from({length:n},()=>Array(n).fill(0)),runs=kakuroRuns(mask),cellRuns=new Map();runs.forEach((run,i)=>run.cells.forEach(([r,c])=>{const k=`${r}:${c}`;if(!cellRuns.has(k))cellRuns.set(k,[]);cellRuns.get(k).push(i);}));const whites=cells(n).filter(([r,c])=>mask[r][c]);function rec(i){if(i===whites.length)return true;let best=i,bestCand=null;for(let j=i;j<whites.length;j++){const [r,c]=whites[j],used=new Set();for(const ri of cellRuns.get(`${r}:${c}`)||[])for(const [rr,cc] of runs[ri].cells)if(grid[rr][cc])used.add(grid[rr][cc]);const cand=shuffle([1,2,3,4,5,6,7,8,9].filter(v=>!used.has(v)),rng);if(!bestCand||cand.length<bestCand.length){best=j;bestCand=cand;}}[whites[i],whites[best]]=[whites[best],whites[i]];const [r,c]=whites[i];for(const v of bestCand){grid[r][c]=v;if(rec(i+1))return true;grid[r][c]=0;}return false;}return rec(0)?{grid,runs}:null;}
  const KAKURO_COMBO_CACHE=new Map();
  function kakuroComboMasks(len,target){
    const key=`${len}:${target}`;if(KAKURO_COMBO_CACHE.has(key))return KAKURO_COMBO_CACHE.get(key);
    const out=[];
    function rec(next,left,sum,mask){
      if(left===0){if(sum===target)out.push(mask);return;}
      for(let d=next;d<=9;d++){if(sum+d>target)break;rec(d+1,left-1,sum+d,mask|(1<<(d-1)));}
    }
    rec(1,len,0,0);KAKURO_COMBO_CACHE.set(key,out);return out;
  }
  function countKakuro(mask,runs,givens,limit=2){
    const n=mask.length,N=n*n,grid=new Uint8Array(N),runMasks=new Uint16Array(runs.length),cellRuns=Array.from({length:N},()=>[]);
    const runCombos=runs.map(run=>kakuroComboMasks(run.cells.length,run.target));
    runs.forEach((run,ri)=>run.cells.forEach(([r,c])=>cellRuns[r*n+c].push(ri)));

    function supports(ri,used){for(const combo of runCombos[ri])if((combo&used)===used)return true;return false;}
    for(const g of givens||[]){
      const id=g.r*n+g.c,bit=1<<(g.v-1);
      if(grid[id]&&grid[id]!==g.v)return 0;
      for(const ri of cellRuns[id]){
        if(runMasks[ri]&bit)return 0;
        const next=runMasks[ri]|bit;if(!supports(ri,next))return 0;
      }
      grid[id]=g.v;for(const ri of cellRuns[id])runMasks[ri]|=bit;
    }

    const whites=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(mask[r][c])whites.push(r*n+c);
    function allowedBits(id){
      let bits=0x1ff;
      for(const ri of cellRuns[id]){
        let runBits=0,used=runMasks[ri];
        for(const combo of runCombos[ri])if((combo&used)===used)runBits|=(combo&~used);
        bits&=runBits;if(!bits)break;
      }
      return bits;
    }

    let count=0;
    function rec(){
      if(count>=limit)return;
      let best=-1,bits=0,bestCount=10;
      for(const id of whites)if(!grid[id]){
        const cb=allowedBits(id);if(!cb)return;
        let pc=0,x=cb;while(x){x&=x-1;pc++;}
        if(pc<bestCount){best=id;bits=cb;bestCount=pc;if(pc===1)break;}
      }
      if(best<0){count++;return;}
      while(bits&&count<limit){
        const bit=bits&-bits;bits-=bit;const v=32-Math.clz32(bit);
        grid[best]=v;for(const ri of cellRuns[best])runMasks[ri]|=bit;
        rec();
        for(const ri of cellRuns[best])runMasks[ri]^=bit;grid[best]=0;
      }
    }
    rec();return count;
  }

  function generateKakuro(settings,seed){const rng=rngFromSeed(seed),o=normalise('kakuro',settings?.engineSettings?.kakuro),n=kakuroSize(settings,o),mask=KAKURO_MASKS[n];for(let attempt=0;attempt<80;attempt++){const f=fillKakuro(mask,`${seed}:fill:${attempt}`);if(!f)continue;const runs=f.runs.map(run=>({...run,target:run.cells.reduce((s,[r,c])=>s+f.grid[r][c],0)})),white=cells(n).filter(([r,c])=>mask[r][c]),givenRatio=o.givenLevel==='more'?.22:o.givenLevel==='balanced'?.10:(o.givenLevel==='minimum'||o.givenLevel==='none')?0:o.difficulty==='easy'?.18:o.difficulty==='challenge'?0:.08,givens=shuffle(white,rngFromSeed(`${seed}:given:${attempt}`)).slice(0,Math.round(white.length*givenRatio)).map(([r,c])=>({r,c,v:f.grid[r][c]}));const set=new Set(givens.map(g=>`${g.r}:${g.c}`));for(const [r,c] of shuffle(white,rng)){if(countKakuro(mask,runs,givens,2)===1)break;const k=`${r}:${c}`;if(set.has(k))continue;givens.push({r,c,v:f.grid[r][c]});set.add(k);}if(countKakuro(mask,runs,givens,2)!==1)continue;const clueCells={};for(const run of runs){const k=run.clueCell.join(':');clueCells[k]=clueCells[k]||{};clueCells[k][run.dir]=run.target;}const display=Array.from({length:n},()=>Array(n).fill(0));givens.forEach(g=>display[g.r][g.c]=g.v);return {engineId:'kakuro',title:'Kakuro · Cross Sums',difficulty:o.difficulty,size:n,mask,solutionGrid:f.grid,displayGrid:display,runs,clueCells,givens,instruction:'Fill each white square with 1–9. Every across/down run must add to its clue, and a digit cannot repeat within one run.',seed,options:o};}return {engineId:'kakuro',title:'Kakuro · Cross Sums',error:'A unique Kakuro could not be built. Generate another version.'};}

  function generate(id,settings,seed){if(id==='kakuro')return generateKakuro(settings,seed);if(id==='futoshiki')return generateFutoshiki(settings,seed);if(id==='arithmeticcages')return generateArithmeticCages(settings,seed);if(id==='nonogram')return generateNonogram(settings,seed);if(id==='numberpath')return generateNumberPath(settings,seed);return null;}
  function workedExample(id){const base={engineId:id,kind:id,title:`${DEFINITIONS[id]?.title||id} worked example`};if(id==='kakuro')return {...base,goal:'Choose digits so a run reaches its clue total without repeats.',rules:['Use digits 1–9.','Digits in one run must add to the clue.','A digit cannot repeat inside the same run.'],steps:['A two-cell run has clue 4.','The two digits must be different, so 2 + 2 is not allowed.','The only pair is 1 and 3.','Use crossing runs to decide which cell is 1 and which is 3.'],tip:'Short runs with small or large totals often have very few possible combinations.',commonMistake:'Never repeat a digit within one across or down run.'};if(id==='futoshiki')return {...base,goal:'Fill the grid while obeying row, column and inequality rules.',rules:['Use 1–N once in every row and column.','The open side of < or > faces the larger number.'],steps:['In a 4 × 4 row, 1, 2 and 4 are already used.','The missing number is 3.','Check the inequality beside that cell.','If it says 3 < 4, the placement is valid.'],tip:'A cell on the smaller side of an inequality cannot contain the largest number.',commonMistake:'Do not treat the inequality as decoration — it is a compulsory clue.'};if(id==='arithmeticcages')return {...base,goal:'Use arithmetic cage targets together with the row/column no-repeat rule.',rules:['Use 1–N once in every row and column.','Numbers in each cage must make the target using its operation.'],steps:['A two-cell cage says 6× in a 4 × 4 grid.','Possible digits are 2 and 3.','Use the row and column to decide which cell is 2 and which is 3.','Check that 2 × 3 = 6.'],tip:'Work on cages with only one or two possible number combinations first.',commonMistake:'A correct cage is not enough if a row or column repeats a number.'};if(id==='nonogram')return {...base,goal:'Shade cells so every row and column matches its run-length clues.',rules:['Each clue number is a consecutive block of shaded cells.','Separate blocks have at least one empty cell between them.','Blocks appear in the clue order.'],steps:['On a 5-cell row, clue 5 means all five cells are shaded.','Clue 2 1 means two shaded cells, a gap, then one shaded cell.','Use completed rows to help decide the crossing columns.'],tip:'Start with clues that almost fill the whole line.',commonMistake:'Two clue blocks must have at least one empty square between them.'};if(id==='numberpath')return {...base,goal:'Complete the number sequence through touching cells.',rules:['Write every number in order.','Consecutive numbers must touch along an edge, not diagonally.'],steps:['You can see 7 and 10 with two blanks between them.','The blanks must contain 8 and 9 in that order.','Each new number must touch the number immediately before and after it.'],tip:'Work between pairs of given anchor numbers that are close together.',commonMistake:'Do not jump diagonally between consecutive numbers.'};return null;}
  function validate(a){if(!a||a.error)return {ok:false,error:a?.error||'missing activity'};if(a.engineId==='futoshiki'){for(let r=0;r<a.size;r++){if(new Set(a.solutionGrid[r]).size!==a.size)return {ok:false,error:'futoshiki row repeat'};const col=a.solutionGrid.map(row=>row[r]);if(new Set(col).size!==a.size)return {ok:false,error:'futoshiki column repeat'};}if(countFutoshiki(a.size,a.givens,a.hSigns,a.vSigns,2)!==1)return {ok:false,error:'futoshiki not unique'};}
    if(a.engineId==='arithmeticcages'){if(countCageSolutions(a.size,a.cages,2)!==1)return {ok:false,error:'arithmetic cages not unique'};for(const cg of a.cages){const vals=cg.cells.map(([r,c])=>a.solutionGrid[r][c]);if(Math.abs(cageTarget(vals,cg.op)-cg.target)>1e-9)return {ok:false,error:'cage target mismatch'};}}
    if(a.engineId==='nonogram'){const rows=a.solutionGrid.map(lineClue),cols=Array.from({length:a.size},(_,c)=>lineClue(a.solutionGrid.map(row=>row[c])));if(JSON.stringify(rows)!==JSON.stringify(a.rowClues)||JSON.stringify(cols)!==JSON.stringify(a.colClues))return {ok:false,error:'nonogram clues mismatch'};if(countNonogramSolutions(a.rowClues,a.colClues,2)!==1)return {ok:false,error:'nonogram not unique'};}
    if(a.engineId==='numberpath'){for(let v=1;v<a.size*a.size;v++){let p1=null,p2=null;for(let r=0;r<a.size;r++)for(let c=0;c<a.size;c++){if(a.solutionGrid[r][c]===v)p1=[r,c];if(a.solutionGrid[r][c]===v+1)p2=[r,c];}if(!p1||!p2||Math.abs(p1[0]-p2[0])+Math.abs(p1[1]-p2[1])!==1)return {ok:false,error:'number path broken'};}if(countNumberPathSolutions(a.size,a.givens,2)!==1)return {ok:false,error:'number path not unique'};}
    if(a.engineId==='kakuro'){if(countKakuro(a.mask,a.runs,a.givens,2)!==1)return {ok:false,error:'kakuro not unique'};for(const run of a.runs){const vals=run.cells.map(([r,c])=>a.solutionGrid[r][c]);if(new Set(vals).size!==vals.length||vals.reduce((x,y)=>x+y,0)!==run.target)return {ok:false,error:'kakuro run mismatch'};}}
    return {ok:true};}

  const api={VERSION,DEFINITIONS,normalise,generate,workedExample,validate,_countFutoshiki:countFutoshiki,_countCageSolutions:countCageSolutions,_countNonogramSolutions:countNonogramSolutions,_countNumberPathSolutions:countNumberPathSolutions,_countKakuro:countKakuro,_fillKakuro:fillKakuro,_kakuroRuns:kakuroRuns,_KAKURO_MASKS:KAKURO_MASKS};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;global.TT99NumberLogicGames=api;
})(typeof globalThis!=='undefined'?globalThis:this);

;

/* upstream: assets/99club/games-takuzu-v139.js | Git blob 444758ce445d81bbf8f008cde92f3c3324095f90 */
/* 99 Club Studio · v1.39 Binary Puzzle / Takuzu
 * Deterministic 4x4 / 6x6 / 8x8 generator with verified unique solutions.
 */
(function(global){
'use strict';
let NL=global.TT99NumberLogicGames||null;
if(!NL&&typeof require==='function'){try{NL=require('./games-number-logic.js');global.TT99NumberLogicGames=NL;}catch(e){}}
if(!NL||NL.__takuzuV139)return;
const VERSION='1.0.0';
const BASE_GENERATE=NL.generate.bind(NL),BASE_VALIDATE=NL.validate.bind(NL),BASE_WORKED=NL.workedExample.bind(NL),BASE_NORMALISE=NL.normalise.bind(NL);
const choiceOptions=values=>values.map(([value,label])=>({value,label}));
const compatibility={number_place_value:'excellent',calculation:'reasonable',fractions:'poor',decimals_percentages:'poor',ratio_proportion:'poor',measurement:'poor',geometry:'poor',statistics:'poor',algebra:'reasonable'};
const DEF={
  id:'takuzu',title:'Binary Puzzle · Takuzu',group:'Numeric logic',kind:'independent',printableMode:'grid',answerSheetSupport:true,workedExampleSupport:true,
  needsCutting:false,needsDice:false,needsPartner:false,supportedAnswerTypes:['number','logic','pattern'],difficultyOptions:['easy','standard','challenge'],
  defaultSettings:{difficulty:'standard',gridSize:'auto',givenLevel:'auto'},
  settingsSchema:[
    {id:'difficulty',type:'difficulty',label:'Difficulty'},
    {id:'gridSize',type:'select',label:'Grid size',options:choiceOptions([['auto','Auto'],['4','4 × 4'],['6','6 × 6'],['8','8 × 8']])},
    {id:'givenLevel',type:'select',label:'Starting digits',options:choiceOptions([['auto','Auto'],['more','More'],['balanced','Balanced'],['fewer','Fewer']])}
  ],
  difficultyDescriptions:{easy:'4 × 4 with generous starting digits',standard:'6 × 6 with balanced clues',challenge:'8 × 8 with fewer starting digits and deeper deduction'},
  topicYearMin:{number_place_value:3,calculation:3,algebra:5},compatibility
};
NL.DEFINITIONS.takuzu=DEF;
function normalise(raw={}){const d=DEF.defaultSettings,o={...d,...raw};o.difficulty=['easy','standard','challenge'].includes(o.difficulty)?o.difficulty:'standard';o.gridSize=['auto','4','6','8'].includes(String(o.gridSize))?String(o.gridSize):'auto';o.givenLevel=['auto','more','balanced','fewer'].includes(o.givenLevel)?o.givenLevel:'auto';return o;}
NL.normalise=function(id,raw={}){if(id==='takuzu')return normalise(raw);return BASE_NORMALISE(id,raw);};
function hashString(s){let h=2166136261>>>0;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rngFromSeed(seed){let a=hashString(seed)||0x6d2b79f5;return function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(arr,rng){const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
const LINE_CACHE={};
function validLine(bits){const n=bits.length,half=n/2;if(bits.reduce((a,b)=>a+b,0)!==half)return false;for(let i=0;i<n-2;i++)if(bits[i]===bits[i+1]&&bits[i]===bits[i+2])return false;return true;}
function linePatterns(n){if(LINE_CACHE[n])return LINE_CACHE[n];const out=[];for(let mask=0;mask<(1<<n);mask++){const bits=Array.from({length:n},(_,i)=>(mask>>(n-1-i))&1);if(validLine(bits))out.push(bits);}return LINE_CACHE[n]=out;}
function partialColumnOK(grid,row,r,n){const half=n/2,remaining=n-r-1;for(let c=0;c<n;c++){let ones=row[c],zeros=1-row[c];for(let rr=0;rr<r;rr++){if(grid[rr][c]===1)ones++;else zeros++;}if(ones>half||zeros>half||ones+remaining<half||zeros+remaining<half)return false;if(r>=2&&grid[r-1][c]===row[c]&&grid[r-2][c]===row[c])return false;}return true;}
function columnsUnique(grid,n){const seen=new Set();for(let c=0;c<n;c++){const key=grid.map(row=>row[c]).join('');if(seen.has(key))return false;seen.add(key);}return true;}
function buildSolution(n,seed){const rng=rngFromSeed(`${seed}:solution`),patterns=linePatterns(n),ordered=shuffle(patterns,rng),grid=[],used=new Set();function rec(r){if(r===n)return columnsUnique(grid,n);const offset=Math.floor(rng()*ordered.length);for(let k=0;k<ordered.length;k++){const row=ordered[(k+offset)%ordered.length],key=row.join('');if(used.has(key)||!partialColumnOK(grid,row,r,n))continue;grid[r]=row;used.add(key);if(rec(r+1))return true;used.delete(key);grid.pop();}return false;}if(!rec(0))return null;return grid.map(r=>r.slice());}
function rowMatches(row,givens){for(let c=0;c<row.length;c++)if(givens[c]!=null&&givens[c]!==row[c])return false;return true;}
function countSolutions(display,limit=2){const n=display.length,patterns=linePatterns(n),candidates=display.map(row=>patterns.filter(p=>rowMatches(p,row))),grid=[],used=new Set();let count=0;function rec(r){if(count>=limit)return;if(r===n){if(columnsUnique(grid,n))count++;return;}for(const row of candidates[r]){const key=row.join('');if(used.has(key)||!partialColumnOK(grid,row,r,n))continue;grid[r]=row;used.add(key);rec(r+1);used.delete(key);if(count>=limit)return;}}rec(0);return count;}
function gridValid(grid){const n=grid?.length;if(![4,6,8].includes(n)||grid.some(r=>!Array.isArray(r)||r.length!==n))return false;for(const row of grid)if(!validLine(row))return false;const cols=Array.from({length:n},(_,c)=>grid.map(r=>r[c]));if(cols.some(c=>!validLine(c)))return false;const rows=new Set(grid.map(r=>r.join(''))),colSet=new Set(cols.map(c=>c.join('')));return rows.size===n&&colSet.size===n;}
function sizeFor(o){if(o.gridSize!=='auto')return Number(o.gridSize);return o.difficulty==='easy'?4:o.difficulty==='challenge'?8:6;}
function ratioFor(o){if(o.givenLevel==='more')return .62;if(o.givenLevel==='balanced')return .46;if(o.givenLevel==='fewer')return .33;return o.difficulty==='easy'?.58:o.difficulty==='challenge'?.33:.45;}
function minPerLine(o){return o.difficulty==='easy'?2:1;}
function encodePayload(data){const s=JSON.stringify(data);if(typeof btoa==='function')return btoa(s);if(typeof Buffer!=='undefined')return Buffer.from(s,'utf8').toString('base64');return s;}
function generateTakuzu(settings,seed){const o=normalise(settings?.engineSettings?.takuzu),n=sizeFor(o),solution=buildSolution(n,seed);if(!solution)return {engineId:'takuzu',title:'Binary Puzzle · Takuzu',error:'A valid binary grid could not be built. Generate another version.'};const display=solution.map(r=>r.slice()),rng=rngFromSeed(`${seed}:mask`),order=shuffle(Array.from({length:n*n},(_,i)=>[Math.floor(i/n),i%n]),rng),target=Math.max(n*minPerLine(o),Math.round(n*n*ratioFor(o))),rowCount=Array(n).fill(n),colCount=Array(n).fill(n),minLine=minPerLine(o);let shown=n*n;for(const [r,c] of order){if(shown<=target)break;if(rowCount[r]<=minLine||colCount[c]<=minLine)continue;const old=display[r][c];display[r][c]=null;if(countSolutions(display,2)===1){shown--;rowCount[r]--;colCount[c]--;}else display[r][c]=old;}const givens=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(display[r][c]!=null)givens.push({r,c,v:display[r][c]});const payload={n,display,solution};return {engineId:'takuzu',title:'Binary Puzzle · Takuzu',difficulty:o.difficulty,size:n,displayGrid:display,solutionGrid:solution,givens,seed,options:o,engineVersion:VERSION,rules:['Equal numbers of 0s and 1s in every row and column.','Never place three identical digits next to each other.','No two completed rows or columns may be identical.'],instruction:`Fill every blank with 0 or 1. Follow the three binary-puzzle rules. [[TT99TAKUZU:${encodePayload(payload)}]]`};}
function validateTakuzu(a){if(!a||a.error)return {ok:false,error:a?.error||'missing activity'};const n=a.size;if(![4,6,8].includes(n))return {ok:false,error:'takuzu size invalid'};if(!gridValid(a.solutionGrid))return {ok:false,error:'takuzu solution violates the rules'};if(!Array.isArray(a.displayGrid)||a.displayGrid.length!==n)return {ok:false,error:'takuzu display grid missing'};for(let r=0;r<n;r++){if(!Array.isArray(a.displayGrid[r])||a.displayGrid[r].length!==n)return {ok:false,error:'takuzu display row invalid'};for(let c=0;c<n;c++){const v=a.displayGrid[r][c];if(v!=null&&v!==0&&v!==1)return {ok:false,error:'takuzu clue must be 0 or 1'};if(v!=null&&v!==a.solutionGrid[r][c])return {ok:false,error:'takuzu clue does not match solution'};}}const count=countSolutions(a.displayGrid,2);if(count!==1)return {ok:false,error:count===0?'takuzu has no solution':'takuzu is not unique'};return {ok:true};}
function workedExample(){return {engineId:'takuzu',kind:'takuzu',title:'Binary Puzzle · Takuzu worked example',goal:'Fill every blank with 0 or 1 while satisfying all three rules.',rules:['Each row and column has the same number of 0s and 1s.','000 and 111 are never allowed horizontally or vertically.','Every completed row is different, and every completed column is different.'],steps:['If two matching digits sit together, the cell beside them must be the other digit.','If a row already has half of one digit, its remaining blanks must be the other digit.','Use the same ideas down columns.','Check that no finished row or column duplicates another.'],tip:'Look first for pairs such as 00, 11, 0_0 or 1_1.',commonMistake:'Do not stop after balancing 0s and 1s — the no-three and no-duplicate rules still apply.'};}
NL.generate=function(id,settings,seed){if(id==='takuzu')return generateTakuzu(settings,seed);return BASE_GENERATE(id,settings,seed);};
NL.validate=function(a){if(a?.engineId==='takuzu')return validateTakuzu(a);return BASE_VALIDATE(a);};
NL.workedExample=function(id,...args){if(id==='takuzu')return workedExample();return BASE_WORKED(id,...args);};
NL.TAKUZU={VERSION,DEFINITION:DEF,generate:generateTakuzu,validate:validateTakuzu,countSolutions,gridValid,linePatterns};NL.__takuzuV139=true;
if(typeof module!=='undefined'&&module.exports)module.exports=NL;global.TT99NumberLogicGames=NL;
})(typeof globalThis!=='undefined'?globalThis:this);

;

/* upstream: assets/99club/games-takuzu-v139-logic.js | Git blob 7e5d56ec0365b846616693cbadc4691d4750f489 */
/* 99 Club Studio · v1.39 Takuzu deduction guard
 * Accepts only puzzles that can be completed by deterministic Takuzu deductions:
 * line balance, no-three, and row/column uniqueness. No branching or guessing.
 */
(function(global){
'use strict';
const NL=global.TT99NumberLogicGames;if(!NL||!NL.TAKUZU||NL.__takuzuLogicV139)return;
const baseGenerate=NL.generate.bind(NL),baseValidate=NL.validate.bind(NL),patterns=NL.TAKUZU.linePatterns;
function clone(g){return g.map(r=>r.slice());}
function hashString(s){let h=2166136261>>>0;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rngFromSeed(seed){let a=hashString(seed)||0x6d2b79f5;return function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(arr,rng){const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function complete(line){return line.every(v=>v===0||v===1);}
function lineKey(line){return line.join('');}
function matches(pattern,line){for(let i=0;i<line.length;i++)if(line[i]!=null&&line[i]!==pattern[i])return false;return true;}
function forcedFromCandidates(line,cands){const forced=[];for(let i=0;i<line.length;i++){if(line[i]!=null||!cands.length)continue;const v=cands[0][i];if(cands.every(p=>p[i]===v))forced.push([i,v]);}return forced;}
function rowCandidates(grid,r){const n=grid.length,completed=new Set(grid.filter((row,i)=>i!==r&&complete(row)).map(lineKey));return patterns(n).filter(p=>matches(p,grid[r])&&!completed.has(lineKey(p)));}
function col(grid,c){return grid.map(r=>r[c]);}
function colCandidates(grid,c){const n=grid.length,completed=new Set(Array.from({length:n},(_,cc)=>cc).filter(cc=>cc!==c).map(cc=>col(grid,cc)).filter(complete).map(lineKey)),line=col(grid,c);return patterns(n).filter(p=>matches(p,line)&&!completed.has(lineKey(p)));}
function solveByLogic(display,solution=null){const grid=clone(display),n=grid.length;let passes=0,fills=0;for(let guard=0;guard<n*n*4;guard++){let changed=false;passes++;
  for(let r=0;r<n;r++){const cands=rowCandidates(grid,r);if(!cands.length)return {solved:false,contradiction:true,grid,passes,fills};for(const [c,v] of forcedFromCandidates(grid[r],cands)){if(solution&&solution[r][c]!==v)return {solved:false,contradiction:true,grid,passes,fills};grid[r][c]=v;fills++;changed=true;}}
  for(let c=0;c<n;c++){const cands=colCandidates(grid,c);if(!cands.length)return {solved:false,contradiction:true,grid,passes,fills};for(const [r,v] of forcedFromCandidates(col(grid,c),cands)){if(solution&&solution[r][c]!==v)return {solved:false,contradiction:true,grid,passes,fills};grid[r][c]=v;fills++;changed=true;}}
  if(grid.every(complete))return {solved:true,contradiction:false,grid,passes,fills};if(!changed)return {solved:false,contradiction:false,grid,passes,fills};
}return {solved:false,contradiction:false,grid,passes,fills};}
function makeLogicSolvable(a){if(!a||a.error||a.engineId!=='takuzu')return a;let check=solveByLogic(a.displayGrid,a.solutionGrid);if(check.solved){a.logicStats={logicSolvable:true,extraGivens:0,passes:check.passes};return a;}const n=a.size,rng=rngFromSeed(`${a.seed}:logic-reveal`),order=shuffle(Array.from({length:n*n},(_,i)=>[Math.floor(i/n),i%n]).filter(([r,c])=>a.displayGrid[r][c]==null),rng);let extra=0;for(const [r,c] of order){a.displayGrid[r][c]=a.solutionGrid[r][c];extra++;check=solveByLogic(a.displayGrid,a.solutionGrid);if(check.solved)break;}a.givens=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(a.displayGrid[r][c]!=null)a.givens.push({r,c,v:a.displayGrid[r][c]});a.logicStats={logicSolvable:check.solved,extraGivens:extra,passes:check.passes};return a;}
NL.generate=function(id,settings,seed){const a=baseGenerate(id,settings,seed);return id==='takuzu'?makeLogicSolvable(a):a;};
NL.validate=function(a){const v=baseValidate(a);if(!v.ok||a?.engineId!=='takuzu')return v;const logic=solveByLogic(a.displayGrid,a.solutionGrid);if(!logic.solved)return {ok:false,error:'takuzu requires guessing; deduction solver stalled'};return {ok:true,logicSolvable:true,logicPasses:logic.passes};};
NL.TAKUZU.solveByLogic=solveByLogic;NL.TAKUZU.makeLogicSolvable=makeLogicSolvable;NL.__takuzuLogicV139=true;
if(typeof module!=='undefined'&&module.exports)module.exports=NL;
})(typeof globalThis!=='undefined'?globalThis:this);

;

/* upstream: assets/99club/games-puzzle-pack-v140.js | Git blob e2c4e626920ef5e04f0ba80ba7aa13a0b8340fad */
/* 99 Club Studio · v1.40 puzzle expansion
 * Killer Sudoku / Sum Sudoku, Bridges / Hashi, Maths Mines / Hidden Gems,
 * and curated meaningful-word Alphametics.
 */
(function(global){
'use strict';
let NL=global.TT99NumberLogicGames||null;
if(!NL&&typeof require==='function'){try{NL=require('./games-number-logic.js');global.TT99NumberLogicGames=NL;}catch(e){}}
if(!NL||NL.__puzzlePackV140)return;
const VERSION='1.0.0',BASE_GENERATE=NL.generate.bind(NL),BASE_VALIDATE=NL.validate.bind(NL),BASE_WORKED=NL.workedExample.bind(NL),BASE_NORMALISE=NL.normalise.bind(NL);
const TOPICS=['number_place_value','calculation','fractions','decimals_percentages','ratio_proportion','measurement','geometry','statistics','algebra'];
const compat=(excellent=[],reasonable=[])=>Object.fromEntries(TOPICS.map(t=>[t,excellent.includes(t)?'excellent':reasonable.includes(t)?'reasonable':'poor']));
const opts=a=>a.map(([value,label])=>({value,label}));
const DEFS={
 killersudoku:{id:'killersudoku',title:'Killer Sudoku · Sum Sudoku',group:'Number logic & grids',kind:'independent',printableMode:'grid',answerSheetSupport:true,workedExampleSupport:true,needsCutting:false,needsDice:false,needsPartner:false,supportedAnswerTypes:['number','logic','arithmetic'],difficultyOptions:['easy','standard','challenge'],defaultSettings:{difficulty:'standard',gridSize:'auto',clueLevel:'auto'},settingsSchema:[{id:'difficulty',type:'difficulty',label:'Difficulty'},{id:'gridSize',type:'select',label:'Grid size',options:opts([['auto','Auto'],['4','4 × 4'],['6','6 × 6'],['9','9 × 9']])},{id:'clueLevel',type:'select',label:'Starting digits',options:opts([['auto','Auto'],['more','More'],['balanced','Balanced'],['fewer','Fewer']])}],difficultyDescriptions:{easy:'4 × 4 with smaller cages and more starting digits',standard:'6 × 6 with balanced cage and Sudoku reasoning',challenge:'6 × 6 by default with fewer starting digits; optional 9 × 9'},topicYearMin:{number_place_value:2,calculation:2,algebra:5},compatibility:compat(['calculation'],['number_place_value','algebra'])},
 hashi:{id:'hashi',title:'Bridges · Hashi',group:'Number logic & grids',kind:'independent',printableMode:'diagram',answerSheetSupport:true,workedExampleSupport:true,needsCutting:false,needsDice:false,needsPartner:false,supportedAnswerTypes:['logic','number','spatial'],difficultyOptions:['easy','standard','challenge'],defaultSettings:{difficulty:'standard',boardSize:'auto',islandCount:'auto'},settingsSchema:[{id:'difficulty',type:'difficulty',label:'Difficulty'},{id:'boardSize',type:'select',label:'Board size',options:opts([['auto','Auto'],['5','5 × 5'],['7','7 × 7'],['8','8 × 8']])},{id:'islandCount',type:'select',label:'Islands',options:opts([['auto','Auto'],['7','7'],['10','10'],['12','12']])}],difficultyDescriptions:{easy:'Smaller network with fewer islands',standard:'Medium network with more alternative bridge channels',challenge:'Larger network with denser interactions'},topicYearMin:{number_place_value:2,geometry:2,algebra:5},compatibility:compat([],['number_place_value','geometry','algebra'])},
 mathsmines:{id:'mathsmines',title:'Maths Mines · Hidden Gems',group:'Number logic & grids',kind:'independent',printableMode:'grid',answerSheetSupport:true,workedExampleSupport:true,needsCutting:false,needsDice:false,needsPartner:false,supportedAnswerTypes:['logic','number','spatial'],difficultyOptions:['easy','standard','challenge'],defaultSettings:{difficulty:'standard',gridSize:'auto',gemCount:'auto'},settingsSchema:[{id:'difficulty',type:'difficulty',label:'Difficulty'},{id:'gridSize',type:'select',label:'Grid size',options:opts([['auto','Auto'],['5','5 × 5'],['6','6 × 6'],['7','7 × 7']])},{id:'gemCount',type:'select',label:'Hidden gems',options:opts([['auto','Auto'],['4','4'],['6','6'],['8','8']])}],difficultyDescriptions:{easy:'5 × 5 with more clue squares',standard:'6 × 6 with balanced local deductions',challenge:'7 × 7 with fewer clues and longer deduction chains'},topicYearMin:{number_place_value:2,geometry:2,algebra:5},compatibility:compat([],['number_place_value','geometry','algebra'])},
 alphametics:{id:'alphametics',title:'Word Codes · Alphametics',group:'Algebra & relationships',kind:'independent',printableMode:'equations',answerSheetSupport:true,workedExampleSupport:true,needsCutting:false,needsDice:false,needsPartner:false,supportedAnswerTypes:['logic','number','algebra'],difficultyOptions:['easy','standard','challenge'],defaultSettings:{difficulty:'standard',hintLevel:'auto',template:'auto'},settingsSchema:[{id:'difficulty',type:'difficulty',label:'Difficulty'},{id:'hintLevel',type:'select',label:'Digit hints',options:opts([['auto','Auto'],['more','More hints'],['one','One hint'],['none','No hints']])},{id:'template',type:'select',label:'Word puzzle',options:opts([['auto','Auto meaningful words'],['two_four','TWO + TWO = FOUR'],['base_ball','BASE + BALL = GAMES'],['send_more','SEND + MORE = MONEY'],['cross_roads','CROSS + ROADS = DANGER'],['forty_ten','FORTY + TEN + TEN = SIXTY']])}],difficultyDescriptions:{easy:'Short word puzzle with helpful digit clues',standard:'Classic meaningful-word alphametic with little support',challenge:'Longer classic alphametic with no digit hints'},topicYearMin:{calculation:3,algebra:5,number_place_value:3},compatibility:compat(['algebra'],['calculation','number_place_value'])}
};
Object.assign(NL.DEFINITIONS,DEFS);
function hashString(s){let h=2166136261>>>0;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rngFromSeed(seed){let a=hashString(seed)||0x6d2b79f5;return function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function randInt(rng,a,b){return Math.floor(rng()*(b-a+1))+a;}
function shuffle(arr,rng){const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
function clone(x){return JSON.parse(JSON.stringify(x));}
function enc(data){const s=JSON.stringify(data);if(typeof btoa==='function')return btoa(unescape(encodeURIComponent(s)));if(typeof Buffer!=='undefined')return Buffer.from(s,'utf8').toString('base64');return s;}
function marker(id,data){return ` [[TT99V140:${id}:${enc(data)}]]`;}
function normalise(id,raw={}){const d=DEFS[id]?.defaultSettings||{},o={...d,...raw};o.difficulty=['easy','standard','challenge'].includes(o.difficulty)?o.difficulty:'standard';if(id==='killersudoku'){o.gridSize=['auto','4','6','9'].includes(String(o.gridSize))?String(o.gridSize):'auto';o.clueLevel=['auto','more','balanced','fewer'].includes(o.clueLevel)?o.clueLevel:'auto';}if(id==='hashi'){o.boardSize=['auto','5','7','8'].includes(String(o.boardSize))?String(o.boardSize):'auto';o.islandCount=['auto','7','10','12'].includes(String(o.islandCount))?String(o.islandCount):'auto';}if(id==='mathsmines'){o.gridSize=['auto','5','6','7'].includes(String(o.gridSize))?String(o.gridSize):'auto';o.gemCount=['auto','4','6','8'].includes(String(o.gemCount))?String(o.gemCount):'auto';}if(id==='alphametics'){o.hintLevel=['auto','more','one','none'].includes(o.hintLevel)?o.hintLevel:'auto';o.template=['auto','two_four','base_ball','send_more','cross_roads','forty_ten'].includes(o.template)?o.template:'auto';}return o;}
NL.normalise=function(id,raw={}){if(DEFS[id])return normalise(id,raw);return BASE_NORMALISE(id,raw);};

/* ---------------- Killer Sudoku ---------------- */
function boxShape(n){return n===4?[2,2]:n===6?[2,3]:[3,3];}
function killerSize(o){if(o.gridSize!=='auto')return Number(o.gridSize);return o.difficulty==='easy'?4:6;}
function sudokuSolution(n,seed){const [br,bc]=boxShape(n),rng=rngFromSeed(seed),pattern=(r,c)=>(r*bc+Math.floor(r/br)+c)%n,digits=shuffle(Array.from({length:n},(_,i)=>i+1),rng),bands=shuffle(Array.from({length:n/br},(_,i)=>i),rng),stacks=shuffle(Array.from({length:n/bc},(_,i)=>i),rng),rows=bands.flatMap(b=>shuffle(Array.from({length:br},(_,i)=>b*br+i),rng)),cols=stacks.flatMap(s=>shuffle(Array.from({length:bc},(_,i)=>s*bc+i),rng));return rows.map(r=>cols.map(c=>digits[pattern(r,c)]));}
function neighbours4(r,c,n){const out=[];if(r)out.push([r-1,c]);if(r<n-1)out.push([r+1,c]);if(c)out.push([r,c-1]);if(c<n-1)out.push([r,c+1]);return out;}
function buildKillerCages(sol,difficulty,seed){const n=sol.length,rng=rngFromSeed(seed),free=new Set(Array.from({length:n*n},(_,i)=>`${Math.floor(i/n)}:${i%n}`)),cages=[];while(free.size){const start=shuffle([...free],rng)[0],parts=start.split(':').map(Number),targetSize=difficulty==='easy'?(rng()<.55?1:2):difficulty==='challenge'?randInt(rng,2,4):randInt(rng,1,3),cells=[parts],digits=new Set([sol[parts[0]][parts[1]]]);free.delete(start);while(cells.length<targetSize){const cand=[];for(const [r,c] of cells)for(const [rr,cc] of neighbours4(r,c,n)){const k=`${rr}:${cc}`;if(free.has(k)&&!digits.has(sol[rr][cc]))cand.push([rr,cc]);}if(!cand.length)break;const pick=cand[Math.floor(rng()*cand.length)],k=pick.join(':');if(!free.has(k))continue;cells.push(pick);digits.add(sol[pick[0]][pick[1]]);free.delete(k);}cages.push({cells,target:cells.reduce((s,[r,c])=>s+sol[r][c],0)});}return cages;}
function killerSolver(a,limit=2,nodeLimit=250000){const n=a.size,[br,bc]=boxShape(n),grid=Array.from({length:n},()=>Array(n).fill(0)),row=Array(n).fill(0),col=Array(n).fill(0),box=Array(n).fill(0),cellCage=new Map(),cageState=a.cages.map(()=>({sum:0,mask:0,filled:0}));a.cages.forEach((cg,i)=>cg.cells.forEach(([r,c])=>cellCage.set(`${r}:${c}`,i)));let count=0,nodes=0,capped=false;function bidx(r,c){return Math.floor(r/br)*(n/bc)+Math.floor(c/bc);}function canCage(ci,v){const cg=a.cages[ci],st=cageState[ci];if(st.mask&(1<<v))return false;const sum=st.sum+v,left=cg.cells.length-st.filled-1;if(sum>cg.target)return false;if(!left)return sum===cg.target;const avail=[];for(let d=1;d<=n;d++)if(!(st.mask&(1<<d))&&d!==v)avail.push(d);if(avail.length<left)return false;avail.sort((x,y)=>x-y);const min=avail.slice(0,left).reduce((x,y)=>x+y,0),max=avail.slice(-left).reduce((x,y)=>x+y,0);return sum+min<=cg.target&&sum+max>=cg.target;}function place(r,c,v){const bit=1<<v,bi=bidx(r,c),ci=cellCage.get(`${r}:${c}`);grid[r][c]=v;row[r]|=bit;col[c]|=bit;box[bi]|=bit;const st=cageState[ci];st.sum+=v;st.mask|=bit;st.filled++;}function unplace(r,c,v){const bit=1<<v,bi=bidx(r,c),ci=cellCage.get(`${r}:${c}`);grid[r][c]=0;row[r]&=~bit;col[c]&=~bit;box[bi]&=~bit;const st=cageState[ci];st.sum-=v;st.mask&=~bit;st.filled--;}
for(const g of a.givens||[]){const bit=1<<g.v,bi=bidx(g.r,g.c),ci=cellCage.get(`${g.r}:${g.c}`);if((row[g.r]&bit)||(col[g.c]&bit)||(box[bi]&bit)||!canCage(ci,g.v))return {count:0,nodes,capped:false};place(g.r,g.c,g.v);}function rec(){if(count>=limit||capped)return;if(++nodes>nodeLimit){capped=true;return;}let best=null,bestCand=null;for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!grid[r][c]){const used=row[r]|col[c]|box[bidx(r,c)],ci=cellCage.get(`${r}:${c}`),cand=[];for(let v=1;v<=n;v++)if(!(used&(1<<v))&&canCage(ci,v))cand.push(v);if(!cand.length)return;if(!bestCand||cand.length<bestCand.length){best=[r,c];bestCand=cand;if(cand.length===1)break;}}if(!best){count++;return;}const [r,c]=best;for(const v of bestCand){place(r,c,v);rec();unplace(r,c,v);if(count>=limit||capped)return;}}rec();return {count,nodes,capped};}
function killerGivenRatio(o,n){if(o.clueLevel==='more')return .38;if(o.clueLevel==='balanced')return .22;if(o.clueLevel==='fewer')return .10;if(n===9)return .26;return o.difficulty==='easy'?.38:o.difficulty==='challenge'?.10:.22;}
function generateKiller(settings,seed){const o=normalise('killersudoku',settings?.engineSettings?.killersudoku),n=killerSize(o),solution=sudokuSolution(n,`${seed}:solution`),cages=buildKillerCages(solution,o.difficulty,`${seed}:cages`),rng=rngFromSeed(`${seed}:givens`),order=shuffle(Array.from({length:n*n},(_,i)=>[Math.floor(i/n),i%n]),rng),want=Math.round(n*n*killerGivenRatio(o,n)),givens=order.slice(0,want).map(([r,c])=>({r,c,v:solution[r][c]})),present=new Set(givens.map(g=>`${g.r}:${g.c}`));let probe={size:n,cages,givens};for(const [r,c] of order){const q=killerSolver(probe,2,n===9?120000:250000);if(q.count===1&&!q.capped)break;const k=`${r}:${c}`;if(present.has(k))continue;givens.push({r,c,v:solution[r][c]});present.add(k);}probe={size:n,cages,givens};const final=killerSolver(probe,2,n===9?300000:300000);if(final.count!==1||final.capped)return {engineId:'killersudoku',title:'Killer Sudoku · Sum Sudoku',error:'A unique Killer Sudoku could not be built. Generate another version.'};const display=Array.from({length:n},()=>Array(n).fill(0));givens.forEach(g=>display[g.r][g.c]=g.v);const payload={n,display,solution,cages,box:boxShape(n)};return {engineId:'killersudoku',title:'Killer Sudoku · Sum Sudoku',difficulty:o.difficulty,size:n,boxRows:payload.box[0],boxCols:payload.box[1],solutionGrid:solution,displayGrid:display,givens,cages,seed,options:o,engineVersion:VERSION,instruction:`Fill the grid with 1–${n}. Use each number once in every row, column and outlined box. Digits in each cage add to its target and cannot repeat.${marker('killersudoku',payload)}`};}
function validateKiller(a){if(!a||a.error)return {ok:false,error:a?.error||'missing activity'};const n=a.size;if(![4,6,9].includes(n))return {ok:false,error:'killer size invalid'};for(let r=0;r<n;r++){if(new Set(a.solutionGrid[r]).size!==n)return {ok:false,error:'killer row repeat'};if(new Set(a.solutionGrid.map(x=>x[r])).size!==n)return {ok:false,error:'killer column repeat'};}for(const cg of a.cages||[]){const vals=cg.cells.map(([r,c])=>a.solutionGrid[r][c]);if(new Set(vals).size!==vals.length||vals.reduce((x,y)=>x+y,0)!==cg.target)return {ok:false,error:'killer cage invalid'};}const q=killerSolver(a,2,500000);return q.count===1&&!q.capped?{ok:true}:{ok:false,error:q.capped?'killer solver capped':'killer not unique'};}

/* ---------------- Bridges / Hashi ---------------- */
const HASHI_FALLBACK={islands:[[0,2],[0,3],[0,6],[1,2],[1,3],[1,6],[4,2],[5,6],[6,3],[6,6]],values:[1,2,2,1,0,1,2,1,2,1,2,0]};
function hashiCandidateEdges(islands){const edges=new Set();for(let i=0;i<islands.length;i++){const [r,c]=islands[i];for(const [dr,dc] of [[0,1],[0,-1],[1,0],[-1,0]]){let best=-1,dist=1e9;for(let j=0;j<islands.length;j++){if(i===j)continue;const [rr,cc]=islands[j];let d=1e9;if(dr===0&&rr===r&&(cc-c)*dc>0)d=Math.abs(cc-c);else if(dc===0&&cc===c&&(rr-r)*dr>0)d=Math.abs(rr-r);if(d<dist){dist=d;best=j;}}if(best>=0)edges.add([Math.min(i,best),Math.max(i,best)].join(':'));}}return [...edges].map(s=>s.split(':').map(Number)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);}
function segmentCross(e1,e2,islands){const [a,b]=e1,[c,d]=e2;if(new Set([a,b,c,d]).size<4)return false;const [r1,c1]=islands[a],[r2,c2]=islands[b],[r3,c3]=islands[c],[r4,c4]=islands[d];if(r1===r2&&c3===c4)return Math.min(c1,c2)<c3&&c3<Math.max(c1,c2)&&Math.min(r3,r4)<r1&&r1<Math.max(r3,r4);if(c1===c2&&r3===r4)return Math.min(c3,c4)<c1&&c1<Math.max(c3,c4)&&Math.min(r1,r2)<r3&&r3<Math.max(r1,r2);return false;}
function hashiSolve(islands,edges,clues,limit=2){const m=edges.length,n=islands.length,inc=Array.from({length:n},()=>[]),cross=Array.from({length:m},()=>[]);edges.forEach(([a,b],i)=>{inc[a].push(i);inc[b].push(i);});for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)if(segmentCross(edges[i],edges[j],islands)){cross[i].push(j);cross[j].push(i);}const order=Array.from({length:m},(_,i)=>i).sort((i,j)=>(cross[j].length+inc[edges[j][0]].length+inc[edges[j][1]].length)-(cross[i].length+inc[edges[i][0]].length+inc[edges[i][1]].length)),vals=Array(m).fill(-1),sums=Array(n).fill(0);let count=0,nodes=0;function connected(){const adj=Array.from({length:n},()=>[]);edges.forEach(([a,b],i)=>{if(vals[i]>0){adj[a].push(b);adj[b].push(a);}});const seen=new Set([0]),stack=[0];while(stack.length){const u=stack.pop();for(const v of adj[u])if(!seen.has(v)){seen.add(v);stack.push(v);}}return seen.size===n;}function feasible(u){let rem=0;for(const ei of inc[u])if(vals[ei]<0)rem++;return sums[u]<=clues[u]&&sums[u]+2*rem>=clues[u];}function rec(k){if(count>=limit)return;if(++nodes>300000)return;if(k===order.length){if(sums.every((v,i)=>v===clues[i])&&connected())count++;return;}const ei=order[k],[a,b]=edges[ei];for(let v=0;v<=2;v++){if(v>0&&cross[ei].some(j=>vals[j]>0))continue;vals[ei]=v;sums[a]+=v;sums[b]+=v;if(feasible(a)&&feasible(b))rec(k+1);sums[a]-=v;sums[b]-=v;vals[ei]=-1;if(count>=limit)return;}}rec(0);return {count,nodes};}
function pointOnSegment(p,e,islands){const [r,c]=p,[a,b]=e,[r1,c1]=islands[a],[r2,c2]=islands[b];return r1===r2&&r===r1&&Math.min(c1,c2)<c&&c<Math.max(c1,c2)||c1===c2&&c===c1&&Math.min(r1,r2)<r&&r<Math.max(r1,r2);}
function randomHashiLayout(board,count,seed,difficulty){const rng=rngFromSeed(seed),islands=[[randInt(rng,0,board-1),randInt(rng,0,board-1)]],solEdges=[],attempts=0;while(islands.length<count&&attempts++<1200){const parent=randInt(rng,0,islands.length-1),[pr,pc]=islands[parent],[dr,dc]=[[0,1],[0,-1],[1,0],[-1,0]][randInt(rng,0,3)],dist=randInt(rng,2,Math.min(3,board-1)),nr=pr+dr*dist,nc=pc+dc*dist;if(nr<0||nr>=board||nc<0||nc>=board||islands.some(([r,c])=>r===nr&&c===nc))continue;const dest=[nr,nc];if(solEdges.some(e=>pointOnSegment(dest,e,islands)))continue;let blocked=false;for(const [r,c] of islands)if((pr===nr&&r===pr&&Math.min(pc,nc)<c&&c<Math.max(pc,nc))||(pc===nc&&c===pc&&Math.min(pr,nr)<r&&r<Math.max(pr,nr))){blocked=true;break;}if(blocked)continue;const newEdge=[parent,islands.length],tempIslands=islands.concat([dest]);if(solEdges.some(e=>segmentCross(e,newEdge,tempIslands)))continue;islands.push(dest);solEdges.push(newEdge);}if(islands.length<count)return null;const candidates=hashiCandidateEdges(islands),index=new Map(candidates.map((e,i)=>[e.join(':'),i])),values=Array(candidates.length).fill(0);for(const e of solEdges){const k=[Math.min(...e),Math.max(...e)].join(':'),i=index.get(k);if(i==null)return null;values[i]=rng()<(difficulty==='easy'?.18:.32)?2:1;}const clues=Array(islands.length).fill(0);candidates.forEach(([a,b],i)=>{clues[a]+=values[i];clues[b]+=values[i];});if(clues.some(v=>v<1||v>(difficulty==='challenge'?6:5)))return null;return {islands,candidates,values,clues};}
function transformHashi(base,seed){const rng=rngFromSeed(seed),is=base.islands.map(x=>x.slice()),max=Math.max(...is.flat()),turns=randInt(rng,0,3);let pts=is;for(let k=0;k<turns;k++)pts=pts.map(([r,c])=>[c,max-r]);if(rng()<.5)pts=pts.map(([r,c])=>[r,max-c]);const edges=hashiCandidateEdges(pts),oldEdges=hashiCandidateEdges(base.islands),map=new Map(oldEdges.map((e,i)=>[e.join(':'),base.values[i]||0])),vals=edges.map(e=>{const a=pts[e[0]],b=pts[e[1]],origA=is.findIndex(x=>x===a);return 0;});return {islands:pts,edges};}
function fallbackHashi(seed){const islands=HASHI_FALLBACK.islands.map(x=>x.slice()),edges=hashiCandidateEdges(islands),values=HASHI_FALLBACK.values.slice(),clues=Array(islands.length).fill(0);edges.forEach(([a,b],i)=>{clues[a]+=values[i];clues[b]+=values[i];});const rng=rngFromSeed(seed),max=6,turns=randInt(rng,0,3),mirror=rng()<.5;let pts=islands.map(x=>x.slice());for(let k=0;k<turns;k++)pts=pts.map(([r,c])=>[c,max-r]);if(mirror)pts=pts.map(([r,c])=>[r,max-c]);return {islands:pts,candidates:hashiCandidateEdges(pts),values,clues};}
function hashiProfile(o){const board=o.boardSize!=='auto'?Number(o.boardSize):o.difficulty==='easy'?5:o.difficulty==='challenge'?8:7,count=o.islandCount!=='auto'?Number(o.islandCount):o.difficulty==='easy'?7:o.difficulty==='challenge'?12:10;return {board,count};}
function generateHashi(settings,seed){const o=normalise('hashi',settings?.engineSettings?.hashi),p=hashiProfile(o);let built=null;for(let a=0;a<180;a++){const q=randomHashiLayout(p.board,p.count,`${seed}:hashi:${a}`,o.difficulty);if(!q)continue;const sol=hashiSolve(q.islands,q.candidates,q.clues,2);const extra=q.candidates.length-q.values.filter(v=>v>0).length;if(sol.count===1&&(o.difficulty==='easy'||extra>=1)){built=q;break;}}if(!built)built=fallbackHashi(seed);const verify=hashiSolve(built.islands,built.candidates,built.clues,2);if(verify.count!==1)return {engineId:'hashi',title:'Bridges · Hashi',error:'A unique bridge puzzle could not be built. Generate another version.'};const payload={islands:built.islands,edges:built.candidates,values:built.values,clues:built.clues};return {engineId:'hashi',title:'Bridges · Hashi',difficulty:o.difficulty,islands:built.islands.map((p,i)=>({r:p[0],c:p[1],clue:built.clues[i]})),edges:built.candidates.map((e,i)=>({a:e[0],b:e[1],solution:built.values[i]})),seed,options:o,engineVersion:VERSION,instruction:`Join the islands with horizontal or vertical bridges. Each number tells how many bridges touch that island. Use at most two between a pair, do not cross bridges, and connect every island.${marker('hashi',payload)}`};}
function validateHashi(a){if(!a||a.error)return {ok:false,error:a?.error||'missing activity'};const islands=a.islands.map(x=>[x.r,x.c]),edges=a.edges.map(x=>[x.a,x.b]),clues=a.islands.map(x=>x.clue),q=hashiSolve(islands,edges,clues,2);if(q.count!==1)return {ok:false,error:'hashi not unique'};for(const [i,e] of a.edges.entries())if(![0,1,2].includes(e.solution))return {ok:false,error:'hashi bridge count invalid'};return {ok:true};}

/* ---------------- Maths Mines / Hidden Gems ---------------- */
function minesSize(o){if(o.gridSize!=='auto')return Number(o.gridSize);return o.difficulty==='easy'?5:o.difficulty==='challenge'?7:6;}
function minesCount(o,n){if(o.gemCount!=='auto')return Math.min(Number(o.gemCount),Math.floor(n*n/3));return o.difficulty==='easy'?4:o.difficulty==='challenge'?8:6;}
function neigh8(r,c,n){const out=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++)if(dr||dc){const rr=r+dr,cc=c+dc;if(rr>=0&&rr<n&&cc>=0&&cc<n)out.push([rr,cc]);}return out;}
function minesCountSolutions(n,clueMap,total,limit=2){const clueKeys=Object.keys(clueMap),clues=new Set(clueKeys),vars=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!clues.has(`${r}:${c}`))vars.push([r,c]);const index=new Map(vars.map((p,i)=>[p.join(':'),i])),constraints=clueKeys.map(k=>{const [r,c]=k.split(':').map(Number);return {target:clueMap[k],vars:neigh8(r,c,n).map(p=>index.get(p.join(':'))).filter(i=>i!=null)};}),byVar=Array.from({length:vars.length},()=>[]);constraints.forEach((q,qi)=>q.vars.forEach(v=>byVar[v].push(qi)));const order=Array.from({length:vars.length},(_,i)=>i).sort((a,b)=>byVar[b].length-byVar[a].length),assign=Array(vars.length).fill(-1),sum=Array(constraints.length).fill(0),rem=constraints.map(q=>q.vars.length);let count=0,gems=0;function rec(k){if(count>=limit)return;if(k===order.length){if(gems===total&&constraints.every((q,i)=>sum[i]===q.target))count++;return;}const vi=order[k];for(const v of [0,1]){if(gems+v>total)continue;assign[vi]=v;gems+=v;let ok=true;for(const qi of byVar[vi]){sum[qi]+=v;rem[qi]--;const t=constraints[qi].target;if(sum[qi]>t||sum[qi]+rem[qi]<t)ok=false;}const left=order.length-k-1;if(gems<=total&&gems+left>=total&&ok)rec(k+1);for(const qi of byVar[vi]){sum[qi]-=v;rem[qi]++;}gems-=v;assign[vi]=-1;if(count>=limit)return;}}rec(0);return count;}
function minesLogic(n,clueMap,total,solutionSet){const clues=new Set(Object.keys(clueMap)),state={};for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!clues.has(`${r}:${c}`))state[`${r}:${c}`]=-1;let passes=0;for(let guard=0;guard<n*n*3;guard++){let changed=false;passes++;for(const [k,target] of Object.entries(clueMap)){const [r,c]=k.split(':').map(Number),ns=neigh8(r,c,n).map(p=>p.join(':')).filter(x=>x in state),known=ns.filter(x=>state[x]===1).length,unknown=ns.filter(x=>state[x]<0),need=target-known;if(need<0||need>unknown.length)return {solved:false,contradiction:true,passes};if(need===0)for(const x of unknown){state[x]=0;changed=true;}else if(need===unknown.length)for(const x of unknown){state[x]=1;changed=true;}}const keys=Object.keys(state),knownG=keys.filter(k=>state[k]===1).length,unk=keys.filter(k=>state[k]<0);if(knownG===total)for(const k of unk){state[k]=0;changed=true;}else if(total-knownG===unk.length)for(const k of unk){state[k]=1;changed=true;}if(keys.every(k=>state[k]>=0)){const ok=!solutionSet||keys.every(k=>(state[k]===1)===solutionSet.has(k));return {solved:ok,contradiction:!ok,passes};}if(!changed)return {solved:false,contradiction:false,passes};}return {solved:false,contradiction:false,passes};}
function generateMines(settings,seed){const o=normalise('mathsmines',settings?.engineSettings?.mathsmines),n=minesSize(o),total=minesCount(o,n),rng=rngFromSeed(`${seed}:gems`),cells=shuffle(Array.from({length:n*n},(_,i)=>[Math.floor(i/n),i%n]),rng),gems=new Set(cells.slice(0,total).map(p=>p.join(':'))),nonGem=cells.filter(p=>!gems.has(p.join(':'))),full={};for(const [r,c] of nonGem)full[`${r}:${c}`]=neigh8(r,c,n).filter(p=>gems.has(p.join(':'))).length;const clueMap={...full},remove=shuffle(nonGem,rng),minClues=Math.round(nonGem.length*(o.difficulty==='easy'?.55:o.difficulty==='challenge'?.30:.40));for(const [r,c] of remove){if(Object.keys(clueMap).length<=minClues)break;const k=`${r}:${c}`,v=clueMap[k];delete clueMap[k];if(minesCountSolutions(n,clueMap,total,2)!==1)clueMap[k]=v;}let logic=minesLogic(n,clueMap,total,gems);if(!logic.solved){const missing=shuffle(nonGem.filter(([r,c])=>!( `${r}:${c}` in clueMap)),rng);for(const [r,c] of missing){const k=`${r}:${c}`;clueMap[k]=full[k];logic=minesLogic(n,clueMap,total,gems);if(logic.solved)break;}}if(minesCountSolutions(n,clueMap,total,2)!==1||!logic.solved)return {engineId:'mathsmines',title:'Maths Mines · Hidden Gems',error:'A logic-solvable Hidden Gems puzzle could not be built. Generate another version.'};const payload={n,total,clues:clueMap,gems:[...gems]};return {engineId:'mathsmines',title:'Maths Mines · Hidden Gems',difficulty:o.difficulty,size:n,gemCount:total,clues:clueMap,solutionGems:[...gems],logicPasses:logic.passes,seed,options:o,engineVersion:VERSION,instruction:`Find ${total} hidden gems. Each clue tells how many gems touch that square, including diagonally. Clue squares cannot contain gems.${marker('mathsmines',payload)}`};}
function validateMines(a){if(!a||a.error)return {ok:false,error:a?.error||'missing activity'};const unique=minesCountSolutions(a.size,a.clues,a.gemCount,2),logic=minesLogic(a.size,a.clues,a.gemCount,new Set(a.solutionGems));return unique===1&&logic.solved?{ok:true}:{ok:false,error:unique!==1?'hidden gems not unique':'hidden gems requires guessing'};}

/* ---------------- Meaningful-word Alphametics ---------------- */
const ALPHA_TEMPLATES=[
{id:'two_four',label:'TWO + TWO = FOUR',adds:['TWO','TWO'],result:'FOUR',difficulty:'easy',givens:{O:4}},
{id:'base_ball',label:'BASE + BALL = GAMES',adds:['BASE','BALL'],result:'GAMES',difficulty:'standard',givens:{}},
{id:'send_more',label:'SEND + MORE = MONEY',adds:['SEND','MORE'],result:'MONEY',difficulty:'standard',givens:{}},
{id:'cross_roads',label:'CROSS + ROADS = DANGER',adds:['CROSS','ROADS'],result:'DANGER',difficulty:'challenge',givens:{}},
{id:'forty_ten',label:'FORTY + TEN + TEN = SIXTY',adds:['FORTY','TEN','TEN'],result:'SIXTY',difficulty:'challenge',givens:{}}
];
function alphaSolve(t,givens={},limit=2){const words=t.adds.concat([t.result]),letters=[...new Set(words.join(''))],lead=new Set(words.filter(w=>w.length>1).map(w=>w[0]));if(letters.length>10)return [];const maxLen=Math.max(...words.map(w=>w.length)),assign={...givens},used=new Set(Object.values(assign)),sol=[];if([...lead].some(ch=>assign[ch]===0))return sol;function colRec(col,carry){if(sol.length>=limit)return;if(col>=maxLen){if(carry===0)sol.push({...assign});return;}const chars=t.adds.map(w=>col<w.length?w[w.length-1-col]:null),rch=col<t.result.length?t.result[t.result.length-1-col]:null;function addRec(i,total){if(sol.length>=limit)return;if(i===chars.length){const value=total+carry,d=value%10,next=Math.floor(value/10);if(rch==null){if(d===0)colRec(col+1,next);return;}if(assign[rch]!=null){if(assign[rch]===d)colRec(col+1,next);return;}if(used.has(d)||(d===0&&lead.has(rch)))return;assign[rch]=d;used.add(d);colRec(col+1,next);used.delete(d);delete assign[rch];return;}const ch=chars[i];if(ch==null){addRec(i+1,total);return;}if(assign[ch]!=null){addRec(i+1,total+assign[ch]);return;}for(let d=0;d<=9;d++){if(used.has(d)||(d===0&&lead.has(ch)))continue;assign[ch]=d;used.add(d);addRec(i+1,total+d);used.delete(d);delete assign[ch];}}addRec(0,0);}colRec(0,0);return sol;}
function chooseAlpha(o,seed){if(o.template!=='auto')return ALPHA_TEMPLATES.find(t=>t.id===o.template)||ALPHA_TEMPLATES[1];const pool=ALPHA_TEMPLATES.filter(t=>t.difficulty===o.difficulty);const rng=rngFromSeed(seed);return pool[Math.floor(rng()*pool.length)]||ALPHA_TEMPLATES[1];}
function generateAlpha(settings,seed){const o=normalise('alphametics',settings?.engineSettings?.alphametics),t=chooseAlpha(o,`${seed}:template`),baseSolutions=alphaSolve(t,t.givens,20);if(!baseSolutions.length)return {engineId:'alphametics',title:'Word Codes · Alphametics',error:'The selected word code has no solution.'};const solution=baseSolutions[0],givens={...t.givens},rng=rngFromSeed(`${seed}:hints`),letters=shuffle(Object.keys(solution),rng),desired=o.hintLevel==='more'?2:o.hintLevel==='one'?1:o.hintLevel==='none'?0:o.difficulty==='easy'?1:0;for(const ch of letters){if(Object.keys(givens).length>=desired+(Object.keys(t.givens).length))break;givens[ch]=solution[ch];}while(alphaSolve(t,givens,2).length!==1){const ch=letters.find(x=>givens[x]==null);if(!ch)break;givens[ch]=solution[ch];}if(alphaSolve(t,givens,2).length!==1)return {engineId:'alphametics',title:'Word Codes · Alphametics',error:'A unique word code could not be prepared.'};const payload={adds:t.adds,result:t.result,givens,solution,label:t.label};return {engineId:'alphametics',title:'Word Codes · Alphametics',difficulty:o.difficulty,templateId:t.id,addends:t.adds,result:t.result,givens,solution,seed,options:o,engineVersion:VERSION,instruction:`Replace each letter with a digit so the addition is correct. The same letter always means the same digit, different letters use different digits, and a word cannot start with 0.${marker('alphametics',payload)}`};}
function validateAlpha(a){if(!a||a.error)return {ok:false,error:a?.error||'missing activity'};const t={adds:a.addends,result:a.result},sol=alphaSolve(t,a.givens,2);return sol.length===1?{ok:true}:{ok:false,error:'alphametic not unique'};}

function generate(id,settings,seed){if(id==='killersudoku')return generateKiller(settings,seed);if(id==='hashi')return generateHashi(settings,seed);if(id==='mathsmines')return generateMines(settings,seed);if(id==='alphametics')return generateAlpha(settings,seed);return BASE_GENERATE(id,settings,seed);}
function validate(a){if(a?.engineId==='killersudoku')return validateKiller(a);if(a?.engineId==='hashi')return validateHashi(a);if(a?.engineId==='mathsmines')return validateMines(a);if(a?.engineId==='alphametics')return validateAlpha(a);return BASE_VALIDATE(a);}
function worked(id){if(id==='killersudoku')return {engineId:id,kind:id,title:'Killer Sudoku worked example',goal:'Use Sudoku rules and cage totals together.',rules:['Use each number once in every row, column and outlined box.','Digits in each cage add to the small target.','Do not repeat a digit inside one cage.'],steps:['Start with a small cage whose total has very few possibilities.','Use row, column and box exclusions to place those digits.','Repeat until every cell is fixed.'],tip:'A cage crossing a box or row often becomes much easier once one digit is known.',commonMistake:'A cage total can be correct and still break a Sudoku row, column or box.'};if(id==='hashi')return {engineId:id,kind:id,title:'Bridges worked example',goal:'Connect every island into one bridge network.',rules:['An island must have exactly its printed number of bridges.','Use one or two bridges between aligned islands.','Bridges cannot cross and every island must connect to the network.'],steps:['An island marked 1 needs exactly one bridge.','An island marked 4 may need two double bridges or another combination totalling four.','Keep checking neighbouring island totals as bridges are added.'],tip:'Small clue numbers and islands with very few neighbours are good starting points.',commonMistake:'Do not finish with two separate groups of islands.'};if(id==='mathsmines')return {engineId:id,kind:id,title:'Hidden Gems worked example',goal:'Find every hidden gem from the neighbour counts.',rules:['A clue counts gems in all eight touching squares, including diagonals.','Clue squares cannot contain gems.','Use the stated total number of gems.'],steps:['A clue 0 means every touching blank is empty.','If a clue still needs two gems and only two unknown neighbours remain, both are gems.','Use those decisions in nearby clues.'],tip:'Look for 0 clues and clues that are already almost satisfied.',commonMistake:'Diagonal squares count as neighbours too.'};if(id==='alphametics')return {engineId:id,kind:id,title:'Word Codes worked example',goal:'Replace letters with digits to make the written addition true.',rules:['The same letter always has the same digit.','Different letters use different digits.','A word cannot begin with 0.'],steps:['Work from the units column and track any carry.','Use each carry to constrain the next column.','Keep one consistent digit for each repeated letter.'],tip:'Columns that repeat the same letter often give strong constraints.',commonMistake:'Do not give two different letters the same digit.'};return BASE_WORKED(id);}
NL.generate=generate;NL.validate=validate;NL.workedExample=function(id,...args){const w=worked(id);return w||BASE_WORKED(id,...args);};NL.V140={VERSION,DEFINITIONS:DEFS,KILLER:{generate:generateKiller,validate:validateKiller,solve:killerSolver},HASHI:{generate:generateHashi,validate:validateHashi,solve:hashiSolve},MINES:{generate:generateMines,validate:validateMines,count:minesCountSolutions,logic:minesLogic},ALPHAMETICS:{generate:generateAlpha,validate:validateAlpha,solve:alphaSolve,templates:ALPHA_TEMPLATES}};NL.__puzzlePackV140=true;
if(typeof module!=='undefined'&&module.exports)module.exports=NL;global.TT99NumberLogicGames=NL;
})(typeof globalThis!=='undefined'?globalThis:this);

;

/* upstream: assets/99club/games-puzzle-pack-v140-hashi.js | Git blob 96aa4c3b305815202b37acdc7f2acb165f4d2579 */
/* v1.40 Hashi reliability layer
 * Builds varied connected non-crossing networks, then accepts only layouts
 * whose island clues have one solver-verified solution. Solver-verified
 * templates remain as deterministic fallbacks for pathological seeds.
 */
(function(global){'use strict';const NL=global.TT99NumberLogicGames;if(!NL?.V140?.HASHI||NL.__hashiTemplatesV140)return;const baseGenerate=NL.generate.bind(NL),baseValidate=NL.validate.bind(NL),solve=NL.V140.HASHI.solve;
const TEMPLATES={
 easy:{islands:[[4,4],[4,2],[2,2],[2,0],[0,2],[1,4],[0,0]],values:{'0:1':1,'0:5':1,'1:2':1,'2:3':1,'2:4':2,'3:6':0,'4:6':1}},
 standard:{islands:[[0,2],[0,3],[0,6],[1,2],[1,3],[1,6],[4,2],[5,6],[6,3],[6,6]],values:{'0:1':1,'0:3':2,'1:2':2,'1:4':0,'2:5':1,'3:4':1,'3:6':1,'4:5':0,'4:8':2,'5:7':2,'7:9':0,'8:9':1}},
 challenge:{islands:[[4,3],[7,3],[7,5],[4,5],[2,5],[2,3],[2,7],[4,1],[1,1],[7,7],[0,7],[0,3]],values:{'0:1':1,'0:3':1,'0:5':1,'0:7':1,'1:2':1,'2:3':1,'2:9':1,'3:4':1,'4:5':0,'4:6':1,'5:11':1,'6:9':0,'6:10':1,'7:8':1,'10:11':0}}
};
function hash(s){let h=2166136261>>>0;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}function rngFromSeed(seed){let a=hash(seed)||0x6d2b79f5;return function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}function randInt(rng,a,b){return Math.floor(rng()*(b-a+1))+a;}
function enc(data){const s=JSON.stringify(data);if(typeof btoa==='function')return btoa(unescape(encodeURIComponent(s)));if(typeof Buffer!=='undefined')return Buffer.from(s,'utf8').toString('base64');return s;}
function candidates(islands){const out=new Set();for(let i=0;i<islands.length;i++){const [r,c]=islands[i];for(const [dr,dc] of [[0,1],[0,-1],[1,0],[-1,0]]){let best=-1,dist=1e9;for(let j=0;j<islands.length;j++){if(i===j)continue;const [rr,cc]=islands[j];let d=1e9;if(dr===0&&rr===r&&(cc-c)*dc>0)d=Math.abs(cc-c);else if(dc===0&&cc===c&&(rr-r)*dr>0)d=Math.abs(rr-r);if(d<dist){dist=d;best=j;}}if(best>=0)out.add([Math.min(i,best),Math.max(i,best)].join(':'));}}return [...out].map(x=>x.split(':').map(Number)).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);}
function crosses(e1,e2,islands){const [a,b]=e1,[c,d]=e2;if(new Set([a,b,c,d]).size<4)return false;const [r1,c1]=islands[a],[r2,c2]=islands[b],[r3,c3]=islands[c],[r4,c4]=islands[d];if(r1===r2&&c3===c4)return Math.min(c1,c2)<c3&&c3<Math.max(c1,c2)&&Math.min(r3,r4)<r1&&r1<Math.max(r3,r4);if(c1===c2&&r3===r4)return Math.min(c3,c4)<c1&&c1<Math.max(c3,c4)&&Math.min(r1,r2)<r3&&r3<Math.max(r1,r2);return false;}
function liesBetween(point,e,islands){const [r,c]=point,[a,b]=e,[r1,c1]=islands[a],[r2,c2]=islands[b];return r1===r2&&r===r1&&Math.min(c1,c2)<c&&c<Math.max(c1,c2)||c1===c2&&c===c1&&Math.min(r1,r2)<r&&r<Math.max(r1,r2);}
function profile(settings){const o=settings?.engineSettings?.hashi||{},want=String(o.islandCount||'auto'),difficulty=['easy','standard','challenge'].includes(o.difficulty)?o.difficulty:'standard';let count=want==='7'?7:want==='10'?10:want==='12'?12:difficulty==='easy'?7:difficulty==='challenge'?12:10;let board=String(o.boardSize||'auto')==='5'?5:String(o.boardSize||'auto')==='8'?8:String(o.boardSize||'auto')==='7'?7:difficulty==='easy'?5:difficulty==='challenge'?8:7;board=Math.max(board,count>=12?8:count>=10?7:5);return {difficulty,count,board};}
function buildRandom(p,seed){const rng=rngFromSeed(seed),islands=[[randInt(rng,0,p.board-1),randInt(rng,0,p.board-1)]],tree=[],attemptLimit=p.count*350;let attempts=0;while(islands.length<p.count&&attempts++<attemptLimit){const parent=randInt(rng,0,islands.length-1),[pr,pc]=islands[parent],[dr,dc]=[[0,1],[0,-1],[1,0],[-1,0]][randInt(rng,0,3)],maxDist=Math.min(3,p.board-1),dist=randInt(rng,2,maxDist),dest=[pr+dr*dist,pc+dc*dist];if(dest[0]<0||dest[0]>=p.board||dest[1]<0||dest[1]>=p.board||islands.some(q=>q[0]===dest[0]&&q[1]===dest[1]))continue;if(tree.some(e=>liesBetween(dest,e,islands)))continue;let blocked=false;for(const q of islands)if((pr===dest[0]&&q[0]===pr&&Math.min(pc,dest[1])<q[1]&&q[1]<Math.max(pc,dest[1]))||(pc===dest[1]&&q[1]===pc&&Math.min(pr,dest[0])<q[0]&&q[0]<Math.max(pr,dest[0]))){blocked=true;break;}if(blocked)continue;const newIndex=islands.length,newEdge=[parent,newIndex],temp=islands.concat([dest]);if(tree.some(e=>crosses(e,newEdge,temp)))continue;islands.push(dest);tree.push(newEdge);}if(islands.length!==p.count)return null;const edges=candidates(islands),edgeIndex=new Map(edges.map((e,i)=>[e.join(':'),i])),values=Array(edges.length).fill(0);for(const e of tree){const key=[Math.min(...e),Math.max(...e)].join(':'),idx=edgeIndex.get(key);if(idx==null)return null;values[idx]=rng()<(p.difficulty==='easy'?.16:p.difficulty==='challenge'?.36:.28)?2:1;}const clues=Array(islands.length).fill(0);edges.forEach(([a,b],i)=>{clues[a]+=values[i];clues[b]+=values[i];});if(clues.some(v=>v<1||v>6))return null;const extra=values.filter(v=>v===0).length,minExtra=p.difficulty==='easy'?0:p.difficulty==='challenge'?2:1;if(extra<minExtra)return null;const q=solve(islands,edges,clues,2);return q.count===1?{islands,edges,values,clues}:null;}
function transform(points,seed){let pts=points.map(p=>p.slice()),max=Math.max(...pts.flat()),h=hash(seed),turns=h%4;for(let k=0;k<turns;k++)pts=pts.map(([r,c])=>[c,max-r]);if((h>>>3)&1)pts=pts.map(([r,c])=>[r,max-c]);return pts;}
function fallback(p,seed){const t=TEMPLATES[p.difficulty],islands=transform(t.islands,seed),edges=candidates(islands),values=edges.map(e=>t.values[e.join(':')]??0),clues=Array(islands.length).fill(0);edges.forEach(([a,b],i)=>{clues[a]+=values[i];clues[b]+=values[i];});return {islands,edges,values,clues};}
function generate(settings,seed){const p=profile(settings);let built=null;for(let attempt=0;attempt<320&&!built;attempt++)built=buildRandom(p,`${seed}:network:${attempt}`);if(!built)built=fallback(p,seed);const payload={islands:built.islands,edges:built.edges,values:built.values,clues:built.clues},a={engineId:'hashi',title:'Bridges · Hashi',difficulty:p.difficulty,islands:built.islands.map((pt,i)=>({r:pt[0],c:pt[1],clue:built.clues[i]})),edges:built.edges.map((e,i)=>({a:e[0],b:e[1],solution:built.values[i]})),seed,options:{...(settings?.engineSettings?.hashi||{}),boardSize:String(p.board),islandCount:String(built.islands.length)},engineVersion:'1.0.2',instruction:`Join the islands with horizontal or vertical bridges. Each number tells how many bridges touch that island. Use at most two between a pair, do not cross bridges, and connect every island. [[TT99V140:hashi:${enc(payload)}]]`};const v=baseValidate(a);return v.ok?a:{...a,error:`Hashi validation failed: ${v.error}`};}
NL.generate=function(id,settings,seed){return id==='hashi'?generate(settings,seed):baseGenerate(id,settings,seed);};NL.V140.HASHI.generate=generate;NL.__hashiTemplatesV140=true;if(typeof module!=='undefined'&&module.exports)module.exports=NL;})(typeof globalThis!=='undefined'?globalThis:this);

;

/* upstream: assets/99club/games-engine.js | Git blob b12351f06605ab0e08ae113b486a310dc7435660 */
/* 99 Club Studio · Maths Games & Puzzles
 * v1.8.1 — mixed-difficulty profiles + vocabulary-game refinements + 40-activity pack compatibility.
 * Architecture: game engine + maths content provider + applicability rules.
 */
(function(global){
  'use strict';

  const VERSION='1.9.1';
  let VOCAB_DATA=global.TT99GamesVocabularyV2||null;
  let ARITH=global.TT99ArithmeticGames||null;
  let NUMLOGIC=global.TT99NumberLogicGames||null;
  if(!VOCAB_DATA && typeof require==='function'){
    try{VOCAB_DATA=require('./games-vocabulary.js');}catch(e){}
    try{ARITH=require('./games-arithmetic.js');}catch(e){}
    try{NUMLOGIC=require('./games-number-logic.js');}catch(e){}
  }

  const TOPICS={
    number_place_value:{label:'Number & place value',years:[1,2,3,4,5,6]},
    calculation:{label:'Calculation',years:[1,2,3,4,5,6]},
    fractions:{label:'Fractions',years:[1,2,3,4,5,6]},
    decimals_percentages:{label:'Decimals & percentages',years:[4,5,6]},
    ratio_proportion:{label:'Ratio & proportion',years:[6]},
    measurement:{label:'Measurement',years:[1,2,3,4,5,6]},
    geometry:{label:'Geometry',years:[1,2,3,4,5,6]},
    statistics:{label:'Statistics',years:[2,3,4,5,6]},
    algebra:{label:'Algebra & sequences',years:[2,3,4,5,6]}
  };

  const CORE_ENGINES={
    wordsearch:{
      id:'wordsearch',title:'Maths Word Search',group:'Vocabulary & language',kind:'independent',printableMode:'grid',answerSheetSupport:true,workedExampleSupport:true,
      supportedAnswerTypes:['vocabulary'],minItems:6,maxItems:14,difficultyOptions:['easy','standard','challenge'],needsCutting:false,needsDice:false,needsPartner:false,
      defaultSettings:{difficulty:'standard',clueMode:'words_definitions',wordCount:'auto',gridSize:'auto',directionMode:'auto'},
      settingsSchema:[
        {id:'difficulty',type:'choice',label:'Difficulty',options:['easy','standard','challenge']},
        {id:'clueMode',type:'choice',label:'Clues',options:['words_definitions','definitions']},
        {id:'wordCount',type:'select',label:'Number of terms',options:['auto','6','8','10','12']},
        {id:'gridSize',type:'select',label:'Grid size',options:['auto','12','14','16']},
        {id:'directionMode',type:'select',label:'Word directions',options:['auto','straight','diagonal','all']}
      ],
      compatibility:Object.fromEntries(Object.keys(TOPICS).map(t=>[t,'excellent']))
    },
    pyramid:{
      id:'pyramid',title:'Number Pyramid',group:'Number & arithmetic',kind:'independent',printableMode:'puzzle',answerSheetSupport:true,workedExampleSupport:true,
      supportedAnswerTypes:['integer'],minItems:1,maxItems:3,difficultyOptions:['easy','standard','challenge'],needsCutting:false,needsDice:false,needsPartner:false,
      defaultSettings:{difficulty:'standard',levels:'auto',clueLevel:'balanced'},
      settingsSchema:[
        {id:'difficulty',type:'choice',label:'Difficulty',options:['easy','standard','challenge']},
        {id:'levels',type:'select',label:'Pyramid levels',options:['auto','3','4','5','6','7']},
        {id:'clueLevel',type:'choice',label:'Clues shown',options:['more','balanced','fewer']}
      ],
      compatibility:{number_place_value:'excellent',calculation:'excellent',fractions:'poor',decimals_percentages:'poor',ratio_proportion:'poor',measurement:'poor',geometry:'poor',statistics:'poor',algebra:'poor'}
    },
    crossword:{
      id:'crossword',title:'Maths Crossword',group:'Vocabulary & language',kind:'independent',printableMode:'grid',answerSheetSupport:true,workedExampleSupport:true,
      supportedAnswerTypes:['vocabulary'],minItems:5,maxItems:12,difficultyOptions:['easy','standard','challenge'],needsCutting:false,needsDice:false,needsPartner:false,
      defaultSettings:{difficulty:'standard',wordCount:'auto',gridSize:'auto',wordBank:'auto'},
      settingsSchema:[
        {id:'difficulty',type:'choice',label:'Difficulty',options:['easy','standard','challenge']},
        {id:'wordCount',type:'select',label:'Number of answers',options:['auto','6','8','10','12']},
        {id:'gridSize',type:'select',label:'Grid size',options:['auto','13','15','17']},
        {id:'wordBank',type:'select',label:'Word bank',options:['auto','show','hide']}
      ],
      compatibility:Object.fromEntries(Object.keys(TOPICS).map(t=>[t,'excellent']))
    },
    magic:{
      id:'magic',title:'Magic Squares',group:'Logic & patterns',kind:'independent',printableMode:'puzzle',answerSheetSupport:true,workedExampleSupport:true,
      supportedAnswerTypes:['number','reasoning'],minItems:1,maxItems:3,difficultyOptions:['easy','standard','challenge'],needsCutting:false,needsDice:false,needsPartner:false,
      defaultSettings:{difficulty:'standard',gridSize:'auto',puzzleType:'auto',numberPattern:'auto',clueLevel:'balanced'},
      settingsSchema:[
        {id:'difficulty',type:'choice',label:'Difficulty',options:['easy','standard','challenge']},
        {id:'gridSize',type:'select',label:'Square size',options:['auto','3','4']},
        {id:'puzzleType',type:'select',label:'Puzzle style',options:['auto','missing','check','repair','transform']},
        {id:'numberPattern',type:'select',label:'Numbers',options:['auto','classic','shifted','scaled','decimal']},
        {id:'clueLevel',type:'choice',label:'Clues shown',options:['more','balanced','fewer']}
      ],
      compatibility:{number_place_value:'excellent',calculation:'excellent',fractions:'poor',decimals_percentages:'reasonable',ratio_proportion:'poor',measurement:'poor',geometry:'poor',statistics:'poor',algebra:'reasonable'}
    },
    sudoku:{
      id:'sudoku',title:'Sudoku & Latin Squares',group:'Logic & patterns',kind:'independent',printableMode:'puzzle',answerSheetSupport:true,workedExampleSupport:true,
      supportedAnswerTypes:['number','logic'],minItems:1,maxItems:3,difficultyOptions:['easy','standard','challenge'],needsCutting:false,needsDice:false,needsPartner:false,
      defaultSettings:{difficulty:'standard',gridSize:'auto',puzzleStyle:'auto',clueLevel:'balanced'},
      settingsSchema:[
        {id:'difficulty',type:'choice',label:'Difficulty',options:['easy','standard','challenge']},
        {id:'gridSize',type:'select',label:'Grid size',options:['auto','4','6','9']},
        {id:'puzzleStyle',type:'select',label:'Puzzle style',options:['auto','sudoku','latin']},
        {id:'clueLevel',type:'choice',label:'Clues shown',options:['more','balanced','fewer']}
      ],
      compatibility:{number_place_value:'excellent',calculation:'reasonable',fractions:'poor',decimals_percentages:'poor',ratio_proportion:'poor',measurement:'poor',geometry:'poor',statistics:'poor',algebra:'reasonable'}
    }
  };
  const ENGINES={...CORE_ENGINES,...((ARITH&&ARITH.DEFINITIONS)||{}),...((NUMLOGIC&&NUMLOGIC.DEFINITIONS)||{})};

  function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
  function clone(v){return JSON.parse(JSON.stringify(v));}
  function hashString(s){let h=2166136261>>>0;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
  function rngFromSeed(seed){let a=hashString(seed)||0x6d2b79f5;return function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
  function shuffle(arr,rng){const out=arr.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
  function randInt(rng,a,b){return Math.floor(rng()*(b-a+1))+a;}
  function normalizeTerm(term){return String(term||'').toUpperCase().replace(/[^A-Z]/g,'');}
  // Vocabulary grids are letter puzzles. Keep numerals / mathematical symbols in the master
  // vocabulary catalogue for other uses, but do not turn e.g. "3-D shape" into "DSHAPE".
  function puzzleTermSuitable(term){const text=String(term||'').trim();return /^[A-Za-z][A-Za-z '\u2019-]*$/.test(text)&&!/[0-9]/.test(text)&&normalizeTerm(text).length>=2;}
  function answerEnumeration(term){const words=String(term||'').trim().split(/\s+/).filter(Boolean).map(word=>word.split('-').map(part=>(part.match(/[A-Za-z]/g)||[]).length).filter(Boolean).join('-')).filter(Boolean);return words.length?`(${words.join(', ')})`:'';}
  function needsEnumeration(term){return /[\s-]/.test(String(term||'').trim());}
  function formatNumber(value){const n=Number(value);if(!Number.isFinite(n))return String(value??'');const r=Math.round(n*1000)/1000;return Number.isInteger(r)?String(r):String(r).replace(/0+$/,'').replace(/\.$/,'');}
  function yearText(minYear,maxYear){return minYear===maxYear?`Year ${minYear}`:`Years ${minYear}–${maxYear}`;}

  function mapBuiltInVocabulary(raw){
    const term=String(raw?.term||'').trim(),definition=String(raw?.definition||'').trim();
    if(!term||!definition)return null;
    const primaryTopic=TOPICS[raw.topic]?raw.topic:null;
    const appTopics=[...new Set([...(Array.isArray(raw.app_topics)?raw.app_topics:[]),primaryTopic].filter(t=>TOPICS[t]))];
    const puzzleSafe=puzzleTermSuitable(term);
    return {
      id:raw.id||`${raw.topic||appTopics[0]}.${term.toLowerCase().replace(/[^a-z0-9]+/g,'_')}`,
      topic:primaryTopic||(appTopics[0]||'number_place_value'),primaryTopic,sourceTopic:String(raw.topic||''),appTopics:appTopics.length?appTopics:['number_place_value'],subtopic:raw.subtopic||'',
      term,definition,crosswordClue:String(raw.crossword_clue||definition),gridAnswer:String(raw.grid_answer||normalizeTerm(term)),
      minYear:clamp(Number(raw.min_year)||1,1,6),maxYear:clamp(Number(raw.max_year)||6,1,6),priority:raw.priority||'core',source:'built-in',
      wordsearchSuitable:raw.wordsearch_suitable!==false&&puzzleSafe,crosswordSuitable:raw.crossword_suitable!==false&&puzzleSafe,minimumWordsearchGrid:Number(raw.minimum_wordsearch_grid)||Math.max(8,normalizeTerm(term).length),aliases:raw.aliases||[]
    };
  }
  const VOCABULARY=((VOCAB_DATA&&Array.isArray(VOCAB_DATA.entries))?VOCAB_DATA.entries:[]).map(mapBuiltInVocabulary).filter(Boolean);
  const VOCABULARY_METADATA=(VOCAB_DATA&&VOCAB_DATA.metadata)||{};

  function normalizeDifficultyWeights(raw={}){
    const src=raw&&typeof raw==='object'?raw:{};
    let vals=['easy','standard','challenge'].map(k=>Math.max(0,Number(src[k])||0));
    if(vals.reduce((a,b)=>a+b,0)<=0)vals=[25,50,25];
    const sum=vals.reduce((a,b)=>a+b,0),scaled=vals.map(v=>v*100/sum),whole=scaled.map(Math.floor);
    let left=100-whole.reduce((a,b)=>a+b,0);
    const order=scaled.map((v,i)=>({i,r:v-Math.floor(v)})).sort((a,b)=>b.r-a.r||a.i-b.i);
    for(let i=0;i<left;i++)whole[order[i%order.length].i]++;
    return {easy:whole[0],standard:whole[1],challenge:whole[2]};
  }
  function attachDifficultyProfile(raw,base){
    const requested=raw?.difficulty;
    return {...base,difficulty:requested==='mixed'?'mixed':base.difficulty,difficultyWeights:normalizeDifficultyWeights(raw?.difficultyWeights)};
  }
  function normalizeEngineSettings(engineId,raw={}){
    const defaults=ENGINES[engineId]?.defaultSettings||{},generationRaw=raw?.difficulty==='mixed'?{...raw,difficulty:'standard'}:raw;
    if(ARITH&&ARITH.DEFINITIONS&&ARITH.DEFINITIONS[engineId])return attachDifficultyProfile(raw,ARITH.normalise(engineId,generationRaw));
    if(NUMLOGIC&&NUMLOGIC.DEFINITIONS&&NUMLOGIC.DEFINITIONS[engineId])return attachDifficultyProfile(raw,NUMLOGIC.normalise(engineId,generationRaw));
    if(engineId==='wordsearch'){
      const legacyMode=raw.clueMode||raw.wordSearchMode;
      return attachDifficultyProfile(raw,{
        difficulty:['easy','standard','challenge'].includes(generationRaw.difficulty)?generationRaw.difficulty:defaults.difficulty,
        clueMode:['words_definitions','definitions'].includes(legacyMode)?legacyMode:(legacyMode==='words'?'words_definitions':defaults.clueMode),
        wordCount:['auto','6','8','10','12'].includes(String(raw.wordCount??'auto'))?String(raw.wordCount??'auto'):'auto',
        gridSize:['auto','12','14','16'].includes(String(raw.gridSize??'auto'))?String(raw.gridSize??'auto'):'auto',
        directionMode:['auto','straight','diagonal','all'].includes(raw.directionMode)?raw.directionMode:'auto'
      });
    }
    if(engineId==='pyramid')return attachDifficultyProfile(raw,{
      difficulty:['easy','standard','challenge'].includes(generationRaw.difficulty)?generationRaw.difficulty:defaults.difficulty,
      levels:['auto','3','4','5','6','7'].includes(String(raw.levels??'auto'))?String(raw.levels??'auto'):'auto',
      clueLevel:['more','balanced','fewer'].includes(raw.clueLevel)?raw.clueLevel:defaults.clueLevel
    });
    if(engineId==='crossword')return attachDifficultyProfile(raw,{
      difficulty:['easy','standard','challenge'].includes(generationRaw.difficulty)?generationRaw.difficulty:defaults.difficulty,
      wordCount:['auto','6','8','10','12'].includes(String(raw.wordCount??'auto'))?String(raw.wordCount??'auto'):'auto',
      gridSize:['auto','13','15','17'].includes(String(raw.gridSize??'auto'))?String(raw.gridSize??'auto'):'auto',
      wordBank:['auto','show','hide'].includes(raw.wordBank)?raw.wordBank:'auto'
    });
    if(engineId==='magic')return attachDifficultyProfile(raw,{
      difficulty:['easy','standard','challenge'].includes(generationRaw.difficulty)?generationRaw.difficulty:defaults.difficulty,
      gridSize:['auto','3','4'].includes(String(raw.gridSize??'auto'))?String(raw.gridSize??'auto'):'auto',
      puzzleType:['auto','missing','check','repair','transform'].includes(raw.puzzleType)?raw.puzzleType:(raw.puzzleType==='find_total'?'check':'auto'),
      numberPattern:['auto','classic','shifted','scaled','decimal'].includes(raw.numberPattern)?raw.numberPattern:'auto',
      clueLevel:['more','balanced','fewer'].includes(raw.clueLevel)?raw.clueLevel:'balanced'
    });
    if(engineId==='sudoku')return attachDifficultyProfile(raw,{
      difficulty:['easy','standard','challenge'].includes(generationRaw.difficulty)?generationRaw.difficulty:defaults.difficulty,
      gridSize:['auto','4','6','9'].includes(String(raw.gridSize??'auto'))?String(raw.gridSize??'auto'):'auto',
      puzzleStyle:['auto','sudoku','latin'].includes(raw.puzzleStyle)?raw.puzzleStyle:'auto',
      clueLevel:['more','balanced','fewer'].includes(raw.clueLevel)?raw.clueLevel:'balanced'
    });
    return attachDifficultyProfile(raw,{...defaults,...generationRaw});
  }

  function normalizeSettings(input={}){
    const minYear=clamp(Number(input.minYear)||1,1,6),maxYear=clamp(Number(input.maxYear)||6,minYear,6);
    const topics=(Array.isArray(input.topics)?input.topics:[]).filter(t=>TOPICS[t]);
    const legacyDifficulty=['easy','standard','challenge'].includes(input.difficulty)?input.difficulty:'standard';
    const legacyWordMode=input.wordSearchMode==='definitions'?'definitions':'words_definitions';
    const rawEngineSettings=input.engineSettings||{};
    const engineSettings={
      wordsearch:normalizeEngineSettings('wordsearch',{difficulty:legacyDifficulty,clueMode:legacyWordMode,...rawEngineSettings.wordsearch}),
      pyramid:normalizeEngineSettings('pyramid',{difficulty:legacyDifficulty,...rawEngineSettings.pyramid}),
      crossword:normalizeEngineSettings('crossword',{difficulty:legacyDifficulty,...rawEngineSettings.crossword}),
      magic:normalizeEngineSettings('magic',{difficulty:legacyDifficulty,...rawEngineSettings.magic}),
      sudoku:normalizeEngineSettings('sudoku',{difficulty:legacyDifficulty,...rawEngineSettings.sudoku})
    };
    if(ARITH&&ARITH.DEFINITIONS)for(const id of Object.keys(ARITH.DEFINITIONS))engineSettings[id]=normalizeEngineSettings(id,{difficulty:legacyDifficulty,...(rawEngineSettings[id]||{})});
    if(NUMLOGIC&&NUMLOGIC.DEFINITIONS)for(const id of Object.keys(NUMLOGIC.DEFINITIONS))engineSettings[id]=normalizeEngineSettings(id,{difficulty:legacyDifficulty,...(rawEngineSettings[id]||{})});
    const hasExplicitSelection=Array.isArray(input.selectedEngines);
    let selectedEngines=hasExplicitSelection?input.selectedEngines.filter(id=>ENGINES[id]&&!ENGINES[id].hiddenFromLibrary):[];
    if(!hasExplicitSelection&&input.gameMode==='single'&&ENGINES[input.gameId]&&!ENGINES[input.gameId].hiddenFromLibrary)selectedEngines=[input.gameId];
    if(!hasExplicitSelection&&!selectedEngines.length)selectedEngines=['wordsearch','pyramid'];
    const rawPersonal=input.personalisation&&typeof input.personalisation==='object'?input.personalisation:{};
    const personalisation={
      schoolName:String(rawPersonal.schoolName||'').slice(0,100),
      packTitle:String(rawPersonal.packTitle||'Maths Games & Puzzles').slice(0,100) || 'Maths Games & Puzzles',
      classLabel:String(rawPersonal.classLabel||'').slice(0,80),
      worksheetDate:String(rawPersonal.worksheetDate||'').slice(0,20),
      logoDataUrl:typeof rawPersonal.logoDataUrl==='string'&&rawPersonal.logoDataUrl.startsWith('data:image/jpeg;base64,')?rawPersonal.logoDataUrl:'',
      logoWidth:Math.max(0,Number(rawPersonal.logoWidth)||0),logoHeight:Math.max(0,Number(rawPersonal.logoHeight)||0)
    };
    return {
      minYear,maxYear,topics:topics.length?topics:['calculation'],sheets:clamp(Number(input.sheets)||1,1,20),activitiesPerSheet:clamp(Number(input.activitiesPerSheet)||1,1,3),
      selectedEngines:[...new Set(selectedEngines)],includeAnswers:input.includeAnswers!==false,workedExamples:input.workedExamples==='front'?'front':'none',engineSettings,personalisation
    };
  }

  function compatibleEngines(settings){
    const s=normalizeSettings(settings);return Object.values(ENGINES).filter(engine=>!engine.hiddenFromLibrary&&s.topics.some(t=>{if(!['excellent','reasonable'].includes(engine.compatibility[t]))return false;const min=Number(engine.topicYearMin?.[t]||1),max=Number(engine.topicYearMax?.[t]||6);return s.maxYear>=min&&s.minYear<=max;})).map(x=>x.id);
  }
  function selectedCompatibleEngines(settings){
    const s=normalizeSettings(settings),eligible=new Set(compatibleEngines(s)),selected=s.selectedEngines.filter(id=>eligible.has(id));
    return selected;
  }
  function chooseEngine(settings,index,seed){
    const selected=selectedCompatibleEngines(settings);if(!selected.length)return null;if(selected.length===1)return selected[0];if(index<selected.length)return selected[index];return selected[Math.floor(rngFromSeed(`${seed}:engine:${index}`)()*selected.length)];
  }

  function sanitizeCustomVocabulary(entries){
    const out=[];
    for(const raw of Array.isArray(entries)?entries:[]){
      const topic=TOPICS[raw?.topic]?raw.topic:'number_place_value',term=String(raw?.term||'').trim().replace(/\s+/g,' '),definition=String(raw?.definition||'').trim().replace(/\s+/g,' ');
      const minYear=clamp(Number(raw?.minYear??raw?.min_year)||1,1,6),maxYear=clamp(Number(raw?.maxYear??raw?.max_year)||6,minYear,6),normalized=normalizeTerm(term);
      if(term&&definition&&puzzleTermSuitable(term)&&normalized.length>=2&&normalized.length<=24)out.push({id:`mine.${topic}.${term.toLowerCase().replace(/[^a-z0-9]+/g,'_')}`,topic,primaryTopic:topic,sourceTopic:topic,appTopics:[topic],term,definition,crosswordClue:definition,gridAnswer:normalized,minYear,maxYear,priority:'core',source:'mine',wordsearchSuitable:true,crosswordSuitable:normalized.length>=3,minimumWordsearchGrid:Math.max(8,normalized.length)});
    }
    const seen=new Set();return out.filter(x=>{const k=`${x.topic}|${x.term.toLowerCase()}`;if(seen.has(k))return false;seen.add(k);return true;});
  }

  // Automatic topic packs are deliberately topic-pure. General mathematical-language
  // records stay in the master catalogue, but do not leak into every subject pack.
  function vocabularyMatchesSelectedTopic(entry,topics){return !!entry?.primaryTopic&&topics.includes(entry.primaryTopic);}
  function vocabularyCountForTopic(topic){return VOCABULARY.filter(x=>x.primaryTopic===topic&&x.wordsearchSuitable).length;}
  function vocabularyPool(settings,customVocabulary=[],purpose='wordsearch'){
    const s=normalizeSettings(settings),all=VOCABULARY.concat(sanitizeCustomVocabulary(customVocabulary));
    const engineId=purpose==='crossword'?'crossword':'wordsearch',difficulty=s.engineSettings[engineId].difficulty;
    return all.filter(x=>vocabularyMatchesSelectedTopic(x,s.topics)&&(x.source==='mine'||(x.minYear<=s.maxYear&&x.maxYear>=s.minYear))&&
      (purpose==='crossword'?x.crosswordSuitable:x.wordsearchSuitable)&&
      (difficulty==='challenge'||x.priority!=='extension'));
  }

  function wordSearchOptions(settings){return normalizeSettings(settings).engineSettings.wordsearch;}
  function wordSearchGridSize(settings){const o=wordSearchOptions(settings);if(o.gridSize!=='auto')return Number(o.gridSize);return o.difficulty==='easy'?12:o.difficulty==='challenge'?16:14;}
  function wordSearchCount(settings,available){const o=wordSearchOptions(settings),target=o.wordCount!=='auto'?Number(o.wordCount):(o.difficulty==='easy'?7:o.difficulty==='challenge'?11:9);return Math.max(4,Math.min(target,available));}
  function wordSearchDirections(settings){
    const o=wordSearchOptions(settings),mode=o.directionMode==='auto'?(o.difficulty==='easy'?'straight':o.difficulty==='challenge'?'all':'diagonal'):o.directionMode;
    if(mode==='straight')return {mode,dirs:[[1,0],[0,1]],label:'left→right / top→bottom',tip:'Search directions: → ↓ · No backwards words.',pdfTip:'Directions: left to right and top to bottom. No backwards words.'};
    if(mode==='diagonal')return {mode,dirs:[[1,0],[0,1],[1,1],[-1,1]],label:'straight + diagonals',tip:'Search directions: → ↓ ↘ ↙ · No backwards words.',pdfTip:'Directions: left to right, top to bottom and diagonally down. No backwards words.'};
    return {mode:'all',dirs:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]],label:'all directions, including backwards',tip:'Search directions: → ← ↓ ↑ ↘ ↙ ↗ ↖ · Words may be backwards.',pdfTip:'Directions: horizontal, vertical and diagonal - forwards or backwards.'};
  }
  function vocabularyFor(settings,customVocabulary=[]){
    const size=wordSearchGridSize(settings);return vocabularyPool(settings,customVocabulary,'wordsearch').filter(x=>normalizeTerm(x.term).length<=size&&x.minimumWordsearchGrid<=size);
  }
  function wordPlacementCandidates(grid,word,dir){
    const n=grid.length,[dx,dy]=dir,out=[];
    for(let y0=0;y0<n;y0++)for(let x0=0;x0<n;x0++){
      const x1=x0+dx*(word.length-1),y1=y0+dy*(word.length-1);
      if(x1<0||x1>=n||y1<0||y1>=n)continue;
      let ok=true;
      for(let i=0;i<word.length;i++){const x=x0+dx*i,y=y0+dy*i,c=grid[y][x];if(c&&c!==word[i]){ok=false;break;}}
      if(ok)out.push({x0,y0,dx,dy});
    }
    return out;
  }
  function placeWord(grid,word,rng,dirs,directionUsage){
    const usage=directionUsage||new Map(),viable=[];
    for(const dir of dirs){
      const key=`${dir[0]},${dir[1]}`,candidates=wordPlacementCandidates(grid,word,dir);
      if(candidates.length)viable.push({key,used:usage.get(key)||0,candidates});
    }
    if(!viable.length)return null;
    const leastUsed=Math.min(...viable.map(v=>v.used)),directionPool=viable.filter(v=>v.used===leastUsed),choice=directionPool[randInt(rng,0,directionPool.length-1)],candidate=choice.candidates[randInt(rng,0,choice.candidates.length-1)];
    const cells=[];
    for(let i=0;i<word.length;i++){const x=candidate.x0+candidate.dx*i,y=candidate.y0+candidate.dy*i;grid[y][x]=word[i];cells.push([x,y]);}
    usage.set(choice.key,choice.used+1);
    return {cells,dx:candidate.dx,dy:candidate.dy};
  }
  function buildWordSearchFromItems(settings,seed,items){
    const s=normalizeSettings(settings),rng=rngFromSeed(seed),size=wordSearchGridSize(s),grid=Array.from({length:size},()=>Array(size).fill('')),placements=[],direction=wordSearchDirections(s),directionUsage=new Map();
    const tagged=items.map((item,order)=>({...item,_displayOrder:order})),ordered=tagged.slice().sort((a,b)=>normalizeTerm(b.term).length-normalizeTerm(a.term).length);
    for(const item of ordered){const word=normalizeTerm(item.term),placed=placeWord(grid,word,rng,direction.dirs,directionUsage);if(placed)placements.push({id:item.id,term:item.term,definition:item.definition,source:item.source,topic:item.topic,appTopics:item.appTopics,cells:placed.cells,dx:placed.dx,dy:placed.dy,_displayOrder:item._displayOrder});}
    placements.sort((a,b)=>a._displayOrder-b._displayOrder);for(const p of placements)delete p._displayOrder;
    const alphabet='EEEEEEEEAAAAAAIIIIIOOOONNNNRRRRTTTTSSSSLLLCCDDMPUFGHBVYWKXJQZ';
    for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!grid[y][x])grid[y][x]=alphabet[randInt(rng,0,alphabet.length-1)];
    const o=wordSearchOptions(s);return {engineId:'wordsearch',title:'Maths Word Search',topicIds:[...new Set(placements.flatMap(x=>x.appTopics||[x.topic]))],grid,size,placements,mode:o.clueMode,difficulty:o.difficulty,yearText:yearText(s.minYear,s.maxYear),seed,options:o,directionMode:direction.mode,directionLabel:direction.label,directionTip:direction.tip,directionTipPdf:direction.pdfTip};
  }
  function generateWordSearch(settings,seed,customVocabulary=[]){
    const s=normalizeSettings(settings),rng=rngFromSeed(seed),available=vocabularyFor(s,customVocabulary);
    if(available.length<4)return {engineId:'wordsearch',title:'Maths Word Search',error:'Not enough vocabulary is available for this teaching focus. Add My vocabulary entries or choose another topic.'};
    const count=wordSearchCount(s,available.length),chosen=shuffle(available,rng).slice(0,count);return buildWordSearchFromItems(s,seed,chosen);
  }
  function replaceWordSearchEntry(activity,index,settings,seed,customVocabulary=[]){
    if(!activity||activity.engineId!=='wordsearch'||!activity.placements?.[index])return activity;
    const pool=vocabularyFor(settings,customVocabulary),existing=activity.placements.map(p=>String(p.term).toLowerCase()),old=existing[index];
    const candidates=pool.filter(x=>!existing.includes(x.term.toLowerCase())&&x.term.toLowerCase()!==old);
    if(!candidates.length)return activity;
    const rng=rngFromSeed(seed),replacement=shuffle(candidates,rng)[0],items=activity.placements.map((p,i)=>i===index?replacement:pool.find(x=>x.id===p.id)||{...p,id:p.id||`kept.${i}`,appTopics:p.appTopics||[p.topic]});
    const next=buildWordSearchFromItems(settings,seed,items);next.replacedIndex=index;return next;
  }

  function pyramidProfile(settings){
    const s=normalizeSettings(settings),year=s.maxYear,o=s.engineSettings.pyramid,d=o.difficulty;
    let rows;
    if(o.levels!=='auto')rows=Number(o.levels);
    else if(d==='easy')rows=year<=2?3:4;
    else if(d==='challenge')rows=year<=2?4:year===3?5:year===4?6:7;
    else rows=year<=2?3:year===3?4:5;
    rows=clamp(rows,3,7);
    const baseApex=year===1?20:year===2?100:year===3?500:year===4?2000:year===5?5000:10000;
    const depthScale=rows<=4?1:rows===5?.72:rows===6?.42:.24;
    let maxApex=Math.max(rows>=6?Math.pow(2,rows-1):10,Math.floor(baseApex*depthScale));
    if(d==='easy')maxApex=Math.max(Math.pow(2,rows-1),Math.floor(maxApex*.55));
    if(d==='challenge'&&rows<=5&&year>=4)maxApex=Math.min(20000,Math.floor(maxApex*1.25));
    const baseMissing=o.clueLevel==='more'?.28:o.clueLevel==='fewer'?.62:(d==='easy'?.34:d==='challenge'?.56:.45),depthFactor=rows<=4?1:rows===5?.90:rows===6?.72:.58,missingRatio=baseMissing*depthFactor;
    return {rows,maxApex,missingRatio,difficulty:d,clueLevel:o.clueLevel};
  }
  function buildPyramid(bottom){const rows=[bottom.slice()];let current=bottom.slice();while(current.length>1){const next=[];for(let i=0;i<current.length-1;i++)next.push(current[i]+current[i+1]);rows.unshift(next);current=next;}return rows;}
  function matrixRank(matrix,eps=1e-9){const a=matrix.map(row=>row.map(Number));if(!a.length)return 0;const rows=a.length,cols=a[0].length;let rank=0,col=0;while(rank<rows&&col<cols){let pivot=rank;for(let r=rank+1;r<rows;r++)if(Math.abs(a[r][col])>Math.abs(a[pivot][col]))pivot=r;if(Math.abs(a[pivot][col])<=eps){col++;continue;}[a[rank],a[pivot]]=[a[pivot],a[rank]];const div=a[rank][col];for(let c=col;c<cols;c++)a[rank][c]/=div;for(let r=0;r<rows;r++){if(r===rank)continue;const f=a[r][col];if(Math.abs(f)<=eps)continue;for(let c=col;c<cols;c++)a[r][c]-=f*a[rank][c];}rank++;col++;}return rank;}
  function pyramidCoefficientRows(size){let rows=[Array.from({length:size},(_,i)=>Array.from({length:size},(__,j)=>i===j?1:0))],current=rows[0];while(current.length>1){const next=[];for(let i=0;i<current.length-1;i++)next.push(current[i].map((v,j)=>v+current[i+1][j]));rows.unshift(next);current=next;}return rows;}
  function uniquelySolvablePyramidMask(rowCount,candidates,targetMissing,rng){const coeff=pyramidCoefficientRows(rowCount),all=[];for(let r=0;r<coeff.length;r++)for(let c=0;c<coeff[r].length;c++)all.push([r,c]);const missing=new Set(),order=shuffle(candidates,rng);for(const [r,c] of order){if(missing.size>=targetMissing)break;const key=`${r}:${c}`;missing.add(key);const visible=all.filter(([rr,cc])=>!missing.has(`${rr}:${cc}`)).map(([rr,cc])=>coeff[rr][cc]);if(matrixRank(visible)<rowCount)missing.delete(key);}return [...missing].map(k=>k.split(':').map(Number));}
  function generateNumberPyramid(settings,seed){
    const s=normalizeSettings(settings),rng=rngFromSeed(seed),profile=pyramidProfile(s);let rows=null;
    for(let tries=0;tries<700;tries++){const minBottom=profile.rows>=6?0:(s.minYear<=1?0:1),depthCap=profile.rows>=7?8:profile.rows===6?12:profile.rows===5?25:Infinity,maxBottom=Math.max(minBottom+1,Math.min(depthCap,Math.floor(profile.maxApex/Math.pow(2,profile.rows-1)))),bottom=Array.from({length:profile.rows},()=>randInt(rng,minBottom,maxBottom));rows=buildPyramid(bottom);if(rows[0][0]<=profile.maxApex)break;}
    const all=[];for(let r=0;r<rows.length;r++)for(let c=0;c<rows[r].length;c++)all.push([r,c]);const candidates=all.filter(([r])=>!(profile.difficulty==='easy'&&r===0));
    const missingCount=Math.min(all.length-profile.rows,Math.max(2,Math.round(all.length*profile.missingRatio))),missing=uniquelySolvablePyramidMask(profile.rows,candidates,missingCount,rng),missingSet=new Set(missing.map(([r,c])=>`${r}:${c}`));
    return {engineId:'pyramid',title:'Number Pyramid',topicIds:['calculation'],rows,missing,missingSet:[...missingSet],difficulty:profile.difficulty,yearText:yearText(s.minYear,s.maxYear),seed,instruction:'Each brick is the sum of the two bricks directly below it.',options:s.engineSettings.pyramid};
  }


  const MAGIC3=[[8,1,6],[3,5,7],[4,9,2]];
  const MAGIC4=[[16,2,3,13],[5,11,10,8],[9,7,6,12],[4,14,15,1]];
  function cloneGrid(grid){return grid.map(row=>row.slice());}
  function rotateGrid(grid){const n=grid.length;return Array.from({length:n},(_,r)=>Array.from({length:n},(_,c)=>grid[n-1-c][r]));}
  function reflectGrid(grid){return grid.map(row=>row.slice().reverse());}
  function magicVariant(base,rng){let g=cloneGrid(base);const turns=randInt(rng,0,3);for(let i=0;i<turns;i++)g=rotateGrid(g);if(rng()<.5)g=reflectGrid(g);return g;}
  function mapMagicValues(grid,offset,step){return grid.map(row=>row.map(v=>Math.round((offset+step*(v-1))*1000)/1000));}
  function magicLineSums(grid){const n=grid.length,rows=grid.map(row=>row.reduce((a,b)=>a+b,0)),cols=Array.from({length:n},(_,c)=>grid.reduce((sum,row)=>sum+row[c],0)),diag1=grid.reduce((sum,row,i)=>sum+row[i],0),diag2=grid.reduce((sum,row,i)=>sum+row[n-1-i],0);return {rows,cols,diags:[diag1,diag2]};}
  function isMagicGrid(grid,eps=1e-8){if(!grid?.length)return false;const sums=magicLineSums(grid),all=[...sums.rows,...sums.cols,...sums.diags];return all.every(x=>Math.abs(x-all[0])<eps);}
  function magicOptions(settings){return normalizeSettings(settings).engineSettings.magic;}
  function magicGridSize(settings,seed='magic'){const s=normalizeSettings(settings),o=s.engineSettings.magic;if(o.gridSize!=='auto')return Number(o.gridSize);if(o.difficulty==='challenge'&&s.maxYear>=4)return rngFromSeed(`${seed}:size`)()<.62?4:3;return 3;}
  function magicNumberProfile(settings,seed,size){const s=normalizeSettings(settings),o=s.engineSettings.magic,rng=rngFromSeed(`${seed}:numbers`),year=s.maxYear;let kind=o.numberPattern;
    if(kind==='auto'){if(s.topics.includes('decimals_percentages')&&year>=4)kind='decimal';else if(o.difficulty==='easy')kind=rng()<.7?'classic':'shifted';else if(o.difficulty==='challenge')kind=rng()<.65?'scaled':'shifted';else kind=rng()<.5?'shifted':'scaled';}
    if(kind==='decimal'&&year<4)kind='shifted';
    let offset=1,step=1,label='consecutive numbers';
    if(kind==='classic'){offset=1;step=1;label=size===3?'1 to 9':'1 to 16';}
    else if(kind==='shifted'){const maxStart=year<=2?5:year===3?15:year===4?30:year===5?60:100;offset=randInt(rng,2,maxStart);step=1;label=`consecutive numbers from ${formatNumber(offset)}`;}
    else if(kind==='scaled'){const choices=year<=2?[2]:year===3?[2,3,5]:year===4?[2,3,5,10]:[2,3,5,10,25];step=choices[randInt(rng,0,choices.length-1)];offset=(o.difficulty==='challenge'&&year>=4&&rng()<.4)?randInt(rng,0,Math.max(5,year*5)):step;label=`step ${formatNumber(step)}${offset!==step?`, starting ${formatNumber(offset)}`:''}`;}
    else if(kind==='decimal'){const choices=year===4?[0.1,0.2,0.5]:[0.1,0.2,0.25,0.5];step=choices[randInt(rng,0,choices.length-1)];offset=Math.round(step*randInt(rng,0,10)*100)/100;label=`decimal step ${formatNumber(step)}`;}
    return {kind,offset,step,label};
  }
  function magicPuzzleType(settings,seed,size){const s=normalizeSettings(settings),o=s.engineSettings.magic;if(o.puzzleType!=='auto')return o.puzzleType;const rng=rngFromSeed(`${seed}:type`),d=o.difficulty,r=rng();if(d==='easy')return r<.68?'missing':r<.90?'check':'repair';if(d==='standard')return r<.46?'missing':r<.72?'check':r<.90?'repair':'transform';return r<.34?'missing':r<.62?'check':r<.82?'repair':'transform';}
  function magicEquationRows(size,hiddenSet){const vars=[...hiddenSet].map(k=>k.split(':').map(Number)),index=new Map(vars.map((rc,i)=>[`${rc[0]}:${rc[1]}`,i])),rows=[];const addLine=cells=>{const row=Array(vars.length).fill(0);for(const [r,c] of cells){const idx=index.get(`${r}:${c}`);if(idx!==undefined)row[idx]=1;}if(row.some(Boolean))rows.push(row);};for(let r=0;r<size;r++)addLine(Array.from({length:size},(_,c)=>[r,c]));for(let c=0;c<size;c++)addLine(Array.from({length:size},(_,r)=>[r,c]));addLine(Array.from({length:size},(_,i)=>[i,i]));addLine(Array.from({length:size},(_,i)=>[i,size-1-i]));return rows;}
  function uniquelySolvableMagicMask(size,target,rng){const all=[];for(let r=0;r<size;r++)for(let c=0;c<size;c++)all.push([r,c]);const hidden=new Set();for(const [r,c] of shuffle(all,rng)){if(hidden.size>=target)break;const k=`${r}:${c}`;hidden.add(k);const rows=magicEquationRows(size,hidden);if(matrixRank(rows)<hidden.size)hidden.delete(k);}return [...hidden];}
  function magicMissingCount(settings,size){const o=magicOptions(settings),total=size*size,ratio=o.clueLevel==='more'?.26:o.clueLevel==='fewer'?.56:(o.difficulty==='easy'?.30:o.difficulty==='challenge'?.52:.42);const cap=size===3?5:8;return Math.max(1,Math.min(cap,Math.round(total*ratio)));}
  function magicTransform(settings,seed,source){const s=normalizeSettings(settings),rng=rngFromSeed(`${seed}:transform`),year=s.maxYear,isDecimal=source.some(row=>row.some(v=>!Number.isInteger(v)));let operation='add',amount;if(rng()<.48){operation='multiply';amount=randInt(rng,2,year<=2?3:5);}else{if(isDecimal)amount=[0.5,1,2][randInt(rng,0,2)];else amount=randInt(rng,1,year<=2?5:year<=4?12:25);}const grid=source.map(row=>row.map(v=>Math.round((operation==='add'?v+amount:v*amount)*1000)/1000));return {operation,amount,grid,label:operation==='add'?`Add ${formatNumber(amount)} to every number`:`Multiply every number by ${formatNumber(amount)}`};}
  function magicCheckEvidence(grid){
    const sums=magicLineSums(grid),all=[...sums.rows,...sums.cols,...sums.diags],first=all[0],same=all.every(v=>Math.abs(v-first)<1e-8);
    if(same)return {isMagic:true,evidence:`Yes. Every row, column and main diagonal totals ${formatNumber(first)}.`,sums};
    const labels=[...sums.rows.map((_,i)=>`row ${i+1}`),...sums.cols.map((_,i)=>`column ${i+1}`),'main diagonal','other diagonal'];
    let other=1;while(other<all.length&&Math.abs(all[other]-first)<1e-8)other++;
    return {isMagic:false,evidence:`No. ${labels[0]} totals ${formatNumber(first)}, but ${labels[other]} totals ${formatNumber(all[other])}.`,sums};
  }
  function generateMagicSquare(settings,seed){const s=normalizeSettings(settings),rng=rngFromSeed(seed),size=magicGridSize(s,seed),profile=magicNumberProfile(s,seed,size),base=magicVariant(size===4?MAGIC4:MAGIC3,rng),solutionGrid=mapMagicValues(base,profile.offset,profile.step),magicSum=magicLineSums(solutionGrid).rows[0],puzzleType=magicPuzzleType(s,seed,size),o=s.engineSettings.magic;
    const common={engineId:'magic',title:'Magic Squares',topicIds:s.topics.filter(t=>['number_place_value','calculation','decimals_percentages','algebra'].includes(t)),size,difficulty:o.difficulty,puzzleType,numberPattern:profile.kind,numberPatternLabel:profile.label,solutionGrid,magicSum,yearText:yearText(s.minYear,s.maxYear),seed,options:o};
    if(puzzleType==='check'){
      const makeBroken=o.difficulty==='easy'?rng()<.42:o.difficulty==='challenge'?rng()<.68:rng()<.56;
      let displayGrid=cloneGrid(solutionGrid),brokenCell='',correctValue=null,shownValue=null;
      if(makeBroken){
        const candidates=[];for(let r=0;r<size;r++)for(let c=0;c<size;c++)candidates.push([r,c]);
        const [r,c]=candidates[randInt(rng,0,candidates.length-1)],delta=profile.step*randInt(rng,1,o.difficulty==='challenge'?2:1)*(rng()<.5?-1:1);
        correctValue=displayGrid[r][c];shownValue=Math.round((correctValue+delta)*1000)/1000;displayGrid[r][c]=shownValue;brokenCell=`${r}:${c}`;
      }
      const evidence=magicCheckEvidence(displayGrid);
      return {...common,displayGrid,missingSet:[],checkIsMagic:evidence.isMagic,checkEvidence:evidence.evidence,checkSums:evidence.sums,brokenCell,correctValue,shownValue,instruction:'Is this a magic square? Check rows, columns and both main diagonals. If you find two different totals, you can stop and explain why.'};
    }
    if(puzzleType==='repair'){const candidates=size===3?[[0,0],[0,size-1],[size-1,0],[size-1,size-1],[1,1]]:[[0,0],[0,size-1],[size-1,0],[size-1,size-1]],cell=candidates[randInt(rng,0,candidates.length-1)],delta=profile.step*randInt(rng,1,3)*(rng()<.5?-1:1),displayGrid=cloneGrid(solutionGrid),correct=displayGrid[cell[0]][cell[1]],wrong=Math.round((correct+delta)*1000)/1000;displayGrid[cell[0]][cell[1]]=wrong;return {...common,displayGrid,missingSet:[],wrongCell:`${cell[0]}:${cell[1]}`,wrongValue:wrong,correctValue:correct,instruction:`One number is wrong. Find it and correct it so every row, column and main diagonal has the same total.`,answerText:`Replace ${formatNumber(wrong)} with ${formatNumber(correct)}. The magic total is ${formatNumber(magicSum)}.`};}
    if(puzzleType==='transform'){const tx=magicTransform(s,seed,solutionGrid),target=tx.grid,targetSum=magicLineSums(target).rows[0],givenCount=o.clueLevel==='more'?Math.ceil(size*size*.45):o.clueLevel==='fewer'?Math.ceil(size*size*.18):Math.ceil(size*size*.30),positions=shuffle(Array.from({length:size*size},(_,i)=>[Math.floor(i/size),i%size]),rng).slice(0,givenCount),given=new Set(positions.map(([r,c])=>`${r}:${c}`));return {...common,sourceGrid:solutionGrid,solutionGrid:target,displayGrid:target.map((row,r)=>row.map((v,c)=>given.has(`${r}:${c}`)?v:null)),missingSet:Array.from({length:size*size},(_,i)=>`${Math.floor(i/size)}:${i%size}`).filter(k=>!given.has(k)),magicSum:targetSum,sourceMagicSum:magicSum,transform:tx,instruction:`${tx.label}. Complete the new magic square, then work out its magic total.`,answerText:`New magic total = ${formatNumber(targetSum)}`};}
    const target=magicMissingCount(s,size),hidden=uniquelySolvableMagicMask(size,target,rng),hiddenSet=new Set(hidden),displayGrid=solutionGrid.map((row,r)=>row.map((v,c)=>hiddenSet.has(`${r}:${c}`)?null:v));return {...common,displayGrid,missingSet:[...hiddenSet],instruction:`Every row, column and main diagonal totals ${formatNumber(magicSum)}. Fill the missing numbers.`,answerText:`Magic total = ${formatNumber(magicSum)}`};
  }

  function sudokuOptions(settings){return normalizeSettings(settings).engineSettings.sudoku;}
  function sudokuGridSize(settings){const s=normalizeSettings(settings),o=s.engineSettings.sudoku;if(o.gridSize!=='auto')return Number(o.gridSize);if(s.maxYear<=2)return 4;if(s.maxYear<=4)return o.difficulty==='easy'?4:6;if(o.difficulty==='challenge')return 9;return 6;}
  function sudokuStyle(settings,seed){const o=sudokuOptions(settings);if(o.puzzleStyle!=='auto')return o.puzzleStyle;if(sudokuGridSize(settings)===9)return 'sudoku';return rngFromSeed(`${seed}:style`)()<.72?'sudoku':'latin';}
  function sudokuBoxShape(size){if(size===9)return {rows:3,cols:3};if(size===6)return {rows:2,cols:3};return {rows:2,cols:2};}
  function shuffledRange(n,rng){return shuffle(Array.from({length:n},(_,i)=>i),rng);}
  function permuteSudokuSolution(size,style,seed){
    const rng=rngFromSeed(`${seed}:solution`),box=sudokuBoxShape(size);
    let base;
    if(style==='latin')base=Array.from({length:size},(_,r)=>Array.from({length:size},(_,c)=>(r+c)%size+1));
    else base=Array.from({length:size},(_,r)=>Array.from({length:size},(_,c)=>((box.cols*(r%box.rows)+Math.floor(r/box.rows)+c)%size)+1));
    const symbols=shuffle(Array.from({length:size},(_,i)=>i+1),rng),map=v=>symbols[v-1];
    let rows,cols;
    if(style==='latin'){
      rows=shuffledRange(size,rng);cols=shuffledRange(size,rng);
    }else{
      const bandCount=size/box.rows,stackCount=size/box.cols,bands=shuffledRange(bandCount,rng),stacks=shuffledRange(stackCount,rng);
      rows=bands.flatMap(b=>shuffle(Array.from({length:box.rows},(_,i)=>b*box.rows+i),rng));
      cols=stacks.flatMap(s=>shuffle(Array.from({length:box.cols},(_,i)=>s*box.cols+i),rng));
    }
    return rows.map(r=>cols.map(c=>map(base[r][c])));
  }
  function sudokuCandidates(grid,r,c,style,box){
    const n=grid.length,used=new Set(grid[r].filter(Boolean));for(let rr=0;rr<n;rr++)if(grid[rr][c])used.add(grid[rr][c]);
    if(style==='sudoku'){const r0=Math.floor(r/box.rows)*box.rows,c0=Math.floor(c/box.cols)*box.cols;for(let rr=r0;rr<r0+box.rows;rr++)for(let cc=c0;cc<c0+box.cols;cc++)if(grid[rr][cc])used.add(grid[rr][cc]);}
    return Array.from({length:n},(_,i)=>i+1).filter(v=>!used.has(v));
  }
  function countSudokuSolutions(grid,style='sudoku',limit=2){
    const n=grid.length,box=sudokuBoxShape(n);
    let best=null,bestCandidates=null;
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!grid[r][c]){
      const cand=sudokuCandidates(grid,r,c,style,box);if(!cand.length)return 0;if(!bestCandidates||cand.length<bestCandidates.length){best=[r,c];bestCandidates=cand;if(cand.length===1)break;}
    }
    if(!best)return 1;
    let count=0;const [r,c]=best;for(const v of bestCandidates){grid[r][c]=v;count+=countSudokuSolutions(grid,style,limit-count);grid[r][c]=0;if(count>=limit)return count;}return count;
  }
  function sudokuTargetBlanks(settings,size){
    const o=sudokuOptions(settings);
    let base,adjust;
    if(size===4){base=o.difficulty==='easy'?5:o.difficulty==='challenge'?9:7;adjust=o.clueLevel==='more'?-2:o.clueLevel==='fewer'?2:0;}
    else if(size===6){base=o.difficulty==='easy'?12:o.difficulty==='challenge'?23:18;adjust=o.clueLevel==='more'?-4:o.clueLevel==='fewer'?4:0;}
    else{base=o.difficulty==='easy'?38:o.difficulty==='challenge'?50:45;adjust=o.clueLevel==='more'?-5:o.clueLevel==='fewer'?5:0;}
    return clamp(base+adjust,3,size*size-8);
  }
  function generateMiniSudoku(settings,seed){
    const s=normalizeSettings(settings),o=s.engineSettings.sudoku,size=sudokuGridSize(s),style=sudokuStyle(s,seed),solutionGrid=permuteSudokuSolution(size,style,seed),rng=rngFromSeed(`${seed}:mask`),displayGrid=cloneGrid(solutionGrid),positions=shuffle(Array.from({length:size*size},(_,i)=>[Math.floor(i/size),i%size]),rng),target=sudokuTargetBlanks(s,size),removed=[];
    for(const [r,c] of positions){if(removed.length>=target)break;const old=displayGrid[r][c];displayGrid[r][c]=0;const test=cloneGrid(displayGrid);if(countSudokuSolutions(test,style,2)===1)removed.push(`${r}:${c}`);else displayGrid[r][c]=old;}
    const box=sudokuBoxShape(size),title=style==='latin'?'Latin Square':'Sudoku',instruction=style==='latin'?`Fill the grid with the numbers 1 to ${size}. Each number must appear once in every row and once in every column.`:`Fill the grid with the numbers 1 to ${size}. Each number must appear once in every row, every column and every outlined box.`;
    return {engineId:'sudoku',title,topicIds:s.topics.filter(t=>['number_place_value','calculation','algebra'].includes(t)),size,style,boxRows:box.rows,boxCols:box.cols,difficulty:o.difficulty,solutionGrid,displayGrid,givenSet:Array.from({length:size*size},(_,i)=>`${Math.floor(i/size)}:${i%size}`).filter(k=>!removed.includes(k)),missingSet:removed,instruction,yearText:yearText(s.minYear,s.maxYear),seed,options:o};
  }


  function crosswordOptions(settings){return normalizeSettings(settings).engineSettings.crossword;}
  function crosswordGridSize(settings){const o=crosswordOptions(settings);if(o.gridSize!=='auto')return Number(o.gridSize);return o.difficulty==='easy'?13:o.difficulty==='challenge'?17:15;}
  function crosswordCount(settings,available){const o=crosswordOptions(settings),target=o.wordCount!=='auto'?Number(o.wordCount):(o.difficulty==='easy'?6:o.difficulty==='challenge'?10:8);return Math.max(4,Math.min(target,available));}
  function crosswordWordBank(settings){const o=crosswordOptions(settings);return o.wordBank==='show'||(o.wordBank==='auto'&&o.difficulty==='easy');}
  function crosswordVocabularyFor(settings,customVocabulary=[]){const size=crosswordGridSize(settings);return vocabularyPool(settings,customVocabulary,'crossword').filter(x=>{const n=normalizeTerm(x.term).length;return n>=3&&n<=size-2;});}
  function emptyCrossword(n){return Array.from({length:n},()=>Array.from({length:n},()=>({ch:'',dirs:new Set()})));}
  function canPlaceCrossword(grid,word,x,y,dir,requireCross=true){
    const n=grid.length,dx=dir==='across'?1:0,dy=dir==='down'?1:0,endX=x+dx*(word.length-1),endY=y+dy*(word.length-1);if(x<0||y<0||endX>=n||endY>=n)return false;
    const beforeX=x-dx,beforeY=y-dy,afterX=endX+dx,afterY=endY+dy;if(beforeX>=0&&beforeY>=0&&beforeX<n&&beforeY<n&&grid[beforeY][beforeX].ch)return false;if(afterX>=0&&afterY>=0&&afterX<n&&afterY<n&&grid[afterY][afterX].ch)return false;
    let crosses=0;
    for(let i=0;i<word.length;i++){
      const xx=x+dx*i,yy=y+dy*i,cell=grid[yy][xx];
      if(cell.ch){if(cell.ch!==word[i]||cell.dirs.has(dir))return false;crosses++;continue;}
      if(dir==='across'){
        if((yy>0&&grid[yy-1][xx].ch)||(yy<n-1&&grid[yy+1][xx].ch))return false;
      }else if((xx>0&&grid[yy][xx-1].ch)||(xx<n-1&&grid[yy][xx+1].ch))return false;
    }
    return !requireCross||crosses>0;
  }
  function placeCrosswordEntry(grid,item,x,y,dir){const word=normalizeTerm(item.term),dx=dir==='across'?1:0,dy=dir==='down'?1:0,cells=[];for(let i=0;i<word.length;i++){const xx=x+dx*i,yy=y+dy*i;grid[yy][xx].ch=word[i];grid[yy][xx].dirs.add(dir);cells.push([xx,yy]);}return {id:item.id,term:item.term,answer:word,clue:item.crosswordClue||item.definition,enumeration:answerEnumeration(item.term),definition:item.definition,source:item.source,topic:item.topic,appTopics:item.appTopics,x,y,dir,cells};}
  function crosswordPlacementScore(grid,word,x,y,dir,entries){
    const dx=dir==='across'?1:0,dy=dir==='down'?1:0;let crosses=0;for(let i=0;i<word.length;i++)if(grid[y+dy*i][x+dx*i].ch)crosses++;
    const current=entries.flatMap(e=>e.cells),next=current.concat(Array.from({length:word.length},(_,i)=>[x+dx*i,y+dy*i]));
    const xs=next.map(c=>c[0]),ys=next.map(c=>c[1]),width=Math.max(...xs)-Math.min(...xs)+1,height=Math.max(...ys)-Math.min(...ys)+1,area=width*height,skew=Math.abs(width-height);
    // Crossings are the main quality signal. Compactness is a secondary tiebreaker.
    return {crosses,area,skew,score:crosses*1000-area*2-skew*3};
  }
  function crosswordQuality(raw){
    const counts=new Map();for(const e of raw.entries||[])for(const [x,y] of e.cells){const k=`${x}:${y}`;counts.set(k,(counts.get(k)||0)+1);}
    const crossings=[...counts.values()].filter(v=>v>1).length,used=[...counts.keys()].map(k=>k.split(':').map(Number)),xs=used.map(c=>c[0]),ys=used.map(c=>c[1]),area=used.length?(Math.max(...xs)-Math.min(...xs)+1)*(Math.max(...ys)-Math.min(...ys)+1):Infinity;
    return {entries:raw.entries?.length||0,crossings,area,score:(raw.entries?.length||0)*100000+crossings*1000-area};
  }
  function crosswordAttempt(items,size,seed,target){
    const rng=rngFromSeed(seed),grid=emptyCrossword(size),entries=[];if(!items.length)return {grid,entries};
    const first=items.slice().sort((a,b)=>normalizeTerm(b.term).length-normalizeTerm(a.term).length)[0],fw=normalizeTerm(first.term),fx=Math.floor((size-fw.length)/2),fy=Math.floor(size/2);entries.push(placeCrosswordEntry(grid,first,fx,fy,'across'));
    const remaining=shuffle(items.filter(x=>x.id!==first.id),rng);
    for(const item of remaining){if(entries.length>=target)break;const word=normalizeTerm(item.term),candidates=[];
      for(let i=0;i<word.length;i++)for(let yy=0;yy<size;yy++)for(let xx=0;xx<size;xx++)if(grid[yy][xx].ch===word[i]){
        for(const dir of ['across','down']){if(grid[yy][xx].dirs.has(dir))continue;const x=xx-(dir==='across'?i:0),y=yy-(dir==='down'?i:0);if(canPlaceCrossword(grid,word,x,y,dir,true))candidates.push({x,y,dir});}
      }
      if(candidates.length){
        const ranked=candidates.map(p=>({...p,...crosswordPlacementScore(grid,word,p.x,p.y,p.dir,entries)})).sort((a,b)=>b.score-a.score);
        const bestScore=ranked[0].score,top=ranked.filter(p=>p.score===bestScore),p=top[randInt(rng,0,top.length-1)];entries.push(placeCrosswordEntry(grid,item,p.x,p.y,p.dir));
      }
    }
    return {grid,entries};
  }
  function finaliseCrossword(raw,size){
    const used=raw.entries.flatMap(e=>e.cells),xs=used.map(c=>c[0]),ys=used.map(c=>c[1]);if(!used.length)return {grid:[],entries:[]};
    // Trim to the exact occupied footprint. The renderer is a printer-friendly
    // freeform criss-cross: unused cells are white page, not blocked squares.
    const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),w=maxX-minX+1,h=maxY-minY+1;
    const grid=Array.from({length:h},(_,yy)=>Array.from({length:w},(_,xx)=>raw.grid[yy+minY][xx+minX].ch||''));
    const entries=raw.entries.map(e=>({...e,x:e.x-minX,y:e.y-minY,cells:e.cells.map(([x,y])=>[x-minX,y-minY])}));
    const starts=new Map();for(const e of entries){const k=`${e.x}:${e.y}`;if(!starts.has(k))starts.set(k,[]);starts.get(k).push(e);}
    let num=1;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=`${x}:${y}`;if(starts.has(k)){for(const e of starts.get(k))e.number=num;num++;}}
    entries.sort((a,b)=>a.number-b.number||(a.dir==='across'?-1:1));return {grid,entries,width:w,height:h};
  }
  function generateCrossword(settings,seed,customVocabulary=[]){
    const s=normalizeSettings(settings),available=crosswordVocabularyFor(s,customVocabulary);if(available.length<4)return {engineId:'crossword',title:'Maths Crossword',error:'Not enough crossword vocabulary is available for this teaching focus.'};
    const size=crosswordGridSize(s),target=crosswordCount(s,available.length),rng=rngFromSeed(seed),candidatePool=shuffle(available,rng).slice(0,Math.min(40,available.length));let best=null,bestQ=null;
    for(let attempt=0;attempt<64;attempt++){const raw=crosswordAttempt(shuffle(candidatePool,rngFromSeed(`${seed}:order:${attempt}`)),size,`${seed}:cw:${attempt}`,target),q=crosswordQuality(raw);if(!best||q.score>bestQ.score){best=raw;bestQ=q;}}
    if(!best||best.entries.length<4)return {engineId:'crossword',title:'Maths Crossword',error:'A connected crossword could not be built from this selection. Try a wider teaching focus or generate a new version.'};
    const final=finaliseCrossword(best,size),o=crosswordOptions(s);return {engineId:'crossword',title:'Maths Crossword',topicIds:[...new Set(final.entries.flatMap(x=>x.appTopics||[x.topic]))],grid:final.grid,entries:final.entries,width:final.width,height:final.height,difficulty:o.difficulty,wordBank:crosswordWordBank(s),crossings:bestQ?.crossings||0,yearText:yearText(s.minYear,s.maxYear),seed,options:o};
  }

  function generateWorkedExample(engineId,settings,seed,customVocabulary=[]){
    const s=normalizeSettings(settings);
    if(ARITH&&ARITH.DEFINITIONS&&ARITH.DEFINITIONS[engineId])return ARITH.workedExample(engineId,s,seed);
    if(NUMLOGIC&&NUMLOGIC.DEFINITIONS&&NUMLOGIC.DEFINITIONS[engineId])return NUMLOGIC.workedExample(engineId,s,seed);
    if(engineId==='pyramid'){
      const rng=rngFromSeed(seed),a=randInt(rng,2,6),b=randInt(rng,2,6),c=randInt(rng,2,6),rows=buildPyramid([a,b,c]),missingValue=b;
      return {engineId,title:'Number Pyramid worked example',kind:'pyramid',rows,exampleMissing:'2:1',goal:'Fill every empty brick using the addition rule.',rules:['A brick is the sum of the two bricks directly below it.','If a lower brick is missing, use subtraction to work backwards.'],steps:[`${a} + ${b} = ${a+b}, so the left middle brick is ${a+b}.`,`${b} + ${c} = ${b+c}, so the right middle brick is ${b+c}.`,`${a+b} + ${b+c} = ${rows[0][0]}, so the top brick is ${rows[0][0]}.`,`Working backwards also works: ${a+b} - ${a} = ${missingValue}.`],tip:'Check each completed brick against the two bricks below it.',commonMistake:'Do not add bricks that are not directly next to each other.'};
    }
    if(engineId==='crossword'){
      const pool=crosswordVocabularyFor(s,customVocabulary);const item=pool.length?shuffle(pool,rngFromSeed(seed))[0]:null;if(!item)return null;const enumeration=answerEnumeration(item.term);
      return {engineId,title:'Maths Crossword worked example',kind:'crossword',term:item.term,answer:normalizeTerm(item.term),enumeration,clue:item.crosswordClue||item.definition,goal:'Use each definition to work out a mathematical word, then write it into the grid.',rules:['The number tells you where an answer starts.','Across answers run left to right; Down answers run top to bottom.',`The pattern ${enumeration} tells you the word length${needsEnumeration(item.term)?'s':''}. Spaces and punctuation are not written in the grid.`],steps:['Read the definition and look at the answer pattern.',`This clue describes “${item.term}”.`,'Write the letters into the numbered cells.','Use crossing letters to help solve another clue.'],tip:'If you are unsure of a clue, solve a crossing word first and use the letters you gain.',commonMistake:'Do not put spaces or punctuation into crossword cells.'};
    }
    if(engineId==='magic'){
      const grid=[[8,1,6],[3,5,7],[4,9,2]],magicSum=15;
      return {engineId,title:'Magic Squares worked example',kind:'magic',grid,displayGrid:[[8,1,6],[3,5,null],[4,9,2]],magicSum,goal:'Fill the missing number so every row, column and main diagonal has the same total.',rules:['Find or use the magic total.','Every row, every column and both main diagonals must match that total.','When one number is missing, subtract the known numbers from the magic total.'],steps:['The top row is 8 + 1 + 6 = 15, so the magic total is 15.','The middle row must also total 15: 3 + 5 + □ = 15.','3 + 5 = 8, so □ = 15 − 8 = 7.','Check another direction: 6 + 7 + 2 = 15, so the answer fits.'],tip:'Start with a row, column or diagonal that has only one missing number.',commonMistake:'A square is only magic if the rows, columns and both main diagonals all have the same total.'};
    }
    if(engineId==='sudoku'){
      const style=s.engineSettings.sudoku.puzzleStyle==='latin'?'latin':'sudoku',solutionGrid=[[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]],displayGrid=cloneGrid(solutionGrid);displayGrid[0][3]=0;
      return {engineId,title:style==='latin'?'Latin Square worked example':'Sudoku worked example',kind:'sudoku',style,size:4,boxRows:2,boxCols:2,solutionGrid,displayGrid,goal:'Work out which number belongs in the empty cell without repeating a number where it is not allowed.',rules:style==='latin'?['Use the numbers 1, 2, 3 and 4.','Each number appears once in every row.','Each number appears once in every column.']:['Use the numbers 1, 2, 3 and 4.','Each number appears once in every row and every column.','In Sudoku, each outlined 2 × 2 box must also contain 1, 2, 3 and 4 once.'],steps:['Look at the first row: it already contains 1, 2 and 3.','The only number missing from that row is 4.',style==='latin'?'Check the last column: putting 4 there does not repeat a 4.':'Check the last column and the top-right 2 × 2 box: 4 is allowed in both.', 'Write 4 in the empty cell, then re-check the row and column.'],tip:'Scan the row first, then the column, then the box if the puzzle uses boxes.',commonMistake:style==='latin'?'Latin Squares do not use Sudoku boxes — only rows and columns matter.':'Do not forget the outlined box rule when a row or column gives more than one possibility.'};
    }
    const pool=vocabularyFor(s,customVocabulary),item=pool.length?shuffle(pool,rngFromSeed(seed))[0]:null;if(!item)return null;const answer=normalizeTerm(item.term),size=Math.max(8,Math.min(12,answer.length+2)),grid=Array.from({length:size},()=>Array(size).fill(''));
    const rng=rngFromSeed(`${seed}:grid`),row=randInt(rng,1,size-2),maxStart=Math.max(0,size-answer.length),start=randInt(rng,0,maxStart);for(let i=0;i<answer.length;i++)grid[row][start+i]=answer[i];const alphabet='ETAOINSHRDLUCMFPGWYBVKXJQZ';for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(!grid[y][x])grid[y][x]=alphabet[randInt(rng,0,alphabet.length-1)];const enumeration=answerEnumeration(item.term);
    return {engineId:'wordsearch',title:'Maths Word Search worked example',kind:'wordsearch',term:item.term,definition:item.definition,enumeration,answer,row,start,grid,size,mode:s.engineSettings.wordsearch.clueMode,goal:'Find the mathematical vocabulary hidden in the letter grid.',rules:[s.engineSettings.wordsearch.clueMode==='definitions'?'Use each definition to work out the hidden word first.':'Read the word and its definition before searching.',`The word may run in the allowed directions for this puzzle. Spaces and punctuation are removed in the grid.${needsEnumeration(item.term)?` ${enumeration} shows the word lengths.`:''}`],steps:s.engineSettings.wordsearch.clueMode==='definitions'?['Read the definition carefully.',`The mathematical term is “${item.term}” ${enumeration}.`,`Look for the letters ${answer} in one straight line.`,'Trace or circle the complete word.']:['Read the term and its meaning.',`Look for ${answer} in one straight line.`,'Trace or circle the complete word.'],tip:'Start by looking for an unusual first letter or a long group of letters.',commonMistake:'Do not change direction halfway through a hidden word.'};
  }

  function generateSudoku(settings,seed){return generateMiniSudoku(settings,seed);}
  function settingsWithDifficulty(settings,engineId,difficulty){const s=normalizeSettings(settings),copy=clone(s);copy.engineSettings[engineId]={...copy.engineSettings[engineId],difficulty};return copy;}
  function weightedDifficultyPlan(settings,engineId,count,seed='mix'){
    const s=normalizeSettings(settings),o=s.engineSettings[engineId]||{},allowed=['easy','standard','challenge'];if(o.difficulty!=='mixed')return Array(count).fill(allowed.includes(o.difficulty)?o.difficulty:'standard');
    const w=normalizeDifficultyWeights(o.difficultyWeights),exact=allowed.map(k=>count*w[k]/100),counts=exact.map(Math.floor);let left=count-counts.reduce((a,b)=>a+b,0);
    const order=exact.map((v,i)=>({i,r:v-Math.floor(v)})).sort((a,b)=>b.r-a.r||a.i-b.i);for(let i=0;i<left;i++)counts[order[i%order.length].i]++;
    const plan=[];allowed.forEach((d,i)=>{for(let n=0;n<counts[i];n++)plan.push(d);});return shuffle(plan,rngFromSeed(`${seed}:${engineId}:difficulty-mix`));
  }
  function resolveSingleDifficulty(settings,engineId,seed){const plan=weightedDifficultyPlan(settings,engineId,100,seed);return plan[Math.floor(rngFromSeed(`${seed}:single-difficulty`)()*plan.length)]||'standard';}
  function arithmagonOperationPlan(settings,count,seed='mix'){
    const s=normalizeSettings(settings),o=s.engineSettings?.arithmagon||{},requested=o.operation||'auto';
    if(requested!=='auto')return Array(count).fill(requested);
    if(s.maxYear<=1)return Array(count).fill('add');
    const addCount=s.maxYear===2?Math.round(count*.6):Math.ceil(count/2),plan=[...Array(addCount).fill('add'),...Array(Math.max(0,count-addCount)).fill('multiply')];
    return shuffle(plan,rngFromSeed(`${seed}:arithmagon-operation-mix`));
  }
  function settingsWithEngineOption(settings,engineId,key,value){const s=normalizeSettings(settings),copy=clone(s);copy.engineSettings[engineId]={...copy.engineSettings[engineId],[key]:value};return copy;}
  function finiteContentKey(activity){
    if(!activity||activity.error)return '';
    if(activity.engineId==='alphametics'&&activity.templateId)return `alphametics:${activity.templateId}`;
    if(activity.engineId==='symbols'&&activity.word)return `symbols:${String(activity.word).toUpperCase()}`;
    if(activity.engineId==='verbalreasoning'&&activity.questionKey)return `verbal:${String(activity.questionKey)}`;
    return '';
  }
  function withFiniteExclusions(settings,used){
    const copy=clone(settings),current=copy._finiteExclusions&&typeof copy._finiteExclusions==='object'?copy._finiteExclusions:{};
    copy._finiteExclusions={
      ...current,
      alphametics:[...(used.alphametics||[])],
      symbols:[...(used.symbols||[])],
      verbal:[...(used.verbal||[])]
    };
    return copy;
  }

  function generateActivity(engineId,settings,seed,customVocabulary=[]){
    const finiteExclusions=settings?._finiteExclusions;
    let s=normalizeSettings(settings);
    if(finiteExclusions)s._finiteExclusions={alphametics:[...(finiteExclusions.alphametics||[])],symbols:[...(finiteExclusions.symbols||[])],verbal:[...(finiteExclusions.verbal||[])]};
    if(s.engineSettings[engineId]?.difficulty==='mixed'){const exclusions=s._finiteExclusions;s=settingsWithDifficulty(s,engineId,resolveSingleDifficulty(s,engineId,seed));if(exclusions)s._finiteExclusions=exclusions;}
    if(ARITH&&ARITH.DEFINITIONS&&ARITH.DEFINITIONS[engineId])return ARITH.generate(engineId,s,seed);if(NUMLOGIC&&NUMLOGIC.DEFINITIONS&&NUMLOGIC.DEFINITIONS[engineId])return NUMLOGIC.generate(engineId,s,seed);if(engineId==='pyramid')return generateNumberPyramid(s,seed);if(engineId==='crossword')return generateCrossword(s,seed,customVocabulary);if(engineId==='magic')return generateMagicSquare(s,seed);if(engineId==='sudoku')return generateSudoku(s,seed);return generateWordSearch(s,seed,customVocabulary);}
  function generatePack(settings,seed='games',customVocabulary=[]){
    const s=normalizeSettings(settings),selected=selectedCompatibleEngines(s),sheets=[];
    if(!selected.length)return {version:VERSION,seed,settings:s,workedExamples:[],sheets:[]};
    const total=s.sheets*s.activitiesPerSheet,enginePlan=Array.from({length:total},(_,i)=>chooseEngine(s,i,seed)),counts={},seen={},difficultyPlans={},operationPlans={},finiteUsed={alphametics:new Set(),symbols:new Set(),verbal:new Set()};
    enginePlan.forEach(id=>counts[id]=(counts[id]||0)+1);for(const [id,count] of Object.entries(counts)){difficultyPlans[id]=weightedDifficultyPlan(s,id,count,seed);if(id==='arithmagon')operationPlans[id]=arithmagonOperationPlan(s,count,seed);}
    let globalIndex=0,capacityMessage='';
    outer:for(let sheetIndex=0;sheetIndex<s.sheets;sheetIndex++){
      const activities=[];
      for(let i=0;i<s.activitiesPerSheet;i++,globalIndex++){
        const engineId=enginePlan[globalIndex],activitySeed=`${seed}:S${sheetIndex+1}:A${i+1}:${engineId}`,pos=seen[engineId]||0,difficulty=difficultyPlans[engineId]?.[pos]||'standard',operation=operationPlans[engineId]?.[pos];seen[engineId]=pos+1;
        let activitySettings=settingsWithDifficulty(s,engineId,difficulty);
        if(engineId==='arithmagon'&&operation)activitySettings=settingsWithEngineOption(activitySettings,engineId,'operation',operation);
        activitySettings=withFiniteExclusions(activitySettings,finiteUsed);
        let activity;
        try{activity=generateActivity(engineId,activitySettings,activitySeed,customVocabulary);}
        catch(err){activity={engineId,title:ENGINES[engineId]?.title||engineId,error:err?.message||'This puzzle could not be generated.'};}
        if(activity?.error&&/No unused .*remain/i.test(String(activity.error))){
          capacityMessage=`${ENGINES[engineId]?.title||'This puzzle type'} has no more unique items for the selected settings. The pack stopped before repeating a puzzle.`;
          if(activities.length)sheets.push({index:sheetIndex+1,activities});
          break outer;
        }
        const key=finiteContentKey(activity);
        if(key){
          const cut=key.indexOf(':'),bank=cut>=0?key.slice(0,cut):key,value=cut>=0?key.slice(cut+1):'';
          if(finiteUsed[bank]?.has(value)){
            capacityMessage=`${ENGINES[engineId]?.title||'This puzzle type'} produced a repeated finite-bank item, so the pack stopped rather than include a duplicate.`;
            if(activities.length)sheets.push({index:sheetIndex+1,activities});
            break outer;
          }
          finiteUsed[bank]?.add(value);
        }
        activities.push(activity);
      }
      if(activities.length)sheets.push({index:sheetIndex+1,activities});
    }
    const workedExamples=s.workedExamples==='front'?selected.map((id,i)=>{const ws=s.engineSettings[id]?.difficulty==='mixed'?settingsWithDifficulty(s,id,'standard'):s;return generateWorkedExample(id,ws,`${seed}:worked:${i}:${id}`,customVocabulary);}).filter(Boolean):[];
    return {version:VERSION,seed,settings:s,workedExamples,sheets,capacityMessage,finiteBankKeys:[...finiteUsed.alphametics].map(x=>`alphametics:${x}`).concat([...finiteUsed.symbols].map(x=>`symbols:${x}`),[...finiteUsed.verbal].map(x=>`verbal:${x}`))};
  }

  const api={VERSION,TOPICS,ENGINES,ARITH,NUMLOGIC,VOCABULARY,VOCABULARY_METADATA,normalizeSettings,normalizeEngineSettings,normalizeDifficultyWeights,weightedDifficultyPlan,settingsWithDifficulty,arithmagonOperationPlan,compatibleEngines,selectedCompatibleEngines,sanitizeCustomVocabulary,vocabularyCountForTopic,vocabularyFor,crosswordVocabularyFor,generateWordSearch,replaceWordSearchEntry,generateNumberPyramid,generateCrossword,generateMagicSquare,generateSudoku,generateMiniSudoku,generateWorkedExample,generateActivity,generatePack,finiteContentKey,normalizeTerm,puzzleTermSuitable,answerEnumeration,needsEnumeration,formatNumber,rngFromSeed,clone,wordSearchDirections,_matrixRank:matrixRank,_pyramidCoefficientRows:pyramidCoefficientRows,_isMagicGrid:isMagicGrid,_magicLineSums:magicLineSums,_magicEquationRows:magicEquationRows,_countSudokuSolutions:countSudokuSolutions,_sudokuBoxShape:sudokuBoxShape};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;global.TT99Games=api;
})(typeof globalThis!=='undefined'?globalThis:this);

;

/* upstream: assets/99club/games-deduction-v210.js | Git blob eab9245bdaad45cee3c7c116ff821fe6bee30bb4 */
/* 99 Club Studio · deduction-quality gate v2.10
 * Constraint puzzles must be solvable without an arbitrary branch.
 * Accepted reasoning:
 *   - direct constraint propagation / candidate elimination;
 *   - all-different subset/matching deductions;
 *   - one-level contradiction elimination ("if this were X, the rules break").
 * The contradiction probe never recursively guesses.
 */
(function(global){
'use strict';
const G=global.TT99Games,N=global.TT99NumberLogicGames;
if(!G||!N||N.__deductionGateV210)return;
const VERSION='2.10.0';
const range=n=>Array.from({length:n},(_,i)=>i+1);
const cloneDomains=d=>d.map(s=>new Set(s));
const only=s=>s.size===1?[...s][0]:null;
const key=(r,c,n)=>r*n+c;
function setOnly(s,v){if(s.size===1&&s.has(v))return 0;if(!s.has(v))return -1;s.clear();s.add(v);return 1;}
function keepOnly(s,allowed){let ch=0;for(const v of [...s])if(!allowed.has(v)){s.delete(v);ch++;}return s.size?ch:-1;}
function matchingExists(domains,cells,forcedIndex=-1,forcedValue=null){
  const m=cells.length,adj=cells.map(i=>[...domains[i]]);
  if(forcedIndex>=0){if(!adj[forcedIndex].includes(forcedValue))return false;adj[forcedIndex]=[forcedValue];}
  const match=new Map();
  const order=Array.from({length:m},(_,i)=>i).sort((a,b)=>adj[a].length-adj[b].length);
  function aug(ci,seen){
    for(const v of adj[ci]){if(seen.has(v))continue;seen.add(v);const prev=match.get(v);if(prev==null||aug(prev,seen)){match.set(v,ci);return true;}}
    return false;
  }
  for(const ci of order)if(!aug(ci,new Set()))return false;
  return true;
}
function allDiff(domains,cells){
  if(!matchingExists(domains,cells))return {ok:false,changed:0};
  let changed=0;
  for(const i of cells)for(const v of [...domains[i]]){
    const local=cells.indexOf(i);
    if(!matchingExists(domains,cells,local,v)){domains[i].delete(v);changed++;if(!domains[i].size)return {ok:false,changed};}
  }
  return {ok:true,changed};
}
function genericDeduce(domains,propagate,{indirect=true,maxRounds=160}={}){
  let passes=0,indirectEliminations=0;
  for(let round=0;round<maxRounds;round++){
    const q=propagate(domains);passes+=q.passes||1;if(!q.ok)return {solved:false,contradiction:true,domains,passes,indirectEliminations};
    if(domains.every(s=>s.size===1))return {solved:true,domains,passes,indirectEliminations};
    if(q.changed)continue;
    if(!indirect)break;
    let eliminated=false;
    const order=domains.map((s,i)=>({i,n:s.size})).filter(x=>x.n>1).sort((a,b)=>a.n-b.n||a.i-b.i);
    outer:for(const {i} of order){
      for(const v of [...domains[i]]){
        const test=cloneDomains(domains);test[i].clear();test[i].add(v);
        const t=propagate(test);
        if(!t.ok){domains[i].delete(v);indirectEliminations++;eliminated=true;if(!domains[i].size)return {solved:false,contradiction:true,domains,passes,indirectEliminations};break outer;}
      }
    }
    if(!eliminated)break;
  }
  return {solved:domains.every(s=>s.size===1),domains,passes,indirectEliminations};
}
function latinUnits(n,boxRows=0,boxCols=0){
  const units=[];
  for(let r=0;r<n;r++)units.push(Array.from({length:n},(_,c)=>key(r,c,n)));
  for(let c=0;c<n;c++)units.push(Array.from({length:n},(_,r)=>key(r,c,n)));
  if(boxRows&&boxCols)for(let r0=0;r0<n;r0+=boxRows)for(let c0=0;c0<n;c0+=boxCols){const u=[];for(let r=r0;r<r0+boxRows;r++)for(let c=c0;c<c0+boxCols;c++)u.push(key(r,c,n));units.push(u);}
  return units;
}
function baseLatinDomains(n,display){
  const vals=range(n);return Array.from({length:n*n},(_,i)=>{const r=Math.floor(i/n),c=i%n,v=Number(display?.[r]?.[c]||0);return new Set(v?[v]:vals);});
}
function latinPropagator(n,units,extra){
  return function(domains){
    let total=0,passes=0;
    for(let spin=0;spin<80;spin++){passes++;let changed=0;
      for(const u of units){const q=allDiff(domains,u);if(!q.ok)return {ok:false,changed:total+changed,passes};changed+=q.changed;}
      if(extra){const q=extra(domains);if(!q.ok)return {ok:false,changed:total+changed,passes};changed+=q.changed||0;}
      total+=changed;if(!changed)return {ok:true,changed:total,passes};
    }
    return {ok:true,changed:total,passes};
  };
}
function auditSudoku(p){
  const n=Number(p.size),domains=baseLatinDomains(n,p.displayGrid),units=latinUnits(n,p.style==='latin'?0:Number(p.boxRows),p.style==='latin'?0:Number(p.boxCols));
  const res=genericDeduce(domains,latinPropagator(n,units,null));return {...res,engineId:'sudoku'};
}
function futoshikiPairs(p){
  const n=Number(p.size),pairs=[];
  for(let r=0;r<n;r++)for(let c=0;c<n-1;c++){const s=p.hSigns?.[r]?.[c];if(s)pairs.push([key(r,c,n),key(r,c+1,n),s==='<'?'<':'>']);}
  for(let r=0;r<n-1;r++)for(let c=0;c<n;c++){const s=p.vSigns?.[r]?.[c];if(s)pairs.push([key(r,c,n),key(r+1,c,n),s==='^'?'<':'>']);}
  return pairs;
}
function binaryOrder(domains,a,b,op){
  const A=domains[a],B=domains[b],aa=new Set([...A].filter(x=>[...B].some(y=>op==='<'?x<y:x>y))),bb=new Set([...B].filter(y=>[...A].some(x=>op==='<'?x<y:x>y)));
  const ca=keepOnly(A,aa);if(ca<0)return {ok:false,changed:0};const cb=keepOnly(B,bb);if(cb<0)return {ok:false,changed:0};return {ok:true,changed:ca+cb};
}
function auditFutoshiki(p){
  const n=Number(p.size),domains=baseLatinDomains(n,p.displayGrid),units=latinUnits(n),pairs=futoshikiPairs(p);
  const extra=d=>{let changed=0;for(const [a,b,op] of pairs){const q=binaryOrder(d,a,b,op);if(!q.ok)return q;changed+=q.changed;}return {ok:true,changed};};
  return {...genericDeduce(domains,latinPropagator(n,units,extra)),engineId:'futoshiki'};
}
function cageOk(vals,op,target){
  if(op==='=')return vals.length===1&&vals[0]===Number(target);
  if(op==='+')return vals.reduce((a,b)=>a+b,0)===Number(target);
  if(op==='×')return vals.reduce((a,b)=>a*b,1)===Number(target);
  if(op==='−')return vals.length===2&&Math.abs(vals[0]-vals[1])===Number(target);
  if(op==='÷'){if(vals.length!==2)return false;const hi=Math.max(...vals),lo=Math.min(...vals);return lo!==0&&hi/lo===Number(target);}
  return false;
}
function tupleSupport(domains,cells,test,distinct=false,peerConflict=null){
  const supports=cells.map(()=>new Set()),vals=Array(cells.length),used=new Set();let any=false;
  function rec(pos){
    if(pos===cells.length){if(!test(vals))return;any=true;for(let i=0;i<cells.length;i++)supports[i].add(vals[i]);return;}
    const ci=cells[pos];
    for(const v of domains[ci]){
      if(distinct&&used.has(v))continue;
      let bad=false;if(peerConflict)for(let j=0;j<pos;j++)if(vals[j]===v&&peerConflict(ci,cells[j])){bad=true;break;}if(bad)continue;
      vals[pos]=v;if(distinct)used.add(v);rec(pos+1);if(distinct)used.delete(v);
    }
  }
  rec(0);if(!any)return {ok:false,changed:0};let changed=0;
  for(let i=0;i<cells.length;i++){const q=keepOnly(domains[cells[i]],supports[i]);if(q<0)return {ok:false,changed};changed+=q;}
  return {ok:true,changed};
}
function auditArithmeticCages(p){
  const n=Number(p.size),domains=baseLatinDomains(n,null),units=latinUnits(n);
  const cages=(p.cages||[]).map(cg=>({cells:cg.cells.map(([r,c])=>key(r,c,n)),raw:cg}));
  const peer=(a,b)=>Math.floor(a/n)===Math.floor(b/n)||(a%n)===(b%n);
  const extra=d=>{let changed=0;for(const x of cages){const q=tupleSupport(d,x.cells,vals=>cageOk(vals,x.raw.op,x.raw.target),false,peer);if(!q.ok)return q;changed+=q.changed;}return {ok:true,changed};};
  return {...genericDeduce(domains,latinPropagator(n,units,extra)),engineId:'arithmeticcages'};
}
function runAssignments(domains,cells,target){
  return tupleSupport(domains,cells,vals=>new Set(vals).size===vals.length&&vals.reduce((a,b)=>a+b,0)===Number(target),true,null);
}
function auditKakuro(p){
  const n=Number(p.size),white=[],index=new Map();for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(p.mask?.[r]?.[c]){index.set(r+':'+c,white.length);white.push([r,c]);}
  const domains=white.map(([r,c])=>{const v=Number(p.displayGrid?.[r]?.[c]||0);return new Set(v?[v]:range(9));});
  const runs=(p.runs||[]).map(run=>({cells:run.cells.map(([r,c])=>index.get(r+':'+c)).filter(i=>i!=null),target:run.target}));
  const prop=d=>{let total=0,passes=0;for(let spin=0;spin<80;spin++){passes++;let changed=0;for(const run of runs){const q=runAssignments(d,run.cells,run.target);if(!q.ok)return {ok:false,changed:total+changed,passes};changed+=q.changed;}total+=changed;if(!changed)return {ok:true,changed:total,passes};}return {ok:true,changed:total,passes};};
  return {...genericDeduce(domains,prop),engineId:'kakuro'};
}
function linePatterns(n,clue){
  if(clue.length===1&&Number(clue[0])===0)return [Array(n).fill(0)];const out=[];
  function rec(i,pos,row){if(i===clue.length){out.push(row.concat(Array(n-row.length).fill(0)));return;}const len=Number(clue[i]),remaining=clue.slice(i+1).reduce((a,b)=>a+Number(b),0)+Math.max(0,clue.length-i-1),max=n-len-remaining;for(let s=pos;s<=max;s++){const next=row.concat(Array(s-row.length).fill(0),Array(len).fill(1));if(i<clue.length-1)next.push(0);rec(i+1,next.length,next);}}
  rec(0,0,[]);return out;
}
function auditNonogram(p){
  const n=Number(p.size),domains=Array.from({length:n*n},()=>new Set([0,1])),rows=(p.rowClues||[]).map(c=>linePatterns(n,c)),cols=(p.colClues||[]).map(c=>linePatterns(n,c));
  const prop=d=>{let total=0,passes=0;for(let spin=0;spin<100;spin++){passes++;let changed=0;
    for(let r=0;r<n;r++){const viable=rows[r].filter(pat=>pat.every((v,c)=>d[key(r,c,n)].has(v)));if(!viable.length)return {ok:false,changed:total+changed,passes};for(let c=0;c<n;c++){const allow=new Set(viable.map(x=>x[c]));const q=keepOnly(d[key(r,c,n)],allow);if(q<0)return {ok:false,changed:total+changed,passes};changed+=q;}}
    for(let c=0;c<n;c++){const viable=cols[c].filter(pat=>pat.every((v,r)=>d[key(r,c,n)].has(v)));if(!viable.length)return {ok:false,changed:total+changed,passes};for(let r=0;r<n;r++){const allow=new Set(viable.map(x=>x[r]));const q=keepOnly(d[key(r,c,n)],allow);if(q<0)return {ok:false,changed:total+changed,passes};changed+=q;}}
    total+=changed;if(!changed)return {ok:true,changed:total,passes};
  }return {ok:true,changed:total,passes};};
  return {...genericDeduce(domains,prop),engineId:'nonogram'};
}
function adjacencyPathAudit(p,diagonal=false){
  const n=Number(p.size),Nn=n*n,cells=Array.from({length:Nn},(_,i)=>i),domains=Array.from({length:Nn},()=>new Set(cells));
  const givens=(p.givens||[]).map(g=>({v:Number(g.v??g.value),i:key(Number(g.r),Number(g.c),n)}));
  for(const g of givens){domains[g.v-1].clear();domains[g.v-1].add(g.i);}
  const neigh=i=>{const r=Math.floor(i/n),c=i%n,out=[];for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){if(!dr&&!dc)continue;if(!diagonal&&Math.abs(dr)+Math.abs(dc)!==1)continue;const rr=r+dr,cc=c+dc;if(rr>=0&&rr<n&&cc>=0&&cc<n)out.push(key(rr,cc,n));}return out;};
  const neighborSets=cells.map(i=>new Set(neigh(i)));
  const all=Array.from({length:Nn},(_,i)=>i);
  const prop=d=>{let total=0,passes=0;for(let spin=0;spin<120;spin++){passes++;let changed=0;
    const q=allDiff(d,all);if(!q.ok)return {ok:false,changed:total+changed,passes};changed+=q.changed;
    for(let v=0;v<Nn;v++){
      let allow=new Set(d[v]);
      if(v>0)allow=new Set([...allow].filter(i=>[...d[v-1]].some(j=>neighborSets[i].has(j))));
      if(v<Nn-1)allow=new Set([...allow].filter(i=>[...d[v+1]].some(j=>neighborSets[i].has(j))));
      const x=keepOnly(d[v],allow);if(x<0)return {ok:false,changed:total+changed,passes};changed+=x;
    }
    total+=changed;if(!changed)return {ok:true,changed:total,passes};
  }return {ok:true,changed:total,passes};};
  return {...genericDeduce(domains,prop),engineId:p.engineId};
}
function visible(line){let m=0,c=0;for(const v of line)if(v>m){m=v;c++;}return c;}
const permCache=new Map();
function perms(n){if(permCache.has(n))return permCache.get(n);const out=[],a=range(n);function rec(pre,rest){if(!rest.length){out.push(pre);return;}for(let i=0;i<rest.length;i++)rec(pre.concat(rest[i]),rest.slice(0,i).concat(rest.slice(i+1)));}rec([],a);permCache.set(n,out);return out;}
function auditTowers(p){
  const n=Number(p.size),all=perms(n);
  const rows=Array.from({length:n},(_,r)=>all.filter(x=>(!p.clues.left[r]||visible(x)===p.clues.left[r])&&(!p.clues.right[r]||visible(x.slice().reverse())===p.clues.right[r])));
  const cols=Array.from({length:n},(_,c)=>all.filter(x=>(!p.clues.top[c]||visible(x)===p.clues.top[c])&&(!p.clues.bottom[c]||visible(x.slice().reverse())===p.clues.bottom[c])));
  if(rows.some(x=>!x.length)||cols.some(x=>!x.length))return {solved:false,contradiction:true,passes:0,indirectEliminations:0,engineId:'numbertowers'};
  function cloneLines(lines){return lines.map(x=>x.slice());}
  function propagate(R,C){
    let changed=0,passes=0;
    for(let spin=0;spin<100;spin++){passes++;let step=0;
      for(let r=0;r<n;r++){
        const next=R[r].filter(row=>row.every((v,c)=>C[c].some(col=>col[r]===v)));
        if(!next.length)return {ok:false,changed,passes};step+=R[r].length-next.length;R[r]=next;
      }
      for(let c=0;c<n;c++){
        const next=C[c].filter(col=>col.every((v,r)=>R[r].some(row=>row[c]===v)));
        if(!next.length)return {ok:false,changed,passes};step+=C[c].length-next.length;C[c]=next;
      }
      changed+=step;if(!step)return {ok:true,changed,passes};
    }
    return {ok:true,changed,passes};
  }
  let passes=0,indirectEliminations=0;
  for(let round=0;round<100;round++){
    const q=propagate(rows,cols);passes+=q.passes||1;if(!q.ok)return {solved:false,contradiction:true,passes,indirectEliminations,engineId:'numbertowers'};
    if(rows.every(x=>x.length===1)&&cols.every(x=>x.length===1))return {solved:true,passes,indirectEliminations,engineId:'numbertowers'};
    if(q.changed)continue;
    let eliminated=false;
    const choices=[];
    rows.forEach((x,i)=>{if(x.length>1)choices.push({kind:'r',i,n:x.length});});
    cols.forEach((x,i)=>{if(x.length>1)choices.push({kind:'c',i,n:x.length});});
    choices.sort((a,b)=>a.n-b.n||a.kind.localeCompare(b.kind)||a.i-b.i);
    outer:for(const pick of choices){
      const list=pick.kind==='r'?rows[pick.i]:cols[pick.i];
      for(const candidate of list.slice()){
        const R=cloneLines(rows),C=cloneLines(cols);
        if(pick.kind==='r')R[pick.i]=[candidate];else C[pick.i]=[candidate];
        if(!propagate(R,C).ok){
          const live=pick.kind==='r'?rows[pick.i]:cols[pick.i],at=live.indexOf(candidate);if(at>=0)live.splice(at,1);
          indirectEliminations++;eliminated=true;break outer;
        }
      }
    }
    if(!eliminated)break;
  }
  return {solved:rows.every(x=>x.length===1)&&cols.every(x=>x.length===1),passes,indirectEliminations,engineId:'numbertowers'};
}
function auditKiller(p){
  const n=Number(p.size),domains=baseLatinDomains(n,p.displayGrid),units=latinUnits(n,Number(p.boxRows),Number(p.boxCols)),cages=(p.cages||[]).map(cg=>({cells:cg.cells.map(([r,c])=>key(r,c,n)),target:Number(cg.target)}));
  const extra=d=>{let changed=0;for(const cg of cages){const q=tupleSupport(d,cg.cells,vals=>new Set(vals).size===vals.length&&vals.reduce((a,b)=>a+b,0)===cg.target,true,null);if(!q.ok)return q;changed+=q.changed;}return {ok:true,changed};};
  return {...genericDeduce(domains,latinPropagator(n,units,extra)),engineId:'killersudoku'};
}
function hashiData(p){
  const islands=(p.islands||[]).map(x=>[Number(x.r),Number(x.c)]),edges=(p.edges||[]).map(e=>[Number(e.a),Number(e.b)]),clues=(p.islands||[]).map(x=>Number(x.clue)),inc=Array.from({length:islands.length},()=>[]),cross=Array.from({length:edges.length},()=>[]);
  edges.forEach(([a,b],i)=>{inc[a].push(i);inc[b].push(i);});
  function crosses(e1,e2){const [a,b]=e1.map(i=>islands[i]),[c,d]=e2.map(i=>islands[i]);const h1=a[0]===b[0],h2=c[0]===d[0];if(h1===h2)return false;const H=h1?[a,b]:[c,d],V=h1?[c,d]:[a,b],hr=H[0][0],hc1=Math.min(H[0][1],H[1][1]),hc2=Math.max(H[0][1],H[1][1]),vc=V[0][1],vr1=Math.min(V[0][0],V[1][0]),vr2=Math.max(V[0][0],V[1][0]);return hc1<vc&&vc<hc2&&vr1<hr&&hr<vr2;}
  for(let i=0;i<edges.length;i++)for(let j=i+1;j<edges.length;j++)if(crosses(edges[i],edges[j])){cross[i].push(j);cross[j].push(i);}
  return {islands,edges,clues,inc,cross};
}
function auditHashi(p){
  const h=hashiData(p),domains=h.edges.map(()=>new Set([0,1,2]));
  const prop=d=>{let total=0,passes=0;for(let spin=0;spin<120;spin++){passes++;let changed=0;
    for(let u=0;u<h.islands.length;u++){const es=h.inc[u],supports=es.map(()=>new Set()),vals=Array(es.length),target=h.clues[u];let any=false;function rec(pos,sum){if(pos===es.length){if(sum!==target)return;any=true;for(let i=0;i<es.length;i++)supports[i].add(vals[i]);return;}for(const v of d[es[pos]])if(sum+v<=target){vals[pos]=v;rec(pos+1,sum+v);}}rec(0,0);if(!any)return {ok:false,changed:total+changed,passes};for(let i=0;i<es.length;i++){const q=keepOnly(d[es[i]],supports[i]);if(q<0)return {ok:false,changed:total+changed,passes};changed+=q;}}
    for(let i=0;i<d.length;i++)if(!d[i].has(0))for(const j of h.cross[i]){const q=keepOnly(d[j],new Set([0]));if(q<0)return {ok:false,changed:total+changed,passes};changed+=q;}
    // The graph of edges that could still be positive must remain connected.
    const possible=h.edges.map((e,i)=>d[i].has(1)||d[i].has(2));const adj=Array.from({length:h.islands.length},()=>[]);h.edges.forEach(([a,b],i)=>{if(possible[i]){adj[a].push(b);adj[b].push(a);}});const seen=new Set([0]),stack=[0];while(stack.length){const u=stack.pop();for(const v of adj[u])if(!seen.has(v)){seen.add(v);stack.push(v);}}if(seen.size!==h.islands.length)return {ok:false,changed:total+changed,passes};
    // If excluding an undecided edge disconnects the remaining possible graph, it must be positive.
    for(let ei=0;ei<h.edges.length;ei++)if(d[ei].has(0)&&(d[ei].has(1)||d[ei].has(2))){const adj2=Array.from({length:h.islands.length},()=>[]);h.edges.forEach(([a,b],j)=>{if(j!==ei&&(d[j].has(1)||d[j].has(2))){adj2[a].push(b);adj2[b].push(a);}});const s2=new Set([0]),st=[0];while(st.length){const u=st.pop();for(const v of adj2[u])if(!s2.has(v)){s2.add(v);st.push(v);}}if(s2.size!==h.islands.length){if(d[ei].delete(0))changed++;}}
    total+=changed;if(!changed)return {ok:true,changed:total,passes};
  }return {ok:true,changed:total,passes};};
  const r=genericDeduce(domains,prop);if(r.solved){const vals=domains.map(only),adj=Array.from({length:h.islands.length},()=>[]);h.edges.forEach(([a,b],i)=>{if(vals[i]>0){adj[a].push(b);adj[b].push(a);}});const seen=new Set([0]),stack=[0];while(stack.length){const u=stack.pop();for(const v of adj[u])if(!seen.has(v)){seen.add(v);stack.push(v);}}if(seen.size!==h.islands.length)r.solved=false;}
  return {...r,engineId:'hashi'};
}
function auditSumplete(p){
  const n=Number(p.size),domains=Array.from({length:n*n},()=>new Set([0,1]));
  function masks(vals,target){const out=[];for(let m=0;m<(1<<n);m++){let s=0,row=[];for(let i=0;i<n;i++){const b=(m>>i)&1;row.push(b);if(b)s+=Number(vals[i]);}if(Math.abs(s-Number(target))<1e-9)out.push(row);}return out;}
  const rowP=Array.from({length:n},(_,r)=>masks(p.valueGrid[r],p.rowTargets[r])),colP=Array.from({length:n},(_,c)=>masks(Array.from({length:n},(_,r)=>p.valueGrid[r][c]),p.colTargets[c]));
  const prop=d=>{let total=0,passes=0;for(let spin=0;spin<100;spin++){passes++;let changed=0;
    for(let r=0;r<n;r++){const v=rowP[r].filter(x=>x.every((b,c)=>d[key(r,c,n)].has(b)));if(!v.length)return {ok:false,changed:total+changed,passes};for(let c=0;c<n;c++){const q=keepOnly(d[key(r,c,n)],new Set(v.map(x=>x[c])));if(q<0)return {ok:false,changed:total+changed,passes};changed+=q;}}
    for(let c=0;c<n;c++){const v=colP[c].filter(x=>x.every((b,r)=>d[key(r,c,n)].has(b)));if(!v.length)return {ok:false,changed:total+changed,passes};for(let r=0;r<n;r++){const q=keepOnly(d[key(r,c,n)],new Set(v.map(x=>x[r])));if(q<0)return {ok:false,changed:total+changed,passes};changed+=q;}}
    total+=changed;if(!changed)return {ok:true,changed:total,passes};
  }return {ok:true,changed:total,passes};};
  return {...genericDeduce(domains,prop),engineId:'sumplete'};
}
function shikakuCandidates(p){
  const rows=Number(p.rows||p.size),cols=Number(p.cols||p.size),clues=p.clues||[],out=[];
  for(const clue of clues){const list=[],area=Number(clue.area);for(let h=1;h<=area;h++)if(area%h===0){const w=area/h;if(h>rows||w>cols)continue;for(let r=Math.max(0,clue.r-h+1);r<=Math.min(clue.r,rows-h);r++)for(let c=Math.max(0,clue.c-w+1);c<=Math.min(clue.c,cols-w);c++){let bad=false;for(const q of clues)if(q!==clue&&q.r>=r&&q.r<r+h&&q.c>=c&&q.c<c+w){bad=true;break;}if(!bad){const cells=[];for(let rr=r;rr<r+h;rr++)for(let cc=c;cc<c+w;cc++)cells.push(key(rr,cc,cols));list.push({r,c,h,w,cells:new Set(cells)});}}}out.push(list);}
  return {rows,cols,clues,candidates:out};
}
function auditShikaku(p){
  const s=shikakuCandidates(p),domains=s.candidates.map(x=>new Set(x.map((_,i)=>i)));
  function prop(d){let total=0,passes=0;for(let spin=0;spin<100;spin++){passes++;let changed=0;
    // fixed rectangles remove overlapping candidates from every other clue.
    for(let i=0;i<d.length;i++)if(d[i].size===1){const ri=s.candidates[i][only(d[i])];for(let j=0;j<d.length;j++)if(j!==i)for(const cj of [...d[j]]){const rj=s.candidates[j][cj];if([...ri.cells].some(x=>rj.cells.has(x))){d[j].delete(cj);changed++;if(!d[j].size)return {ok:false,changed:total+changed,passes};}}}
    // Every board cell must be covered exactly once. A sole candidate covering a cell is forced.
    for(let cell=0;cell<s.rows*s.cols;cell++){const opts=[];for(let i=0;i<d.length;i++)for(const ci of d[i])if(s.candidates[i][ci].cells.has(cell))opts.push([i,ci]);if(!opts.length)return {ok:false,changed:total+changed,passes};if(opts.length===1){const [i,ci]=opts[0];const q=setOnly(d[i],ci);if(q<0)return {ok:false,changed:total+changed,passes};changed+=q;}}
    total+=changed;if(!changed)return {ok:true,changed:total,passes};
  }return {ok:true,changed:total,passes};}
  // one-level contradiction on rectangle choices
  let passes=0,indirectEliminations=0;for(let round=0;round<120;round++){const q=prop(domains);passes+=q.passes||1;if(!q.ok)return {solved:false,contradiction:true,passes,indirectEliminations,engineId:'shikaku'};if(domains.every(x=>x.size===1))return {solved:true,passes,indirectEliminations,engineId:'shikaku'};if(q.changed)continue;let elim=false;outer:for(let i=0;i<domains.length;i++)if(domains[i].size>1)for(const v of [...domains[i]]){const t=domains.map(x=>new Set(x));t[i].clear();t[i].add(v);if(!prop(t).ok){domains[i].delete(v);indirectEliminations++;elim=true;break outer;}}if(!elim)break;}return {solved:domains.every(x=>x.size===1),passes,indirectEliminations,engineId:'shikaku'};
}
function alphaColumns(p){
  const adds=p.addends||[],result=String(p.result||''),max=Math.max(result.length,...adds.map(x=>x.length)),cols=[];
  for(let k=0;k<max;k++){cols.push({add:adds.map(w=>w[w.length-1-k]).filter(Boolean),res:result[result.length-1-k]||null});}
  return cols;
}
function auditAlpha(p){
  const letters=[...new Set([...(p.addends||[]).join('').split(''),...String(p.result||'').split('')])],idx=new Map(letters.map((x,i)=>[x,i])),domains=letters.map(ch=>new Set(range(10).map(x=>x-1))),leading=new Set([...(p.addends||[]).map(w=>w[0]),String(p.result||'')[0]].filter(Boolean));
  for(let i=0;i<letters.length;i++)if(leading.has(letters[i]))domains[i].delete(0);
  for(const [ch,v] of Object.entries(p.givens||{})){const i=idx.get(ch);if(i!=null){domains[i].clear();domains[i].add(Number(v));}}
  const cols=alphaColumns(p),carry=Array.from({length:cols.length+1},(_,i)=>new Set(i===0||i===cols.length?[0]:range((p.addends||[]).length).map(x=>x-1)));
  function prop(d){let total=0,passes=0;for(let spin=0;spin<120;spin++){passes++;let changed=0;
    const q=allDiff(d,Array.from({length:d.length},(_,i)=>i));if(!q.ok)return {ok:false,changed:total+changed,passes};changed+=q.changed;
    for(let ci=0;ci<cols.length;ci++){const col=cols[ci],vars=[...new Set(col.add.concat(col.res?[col.res]:[]))],varIdx=vars.map(ch=>idx.get(ch)),supports=varIdx.map(()=>new Set()),cinSup=new Set(),coutSup=new Set(),assign=new Map(),used=new Set();let any=false;
      function rec(pos){if(pos===vars.length){for(const cin of carry[ci])for(const cout of carry[ci+1]){const sum=col.add.reduce((s,ch)=>s+assign.get(ch),0)+cin,res=col.res?assign.get(col.res):0;if(sum===res+10*cout){any=true;varIdx.forEach((vi,k)=>supports[k].add(assign.get(vars[k])));cinSup.add(cin);coutSup.add(cout);}}return;}
        const ch=vars[pos],vi=idx.get(ch);for(const v of d[vi]){if(used.has(v))continue;assign.set(ch,v);used.add(v);rec(pos+1);used.delete(v);assign.delete(ch);}}
      rec(0);if(!any)return {ok:false,changed:total+changed,passes};
      for(let k=0;k<varIdx.length;k++){const z=keepOnly(d[varIdx[k]],supports[k]);if(z<0)return {ok:false,changed:total+changed,passes};changed+=z;}
      let z=keepOnly(carry[ci],cinSup);if(z<0)return {ok:false,changed:total+changed,passes};changed+=z;z=keepOnly(carry[ci+1],coutSup);if(z<0)return {ok:false,changed:total+changed,passes};changed+=z;
    }
    total+=changed;if(!changed)return {ok:true,changed:total,passes};
  }return {ok:true,changed:total,passes};}
  const res=genericDeduce(domains,prop);return {...res,engineId:'alphametics'};
}
function sumGridAudit(p){
  const vals=range(9),domains=Array.from({length:9},()=>new Set(vals));for(const g of p.givens||[]){const i=Number(g.i??g.index??(Number(g.r)*3+Number(g.c))),v=Number(g.v??g.value);if(Number.isInteger(i)&&i>=0&&i<9&&v)domains[i]=new Set([v]);}
  const constraints=[];const W=[[0,1,3,4],[1,2,4,5],[3,4,6,7],[4,5,7,8]];(p.windowTotals||[]).forEach((t,i)=>constraints.push({cells:W[i],target:Number(t)}));if(p.engineId==='linkedsum')for(const g of p.groups||[])constraints.push({cells:(g.cells||[]).map(Number),target:Number(g.target)});
  const prop=d=>{let total=0,passes=0;for(let spin=0;spin<100;spin++){passes++;let changed=0;let q=allDiff(d,Array.from({length:9},(_,i)=>i));if(!q.ok)return {ok:false,changed:total+changed,passes};changed+=q.changed;for(const c of constraints){q=tupleSupport(d,c.cells,x=>x.reduce((a,b)=>a+b,0)===c.target,true,null);if(!q.ok)return {ok:false,changed:total+changed,passes};changed+=q.changed;}total+=changed;if(!changed)return {ok:true,changed:total,passes};}return {ok:true,changed:total,passes};};
  return {...genericDeduce(domains,prop),engineId:p.engineId};
}
function perimeterCandidates(p){
  const n=Number(p.size),clues=p.clues||[],blocked=new Set(clues.map(q=>Number(q.idx))),all=[];
  const neigh=i=>{const r=Math.floor(i/n),c=i%n,o=[];if(r)o.push(i-n);if(r<n-1)o.push(i+n);if(c)o.push(i-1);if(c<n-1)o.push(i+1);return o;};
  const per=s=>{let z=0;for(const i of s){const r=Math.floor(i/n),c=i%n;for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){const rr=r+dr,cc=c+dc;if(rr<0||rr>=n||cc<0||cc>=n||!s.has(key(rr,cc,n)))z++;}}return z;};
  for(const clue of clues){const start=Number(clue.idx),target=Number(clue.perimeter),out=[],seen=new Set(),maxArea=Math.min(n*n-blocked.size+1,Math.max(1,Math.floor(target*target/16)+1));function rec(s){const k=[...s].sort((a,b)=>a-b).join(',');if(seen.has(k)||out.length>=3500)return;seen.add(k);if(per(s)===target)out.push(new Set(s));if(s.size>=maxArea)return;const fr=new Set();for(const cell of s)for(const q of neigh(cell))if(!s.has(q)&&(!blocked.has(q)||q===start))fr.add(q);for(const q of fr){const t=new Set(s);t.add(q);rec(t);}}rec(new Set([start]));all.push(out);}
  return {n,all};
}
function exactCoverAudit(p,kind){
  const x=perimeterCandidates(p),domains=x.all.map(a=>new Set(a.map((_,i)=>i)));
  function prop(d){let total=0,passes=0;for(let spin=0;spin<100;spin++){passes++;let changed=0;
    for(let i=0;i<d.length;i++)if(d[i].size===1){const a=x.all[i][only(d[i])];for(let j=0;j<d.length;j++)if(j!==i)for(const cj of [...d[j]])if([...a].some(z=>x.all[j][cj].has(z))){d[j].delete(cj);changed++;if(!d[j].size)return {ok:false,changed:total+changed,passes};}}
    for(let cell=0;cell<x.n*x.n;cell++){const opts=[];for(let i=0;i<d.length;i++)for(const ci of d[i])if(x.all[i][ci].has(cell))opts.push([i,ci]);if(!opts.length)return {ok:false,changed:total+changed,passes};if(opts.length===1){const [i,ci]=opts[0],q=setOnly(d[i],ci);if(q<0)return {ok:false,changed:total+changed,passes};changed+=q;}}
    total+=changed;if(!changed)return {ok:true,changed:total,passes};
  }return {ok:true,changed:total,passes};}
  let passes=0,indirectEliminations=0;for(let round=0;round<120;round++){const q=prop(domains);passes+=q.passes||1;if(!q.ok)return {solved:false,contradiction:true,passes,indirectEliminations,engineId:kind};if(domains.every(s=>s.size===1))return {solved:true,passes,indirectEliminations,engineId:kind};if(q.changed)continue;let e=false;outer:for(let i=0;i<domains.length;i++)if(domains[i].size>1)for(const v of [...domains[i]]){const t=domains.map(s=>new Set(s));t[i]=new Set([v]);if(!prop(t).ok){domains[i].delete(v);indirectEliminations++;e=true;break outer;}}if(!e)break;}return {solved:domains.every(s=>s.size===1),passes,indirectEliminations,engineId:kind};
}
function auditExisting(p){
  if(p.engineId==='takuzu'&&N.TAKUZU?.solveByLogic){const q=N.TAKUZU.solveByLogic(p.displayGrid,p.solutionGrid);return {solved:!!q.solved,passes:q.passes||0,indirectEliminations:0,engineId:p.engineId};}
  if(p.engineId==='mathsmines'&&N.V140?.MINES?.logic){const q=N.V140.MINES.logic(p.size,p.clues,p.gemCount,new Set(p.solutionGems));return {solved:!!q.solved,passes:q.passes||0,indirectEliminations:0,engineId:p.engineId};}
  return null;
}
const AUDIT={
  sudoku:auditSudoku,futoshiki:auditFutoshiki,arithmeticcages:auditArithmeticCages,kakuro:auditKakuro,nonogram:auditNonogram,
  numberpath:p=>adjacencyPathAudit(p,false),diagonalpath:p=>adjacencyPathAudit(p,true),numbertowers:auditTowers,killersudoku:auditKiller,
  hashi:auditHashi,sumplete:auditSumplete,shikaku:auditShikaku,alphametics:auditAlpha,cornersum:sumGridAudit,linkedsum:sumGridAudit,
  perimeterregions:p=>exactCoverAudit(p,'perimeterregions')
};
const IDS=new Set([...Object.keys(AUDIT),'takuzu','mathsmines','colourlogic']);
function audit(p){
  if(!p||p.error)return {solved:false,error:p?.error||'missing puzzle',engineId:p?.engineId};
  const old=auditExisting(p);if(old)return old;
  if(p.engineId==='colourlogic'&&global.TT99ArithmeticGames?.COLOURLOGIC_DEDUCTION?.audit)return global.TT99ArithmeticGames.COLOURLOGIC_DEDUCTION.audit(p);
  const fn=AUDIT[p.engineId];if(!fn)return {solved:true,notApplicable:true,engineId:p.engineId};
  try{return fn(p);}catch(e){return {solved:false,error:e?.message||String(e),engineId:p.engineId};}
}
function addGridGiven(p,r,c,v){
  p.displayGrid[r][c]=v;
  if(p.engineId==='sudoku'){
    const n=Number(p.size);p.givenSet=[];p.missingSet=[];
    for(let rr=0;rr<n;rr++)for(let cc=0;cc<n;cc++)(Number(p.displayGrid[rr][cc]||0)?p.givenSet:p.missingSet).push(rr+':'+cc);
    return p;
  }
  p.givens=p.givens||[];if(!p.givens.some(g=>Number(g.r)===r&&Number(g.c)===c))p.givens.push({r,c,v});return p;
}
function strengthenByGivens(p,maxAdds=20){
  if(!p.solutionGrid||!p.displayGrid)return p;const n=Number(p.size),order=[];
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!Number(p.displayGrid[r][c]||0))order.push([r,c]);
  for(let i=0;i<order.length&&i<maxAdds;i++){const [r,c]=order[i];addGridGiven(p,r,c,p.solutionGrid[r][c]);const q=audit(p);if(q.solved){p.deductionStats={...q,extraClues:i+1};return p;}}
  return p;
}
function strengthenAlpha(p){
  const letters=Object.keys(p.solution||{}).sort(),givens=p.givens||(p.givens={});let added=0;for(const ch of letters){if(givens[ch]!=null)continue;givens[ch]=p.solution[ch];added++;const q=audit(p);if(q.solved){p.deductionStats={...q,extraClues:added};return p;}}return p;
}
function towerFullClues(p){
  const sol=p.solutionGrid,n=Number(p.size);if(!sol)return p;const full={top:[],bottom:[],left:[],right:[]};for(let r=0;r<n;r++){full.left[r]=visible(sol[r]);full.right[r]=visible(sol[r].slice().reverse());}for(let c=0;c<n;c++){const col=sol.map(row=>row[c]);full.top[c]=visible(col);full.bottom[c]=visible(col.slice().reverse());}
  const slots=[];for(const side of ['top','bottom','left','right'])for(let i=0;i<n;i++)if(!p.clues[side][i])slots.push([side,i]);for(let k=0;k<slots.length;k++){const [s,i]=slots[k];p.clues[s][i]=full[s][i];const q=audit(p);if(q.solved){p.deductionStats={...q,extraClues:k+1};return p;}}return p;
}
function strengthenPath(p,maxAdds=20){
  const n=Number(p.size),present=new Set((p.givens||[]).map(g=>Number(g.v??g.value))),pos=[];for(let r=0;r<n;r++)for(let c=0;c<n;c++)pos[Number(p.solutionGrid[r][c])]=[r,c];
  for(let v=1,added=0;v<=n*n&&added<maxAdds;v++){if(present.has(v))continue;const [r,c]=pos[v];p.givens.push({r,c,v,value:v});p.displayGrid[r][c]=v;present.add(v);added++;const q=audit(p);if(q.solved){p.deductionStats={...q,extraClues:added};return p;}}return p;
}
function strengthenSumGrid(p){
  const sol=Array.isArray(p.solution)?p.solution:(p.solutionGrid||[]).flat(),have=new Set((p.givens||[]).map(g=>Number(g.i??g.index??(Number(g.r)*3+Number(g.c)))));p.givens=p.givens||[];
  for(let i=0,added=0;i<9;i++)if(!have.has(i)){p.givens.push({index:i,r:Math.floor(i/3),c:i%3,v:Number(sol[i])});added++;if(p.displayGrid?.[Math.floor(i/3)])p.displayGrid[Math.floor(i/3)][i%3]=Number(sol[i]);const q=audit(p);if(q.solved){p.deductionStats={...q,extraClues:added};return p;}}return p;
}
const BASE_N_GENERATE=N.generate.bind(N),BASE_N_VALIDATE=N.validate.bind(N);
const RETRY=new Set(['arithmeticcages','nonogram','hashi','sumplete','shikaku','perimeterregions']);
function ensureDeduction(id,settings,seed){
  let p=BASE_N_GENERATE(id,settings,seed);if(!p||p.error||!IDS.has(id))return p;let q=audit(p);if(q.solved){p.deductionStats=q;return p;}
  if(['futoshiki','kakuro','killersudoku'].includes(id))p=strengthenByGivens(p,id==='killersudoku'?18:14);
  else if(id==='alphametics')p=strengthenAlpha(p);
  else if(['numberpath','diagonalpath'].includes(id))p=strengthenPath(p,Math.max(8,Number(p.size)||5));
  else if(id==='numbertowers')p=towerFullClues(p);
  else if(['cornersum','linkedsum'].includes(id))p=strengthenSumGrid(p);
  q=audit(p);if(q.solved){p.deductionStats=p.deductionStats||q;return p;}
  if(id==='numbertowers'){
    for(let attempt=1;attempt<=24;attempt++){
      let cand=BASE_N_GENERATE(id,settings,seed+':deduction:'+attempt);if(!cand||cand.error)continue;
      let a=audit(cand);if(!a.solved){cand=towerFullClues(cand);a=audit(cand);}
      if(a.solved){cand.seed=seed;cand.deductionStats=cand.deductionStats||a;return cand;}
    }
  }
  if(RETRY.has(id))for(let attempt=1;attempt<=18;attempt++){const cand=BASE_N_GENERATE(id,settings,seed+':deduction:'+attempt);if(!cand||cand.error)continue;const a=audit(cand);if(a.solved){cand.seed=seed;cand.deductionStats=a;return cand;}}
  return {...p,error:'A deduction-solvable '+(p.title||id)+' puzzle could not be built. Generate another version.',deductionStats:q};
}
N.generate=function(id,settings,seed){return IDS.has(id)&&id!=='colourlogic'&&id!=='sudoku'?ensureDeduction(id,settings,seed):BASE_N_GENERATE(id,settings,seed);};
N.validate=function(p){const base=BASE_N_VALIDATE(p);if(!base?.ok||!p||!IDS.has(p.engineId)||p.engineId==='colourlogic'||p.engineId==='sudoku')return base;const q=audit(p);return q.solved?{...base,deductionSolvable:true,deductionPasses:q.passes||0,indirectEliminations:q.indirectEliminations||0}:{ok:false,error:(q.error||p.engineId+' requires an arbitrary branch; deduction audit stalled')};};

// Sudoku lives in games-engine rather than TT99NumberLogicGames, so wrap both
// public Sudoku entry points after games-engine has been created.
const BASE_G_SUDOKU=G.generateSudoku.bind(G),BASE_G_ACTIVITY=G.generateActivity.bind(G),BASE_G_PACK=G.generatePack.bind(G);
function ensureSudoku(settings,seed){
  let p=BASE_G_SUDOKU(settings,seed),q=auditSudoku(p);if(q.solved){p.deductionStats=q;return p;}
  p=strengthenByGivens(p,Math.max(10,Number(p.size)||6));q=auditSudoku(p);p.deductionStats=q;
  return q.solved?p:{...p,error:'A deduction-solvable '+(p.title||'Sudoku')+' puzzle could not be built. Generate another version.'};
}
G.generateSudoku=ensureSudoku;
G.generateMiniSudoku=ensureSudoku;
G.generateActivity=function(id,settings,seed,customVocabulary){
  if(id==='sudoku')return ensureSudoku(settings,seed);
  return BASE_G_ACTIVITY(id,settings,seed,customVocabulary);
};
G.generatePack=function(settings,seed,customVocabulary){
  const pack=BASE_G_PACK(settings,seed,customVocabulary);
  for(const sheet of pack?.sheets||[])for(let i=0;i<(sheet.activities||[]).length;i++){
    const p=sheet.activities[i];if(p?.engineId!=='sudoku'||p.error)continue;
    let q=auditSudoku(p);if(!q.solved)p=strengthenByGivens(p,Math.max(10,Number(p.size)||6)),q=auditSudoku(p);
    p.deductionStats=q;if(!q.solved)p.error='A deduction-solvable '+(p.title||'Sudoku')+' puzzle could not be built. Generate another version.';
    sheet.activities[i]=p;
  }
  return pack;
};
G.DEDUCTION={VERSION,IDS:[...IDS],audit,solvers:AUDIT,ensureSudoku,policy:'propagation + all-different support + one-level contradiction elimination; no recursive guessing'};
N.DEDUCTION=G.DEDUCTION;
N.__deductionGateV210=true;
if(typeof module!=='undefined'&&module.exports)module.exports=G.DEDUCTION;
})(typeof globalThis!=='undefined'?globalThis:this);

;
