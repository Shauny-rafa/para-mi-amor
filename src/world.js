import {drawCharacter} from "./sprites.js?v=3";
const W=320,H=180,T=16;
const load=name=>{const img=new Image();img.src=new URL("../assets/"+name,import.meta.url).href;return img};
const room=load("mimi_bedroom.png"), rabbit=load("cuppy_cream.png");
export const bounds={width:W,height:H,tile:T};
// Footprint of furniture on the approved 320x180 map.
export const furniture=[
[24,51,32,43],[62,47,16,22],[82,47,48,37],[232,53,48,27],
[232,102,48,20],[145,55,16,10],[190,50,15,17],
[18,137,15,24],[42,113,17,13],[34,139,32,19],[70,140,33,21],
[285,150,17,12],[219,154,14,13]];
export function blocked(x,y,r=3){return x-r<16||x+r>304||y<53||y>168||furniture.some(([a,b,w,h])=>x+r>a&&x-r<a+w&&y>b&&y-4<b+h)}
export function safePosition(state){if(blocked(state.x,state.y)){state.x=160;state.y=108}return state}
let pet={x:251,y:153,dir:"down",moving:false,clock:0,hop:0,wait:1800,heart:0,target:null};
export function resetPet(){pet={x:251,y:153,dir:"down",moving:false,clock:0,hop:0,wait:1800,heart:0,target:null}}
export function petPosition(){return {x:pet.x,y:pet.y}}
export function petAction(){pet.heart=1600;pet.wait=1800;pet.target=null;pet.moving=false}
const spots=[[251,153],[213,145],[190,124],[164,143],[132,119],[210,84],[267,135]];
export function updatePet(dt,state){pet.clock+=dt;pet.heart=Math.max(0,pet.heart-dt);if(pet.wait>0){pet.wait-=dt;pet.moving=false;return}if(!pet.target)pet.target=spots[Math.floor(Math.random()*spots.length)];
let dx=pet.target[0]-pet.x,dy=pet.target[1]-pet.y;
if(Math.hypot(dx,dy)<2){pet.target=null;pet.wait=2000+Math.random()*4000;pet.moving=false;return}
const step=dt*.018;let axes=(pet.moving?(pet.dir==="left"||pet.dir==="right"):Math.abs(dx)>Math.abs(dy))?[[Math.sign(dx)*Math.min(step,Math.abs(dx)),0],[0,Math.sign(dy)*Math.min(step,Math.abs(dy))]]:[[0,Math.sign(dy)*Math.min(step,Math.abs(dy))],[Math.sign(dx)*Math.min(step,Math.abs(dx)),0]];
for(const [a,b] of axes){if((a||b)&&!blocked(pet.x+a,pet.y+b,3)&&Math.hypot(pet.x+a-state.x,pet.y+b-state.y)>9){const dir=a>0?"right":a<0?"left":b>0?"down":"up";if(!pet.moving||dir!==pet.dir)pet.hop=0;else pet.hop+=dt;pet.x+=a;pet.y+=b;pet.dir=dir;pet.moving=true;return}}pet.target=null;pet.wait=900;pet.moving=false}
function drawPet(ctx){if(!rabbit.complete||rabbit.naturalWidth!==352||rabbit.naturalHeight!==1088)return;
// Row 0 contains the four standing poses; rows 2–5 contain cardinal hops.
const row=pet.moving?({right:4,left:5,down:2,up:3}[pet.dir]):0;
const frame=pet.moving?Math.floor(pet.hop/110)%6:({down:0,up:1,left:2,right:3}[pet.dir]);
ctx.drawImage(rabbit,frame*32,row*32,32,32,Math.round(pet.x)-12,Math.round(pet.y)-20,24,24);
if(pet.heart>0){ctx.fillStyle="#d87899";const x=Math.round(pet.x)-3,y=Math.round(pet.y)-25;ctx.fillRect(x,y,2,2);ctx.fillRect(x+4,y,2,2);ctx.fillRect(x,y+2,6,2);ctx.fillRect(x+1,y+4,4,1);ctx.fillRect(x+2,y+5,2,1)}}
function drawMimi(ctx,state){if(!drawCharacter(ctx,"mimi",state)){ctx.fillStyle="#5c485f";ctx.fillRect(state.x-4,state.y-12,8,12)}}
export function drawWorld(ctx,state){ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,W,H);ctx.fillStyle="#392e30";ctx.fillRect(0,0,W,H);if(room.complete&&room.naturalWidth===W&&room.naturalHeight===H)ctx.drawImage(room,0,0);if(state.y<pet.y){drawMimi(ctx,state);drawPet(ctx)}else{drawPet(ctx);drawMimi(ctx,state)}}
