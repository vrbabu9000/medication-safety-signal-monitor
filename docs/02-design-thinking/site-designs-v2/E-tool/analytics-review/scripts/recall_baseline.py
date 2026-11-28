"""Multi-year recall baseline for the 13 formulary ingredients (proposal analysis, not a pipeline).
Usage: python3 -I recall_baseline.py <drug-enforcement json> <local_run/out dir>
Match rule = the pipeline's search: ingredient name in product_description or openfda.generic_name (case-insensitive)."""
import json, sys, re, collections, statistics, datetime as dt

DRUGS = ['fentanyl','morphine','oxycodone','hydrocodone','hydromorphone','methadone','tramadol','buprenorphine',
         'semaglutide','liraglutide','dulaglutide','tirzepatide','exenatide']
GLP1 = set(DRUGS[8:])
FILE_DATE = dt.date(2026, 10, 14)   # meta.last_updated of the download

def D(s):
    if not s: return None
    s = s.replace('-', '')
    return dt.date(int(s[:4]), int(s[4:6]), int(s[6:8]))

def pct(a, p):
    a = sorted(a);
    if not a: return None
    k = (len(a) - 1) * p; f = int(k); c = min(f + 1, len(a) - 1)
    return round(a[f] + (a[c] - a[f]) * (k - f), 1)

REASONS = [  # first match wins, order matters
    ('Label mix-up / mislabel', r'label mix|mislabel|labeling:|label error|incorrect.*label|wrong.*label|missing label|illegible'),
    ('Sterility / contamination', r'sterility|steril|microbial|contamin|bacteri|fung|mold|endotoxin|pyrogen'),
    ('Particulate / foreign matter', r'particulate|foreign|glass|fiber'),
    ('Subpotent / superpotent', r'subpotent|superpotent|potency|out of specification|oos|assay|impurit|degrad'),
    ('Defective container / delivery', r'defective|container|seal|leak|crack|delivery system|packag'),
    ('CGMP deviation', r'cgmp|good manufacturing|gmp'),
    ('Unapproved / marketed w/o approval', r'unapproved|without an approved|marketed without|new drug|nda|anda'),
    ('Dissolution / stability', r'dissolution|stability'),
]
def reason_cat(t):
    t = (t or '').lower()
    for n, rx in REASONS:
        if re.search(rx, t): return n
    return 'Other'

def drugs_of(r):
    txt = (r.get('product_description') or '').lower() + ' ' + ' '.join(r.get('openfda', {}).get('generic_name', [])).lower()
    return [d for d in DRUGS if d in txt]

raw = json.load(open(sys.argv[1]))['results']
recs = []
for r in raw:
    ds = drugs_of(r)
    if not ds: continue
    recs.append(dict(id=r['recall_number'], ev=r.get('event_id'), drugs=ds, cls=r.get('classification'), status=r.get('status'),
                     firm=r.get('recalling_firm'), init=D(r.get('recall_initiation_date')), ccd=D(r.get('center_classification_date')),
                     rep=D(r.get('report_date')), term=D(r.get('termination_date')), reason=reason_cat(r.get('reason_for_recall')),
                     glp=any(d in GLP1 for d in ds), opi=any(d not in GLP1 for d in ds)))
print('matched recall numbers (all years):', len(recs), '| statuses', collections.Counter(x['status'] for x in recs))

# --- months 2019-01 .. 2026-09 (last full month before file date)
months = [f'{y}-{m:02d}' for y in range(2019, 2027) for m in range(1, 13) if f'{y}-{m:02d}' <= '2026-09']
win = [x for x in recs if x['rep'] and '2019-01' <= x['rep'].strftime('%Y-%m') <= '2026-09']
print('in window 2019-01..2026-09:', len(win), 'recall numbers,', len({x['ev'] for x in win}), 'events')

def monthly(rows, key='id'):
    c = collections.defaultdict(set)
    for x in rows: c[x['rep'].strftime('%Y-%m')].add(x[key])
    return [len(c[m]) for m in months]

def summ(name, v):
    z = sum(1 for a in v if a == 0)
    print(f'{name:34s} n_months={len(v)} total={sum(v)} mean={statistics.mean(v):.1f} median={pct(v,.5)} p75={pct(v,.75)} p90={pct(v,.9)} max={max(v)} zero_months={z} ({z/len(v):.0%})')

