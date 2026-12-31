import sys,os,json,re,time
from iki import *
M=json.load(open('ozek.json'));M={s:[(x,i,i) for i,x in enumerate(v,1)] for s,v in M.items()};O='g/';os.makedirs(O,exist_ok=True);LOG=O+'kontrol-'+os.environ.get('PARCA','0')+'.json'
K=json.load(open(LOG)) if os.path.exists(LOG) else {}
def duz(t):
    t=t.translate(str.maketrans('âîûÂÎÛ','aiuAİU')).replace('’',"'").replace('«','').replace('»','').replace('"','')
    t=re.sub(r"(?<=\w)'(?=\w)",'',t);t=re.sub(r'\(([^)]*[!?.])\)',r' \1 ',t);t=re.sub(r'\(([^)]*)\)',r', \1,',t);t=re.sub(r'\s+([,.;:!?])',r'\1',t);t=re.sub(r',+([,.;:!?])',r'\1',t).lstrip(' ,');t=re.sub(r'\s+',' ',t).strip().rstrip(',;:')
    return t if t[-1] in '.?!' else t+'.'
def parca(t):
    p=[]
    for x in re.split(r'(?<=[.?!;:])\s+',t):
        while len(x)>170:
            k=x.rfind(',',60,170);k=k if k>0 else x.rfind(' ',60,170);p.append(x[:k+1].strip());x=x[k+1:].strip()
        if x:p.append(x)
    return p
har=lambda q:"".join(c for c in q.lower().replace('i̇','i') if c.isalpha())
import difflib

import subprocess,numpy as np,soundfile as sf
OZ=json.load(open('ozek.json'))
SONU=re.compile(r'[.!?…]["»)\'”’]*$')
def gruplar(s):
    l=[len(re.findall(r'[\u0621-\u064a\u0671]',x[0])) for x in json.load(open(f'../q/{s:03}.json'))];v=OZ[str(s)];a=0;G=[]
    while a<len(v):
        b=a;n=l[a]
        while b+1<len(v) and not((n>=60 and SONU.search(v[b].strip())) or n+l[b+1]>220 or b-a>=9):b+=1;n+=l[b]
        G.append((a+1,b+1));a=b+1
    return G
def temiz(v):  # ayet metni; cümle bitmiyorsa sonraki ayete bağlanır
    v=v.replace('; (',' (')
    t=duz(v);return t if re.search(r'[.!?…]["»)\'”’]*$',v.strip()) else t[:-1]+(',' if v.strip()[-1] in ',;:' else '')
def bol(L):
    """L: ayet metinleri -> [(parça, [(ayet sırası, parça içi harf yeri)])]"""
    t='';yer=[]
    for i,x in enumerate(L):
        if t:t+=' '
        yer.append(len(t));t+=x
    P=[];p=0
    while p<len(t):
        if len(t)-p<=230:e=len(t)
        else:
            w=t[p:p+230];c=[m.end() for m in re.finditer(r'[.?!]\s',w) if m.end()>50] or [m.end() for m in re.finditer(r'[;:]\s',w) if m.end()>60] or [m.end() for m in re.finditer(r',\s',w) if m.end()>60] or [w.rfind(' ')+1];e=p+c[-1]
        P.append((t[p:e].strip(),[(i,y-p) for i,y in enumerate(yer) if p<=y<e]));p=e
    return P,t,yer
def sus(y,esik=.006,en=.28,sr=44100):
    """uzun sessizlikleri kısalt, baş/son boşluğu kırp"""
    h=441;E=np.array([np.sqrt((y[i:i+h]**2).mean()) for i in range(0,len(y)-h,h)]);q=E<esik;o=[];i=0;n=len(E)
    d=np.where(~q)[0];b,s=max(0,d[0]-3),min(n,d[-1]+6);i=b;S=[];top=0
    while i<s:
        j=i
        while j<s and q[j]==q[i]:j+=1
        k=j-i
        if q[i] and k>en*100:
            m=int(en*50);o.append(y[i*h:(i+m)*h]);o.append(y[(j-m)*h:j*h]);k=2*m
        else:o.append(y[i*h:j*h])
        if q[i] and k>=8:S.append((top+k/2)/100)
        top+=k;i=j
    return np.concatenate(o),S
