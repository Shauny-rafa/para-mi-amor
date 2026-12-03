// Seta de objetivo: sem mapa, sem minimapa e sem alterar os controles.
import {mapObjects,blocked} from "./world.js?v=13";
import {meeting,raviActor} from "./ravi.js?v=2";
import {FOUNTAIN,FLOWER,BENCH} from "./fountain.js?v=1";
function nextExit(from,to,objects){
 if(from===to)return null;
 const seen=new Set([from]),queue=[{map:from,first:null}];
 for(let i=0;i<queue.length;i++){
  const {map,first}=queue[i];
  for(const door of objects(map)){
   if(!door.to||seen.has(door.to))continue;
   const step=first||door;if(door.to===to)return step;
   seen.add(door.to);queue.push({map:door.to,first:step});
  }
 }
 return null;
}
function objectiveTarget(state,objects,meeting,ravi){
 const f=state.flags||{};
 let destination,point;
 if(!f.letterRead){destination="mimi_bedroom";point=()=>objects(destination).find(o=>o.name==="Escrivaninha")}
 else if(f.ravi_companion_unlocked){destination="glowwood_forest";point=()=>null}
 else if(f.puzzle_pages_complete){destination="library_exterior";point=()=>null}
 else if(f.chapter1_done){destination="whisper_library";point=()=>null}
 else if(f.puzzle_fountain_complete){destination="garden_of_hours";point=()=>BENCH}
 else if(f.fountain_solved){destination="garden_of_hours";point=()=>FLOWER}
 else if(!f.ravi_met){destination="garden_of_hours";point=()=>f.garden_voice_heard?{x:ravi?.x??meeting.x,y:ravi?.y??meeting.y,r:30}:null}
 else {destination="garden_of_hours";point=()=>FOUNTAIN}
 return state.map===destination?point():nextExit(state.map,destination,objects);
}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function clearLine(a,b,blocked){
 const d=distance(a,b),n=Math.max(1,Math.ceil(d/2));
 for(let i=1;i<=n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;
 return true;
}
function approach(from,target,r){
 const d=distance(from,target);if(d<=r)return from;
 const t=(d-r)/d;return {x:from.x+(target.x-from.x)*t,y:from.y+(target.y-from.y)*t};
}
function findPath(start,target,r,blocked,step=6){
 // A* em quatro direções; o objetivo pode ser um objeto sólido,
 // portanto procuramos uma posição dentro do raio de interação.
 const nodes=new Map(),heap=[];
 const heuristic=(x,y)=>Math.max(0,Math.hypot(start.x+x*step-target.x,start.y+y*step-target.y)-r);
 function push(n){heap.push(n);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].f<=n.f)break;heap[i]=heap[p];i=p}heap[i]=n}
 function pop(){const root=heap[0],end=heap.pop();if(heap.length){let i=0;while(i*2+1<heap.length){let j=i*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;if(heap[j].f>=end.f)break;heap[i]=heap[j];i=j}heap[i]=end}return root}
 const first={x:0,y:0,g:0,f:heuristic(0,0),parent:null};nodes.set("0,0",first);push(first);
 const absolute=n=>({x:start.x+n.x*step,y:start.y+n.y*step});
 let count=0;
 while(heap.length&&count++<10000){
  const n=pop();if(nodes.get(n.x+","+n.y)!==n)continue;
  const a=absolute(n);
  if(distance(a,target)<=r){const path=[];let p=n;while(p.parent){path.push(absolute(p));p=p.parent}return path.reverse()}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=n.x+dx,y=n.y+dy,k=x+","+y,g=n.g+step;
   if(nodes.has(k)&&nodes.get(k).g<=g)continue;
   const b={x:start.x+x*step,y:start.y+y*step};
   if(!clearLine(a,b,blocked))continue;
   const next={x,y,g,f:g+heuristic(x,y),parent:n};nodes.set(k,next);push(next);
  }
 }
 return [];
}
let cache=null;
function waypoint(state,target){
 const r=Math.max(7,(target.r||24)-4),obstacle=(x,y)=>blocked(x,y,3,state.map);
 if(distance(state,target)<=r)return target;
 if(clearLine(state,approach(state,target,r),obstacle)){cache=null;return target}
 const key=state.map+":"+target.x+":"+target.y+":"+r;
 if(!cache||cache.key!==key||distance(state,cache.start)>12){
  const start={x:state.x,y:state.y};
  let path=findPath(start,target,r,obstacle,6);
  if(!path.length)path=findPath(start,target,r,obstacle,3);
  cache={key,start,path};
 }
 // Procura o ponto visível mais distante no trecho inicial para evitar tremulação.
 const path=cache.path;
 let best=null;
 for(const p of path.slice(0,6)){
  if(distance(state,p)<3)continue;
  if(!clearLine(state,p,obstacle))break;
  best=p;
 }
 return best||target;
}
// Ajuda opcional: 120 segundos de jogo ativo sem progresso.
function objectiveStage(flags={}){
 if(!flags.letterRead)return {key:"letter",destination:"mimi_bedroom"};
 if(flags.ravi_companion_unlocked)return {key:"forest",destination:"glowwood_forest"};
 if(flags.puzzle_pages_complete)return {key:"companion",destination:"library_exterior"};
 if(flags.chapter1_done)return {key:"library",destination:"whisper_library"};
 if(flags.puzzle_fountain_complete)return {key:"bench",destination:"garden_of_hours"};
 if(flags.fountain_solved)return {key:"flower",destination:"garden_of_hours"};
 if(flags.ravi_met)return {key:"fountain",destination:"garden_of_hours"};
 return {key:flags.ravi_tree_asked?"rescue":flags.garden_voice_heard?"meeting":"garden",destination:"garden_of_hours"};
}
function mapDistance(from,destination,objects){
 const queue=[[from,0]],seen=new Set([from]);
 for(let i=0;i<queue.length;i++){
  const [map,steps]=queue[i];
  if(map===destination)return steps;
  for(const door of objects(map))if(door.to&&!seen.has(door.to)){seen.add(door.to);queue.push([door.to,steps+1])}
 }
 return Infinity;
}
function createHintTimer(delay=120000){
 let key=null,closestHops=Infinity,bestMap=null,bestDistance=Infinity,elapsed=0,visible=false;
 function reset(){key=null;closestHops=Infinity;bestMap=null;bestDistance=Infinity;elapsed=0;visible=false}
 function update({stage,map,hops,distance,reached,dt}){
  if(key!==stage){reset();key=stage}
  if(reached){reset();key=stage;return false}
  if(visible)return true;
  if(bestMap===null||hops<closestHops){
   closestHops=hops;bestMap=map;bestDistance=distance;elapsed=0;return false;
  }
  // Só conta progresso real: nova rota mais próxima ou novo recorde de aproximação.
  if(hops===closestHops&&map===bestMap&&distance<=bestDistance-12){
   bestDistance=distance;elapsed=0;return false;
  }
  elapsed+=Math.max(0,dt);
  if(elapsed>=delay)visible=true;
  return visible;
 }
 return {reset,update};
}
const hintTimer=createHintTimer(120000);
let hintRoute=null;
export function resetObjectiveHint(){hintTimer.reset();hintRoute=null;cache=null}
export function updateObjectiveHint(state,dt){
 const stage=objectiveStage(state.flags||{});
 const target=objectiveTarget(state,mapObjects,meeting,raviActor(state));
 if(!target){resetObjectiveHint();return false}
 const routeKey=state.map+":"+stage.destination;
 if(!hintRoute||hintRoute.key!==routeKey)hintRoute={key:routeKey,hops:mapDistance(state.map,stage.destination,mapObjects)};
 const d=distance(state,target);
 return hintTimer.update({stage:stage.key,map:state.map,hops:hintRoute.hops,distance:d,reached:state.map===stage.destination&&d<=(target.r||24),dt});
}