print('\n== Monthly recalls (by report_date month)')
summ('All 13 - recall numbers', monthly(win))
summ('All 13 - recall events', monthly(win, 'ev'))
summ('Opioids - recall numbers', monthly([x for x in win if x['opi']]))
summ('Opioids - events', monthly([x for x in win if x['opi']], 'ev'))
summ('GLP-1 - recall numbers', monthly([x for x in win if x['glp']]))
summ('GLP-1 - events', monthly([x for x in win if x['glp']], 'ev'))
for c in ['Class I', 'Class II', 'Class III']:
    summ(f'{c} - recall numbers', monthly([x for x in win if x['cls'] == c]))
# recent 24 months only (baseline that reflects GLP-1 compounding era)
m24 = months[-24:]
def monthly24(rows, key='id'):
    c = collections.defaultdict(set)
    for x in rows: c[x['rep'].strftime('%Y-%m')].add(x[key])
    return [len(c[m]) for m in m24]
print('\n== Last 24 months (2024-10..2026-09)')
for nm, rows in [('All 13', win), ('Opioids', [x for x in win if x['opi']]), ('GLP-1', [x for x in win if x['glp']])]:
    v = monthly24(rows); e = monthly24(rows, 'ev')
    print(f'{nm:10s} numbers median={pct(v,.5)} p90={pct(v,.9)} max={max(v)} | events median={pct(e,.5)} p90={pct(e,.9)} max={max(e)}')

print('\n== Per year (recall numbers / events), all 13 | opioid | GLP-1')
for y in range(2019, 2027):
    ry = [x for x in win if x['rep'].year == y]
    print(y, len(ry), len({x['ev'] for x in ry}), '|', sum(x['opi'] for x in ry), '|', sum(x['glp'] for x in ry), '| ClassI', sum(x['cls']=='Class I' for x in ry))

print('\n== Per drug per year (recall numbers)')
print('drug'.ljust(14), ' '.join(str(y) for y in range(2019, 2027)), ' total  months_with_any/93')
for d in DRUGS:
    row = [sum(1 for x in win if d in x['drugs'] and x['rep'].year == y) for y in range(2019, 2027)]
    mw = len({x['rep'].strftime('%Y-%m') for x in win if d in x['drugs']})
    print(d.ljust(14), ' '.join(f'{v:4d}' for v in row), f'{sum(row):6d}', mw)

print('\n== Top months (all 13, numbers / events)')
v = monthly(win); e = monthly(win, 'ev')
for m, a, b in sorted(zip(months, v, e), key=lambda t: -t[1])[:6]:
    top = collections.Counter(x['firm'] for x in win if x['rep'].strftime('%Y-%m') == m).most_common(1)
    print(m, a, b, top)

print('\n== Time to classification (center_classification_date - recall_initiation_date), days, 2019+')
for c in ['Class I', 'Class II', 'Class III', None]:
    t = [(x['ccd'] - x['init']).days for x in win if x['ccd'] and x['init'] and (c is None or x['cls'] == c)]
    t_ev = {}
    print(c or 'All', 'n', len(t), 'median', pct(t, .5), 'p90', pct(t, .9))
t = [(x['rep'] - x['ccd']).days for x in win if x['ccd'] and x['rep']]
print('classification -> report_date: median', pct(t, .5), 'p90', pct(t, .9))
t = [(x['rep'] - x['init']).days for x in win if x['init'] and x['rep']]
print('initiation -> report_date: median', pct(t, .5), 'p90', pct(t, .9))

print('\n== Time open (termination_date - recall_initiation_date), days, report 2019+')
for c in ['Class I', 'Class II', 'Class III', None]:
    t = [(x['term'] - x['init']).days for x in win if x['term'] and x['init'] and (c is None or x['cls'] == c)]
    print(c or 'All', 'terminated n', len(t), 'median', pct(t, .5), 'p90', pct(t, .9))
og = [x for x in recs if x['status'] == 'Ongoing']
ages = [(FILE_DATE - x['init']).days for x in og if x['init']]
print('Ongoing now (all years):', len(og), 'age median d', pct(ages, .5), 'p90', pct(ages, .9), '>2y', sum(a > 730 for a in ages))
print('Completed without termination_date:', sum(1 for x in recs if x['status'] == 'Completed' and not x['term']), 'of', sum(1 for x in recs if x['status']=='Completed'))
print('Terminated without termination_date:', sum(1 for x in recs if x['status'] == 'Terminated' and not x['term']))
print('report_date < initiation:', sum(1 for x in recs if x['rep'] and x['init'] and x['rep'] < x['init']))
print('missing center_classification_date:', sum(1 for x in recs if not x['ccd']))

