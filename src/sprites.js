// Sprites de 96x96 por pose, com compatibilidade automática com os anteriores.
const sheets={};
for(const name of ["mimi","ravi"]){
 const original=new Image(),hd=new Image();
 original.src=new URL(name==="mimi"?"../assets/mimi_32x32(1).png":"../assets/ravi_32x32.png",import.meta.url).href;
 hd.src=new URL("../assets/"+name+"_96x96.png?v=1",import.meta.url).href;
 sheets[name]={original,hd};
}
const ready=(img,size)=>img?.complete&&img.naturalWidth===3*size&&img.naturalHeight===4*size;
export function drawCharacter(ctx,name,state){
 const s=sheets[name];if(!s)return false;
 const size=ready(s.hd,96)?96:32,img=size===96?s.hd:s.original;
 if(!ready(img,size))return false;
 const row=({down:0,left:1,right:2,up:3})[state.facing]??0;
 const frame=state.moving?[0,1,0,2][Math.floor(performance.now()/150)%4]:0;
 ctx.imageSmoothingEnabled=false;
 // Mantém exatamente o espaço de 32x32 no mundo.
 ctx.drawImage(img,frame*size,row*size,size,size,Math.round(state.x)-16,Math.round(state.y)-32,32,32);
 return true;
}