export function drawObjectiveArrow(ctx,state,camera){
 const target=objectiveTarget(state,mapObjects,meeting,raviActor(state));
 if(!target){cache=null;return}
 const point=waypoint(state,target),w=ctx.canvas.width,h=ctx.canvas.height;
 const px=state.x-camera.cx,py=state.y-camera.cy-13;
 let dx=point.x-state.x,dy=point.y-state.y,angle=Math.atan2(dy,dx);
 const near=distance(state,target)<=Math.max(7,(target.r||24)-4);
 let x=px+Math.cos(angle)*26,y=py+Math.sin(angle)*26;
 if(near){x=target.x-camera.cx;y=target.y-camera.cy-23;angle=Math.PI/2}
 x=Math.max(12,Math.min(w-12,x));y=Math.max(29,Math.min(h-12,y));
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle);
 ctx.scale(0.65,0.65);
 ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-5,-6);ctx.lineTo(-2,-2);
 ctx.lineTo(-9,-2);ctx.lineTo(-9,2);ctx.lineTo(-2,2);ctx.lineTo(-5,6);ctx.closePath();
 ctx.lineJoin="round";ctx.strokeStyle="#30243d";ctx.lineWidth=3;ctx.stroke();
 ctx.fillStyle="#ffe39a";ctx.fill();ctx.restore();
}
