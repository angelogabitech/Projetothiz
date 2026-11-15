from pathlib import Path
import json, urllib.request

root=Path(__file__).resolve().parent
out=root/'analise'/'referencias'
out.mkdir(parents=True,exist_ok=True)
targets=[('site.html','https://thizcreativestudio.my.canva.site/')]
targets += [(f'canva-pagina-{p["page"]}.png',p['url']) for p in json.loads((root/'referencias-canva.json').read_text(encoding='utf-8'))]
for name,url in targets:
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
        with urllib.request.urlopen(req,timeout=35) as r:
            raw=r.read(); (out/name).write_bytes(raw)
            print(name,r.status,len(raw),r.headers.get('Content-Type'))
    except Exception as e:
        print(name,type(e).__name__,str(e).split(url)[0][:180])
