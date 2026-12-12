import json, sys, importlib
import qfmt
d=json.load(open('/home/claude/defence-pathshala-webapp/data/ingestion/taxonomy/nda_maths_gat_v1.json'))
ok=set()
for s in d['papers']['nda-maths']['taxonomy']:
    for t in s['topics']:
        for st in t['subtopics']: ok.add((s['subject'],t['topic'],st))
for m in sys.argv[1:]: importlib.import_module(m)
bad=[(q['q_num'],q['subject'],q['topic'],q['subtopic']) for q in qfmt.QS if (q['subject'],q['topic'],q['subtopic']) not in ok]
print(len(qfmt.QS),'bad:',bad)
