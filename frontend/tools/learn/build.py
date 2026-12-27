"""Build a local founder-only review from extracted M1 materials. Never commit the output."""
import re, json, base64, sys
from pathlib import Path
import fitz

root = Path(sys.argv[1])
def encode(data):
    return base64.b64encode(data).decode()

def quiz(i, count):
    prefix = 'DP-M1.'+str(i) if i<6 else 'DP-M1-Mechanics'
    file, = [p for p in root.glob(prefix+'*.pdf.txt') if re.search('Quiz|MCQ|Assessment',p.name)]
    raw = file.read_text()
    raw = re.sub(r'(?m)^(?:MECHANICS I|CUMULATIVE ASSESSMENT|SOLUTIONS ·|DP LEARN|Questions |Motion Graphs Quiz|Practice quiz|Lesson check|Solutions).*$', '', raw)
    raw = re.sub(r'(?:DEFENCE PATHSHALA|D E F E N C E).*','',raw)
    raw=raw[raw.index("1. "):]
    raw=raw.replace("\n1. A position–time"," 1. A position–time").replace("\n2. A velocity–time"," 2. A velocity–time")
    chunks = re.split(r"(?m)^(\d+)(?:\. +| +(?=[A-D]\. ))",raw)[1:]
    pairs = list(zip(chunks[::2],chunks[1::2]))
    assert len(pairs)==2*count,(file,len(pairs))
    result=[]
    for j,((n,q),(m,a)) in enumerate(zip(pairs,pairs[count:]),1):
        assert int(n)==int(m)==j
        parts = re.split(r'\s+([A-D])\.\s+', ' '.join(q.split()))
        if len(parts)>9:
            parts=[" ".join(q.split()).rsplit(" A. ",1)[0]]+parts[-8:]
        assert parts[1::2]==list('ABCD'),(file,n,parts)
        options = parts[2::2]
        options[-1]=re.split('Answer [kK]ey|Answers and explanations',options[-1])[0].strip()
        assert all(options) and a[0] in 'ABCD'
        result.append([parts[0],options,'ABCD'.index(a[0]),' '.join(a[1:].strip('. ·\n').split())])
    return result

titles=['Position, Distance and Displacement','Motion Graphs','Uniform Acceleration, Free Fall and Braking','Newton’s Laws, Friction, Momentum and Impulse','Work, Energy and Power','Module assessment']
data=[]
for i,n in enumerate([4,8,6,8,7,30],1):
    item=dict(title=titles[i-1],quiz=quiz(i,n))
    if i<6:
        video, = (root/'masters').glob(f'DP-M1.{i}-*.mp4')
        item['video']=encode(video.read_bytes())
        with fitz.open(root/f'notes{i}.pdf') as pdf:
            item['pages']=[encode(p.get_pixmap(matrix=fitz.Matrix(2,2)).tobytes('jpeg',jpg_quality=90)) for p in pdf]
    print(i,n,item['quiz'][-1][1][-1][:100])
    data.append(item)
template=Path(__file__).with_name('pilot.html').read_text()
Path(sys.argv[2]).write_text(template.replace('PILOT_DATA_PLACEHOLDER',json.dumps(data).replace('<',r'\u003c')))
