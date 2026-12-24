/* Conversa com o Supabase por fetch. Endereço e chave pública vêm de /conteudo.js. */
const {url:SUPABASE,chave:KEY}=window.thizSupabase;
const STORE='thiz-painel';
// sessionStorage: fechar a aba encerra o acesso.
let session=JSON.parse(sessionStorage.getItem(STORE)||'null'),renewing=null;

function save(next){
 session=next&&{access_token:next.access_token,refresh_token:next.refresh_token,expires_at:Date.now()+next.expires_in*1000};
 if(session)sessionStorage.setItem(STORE,JSON.stringify(session));else sessionStorage.removeItem(STORE);
}
async function call(path,{method='GET',body,token,headers:extra}={}){
 const headers={apikey:KEY,...extra},file=body instanceof Blob;
 if(token)headers.Authorization='Bearer '+token;
 if(body)headers['Content-Type']=file?body.type:'application/json';
 let response;
 try{response=await fetch(SUPABASE+path,{method,headers,body:file?body:body&&JSON.stringify(body)});}
 catch{throw Object.assign(new Error('sem conexão'),{code:'rede'});}
 const data=await response.json().catch(()=>null);
 if(!response.ok)throw Object.assign(new Error(data?.msg||data?.message||'erro '+response.status),{status:response.status,code:data?.error_code||data?.code});
 return data;
}
async function token(){
 if(!session)throw Object.assign(new Error('sessão encerrada'),{code:'sem_sessao'});
 if(Date.now()>session.expires_at-60000){
  renewing||=call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}})
   .then(save,error=>{if(error.status<500){save(null);error.code='sem_sessao';}throw error;}).finally(()=>{renewing=null;});
  await renewing;
 }
 return session.access_token;
}
/* Chamada em nome de quem entrou. */
export const api=async(path,options)=>call(path,{...options,token:await token()});

export const hasSession=()=>!!session;
// Só decide qual tela mostrar; a permissão de verdade é conferida no banco.
export const passed2fa=()=>JSON.parse(atob(session.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).aal==='aal2';
export async function signIn(email,password){save(await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}}));}
export async function signOut(){try{if(session)await api('/auth/v1/logout?scope=local',{method:'POST'});}catch{}save(null);}
export const isAdmin=()=>api('/rest/v1/rpc/admin_com_2fa',{method:'POST',body:{}});

export async function authenticators(){return ((await api('/auth/v1/user')).factors||[]).filter(f=>f.status==='verified');}
export async function newAuthenticator(){
 // Tentativas abandonadas no meio do cadastro não podem se acumular.
 for(const f of (await api('/auth/v1/user')).factors||[])if(f.status!=='verified')await api('/auth/v1/factors/'+f.id,{method:'DELETE'});
 return api('/auth/v1/factors',{method:'POST',body:{factor_type:'totp',issuer:'Thiz',friendly_name:'Autenticador '+new Date().toISOString().slice(0,19)}});
}
/* Confere o código em cada autenticador cadastrado, para a pessoa não precisar dizer qual usou. */
export async function verifyCode(ids,code){
 let wrong;
 for(const id of ids){
  try{
   const challenge=await api(`/auth/v1/factors/${id}/challenge`,{method:'POST',body:{}});
   save(await api(`/auth/v1/factors/${id}/verify`,{method:'POST',body:{challenge_id:challenge.id,code}}));
   return;
  }catch(error){if(error.code!=='mfa_verification_failed')throw error;wrong=error;}
 }
 throw wrong;
}

/* Nome sorteado: a foto de uma coleção agendada não pode ser adivinhada, e nenhuma foto antiga é trocada. */
export async function sendPhoto(blob){
 const name=crypto.randomUUID()+(blob.type==='image/webp'?'.webp':'.jpg');
 await api('/storage/v1/object/fotos/'+name,{method:'POST',body:blob,headers:{'cache-control':'max-age=31536000'}});
 return SUPABASE+'/storage/v1/object/public/fotos/'+name;
}
