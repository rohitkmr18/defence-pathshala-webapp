import sys, importlib, qfmt
ok={tuple(l.strip().split(" > ")) for l in open('gk_nodes.txt') if l.strip()}
for m in sys.argv[1:]: importlib.import_module(m)
bad=[(q['q_num'],q['subject'],q['topic'],q['subtopic']) for q in qfmt.QS if (q['subject'],q['topic'],q['subtopic']) not in ok]
print(len(qfmt.QS),'bad:'); [print(' ',b) for b in bad]
