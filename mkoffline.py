# Pokreni prije svakog pusha: py -3.13 mkoffline.py  (pravi offline.json = popis svih datoteka za offline)
import os,json,hashlib
skip_ext={'.txt','.mp4','.md','.py'};skip_names={'offline.json','sw.js','CNAME'}
files=[];h=hashlib.md5()
for r,d,fs in os.walk('.'):
    d[:]=[x for x in d if not x.startswith('.')]
    for f in sorted(fs):
        p=os.path.join(r,f).replace('\\','/')[2:]
        if f in skip_names or os.path.splitext(f)[1].lower() in skip_ext or f.startswith('google') or f.startswith('Play_'):continue
        files.append(p);h.update(p.encode());h.update(str(os.path.getsize(p)).encode())
files.sort()
json.dump({"v":h.hexdigest()[:10],"files":files},open('offline.json','w'),separators=(',',':'))
print(len(files),"datoteka, verzija",h.hexdigest()[:10])
