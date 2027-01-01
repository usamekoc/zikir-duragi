import json,sys,urllib.request,fnmatch,subprocess,os
# bul.py depo desen hedef
repo,pat,out=sys.argv[1:4];os.makedirs(os.path.dirname(out),exist_ok=True)
F=[x['path'] for x in json.load(urllib.request.urlopen(f'https://huggingface.co/api/models/{repo}/tree/main?recursive=true')) if x['type']=='file']
M=sorted((f for f in F if fnmatch.fnmatch(f.lower(),pat.lower())),key=len)
if not M:print('YOK',pat,'\n'.join(F));sys.exit(1)
print('indir',repo,M[0],flush=True);subprocess.check_call(['curl','-sfL','--retry','5','-o',out,f'https://huggingface.co/{repo}/resolve/main/{M[0]}']);print(os.path.getsize(out)>>20,'MB')
