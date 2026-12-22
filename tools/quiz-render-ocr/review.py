import concurrent.futures as futures
import csv, hashlib, html, io, json, os, re, subprocess, sys
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageFont

root=Path('prior-render-artifact')
out=Path('quiz-render-ocr-results')
out.mkdir(exist_ok=True)
manifest=json.loads((root/'manifest.json').read_text())
renderer=json.loads((root/'results.json').read_text())
sources={s['id']:s for s in manifest['sources']}
items=renderer['results']
if len(items)!=203 or sum(1 for r in items if not r.get('probe'))!=162:
    raise ValueError(f'Unexpected prior artifact counts: {len(items)}')
if manifest['ref']!='accb1f3469ae70f8c8c0f3f4460472fdfecf7ee3':
    raise ValueError('Unexpected source commit')
os.environ['OMP_THREAD_LIMIT']='1'
def norm(text):
    return re.sub(r'\s+',' ',str(text or '').lower().replace('_',' ').replace('\u00a0',' ').replace('▾',' ').replace('▼',' ')).strip()
def token(pattern):
    return r'\b'+re.escape(norm(pattern)).replace(r'\ ',r'\s+')+r'\b'
def render_image(p):
    im=Image.open(p).convert('RGBA')
    white=Image.new('RGBA',im.size,'white'); white.alpha_composite(im)
    return white.convert('RGB')
def ocr(im,psm):
    # 2x raster scale for small text, capped for high-dimensional diagrams.
    scale=max(1,min(2,3000/max(im.size))); size=(round(im.width*scale),round(im.height*scale))
    if scale>1:im=im.resize(size,Image.Resampling.LANCZOS)
    buf=io.BytesIO();im.save(buf,format='PNG')
    cmd=['tesseract','stdin','stdout','--dpi','300','-l','eng','--psm',str(psm),'tsv']
    r=subprocess.run(cmd,input=buf.getvalue(),capture_output=True,timeout=45)
    if r.returncode:raise RuntimeError(r.stderr.decode(errors='replace')[:300])
    groups={}; words=[]
    for x in csv.DictReader(io.StringIO(r.stdout.decode(errors='replace')),delimiter='\t'):
        word=x.get('text','').strip()
        if not word:continue
        try:c=float(x['conf'])
        except:c=-1
        key=(x['block_num'],x['par_num'],x['line_num'])
        groups.setdefault(key,[]).append(word)
        words.append({'text':word,'confidence':c,'box':[int(x[k]) for k in ['left','top','width','height']]})
    return {'psm':psm,'lines':[' '.join(v) for v in groups.values()],'words':words}
def count(txt,pattern):
    return len(re.findall(pattern,txt,re.I))
def expected_ops(source,result):
    nodes=result.get('expected',{}).get('nodes',[])
    byvar={}
    for n in nodes:
        byvar.setdefault(n['variable'],[]).append(n)
    expected=[]
    for name,ns in byvar.items():
        sets=[n for n in ns if n['kind']=='set']
        # Ignore a duplicate JS default declaration that an explicit identical
        # assignment represents. In a paired program, a startup-only default
        # declaration with no equivalent pseudocode statement may be scaffolding.
        pcounts=[count(norm(o['pseudo']),r'\bset\s+'+token(name)+r'\s+to\b') for o in source['occurrences'] if o['field']=='program' and o.get('pseudo')]
        keep=[]
        for i,n in enumerate(sets):
            if n.get('declaration') and n.get('literal') in ['0','false']:
                nxt=sets[i+1] if i+1<len(sets) else None
                if nxt and not nxt.get('declaration') and nxt['value']==n['value'] and nxt['scope']==n['scope'] and (n['scope']=='startup' or nxt['line']==n['line']+1):
                    continue
                if n['scope']=='startup' and pcounts and max(pcounts)<len(sets) and any(not x.get('declaration') and x['value']==n['value'] for x in sets):
                    continue
            keep.append(n)
        changes=[n for n in ns if n['kind']=='change']
        for kind,vals in [('set',keep),('change',changes)]:
            if vals:
                expected.append({'kind':kind,'name':name,'count':len(vals),'details':vals,'re':r'\b'+kind+r'\s+'+token(name)})
        for n in keep:
            lit=n.get('literal')
            if lit is None and re.fullmatch(r'-?\d+(?:\.\d+)?|true|false',n.get('value','')):
                lit=n['value']
            if lit in ('0','false'):
                expected.append({'kind':'default','name':name,'count':1,'scope':n['scope'],'line':n['line'],'value':lit,'re':r'\bset\s+'+token(name)+r'\s+(?:to\s+)?'+token(lit)})
    code=source['code']
    for api,label in [('basic.showNumber','show number'),('basic.showString','show string'),('basic.showIcon','show icon'),('basic.clearScreen','clear screen'),('basic.pause','pause'),('led.plot','plot'),('led.unplot','unplot'),('radio.sendNumber','radio send number'),('radio.setGroup','radio set group'),('input.onButtonPressed','on button'),('input.onGesture','on shake'),('basic.forever','forever')]:
        n=len(re.findall(re.escape(api)+r'\s*\(',code))
        if n:expected.append({'kind':'api-label','name':label,'count':n,'re':token(label)})
    if re.search(r'\bwhile\s*\(',code):
        expected.append({'kind':'loop','name':'while','count':len(re.findall(r'\bwhile\s*\(',code)),'re':token('while')})
    return expected
