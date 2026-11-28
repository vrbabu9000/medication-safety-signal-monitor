import zipfile, io, json, sys, collections, time
root = sys.argv[1]; drug = 'TAPENTADOL'
t=time.time()
out = {}
for q in ('2026q1','2026q2'):
    z = zipfile.ZipFile(f'{root}/prototypes/data/_faers_bulk/faers_ascii_{q}.zip')
    name = [n for n in z.namelist() if n.upper().split('/')[-1].startswith('DRUG') and n.upper().endswith('.TXT')][0]
    ps=set(); allc=set()
    with z.open(name) as f:
        hdr = f.readline().decode('latin-1').strip().split('$')
        iP=hdr.index('primaryid'); iR=hdr.index('role_cod'); iN=hdr.index('drugname'); iA=hdr.index('prod_ai')
        for line in f:
            c=line.decode('latin-1').split('$')
            if len(c)<=iA: continue
            if drug in c[iN].upper() or drug in c[iA].upper():
                allc.add(c[iP])
                if c[iR]=='PS': ps.add(c[iP])
    out[q]={'any_role_reports':len(allc),'primary_suspect_reports':len(ps)}
z = zipfile.ZipFile(f'{root}/prototypes/data/_recalls/dl/drug-enforcement-0001-of-0001.json.zip')
d = json.load(z.open(z.namelist()[0]))['results']
rec=[r for r in d if drug.lower() in (r.get('product_description','')+' '+json.dumps(r.get('openfda',{}))).lower()]
out['recalls_all_years']=len(rec)
out['recalls_by_class']=dict(collections.Counter(r.get('classification') for r in rec))
out['recalls_open']=sum(1 for r in rec if r.get('status')!='Terminated')
out['recalls_latest']=sorted(r.get('report_date','') for r in rec)[-3:]
out['seconds']=round(time.time()-t,1)
print(json.dumps(out,indent=1))
