import {drawCharacter} from "./sprites.js?v=3";
const W=320,H=180,T=16;
function rect(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
export function drawWorld(ctx,state){ctx.clearRect(0,0,W,H);rect(ctx,0,0,W,H,"#9eae86");
  // Quarto provisório em blocos de pixel: será substituído pelo mapa editável aprovado.
  rect(ctx,0,0,320,24,"#b9b0a0");rect(ctx,0,24,320,140,"#b4a58e");rect(ctx,0,164,320,16,"#81766d");
  for(let y=32;y<160;y+=16)for(let x=8;x<312;x+=16)if((x/16+y/16)%3===0)rect(ctx,x,y,8,2,"#c4b49c");
  rect(ctx,24,40,78,48,"#6e596b");rect(ctx,28,44,70,40,"#d6a9bd");rect(ctx,32,48,62,32,"#e5c4d0");
  rect(ctx,220,34,66,54,"#70596c");rect(ctx,224,38,58,46,"#9a7d92");rect(ctx,232,46,42,30,"#c8b3c1");
  rect(ctx,134,38,48,26,"#6c594f");rect(ctx,138,42,40,18,"#d6c7ae");
  rect(ctx,0,24,8,140,"#756d68");rect(ctx,312,24,8,140,"#756d68");
  // Marcador temporário da protagonista; não substitui o sprite final de Mimi.
  if(drawCharacter(ctx,"mimi",state))return;
  rect(ctx,state.x-4,state.y-7,8,8,"#5c485f");rect(ctx,state.x-3,state.y-6,6,6,"#f0c5d4");rect(ctx,state.x-2,state.y+1,4,5,"#55465b");
}
export const bounds={width:W,height:H,tile:T};