import difflib
def puan(x,h):
    X,H=har(x),har(h);m=difflib.SequenceMatcher(None,X,H,autojunk=False);r=m.ratio()
    eksik=max([(i2-i1)-(j2-j1) for o,i1,i2,j1,j2 in m.get_opcodes() if o!='equal']+[0]);fazla=max([(j2-j1)-(i2-i1) for o,i1,i2,j1,j2 in m.get_opcodes() if o!='equal']+[0])
    return r-(.3 if eksik>=5 else 0)-(.2 if fazla>=8 else 0)
def dene(x,n):
    b=None
    for st,sp in [(24,1.0),(26,.97),(25,1.03),(28,.95),(30,1.0),(22,.98)][:n]:
        y=np.array(say(x,6,st,sp).samples);h=duy(y,44100);r=puan(x,h)
        if b is None or r>b[0]:b=(r,y,h)
        if r>=.95:break
    return b
def tekg(x):
    b=dene(x,4)
    if b[0]>=.86:return b
    c=[m.end() for m in re.finditer(r'[.?!;:,]\s',x)]   # olmadı: ikiye böl
    c=[k for k in c if 12<k<len(x)-12]
    if not c:
        d=dene(x,6);return d if d[0]>b[0] else b
    k=min(c,key=lambda k:abs(k-len(x)/2)-(25 if x[k-2] in '.?!' else 0));p,q=tekg(x[:k].strip()),tekg(x[k:].strip());r=min(p[0],q[0])
    if r<=b[0]:return b
    kir=lambda y:y[max(0,np.where(abs(y)>.01)[0][0]-1000):np.where(abs(y)>.01)[0][-1]+2500]
    return (r,np.concatenate([kir(p[1]),np.zeros(int(44100*(.2 if x[k-2] in '.?!' else .06))),kir(q[1])]),p[2]+' '+q[2])
import difflib
if __name__=='__main__':
  for s in map(int,sys.argv[1:]):
    for a0,a1 in gruplar(s):
        k=f'{s:03}{a0:03}-{a1:03}';f=O+k+'.mp3'
        if os.path.exists(f) and k in K:continue
        P,t,yer=bol([temiz(x) for x in OZ[str(s)][a0-1:a1]]);o=[];top=0;off=[0]*(a1-a0+1);bas=[0]*(a1-a0+1);r=1;hh=[]
        for n,(x,Y) in enumerate(P):
            q,y,h=tekg(x);r=min(r,q);hh.append(h);y=y*(.072/max(1e-4,np.sqrt((y[abs(y)>.005]**2).mean())));y,S=sus(y);D=len(y)/44100
            for i,p in Y:
                z=D*p/max(1,len(x))
                if p and x[p-2:p-1] in '.?!,;:' and S:
                    c=min(S,key=lambda v:abs(v-z));z=c if abs(c-z)<.9 else z
                off[i]=round(top+z,2)
            o.append(y);top+=D
            if n<len(P)-1:g=.26 if x[-1] in '.?!' else .12;o.append(np.zeros(int(44100*g)));top+=g
        for i,p in enumerate(yer):bas[i]=off[i] if i==0 or t[:p].rstrip()[-1:] in '.?!' else bas[i-1]
        w='/tmp/g'+str(os.getpid())+'.wav';sf.write(w,np.clip(np.concatenate(o),-1,1),44100)
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",w,"-af","highpass=f=60,alimiter=limit=0.9","-ar","24000","-ac","1","-b:a","48k",f],check=True)
        K[k]=[round(r,2),t,' '.join(hh),off,bas,round(top,2)];json.dump(K,open(LOG,'w'),ensure_ascii=False)
    print(s,'bitti',flush=True)
