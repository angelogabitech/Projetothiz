import {flush,hasPending,open,screenChanged} from './editor.js';
import {authenticators,hasSession,isAdmin,newAuthenticator,passed2fa,signIn,signOut,verifyCode} from './banco.js';
const $=id=>document.getElementById(id);
const IDLE=30*60*1000;
let factorIds=[],lastUse=Date.now();

const messages={
 invalid_credentials:'E-mail ou senha não conferem.',
 mfa_verification_failed:'Código incorreto ou vencido. Use o código que está aparecendo agora no aplicativo.',
 over_request_rate_limit:'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.',
 rede:'Sem conexão com o servidor. Confira a internet e tente de novo.',
 sem_sessao:'Sua sessão terminou. Entre de novo.'
};
export const explain=error=>messages[error.code]||(error.status===429?messages.over_request_rate_limit:'Algo deu errado. Tente de novo em instantes.');
function show(id,notice=''){
 document.querySelectorAll('[data-tela]').forEach(screen=>{screen.hidden=screen.id!==id;});
 document.querySelectorAll('[role=alert]').forEach(node=>{node.textContent='';});
 const screen=$(id);screen.querySelector('[role=alert]').textContent=notice;
 // O editor cuida do próprio foco.
 if(id!=='painel')(screen.querySelector('input')||screen.querySelector('h1')).focus();
}
async function leave(notice){document.getElementById('janela').close();await signOut();document.querySelectorAll('form').forEach(form=>form.reset());$('qr').removeAttribute('src');$('segredo').textContent='';show('entrar',notice);}

/* Escolhe a tela pelo ponto em que a pessoa está: senha, código, cadastro do autenticador ou painel. */
async function advance(){
 if(!hasSession())return show('entrar');
 const factors=await authenticators();
 if(!passed2fa()){
  factorIds=factors.map(f=>f.id);
  return factors.length?show('codigo'):enroll();
 }
 if(!await isAdmin())return leave('Esta conta não tem acesso ao painel.');
 $('reserva').hidden=factors.length>1;
 $('total').textContent=factors.length===1?'1 autenticador cadastrado':factors.length+' autenticadores cadastrados';
 await open();
 showArea();
}
const showArea=()=>{const account=location.hash==='#conta';if($(account?'conta':'painel').hidden)show(account?'conta':'painel');if(!account)screenChanged();};
const inside=()=>!$('painel').hidden||!$('conta').hidden;
addEventListener('hashchange',()=>{if(inside())showArea();});
async function enroll(){
 const factor=await newAuthenticator();
 factorIds=[factor.id];
 const qr=factor.totp.qr_code;
 $('qr').src=qr.startsWith('data:')?qr:'data:image/svg+xml;utf-8,'+encodeURIComponent(qr);
 $('segredo').textContent=factor.totp.secret;
 $('cancelar').hidden=!passed2fa();
 show('configurar');
}
/* Trava o botão durante a chamada e mostra o erro na própria tela. */
async function run(source,action){
 const screen=source.closest('[data-tela]'),alert=screen.querySelector('[role=alert]'),buttons=screen.querySelectorAll('button');
 alert.textContent='';buttons.forEach(b=>{b.disabled=true;});
 try{await action();}
 catch(error){if(error.code==='sem_sessao')await leave(messages.sem_sessao);else alert.textContent=explain(error);}
 finally{buttons.forEach(b=>{b.disabled=false;});}
}
const onSubmit=(id,action)=>$(id).addEventListener('submit',event=>{event.preventDefault();run(event.target,()=>action(new FormData(event.target),event.target));});
onSubmit('form-entrar',async(data,form)=>{await signIn(data.get('email').trim(),data.get('senha'));form.reset();await advance();});
for(const id of ['form-codigo','form-configurar'])onSubmit(id,async(data,form)=>{
 try{await verifyCode(factorIds,data.get('codigo').replace(/\D/g,''));}
 finally{form.reset();form.elements.codigo.focus();}
 $('qr').removeAttribute('src');$('segredo').textContent='';
 await advance();
});
$('segundo').addEventListener('click',event=>run(event.target,enroll));
$('cancelar').addEventListener('click',event=>run(event.target,advance));
document.querySelectorAll('[data-sair]').forEach(button=>button.addEventListener('click',()=>run(button,async()=>{
 await flush();
 if(hasPending()&&!confirm('A última mudança não foi salva. Sair mesmo assim?'))return;
 await leave();
})));
addEventListener('sessao-encerrada',()=>leave(messages.sem_sessao));

for(const type of ['pointerdown','keydown'])addEventListener(type,()=>{lastUse=Date.now();});
setInterval(async()=>{if(hasSession()&&Date.now()-lastUse>IDLE){await flush();leave('Saímos por segurança depois de 30 minutos sem uso.');}},15000);

// Dentro de outro site o painel não abre, para ninguém enganar o clique de quem está logado.
if(top===self)advance().catch(error=>hasSession()?show('entrar',explain(error)):leave(messages.sem_sessao));