def work(r):
    s=sources[r['id']]
    if r['status']!='rendered' or not r.get('image'):return {'id':r['id'],'probe':r.get('probe',False),'occurrences':r['occurrences'],'status':'missing-image','unresolved':[{'kind':'missing-image'}]}
    im=render_image(root/r['image'])
    try:
        a=ocr(im,6); b=ocr(im,11)
        modes=[a,b];flat=[norm(' '.join(x['lines'])) for x in modes]
        exp=expected_ops(s,r)
        unresolved=[];matched=[]
        for e in exp:
            counts=[count(x,e['re']) for x in flat]
            rec={k:v for k,v in e.items() if k!='re'};rec['observed']=max(counts)
            if max(counts)<e['count']:unresolved.append(rec)
            else:matched.append(rec)
        # OCR can miss shapes or individual labels; report evidence, not an automatic proof.
        status='critical-labels-matched' if not unresolved and exp else 'critical-labels-unresolved'
        if not exp:unresolved=[{'kind':'visual-only','name':'no text-based critical-operation checks'}]
        return {'id':r['id'],'probe':r.get('probe',False),'reason':r.get('reason'),'occurrences':r['occurrences'],'image':r['image'],'sha256':hashlib.sha256((root/r['image']).read_bytes()).hexdigest(),'width':im.width,'height':im.height,'status':status,'matched':matched,'unresolved':unresolved,'ocr':modes}
    except Exception as exc:return {'id':r['id'],'probe':r.get('probe',False),'occurrences':r['occurrences'],'image':r['image'],'status':'ocr-failed','unresolved':[{'kind':'ocr-failed','message':str(exc)}]}
with futures.ThreadPoolExecutor(max_workers=4) as ex:
    rows=list(ex.map(work,items))
byid={r['id']:r for r in rows}
current=[r for r in rows if not r['probe']]
probes=[r for r in rows if r['probe']]
def counts(seq):
    return {key:sum(r['status']==key for r in seq) for key in sorted(set(r['status'] for r in seq))}
summary={'ref':manifest['ref'],'currentUnique':len(current),'currentOccurrences':sum(len(x['occurrences']) for x in current),'currentStatus':counts(current),'probeStatus':counts(probes),'warning':'OCR evidence only. Absence of detected missing labels is not semantic verification; inspect actual PNGs.'}
(out/'ocr-results.json').write_text(json.dumps({'summary':summary,'rows':rows},indent=2))
(out/'summary.json').write_text(json.dumps(summary,indent=2))
# Compact searchable lines available even if artifact access is unavailable.
for r in rows:
    labels=[' '.join(m['lines']) for m in r.get('ocr',[])]
    unresolved=[{'kind':x.get('kind'),'name':x.get('name',x.get('variable')),'expected':x.get('count'),'observed':x.get('observed'),'value':x.get('value'),'scope':x.get('scope')} for x in r.get('unresolved',[])]
    print('OCR_RECORD '+json.dumps({'id':r['id'],'probe':r['probe'],'occurrences':[o['id']+':'+o['field'] for o in r['occurrences']],'status':r['status'],'text':labels,'unresolved':unresolved},ensure_ascii=False))
print('OCR_SUMMARY '+json.dumps(summary))
# Group actual images in review sheets with source IDs. Prior artifact retains full PNGs.
font=ImageFont.load_default(size=18)
def sheets(rs,prefix):
    for start in range(0,len(rs),4):
        subset=rs[start:start+4]
        cards=[]
        for r in subset:
            if not r.get('image'):continue
            im=render_image(root/r['image'])
            scale=min(1,1200/im.width,1100/im.height)
            if scale<1: im=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS)
            label=r['id']+' · '+', '.join(o['id']+':'+o['field'] for o in r['occurrences'])
            cards.append((label,im))
        if not cards:continue
        canvas=Image.new('RGB',(1240,sum(im.height+64 for _,im in cards)+20),'white');draw=ImageDraw.Draw(canvas);y=12
        for label,im in cards:
            draw.text((15,y),label[:135],fill='black',font=font);y+=36
            canvas.paste(im,(15,y));y+=im.height+20
            draw.line((0,y,1239,y),fill='#aaa',width=1);y+=8
        canvas.save(out/(prefix+'-'+str(start//4+1).zfill(2)+'.jpg'),quality=90)
sheets(current,'current');sheets(probes,'probes')
# Specifically compare old/fixed q110, q38, and options in question 25.
control=[r for r in rows if any(o['id'] in ['cs-q110','cs-q38','cs-q25'] for o in r['occurrences'])]
sheets(control,'controls')
(out/'controls.json').write_text(json.dumps(control,indent=2))
# Build a concise cross-comparison of candidates and their baseline OCR.
def field(o):
    return o['field'].split('option:')[-1] if 'option:' in o['field'] else 'program'
def key(o):return o['id'],field(o)
base={key(o):r for r in current for o in r['occurrences']}
pairs=[]
for probe in probes:
    for o in probe['occurrences']:
        old=base.get(key(o))
        if not old:continue
        pairs.append({'question':o['id'],'field':o['field'],'baseline':old['id'],'candidate':probe['id'],'baselineText':[x['lines'] for x in old.get('ocr',[])],'candidateText':[x['lines'] for x in probe.get('ocr',[])],'baselineUnresolved':old.get('unresolved'),'candidateUnresolved':probe.get('unresolved')})
(out/'comparison.json').write_text(json.dumps(pairs,indent=2))
for p in pairs:print('OCR_COMPARISON '+json.dumps(p,ensure_ascii=False))
