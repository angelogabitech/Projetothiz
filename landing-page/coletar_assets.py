from pathlib import Path
import json, urllib.request, concurrent.futures

root=Path(__file__).resolve().parent
assets=root/'dist'/'assets'; assets.mkdir(parents=True,exist_ok=True)
b=json.loads((root.parent/'analise'/'bootstrap.json').read_text(encoding='utf-8'))
base='https://thizcreativestudio.my.canva.site/'
media={}
for m in b['page']['E']:
 f=max(m['files'],key=lambda x:x.get('width',0)*x.get('height',0))
 if m['id'] not in media or f.get('width',0)>media[m['id']].get('width',0):media[m['id']]=f
jobs=[]
for mid,f in media.items():
 ext=Path(f['url']).suffix
 jobs.append((mid+ext,base+f['url']))
for f in b['page']['I']['A']:
 if f['C'] in ['Arsenica','Mistrully','Moonshine','Arimo']:
  regular=next(v for v in f['D'] if v['style']=='REGULAR')
  jobs.append((f['C'].lower()+'.woff',base+regular['files'][0]['url']))
  if f['C']=='Arsenica':
   italic=next(v for v in f['D'] if v['style']=='ITALICS')
   jobs.append(('arsenica-italic.woff',base+italic['files'][0]['url']))
for name in ['gsap','ScrollTrigger']:
 jobs.append((name+'.min.js','https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/'+name+'.min.js'))
def get(job):
 name,url=job
 if (assets/name).exists() and not name.endswith('.woff'):return
 req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
 with urllib.request.urlopen(req,timeout=35) as r:(assets/name).write_bytes(r.read())
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:list(ex.map(get,jobs))
(root/'assets-origem.json').write_text(json.dumps({m:{'file':m+Path(f['url']).suffix,'source':base+f['url']} for m,f in media.items()},indent=2),encoding='utf-8')
print('Assets locais:',len(jobs))
