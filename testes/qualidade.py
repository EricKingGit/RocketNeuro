from pathlib import Path
import re, json, math, collections as c, itertools as it, statistics as st
BASE=Path(__file__).resolve().parents[1]
ab=BASE/'certificacoes'/'AB-100'
data=json.loads((ab/'exam-prep.json').read_text(encoding='utf8'))['questoes']
def norm(t):return ' '.join(re.findall('[a-z0-9]+',t.lower()))
def audit(data):
 q=[i['question'] for i in data];N=len(q)
 freq=c.Counter();words=[]
 for t in q:
  ts=set(norm(t).split())-set('the to and for how what should company organization microsoft you from this best in a of with using as an which each most must that is it wants architect has when these need requirements following do be does'.split())
  words.append(ts);freq.update(ts)
 weights={w:math.log((N+1)/(f+1))**2 for w,f in freq.items()}
 lens=[math.sqrt(sum(weights[k] for k in ts)) for ts in words]
 sim=sorted([(sum(weights[k] for k in words[i]&words[j])/(lens[i]*lens[j] or 1),i+1,j+1) for i,j in it.combinations(range(N),2)],reverse=True)
 m=c.Counter();sizes=[]
 for row in data:
  opt=row['options'];ans=row['correctIndex']
  m['invalido']+=int(len(set(map(norm,opt)))!=4 or not row['explanation'].strip() or ans not in range(4))
  for label,score in [('chars',len),('palavras',lambda t:len(t.split())),('eco',lambda t:len(set(norm(row['question']).split()) & set(norm(t).split())))]:
   s=[score(t.strip()) for t in opt]
   if s.count(max(s))==1:
    m[label+' total']+=1;m[label+' acerto']+=int(s.index(max(s))==ans)
  sizes.append([len(opt[ans]),st.mean(len(v) for i,v in enumerate(opt) if i!=ans)])
 print('N',N,'distintos',len(set(map(norm,q))),c.Counter(d['domain'] for d in data),'pos',c.Counter(d['correctIndex'] for d in data),m,'media',list(map(st.mean,zip(*sizes))))
 print('pares',[(round(n,3),i,j) for n,i,j in sim[:8]])
 print('alta similaridade >= 0.7',sum(n>=.70 for n,i,j in sim))
if __name__=='__main__':
 audit(data)
 print('com os 60',len(set([norm(x['question']) for x in data]+[norm(y.split('|')[3]) for y in (ab/'questoes.txt').read_text(encoding='utf8').splitlines()])))
