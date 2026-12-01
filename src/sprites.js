const sheets={};
for(const name of ["mimi","ravi"]){const img=new Image();img.src=new URL("../assets/"+name+"_32x32.png",import.meta.url).href;sheets[name]=img;}
export function drawCharacter(ctx,name,state){const img=sheets[name];if(!img?.complete||img.naturalWidth!==96||img.naturalHeight!==128)return false;const row=({down:0,left:1,right:2,up:3})[state.facing]??0;const frame=state.moving?[0,1,0,2][Math.floor(performance.now()/150)%4]:0;ctx.imageSmoothingEnabled=false;ctx.drawImage(img,frame*32,row*32,32,32,Math.round(state.x)-16,Math.round(state.y)-32,32,32);return true;}
