/* Testa o login e o editor do painel com um Supabase simulado: nenhuma conta ou senha real entra aqui. */
import {server} from './serve.mjs';
import {spawn} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {canonical,parsePrice} from './dist/dashboard/regras.js';
const PORT=4199,CDP=9249,delay=ms=>new Promise(r=>setTimeout(r,ms));
const base=path.dirname(fileURLToPath(import.meta.url)),out=path.join(base,'qa');await mkdir(out,{recursive:true});
const web=server();await new Promise(r=>web.listen(PORT,'127.0.0.1',r));
const browser=spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port='+CDP,'--user-data-dir='+path.join(base,'.qa-profile'),'about:blank'],{windowsHide:true,stdio:'ignore'});

const fake={factors:[],admin:true,refreshOk:true,refreshed:0,validFactor:null,draft:null,revision:0,versions:[],uploads:0,offline:false};
const picture=await readFile(path.join(base,'dist/assets/MAHLDg4_k0k.webp'));
const jwt=aal=>['e30',Buffer.from(JSON.stringify({aal})).toString('base64url'),'x'].join('.');
const session=(aal,expires_in=3600)=>({access_token:jwt(aal),refresh_token:'r',expires_in});
function reply(method,url,body,headers){
 const p=url.pathname,aal=headers.Authorization?.includes(jwt('aal2'))?'aal2':'aal1';let m;
 if(p==='/auth/v1/token'&&url.search.includes('password'))return body.password==='senha-de-teste'?[200,session('aal1')]:[400,{error_code:'invalid_credentials'}];
 if(p==='/auth/v1/token'){fake.refreshed++;return fake.refreshOk?[200,session('aal2')]:[400,{error_code:'refresh_token_not_found'}];}
 if(p==='/auth/v1/user')return [200,{factors:fake.factors}];
 if(p==='/auth/v1/logout')return [204,null];
 if(p==='/rest/v1/rpc/admin_com_2fa')return [200,fake.admin&&aal==='aal2'];
 if(p.startsWith('/rest/')||p.startsWith('/storage/v1/object/fotos/')){
  if(fake.offline)return [503,{}];
  if(p==='/rest/v1/rpc/conteudo_no_ar')return [200,fake.versions.at(-1)?.conteudo??null];
  if(aal!=='aal2')return [403,{code:'42501'}];
  if(p==='/rest/v1/rascunho'&&method==='PATCH'){if(url.searchParams.get('revisao')!=='eq.'+fake.revision)return [200,[]];fake.draft=body.conteudo;return [200,[{revisao:++fake.revision}]];}
  if(p==='/rest/v1/rascunho')return [200,[{conteudo:fake.draft,revisao:fake.revision}]];
  if(p==='/rest/v1/rpc/publicar'){if(body.revisao_vista!==fake.revision)return [400,{message:'o rascunho mudou depois da prévia'}];fake.versions.push({id:fake.versions.length+1,conteudo:fake.draft,publicada_em:new Date().toISOString()});return [200,fake.versions.length];}
  if(p==='/rest/v1/publicacoes'){const only=url.searchParams.get('id'),list=fake.versions.map((v,i)=>({...v,atual:i===fake.versions.length-1})).reverse();return [200,only?list.filter(v=>'eq.'+v.id===only):url.searchParams.has('atual')?list.slice(0,1):list];}
  if(method==='POST'){fake.uploads++;assert.match(headers['Content-Type'],/image\/(webp|jpeg)/);return [200,{}];}
 }
 if(p==='/auth/v1/factors'){const f={id:'f'+(fake.factors.length+1),status:'unverified'};fake.factors.push(f);return [200,{...f,totp:{secret:'CHAVEDETESTE',qr_code:'<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><rect width="5" height="5" fill="#000"/></svg>'}}];}
 if(m=p.match(/factors\/(\w+)\/challenge/))return [200,{id:'c'}];
 if(m=p.match(/factors\/(\w+)\/verify/)){if(body.code!=='123456'||(fake.validFactor&&fake.validFactor!==m[1]))return [422,{error_code:'mfa_verification_failed'}];fake.factors.find(f=>f.id===m[1]).status='verified';return [200,session('aal2')];}
 if(method==='DELETE'&&(m=p.match(/factors\/(\w+)/))){fake.factors=fake.factors.filter(f=>f.id!==m[1]);return [200,{}];}
 return [404,{}];
}
assert.deepEqual(['90','89,90','89.90','R$ 1.250,50','1.500','1500','','abc','-5','10,999'].map(parsePrice),[90,89.9,89.9,1250.5,1500,1500,null,null,null,null]);
assert.equal(canonical({b:1,a:[{d:1,c:undefined}]}),canonical({a:[{d:1}],b:1}));

