/* Fotos: reduz e comprime antes de enviar, enquadra e monta a imagem do Instagram. */
const LONGEST=1600;
const load=src=>new Promise((resolve,reject)=>{const img=new Image();img.crossOrigin='anonymous';img.onload=()=>resolve(img);img.onerror=()=>reject(Object.assign(new Error('foto'),{code:'foto'}));img.src=src;});
const toBlob=(canvas,type,quality)=>new Promise(resolve=>canvas.toBlob(resolve,type,quality));
export const photoUrl=path=>new URL(path,location.origin+'/').href;

/* Redesenhar também tira da foto os dados escondidos, como o local onde foi feita. */
export async function shrink(file){
 const source=URL.createObjectURL(file);
 try{
  const img=await load(source),scale=Math.min(1,LONGEST/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.round(img.naturalWidth*scale);canvas.height=Math.round(img.naturalHeight*scale);
  const g=canvas.getContext('2d');g.fillStyle='#f2ebe2';g.fillRect(0,0,canvas.width,canvas.height);g.drawImage(img,0,0,canvas.width,canvas.height);
  let blob=await toBlob(canvas,'image/webp',.84);
  // O Safari não grava webp e devolve png, que o banco recusa.
  if(blob.type!=='image/webp')blob=await toBlob(canvas,'image/jpeg',.86);
  return {blob,small:Math.min(img.naturalWidth,img.naturalHeight)<600};
 }finally{URL.revokeObjectURL(source);}
}
/* "50% 6%" vira [50, 6]; sem posição, o centro. */
export const focus=position=>{const [x=50,y=x]=(position||'').match(/\d+(\.\d+)?/g)?.map(Number)||[];return [x,y];};

function drawCover(g,img,position,x,y,width,height){
 const scale=Math.max(width/img.naturalWidth,height/img.naturalHeight),w=width/scale,h=height/scale,[fx,fy]=focus(position);
 g.drawImage(img,(img.naturalWidth-w)*fx/100,(img.naturalHeight-h)*fy/100,w,h,x,y,width,height);
}
function wrap(g,text,width){
 const lines=[''];
 for(const word of text.split(' ')){const next=(lines.at(-1)+' '+word).trim();if(g.measureText(next).width>width&&lines.at(-1))lines.push(word);else lines[lines.length-1]=next;}
 return lines;
}
/* feed 1080x1350; stories 1080x1920, com o texto longe do rodapé, que o aplicativo cobre. */
export async function instagramImage({photo,name,price,story}){
 const [img]=await Promise.all([load(photoUrl(photo.foto)),document.fonts.load('76px Arsenica'),document.fonts.load('110px Mistrully'),document.fonts.load('46px Arimo')]);
 const canvas=document.createElement('canvas'),photoHeight=story?1340:1010;canvas.width=1080;canvas.height=story?1920:1350;
 const g=canvas.getContext('2d');g.fillStyle='#f2ebe2';g.fillRect(0,0,canvas.width,canvas.height);
 drawCover(g,img,photo.posicao,0,0,1080,photoHeight);
 g.fillStyle='#7b0202';g.textBaseline='alphabetic';
 let size=76,lines;
 do{g.font=size+'px Arsenica';lines=wrap(g,name,700);size-=6;}while(lines.length>2&&size>40);
 let y=photoHeight+125;
 for(const line of lines.slice(0,2)){g.fillText(line,64,y,700);y+=78;}
 if(price){g.font='46px Arimo';g.fillText(price,64,y+4,700);}
 g.font='150px Mistrully';g.textAlign='right';g.fillText('Thiz',1010,photoHeight+190);
 return toBlob(canvas,'image/png');
}
