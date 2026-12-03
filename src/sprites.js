const sheets={};
for(const name of ["mimi","ravi"]){const img=new Image();img.src=new URL(name==="mimi"?"../assets/mimi_32x32(1).png":"../assets/ravi_32x32.png",import.meta.url).href;sheets[name]=img;}
// Compensa diferenças de recorte entre as poses da Ravi, sem alterar a arte.
function frameAnchor(pixels,size=32){
 let top=size,bottom=-1;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(pixels[(y*size+x)*4+3]>=128){top=Math.min(top,y);bottom=Math.max(bottom,y)}
 if(bottom<top)return null;
 let min=size,max=-1;
 const headEnd=top+Math.max(1,Math.floor((bottom-top+1)*.42));
 for(let y=top;y<headEnd;y++)for(let x=0;x<size;x++)if(pixels[(y*size+x)*4+3]>=128){min=Math.min(min,x);max=Math.max(max,x)}
 return {x:max>=min?(min+max)/2:(size-1)/2,y:bottom};
}
function alignment(idle,pose){
 if(!idle||!pose)return {x:0,y:0};
 return {x:Math.max(-4,Math.min(4,Math.round(idle.x-pose.x))),y:Math.max(-4,Math.min(4,idle.y-pose.y))};
}
let raviOffsets=null;
function getRaviOffsets(img){
 if(raviOffsets)return raviOffsets;
 try{
  const canvas=document.createElement("canvas");canvas.width=96;canvas.height=128;
  const c=canvas.getContext("2d",{willReadFrequently:true});c.drawImage(img,0,0);
  raviOffsets=Array.from({length:4},(_,row)=>{
   const anchors=Array.from({length:3},(_,frame)=>frameAnchor(c.getImageData(frame*32,row*32,32,32).data));
   return anchors.map(a=>alignment(anchors[0],a));
  });
 }catch{raviOffsets=Array.from({length:4},()=>Array.from({length:3},()=>({x:0,y:0})))}
 return raviOffsets;
}
export function drawCharacter(ctx,name,state){
 const img=sheets[name];if(!img?.complete||img.naturalWidth!==96||img.naturalHeight!==128)return false;
 const row=({down:0,left:1,right:2,up:3})[state.facing]??0;
 const phase=name==="ravi"&&Number.isFinite(state.walkPhase)?state.walkPhase:performance.now();
 const frame=state.moving?[0,1,0,2][Math.floor(phase/150)%4]:0;
 const offset=name==="ravi"?getRaviOffsets(img)[row][frame]:{x:0,y:0};
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(img,frame*32,row*32,32,32,Math.round(state.x)-16+offset.x,Math.round(state.y)-32+offset.y,32,32);
 return true;
}