print('\n== Open on month end (report<=D and (no term or term>D)); Completed w/o term treated as open (upper bound)')
ends = []
for m in months[::6] + ['2026-09']:
    y, mo = int(m[:4]), int(m[5:]); e = (dt.date(y + (mo == 12), mo % 12 + 1, 1) - dt.timedelta(days=1))
    o = [x for x in recs if x['rep'] and x['rep'] <= e and (not x['term'] or x['term'] > e) and not (x['status'] == 'Completed' and not x['term'] and False)]
    o2 = [x for x in o if not (x['status'] == 'Completed' and not x['term'])]
    print(m, 'open', len(o), '(excl. Completed-no-date', len(o2), ') ClassI', sum(x['cls'] == 'Class I' for x in o2), 'GLP1', sum(x['glp'] for x in o2))

print('\n== Top firms 2019+ (recall numbers, events)')
fc = collections.Counter(x['firm'] for x in win); fe = collections.defaultdict(set)
for x in win: fe[x['firm']].add(x['ev'])
for f, n in fc.most_common(10): print(f'{n:4d} {len(fe[f]):3d}  {f}')
print('share of top-5 firms:', round(sum(n for _, n in fc.most_common(5)) / len(win) * 100), '%')

print('\n== Reason categories 2019+ (recall numbers) all | opioid | GLP-1 | Class I')
rc = collections.Counter(x['reason'] for x in win)
for k, n in rc.most_common():
    print(f'{k:36s} {n:4d} {sum(1 for x in win if x["reason"]==k and x["opi"]):4d} {sum(1 for x in win if x["reason"]==k and x["glp"]):4d} {sum(1 for x in win if x["reason"]==k and x["cls"]=="Class I"):4d}')

# --- compare with pipeline output
out = sys.argv[2]
P = [json.loads(l) for l in open(out + '/ontology_recall_recalls.jsonl')]
pid = {p['recall_number'] for p in P}; fid = {x['id'] for x in recs}
print('\n== vs pipeline (API pull 5 Nov): pipeline', len(pid), 'file', len(fid), 'both', len(pid & fid), 'pipeline-only', len(pid - fid), 'file-only', len(fid - pid))
print('pipeline ongoing', sum(p['status']=='Ongoing' for p in P), '| file ongoing', len(og))
print('file Ongoing all drugs (whole file):', sum(1 for r in raw if r.get('status') == 'Ongoing'))

# --- labels
print('\n== Labels: latest version effective date per setid (one row per setid; history not kept)')
ev = [json.loads(l) for l in open(out + '/ontology_change_events.jsonl')]
lab = [e for e in ev if e['entity_type'] == 'label']
print('label events', len(lab), 'distinct setid', len({e['entity_key'] for e in lab}))
TODAY = dt.date(2026, 11, 5)  # build date of events
print('drug'.ljust(14), 'setids  latest<=12m  share  implied_updates/yr/label  2024 2025 2026')
import math
tot = [0, 0]
for d in DRUGS:
    L = [e for e in lab if e['ingredient_name'] == d and e['event_date']]
    n = len({e['entity_key'] for e in L})
    r12 = len({e['entity_key'] for e in L if (TODAY - D(e['event_date'])).days <= 365})
    tot[0] += n; tot[1] += r12
    lam = -math.log(1 - r12 / n) if n and r12 < n else float('nan')
    yrs = [len({e['entity_key'] for e in L if e['event_date'][:4] == str(y)}) for y in (2024, 2025, 2026)]
    print(d.ljust(14), f'{n:6d} {r12:10d} {r12/max(n,1):6.0%} {lam:10.2f}', yrs)
print('ALL', tot, f'{tot[1]/tot[0]:.0%}', round(-math.log(1 - tot[1] / tot[0]), 2))
mon = collections.Counter(e['event_date'][:7] for e in lab if e['event_date'] and e['event_date'] >= '2025-11')
print('label latest-version months (last 12):', sorted(mon.items()))
V = [json.loads(l) for l in open(out + '/clean_label_versions.jsonl')]
vs = [int(v['spl_version']) for v in V if v['spl_version']]
print('spl_version median', pct(vs, .5), 'p90', pct(vs, .9), 'max', max(vs))