let socket;
try{
 let info;for(let i=0;i<80;i++){try{info=await fetch(`http://127.0.0.1:${CDP}/json/version`).then(r=>r.json());break;}catch{await delay(200);}}assert(info,'CDP não iniciou');
 const page=await fetch(`http://127.0.0.1:${CDP}/json/new?about:blank`,{method:'PUT'}).then(r=>r.json());
 socket=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>socket.onopen=r);
 let id=0;const pending=new Map(),errors=[];
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});socket.send(JSON.stringify({id:n,method,params}));});
 socket.onmessage=({data})=>{const m=JSON.parse(data);
  if(m.id){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);return;}
  if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  if(m.method==='Log.entryAdded'&&/Content Security Policy/.test(m.params.entry.text))errors.push(m.params.entry.text);
  if(m.method==='Fetch.requestPaused'){const {request,requestId}=m.params;if(request.url.includes('/object/public/'))return void send('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'Access-Control-Allow-Origin',value:'*'},{name:'Content-Type',value:'image/webp'}],body:picture.toString('base64')});
   const isJson=/json/.test(request.headers['Content-Type']||'');const [status,json]=request.method==='OPTIONS'?[204,null]:reply(request.method,new URL(request.url),isJson&&request.postData?JSON.parse(request.postData):{},request.headers);
   send('Fetch.fulfillRequest',{requestId,responseCode:status,responseHeaders:[['Access-Control-Allow-Origin','*'],['Access-Control-Allow-Headers','apikey,authorization,content-type,prefer,cache-control'],['Access-Control-Allow-Methods','*'],['Content-Type','application/json']].map(([name,value])=>({name,value})),body:json===null?'':Buffer.from(JSON.stringify(json)).toString('base64')});}
 };
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 for(const d of ['Page','Runtime','Log'])await send(d+'.enable');
 await send('Emulation.setFocusEmulationEnabled',{enabled:true});await send('Fetch.enable',{patterns:[{urlPattern:'https://*.supabase.co/*'}]});
 const open=async(hash='')=>{await send('Page.navigate',{url:'about:blank'});await send('Page.navigate',{url:`http://127.0.0.1:${PORT}/dashboard${hash}`});await delay(300);};
 const screen=()=>evaluate(`document.querySelector('[data-tela]:not([hidden])')?.id`);
 const alert=()=>evaluate(`document.querySelector('[data-tela]:not([hidden]) [role=alert]').textContent`);
 const until=async(name,why)=>{for(let i=0;i<50;i++){if(await screen()===name)return;await delay(100);}assert.fail(`${why}: esperava "${name}", veio "${await screen()}" (${await alert()})`);};
 const untilAlert=async(text,why)=>{for(let i=0;i<50;i++){if((await alert()).includes(text))return;await delay(100);}assert.fail(`${why}: "${await alert()}"`);};
 const fill=(form,values)=>evaluate(`(()=>{const f=document.getElementById('${form}');for(const [k,v] of Object.entries(${JSON.stringify(values)}))f.elements[k].value=v;f.requestSubmit()})()`);
 const login=()=>fill('form-entrar',{email:'dona@exemplo.test',senha:'senha-de-teste'});
 const shot=async name=>{for(const [w,h] of [[1200,860],[390,844],[320,700]]){await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<500});await delay(150);assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),`${name} passa da tela em ${w}px`);const s=await send('Page.captureScreenshot',{format:'png'});await writeFile(path.join(out,`painel-${name}-${w}.png`),Buffer.from(s.data,'base64'));}};

 await open();await until('entrar','sem sessão');await shot('entrar');
 await fill('form-entrar',{email:'dona@exemplo.test',senha:'errada'});await untilAlert('não conferem','senha errada');
 await login();await until('configurar','primeiro acesso obriga o autenticador');
 assert(await evaluate(`document.getElementById('qr').decode().then(()=>document.getElementById('segredo').textContent==='CHAVEDETESTE'&&document.getElementById('cancelar').hidden)`));await shot('configurar');
 await open();await until('configurar','recarregar no meio do cadastro');assert.equal(fake.factors.length,1,'cadastro abandonado deve ser removido');
 await fill('form-configurar',{codigo:'000000'});await untilAlert('Código incorreto','código errado');assert.equal(await screen(),'configurar');
 await fill('form-configurar',{codigo:'123 456'});await until('painel','código certo');await evaluate(`location.hash='conta'`);await until('conta','tela da conta');
 assert.equal(await evaluate(`document.getElementById('reserva').hidden`),false);assert.equal(await evaluate(`document.getElementById('segredo').textContent`),'');await shot('conta');
 await evaluate(`document.getElementById('segundo').click()`);await until('configurar','segundo autenticador');
 await fill('form-configurar',{codigo:'123456'});await until('conta','segundo confirmado');assert.equal(await evaluate(`document.getElementById('reserva').hidden`),true);
 await open('#conta');await until('conta','recarregar mantém a sessão');
 await evaluate(`document.querySelector('#conta [data-sair]').click()`);await until('entrar','sair');assert.equal(await evaluate('sessionStorage.length'),0);

 fake.validFactor='f2';await login();await until('codigo','próximo acesso pede o código');await shot('codigo');
 await fill('form-codigo',{codigo:'123456'});await until('conta','código do segundo autenticador também vale');await evaluate(`location.hash='pecas'`);await until('painel','volta ao editor');

 /* ---------- Editor ---------- */
 const wait=async(expression,why)=>{for(let i=0;i<60;i++){if(await evaluate(expression))return;await delay(100);}assert.fail(why+' '+await evaluate(`document.getElementById('situacao').textContent+' | '+document.querySelector('.aviso-topo').textContent`));};
 const site=`document.getElementById('previa').contentDocument`,rows=`document.querySelectorAll('#edicao .lista li').length`;
 const type=(label,value)=>evaluate(`(()=>{const l=[...document.querySelectorAll('#edicao label,#janela label')].find(l=>l.textContent===${JSON.stringify(label)}),f=document.getElementById(l.htmlFor);if(f.type==='checkbox')f.click();else{f.focus();f.value=${JSON.stringify(value??'')};f.dispatchEvent(new Event('input',{bubbles:true}));f.dispatchEvent(new Event('change',{bubbles:true}));}})()`);
 const click=text=>evaluate(`(()=>{const b=[...document.querySelectorAll('#edicao button,#edicao a,#janela button,.rodape button')].find(b=>b.textContent===${JSON.stringify(text)}&&b.offsetParent);if(!b)throw Error('sem botão: '+${JSON.stringify(text)});b.click()})()`);
 const saved=why=>wait(`/^(Salvo|Tudo)/.test(document.getElementById('situacao').textContent)`,why);
 const go=async hash=>{await evaluate(`location.hash='${hash}'`);await delay(250);};
 const upload=async file=>{const {root}=await send('DOM.getDocument');const {nodeId}=await send('DOM.querySelector',{nodeId:root.nodeId,selector:'#edicao input[type=file]'});await send('DOM.setFileInputFiles',{nodeId,files:[path.join(base,file)]});};
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await wait(`${rows}===32`,'lista de peças');await wait(`${site}?.querySelectorAll('#sunthiz-products .product').length===6`,'prévia');
 assert.equal(await evaluate(`${site}.querySelector('main').inert`),false,'prévia sem abertura');
 await type('Buscar','RAFIA');assert.equal(await evaluate(rows),1);await type('Buscar','sunthiz');assert.equal(await evaluate(rows),6);
 await evaluate(`document.querySelector('[aria-label="Descer Bolsa Praia"]').click()`);await saved('ordem');assert.deepEqual(fake.draft.pecas.slice(0,2).map(p=>p.id),['sun-mar','sun-praia']);
 await type('Buscar','');

 await click('Nova peça');await wait(`location.hash.startsWith('#peca/')`,'abre a peça nova');await delay(200);
 await type('Nome','Bolsa <b>Teste</b>');await click('Publicar');await wait(`document.getElementById('janela').open`,'janela de publicar');
 assert.match(await evaluate(`document.getElementById('janela').textContent`),/falta a foto/);assert.equal(await evaluate(`[...document.querySelectorAll('#janela button')].find(b=>b.textContent==='Publicar agora').disabled`),true);assert.equal(fake.versions.length,0);await click('Cancelar');
 await upload('package.json');await wait(`/Não consegui abrir essa foto/.test(document.querySelector('.aviso-topo').textContent)`,'arquivo que não é foto');assert.equal(fake.uploads,0);
 await upload('dist/assets/MAHLDg4_k0k.webp');await wait(`document.querySelectorAll('#edicao .foto').length===1`,'foto enviada');
 await upload('dist/assets/MAHRPkkmXjo.webp');await wait(`document.querySelectorAll('#edicao .foto').length===2`,'segunda foto');assert.equal(fake.uploads,2);
 await type('Preço (R$)','abc');assert.match(await evaluate(`document.querySelector('.opcao .erro').textContent`),/só o valor/);
 await type('Preço (R$)','1.250,50');await type('Preço promocional (R$)','999');await type('Coleção','sunthiz');await type('Situação','encomenda');await type('Enquadramento','20');await saved('peça nova');
 const piece=fake.draft.pecas[0];assert.deepEqual([piece.nome,piece.opcoes,piece.colecao,piece.situacao,piece.fotos.length,piece.fotos[0].posicao],['Bolsa <b>Teste</b>',[{nome:'Padrão',preco:1250.5,promo:999}],'sunthiz','encomenda',2,'20% 20%']);
 await wait(`(()=>{const c=${site}.querySelector('.previa-alvo');return c&&c.closest('#sunthiz-products')&&c.querySelector('h3').textContent==='Bolsa <b>Teste</b>'&&c.querySelector('img').naturalWidth>0})()`,'a prévia mostra e marca a peça');
 const place=await evaluate(`(()=>{const r=${site}.querySelector('.previa-alvo').getBoundingClientRect();return r.bottom>0&&r.top<${site}.documentElement.clientHeight})()`);assert(place,'a prévia rola até a peça');
 for(const format of ['feed','stories']){await evaluate(`document.getElementById('janela').open||[...document.querySelectorAll('#edicao button')].find(b=>b.textContent==='Imagem para o Instagram').click()`);await type('Formato',format);await wait(`(()=>{const i=document.querySelector('.instagram');return i.complete&&i.naturalWidth===1080&&i.naturalHeight===${format==='feed'?1350:1920}})()`,'imagem '+format);
  await writeFile(path.join(out,`instagram-${format}.png`),Buffer.from(await evaluate(`(()=>{const i=document.querySelector('.instagram'),c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);return c.toDataURL('image/png').split(',')[1]})()`),'base64'));}
 await click('Fechar');

 await go('colecoes');await click('Nova coleção');await delay(250);await type('Nome','Inverno');await type('Mostrar com destaque no alto do site');await delay(200);await type('Título','Para o *frio*');
 const future=new Date(Date.now()+3*864e5);await type('Lançamento',new Date(future-future.getTimezoneOffset()*60000).toISOString().slice(0,16));await saved('coleção');assert.equal(await evaluate(`${site}.getElementById('sunthiz-pecas').hidden`),false,'coleção sem peças não toma o lugar da atual');
 const winter=fake.draft.colecoes.at(-1);assert(Date.parse(winter.lancamento)>Date.now()+2*864e5&&winter.destaque);
 await go('textos');await evaluate(`document.querySelectorAll('.grupo').forEach(d=>d.open=true)`);await evaluate(`(()=>{const f=document.querySelector('.grupo textarea');f.focus();f.value='Novo *título*';f.dispatchEvent(new Event('input'))})()`);
 await wait(`${site}.querySelector('.previa-alvo')?.textContent==='Novo título'`,'texto na prévia');
 await go('contato');await type('WhatsApp','(81) 98888-7777');await type('Instagram','https://www.instagram.com/outra.loja/?hl=pt');await saved('contato');assert.deepEqual([fake.draft.contato.whatsapp,fake.draft.contato.instagram],['5581988887777','outra.loja']);

 await click('Publicar');await wait(`document.getElementById('janela').open`,'publicar');const summary=await evaluate(`document.getElementById('janela').textContent`);
 for(const part of ['Peça nova: Bolsa <b>Teste</b>','Ordem das peças','Coleção nova: Inverno','1 texto do site','Contato','Inverno fica guardada','sem descrição'])assert(summary.includes(part),part+' em '+summary);
 {const s=await send('Page.captureScreenshot',{format:'png'});await writeFile(path.join(out,'painel-publicar-1440.png'),Buffer.from(s.data,'base64'));}
 await click('Publicar agora');await wait(`/Está no ar/.test(document.getElementById('janela').textContent)`,'publicado');assert.equal(fake.versions.length,1);await click('Fechar');assert.equal(await evaluate(`document.getElementById('situacao').textContent`),'Tudo publicado.');

 for(const [name,hash] of [['pecas','pecas'],['peca','peca/'+piece.id],['colecao','grupo/'+winter.id],['categorias','categorias'],['textos','textos'],['contato','contato'],['historico','historico']]){
  await go(hash);await delay(200);if(name==='textos')await evaluate(`document.querySelectorAll('.grupo').forEach((d,i)=>d.open=i===0||i===7)`);
  for(const [w,h] of [[1440,900],[390,844],[320,700]]){await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<500});await delay(w===1440?450:200);if(w===1440&&!['pecas','textos','historico'].includes(name))assert(await evaluate(`(()=>{const w=document.getElementById('previa').contentWindow,b=w.document.querySelector('.previa-alvo').getBoundingClientRect();return b.height>0&&b.bottom>0&&b.top<w.innerHeight})()`),name+': a prévia deve ir até o que está sendo editado');assert(await evaluate('document.documentElement.scrollWidth<=innerWidth'),`${name} passa da tela em ${w}px`);
   assert.deepEqual(await evaluate(`[...document.querySelectorAll('#edicao input:not([type=file]),#edicao select,#edicao textarea')].filter(f=>!f.labels.length).map(f=>f.outerHTML)`),[],'campo sem nome');
   if(w!==320){const s=await send('Page.captureScreenshot',{format:'png'});await writeFile(path.join(out,`painel-${name}-${w}.png`),Buffer.from(s.data,'base64'));}}
 }
 await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await go('peca/'+piece.id);await click('Ver como fica');await delay(500);{const s=await send('Page.captureScreenshot',{format:'png'});await writeFile(path.join(out,'painel-previa-390.png'),Buffer.from(s.data,'base64'));}
 await evaluate(`document.getElementById('fechar-previa').click()`);await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});

 // Sem internet, outra pessoa editando, descartar e voltar versão.
 fake.offline=true;await go('contato');await type('Instagram','teste');await wait(`/não foi salva/.test(document.getElementById('situacao').textContent)`,'falha ao salvar avisa');
 fake.offline=false;await click('Tentar de novo');await saved('tentar de novo');assert.equal(fake.draft.contato.instagram,'teste');
 fake.revision++;fake.draft={...fake.draft,contato:{...fake.draft.contato,instagram:'da-outra-pessoa'}};await type('Instagram','meu');await wait(`/Outra pessoa/.test(document.getElementById('situacao').textContent)`,'conflito');assert.equal(fake.draft.contato.instagram,'da-outra-pessoa','não apaga a edição da outra pessoa');
 await click('Recarregar');await wait(`[...document.querySelectorAll('#edicao input')].some(i=>i.value==='da-outra-pessoa')`,'recarrega a versão da outra pessoa');
 await evaluate(`window.confirm=()=>true;window.alert=()=>{}`);
 await click('Publicar');await wait(`document.getElementById('janela').open`,'janela');await click('Descartar mudanças');await saved('descartar');await delay(1200);assert.equal(fake.draft.contato.instagram,'outra.loja');
 await go('peca/'+piece.id);await click('Duplicar');await delay(1200);assert.equal(fake.draft.pecas[1].nome,'Bolsa <b>Teste</b> (cópia)');await click('Excluir');await delay(1200);assert.equal(fake.draft.pecas.length,33);
 await go('grupo/bolsas');await click('Excluir');await delay(300);assert(await evaluate(`location.hash==='#grupo/bolsas'`),'categoria com peças não é excluída');
 await go('peca/love');await click('Excluir');await delay(1200);assert.equal(fake.draft.pecas.length,32);await go('historico');await click('Usar esta versão');await delay(1200);assert.equal(fake.draft.pecas.length,33,'volta a versão');

 // O site público lê o que foi publicado e continua de pé se o banco falhar.
 const visit=async()=>{await send('Page.navigate',{url:`http://127.0.0.1:${PORT}/`});await delay(1500);return evaluate(`[...document.querySelectorAll('#sunthiz-products h3')].map(x=>x.textContent)`);};
 const names=await visit();assert.equal(names.length,7);assert(names.includes('Bolsa <b>Teste</b>'));assert.equal(await evaluate(`!!document.querySelector('[data-filter="${winter.id}"]')`),false,'coleção agendada não aparece');
 fake.offline=true;assert.equal((await visit()).length,6,'cópia do site quando o banco falha');fake.offline=false;
 await open();await until('painel','volta ao painel');
 const expire=()=>evaluate(`(()=>{const s=JSON.parse(sessionStorage.getItem('thiz-painel'));s.expires_at=0;sessionStorage.setItem('thiz-painel',JSON.stringify(s))})()`);
 await expire();await open();await until('painel','sessão renovada');assert.equal(fake.refreshed,1,'renova uma vez só');
 fake.refreshOk=false;await expire();await open();await until('entrar','sessão vencida');await untilAlert('sessão terminou','aviso de sessão');
 fake.admin=false;await login();await until('codigo','conta sem acesso');await fill('form-codigo',{codigo:'123456'});await until('entrar','conta fora da lista');await untilAlert('não tem acesso','aviso de acesso');assert.equal(await evaluate('sessionStorage.length'),0);
 await evaluate(`document.body.replaceChildren(Object.assign(document.createElement('iframe'),{src:'/dashboard',id:'fora'}))`);await delay(1000);
 assert.equal(await evaluate(`document.getElementById('fora').contentDocument.querySelectorAll('[data-tela]:not([hidden])').length`),0,'painel não abre dentro de outra página');
 assert.equal(errors.length,0,errors.join('\n'));
 console.log(JSON.stringify({passed:true,login:true,editor:true,erros:0}));
 await Promise.race([send('Browser.close').catch(()=>{}),delay(1000)]);
}finally{socket?.close();browser.kill();web.close();}
