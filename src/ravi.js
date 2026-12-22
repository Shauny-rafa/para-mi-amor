import {FOREST_BENCH} from "./forest.js?v=4";
import {COURTYARD_WAIT,stationStoryWait} from "./chapter4.js?v=4";
// Roteiro v3.1: encontro C1-01/C1-02 e companhia C2-03.
// A companhia livre exige a conclusão futura do puzzle da biblioteca.
export const scene={"arrival":[["VOZ","Não, não, não!—"],["VOZ","Eu falei para você não fazer isso!"],["MIMI","...Com quem ela está falando?"]],"meeting":[["RAVI","Se você é uma árvore mágica, sua educação é péssima."],["MIMI","..."],["RAVI","..."],["MIMI","Você está discutindo com uma árvore?"],["RAVI","Estou negociando."],["MIMI","E quem está ganhando?"],["RAVI","A árvore. Mas é temporário."],["MIMI","Claro."],["RAVI","Você veio ajudar ou comentar minha derrota?"],["MIMI","Estou vendo você perder pra uma árvore, pff."],["RAVI","E vai ficar vendo enquanto eu sofro aqui??"]],"replies":[["Eu cobro por resgates de árvores.",[["RAVI","Pago com gratidão uns três Lúmen."],["MIMI","Você está devendo à árvore também?"]]],["Fica quietinha. Vou ajudar.",[["RAVI","Mal me conhece e já está mandando em mim."],["MIMI","Você prefere continuar pendurada?"],["RAVI","Desculpa vou ficar quieta"]]],["Por que você subiu aí?",[["RAVI","Investigação muito séria."],["MIMI","Isso explica o pq de estar presa?"],["RAVI","Essa parte é confidencial."]]]],"rescue":[["RAVI","Pouso impecável."],["MIMI","Você quase beijou o chão."],["RAVI","Era minha intenção. Agradecer pela recepção."],["MIMI","Que pessoa peculiar."],["RAVI","Ravenna."],["RAVI","Mas se você falar Ravenna com essa cara séria, vou achar que fiz alguma coisa errada."],["RAVI","Me chama de Ravi."],["MIMI","..."],["RAVI","O quê?"],["MIMI","Seu nome é Ravenna?"],["RAVI","É. Tô sendo procurada?"],["MIMI","Talvez por uma árvore."],["RAVI","Essa não conta."],["MIMI","Mimi."],["RAVI","Prazer, Mimi!"],["RAVI","Eu estava tentando pegar aquela flor."],["MIMI","Valia quase morrer?"],["RAVI","Eu não ia morrer. Ia só passar vergonha."],["MIMI","Conseguiu."],["RAVI","Ela era muito bonitinha, valia a pena!"],["RAVI","E o que você faz aqui?"],["MIMI","Hoje eu recebi uma carta na minha letra, endereçada a uma desconhecida."],["RAVI","Nossa. E eu achei que meu dia tinha sido estranho."],["MIMI","A desconhecida se chama Ravenna."],["RAVI","..."],["RAVI","Tá. Agora fiquei preocupada também."]],"unlock":[["RAVI","Posso ir com você até o bosque?"],["MIMI","A gente acabou de sair da biblioteca."],["RAVI","É uma ótima distância para começar."],["MIMI","Você tem algum lugar para estar?"],["RAVI","Tenho. Aqui, por enquanto."]],"unlockReplies":[["Tá. Mas sem se perder.",[["RAVI","Eu? Nunca. A árvore que se perdeu em mim."]]],["Eu queria te chamar, na verdade.",[["RAVI","Você podia ter começado por aí."]]],["Vamos ver se você sabe acompanhar.",[["RAVI","Desafio aceito."]]]]};
export const meeting={"map":"garden_of_hours","x":333,"y":100,"landingY":132};
let actor=null,route=[],replan=0,rescueTime=0,pierYield=null;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function resetRavi(){actor=null;route=[];replan=0;rescueTime=0;pierYield=null}
export function raviActor(state){return actor?.map===state.map?actor:null}
function make(map,x,y){return {map,x,y,facing:"down",moving:false,walkPhase:0,following:false}}
function spot(state,blocked,others){
 for(let r=20;r<=80;r+=4)for(const [dx,dy] of [[0,r],[0,-r],[r,0],[-r,0],[r,r],[-r,r],[r,-r],[-r,-r]]){
  const x=Math.round((state.x+dx)/4)*4,y=Math.round((state.y+dy)/4)*4;
  if(!blocked(x,y,5,state.map)&&!others.some(n=>dist(n,{x,y})<15))return [x,y]
 }return null;
}
function benchPending(state){return !!(state.flags?.puzzle_flowers_gate_complete&&!state.flags?.forest_bench_done)}
function benchCandidates(bench){return [[bench.x-35,bench.y+5],[bench.x+35,bench.y+5],[bench.x-34,bench.y+13],[bench.x+34,bench.y+13]]}
function benchSpot(state,blocked,others,bench){
 const candidates=benchCandidates(bench);
 return candidates.find(([x,y])=>!blocked(x,y,5,state.map)&&Math.hypot(x-state.x,y-state.y)>=14&&!others.some(o=>Math.hypot(o.x-x,o.y-y)<13))||null;
}
function benchPath(state,n,target,blocked,others){
 const step=4,originX=n.x,originY=n.y;
 const safe=(x,y)=>!blocked(x,y,5,state.map)&&Math.hypot(x-state.x,y-state.y)>=Math.min(13,Math.hypot(n.x-state.x,n.y-state.y))&&!others.some(o=>Math.hypot(x-o.x,y-o.y)<Math.min(12,Math.hypot(n.x-o.x,n.y-o.y)));
 const key=(x,y)=>x+","+y,q=[[0,0]],prev=new Map([["0,0",null]]);let goal=null;
 for(let i=0;i<q.length&&i<45000;i++){
  const [x,y]=q[i],px=originX+x*step,py=originY+y*step;
  if(Math.hypot(px-target[0],py-target[1])<=3){goal=[x,y];break}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const a=x+dx,b=y+dy,k=key(a,b);
   if(prev.has(k))continue;
   if(!safe(originX+a*step,originY+b*step)||!safe(originX+(x+a)*step/2,originY+(y+b)*step/2))continue;
   prev.set(k,[x,y]);q.push([a,b]);
  }
 }
 if(!goal)return [];
 const out=[];while(goal){out.push([originX+goal[0]*step,originY+goal[1]*step]);goal=prev.get(key(...goal))}
 return out.reverse().slice(1);
}
export function raviAtForestBench(state){
 const n=raviActor(state);
 return !!(n&&n.benchArrived&&dist(n,FOREST_BENCH)<=42);
}
function updateBenchWalk(dt,state,n,blocked,others){
 n.following=false;
 if(n.benchArrived){n.moving=false;faceRavi(state);return}
 n.benchRetry=Math.max(0,(n.benchRetry||0)-dt);
 if(!n.benchTarget||!n.benchRoute?.length){
  if(n.benchRetry>0){n.moving=false;return}
  n.benchTarget=benchSpot(state,blocked,others,FOREST_BENCH);
  n.benchRetry=500;
  if(!n.benchTarget){n.moving=false;return}
  if(Math.hypot(n.x-n.benchTarget[0],n.y-n.benchTarget[1])<=4){n.benchArrived=true;n.moving=false;n.facing="down";return}
  n.benchRoute=benchPath(state,n,n.benchTarget,blocked,others);
 }
 let budget=Math.max(0,dt*.075),traveled=0;
 while(budget>.001&&n.benchRoute?.length){
  const [tx,ty]=n.benchRoute[0],dx=tx-n.x,dy=ty-n.y;
  if(Math.abs(dx)+Math.abs(dy)<.001){n.benchRoute.shift();continue}
  const a=Math.abs(dx)>.001?Math.sign(dx)*Math.min(budget,Math.abs(dx)):0;
  const b=a?0:Math.sign(dy)*Math.min(budget,Math.abs(dy)),x=n.x+a,y=n.y+b;
  if(blocked(x,y,5,state.map)||dist(state,{x,y})<Math.min(13,dist(state,n))||others.some(o=>dist(o,{x,y})<Math.min(12,dist(o,n)))){n.benchRoute=[];n.benchRetry=0;break}
  n.x=x;n.y=y;n.facing=a?a>0?"right":"left":b>0?"down":"up";
  const used=Math.abs(a)+Math.abs(b);if(used<.001)break;
  traveled+=used;budget-=used;
 }
 n.moving=traveled>0;
 if(n.moving)n.walkPhase=(n.walkPhase||0)+traveled/.075;
 if(n.benchTarget&&Math.hypot(n.x-n.benchTarget[0],n.y-n.benchTarget[1])<=4){n.benchArrived=true;n.benchRoute=[];n.moving=false;n.facing="down"}
}
export function syncRavi(state,blocked,others=[]){
 const f=state.flags||{};
 if(rescueTime)return;
 // Espera narrativa independente do modo de companhia escolhido pela jogadora.
 if(stationStoryWait(f)){
  if(state.map!=="station_exterior"){actor=null;route=[];return}
  if(actor?.map!==state.map||!actor.storyWaiting){
   const candidates=[COURTYARD_WAIT,{x:194,y:376},{x:132,y:369}];
   const p=candidates.find(p=>!blocked(p.x,p.y,5,state.map)&&dist(p,state)>12&&!others.some(o=>dist(p,o)<13))||candidates.find(p=>!blocked(p.x,p.y,5,state.map));
   actor=p?make(state.map,p.x,p.y):null;
   if(actor){actor.storyWaiting=true;actor.facing="left"}
   route=[];replan=0;
  }
  return;
 }
 if(actor?.storyWaiting){delete actor.storyWaiting;route=[];replan=0}
 // A cena do banco tem prioridade sobre o modo livre, sem apagar a preferência.
 if(benchPending(state)){
  if(state.map!=="glowwood_forest"){actor=null;route=[];return}
  if(actor?.map!==state.map){
   const p=benchSpot(state,blocked,others,FOREST_BENCH);
   if(p){actor=make(state.map,...p);actor.benchArrived=true}
   else {const q=spot(state,blocked,others);actor=q?make(state.map,...q):null}
   route=[];replan=0;
  }
  return;
 }
 if(f.ravi_companion_unlocked&&state.raviMode==="follow"){
  if(actor?.map!==state.map){const p=spot(state,blocked,others);actor=p?make(state.map,...p):null;route=[];replan=0}
  if(actor)delete actor.homeWaiting;
  return;
 }
 if(f.ravi_companion_unlocked&&state.raviMode==="wait"&&state.raviWait?.map===state.map){
  if(actor?.map!==state.map){const p=state.raviWait;actor=!blocked(p.x,p.y,5,p.map)&&dist(p,state)>12?make(p.map,p.x,p.y):null;if(!actor){const q=spot(state,blocked,others);if(q)actor=make(state.map,...q)}}
  return;
 }
 if(f.ravi_companion_unlocked){
  const p=state.raviDismiss;
  if(state.raviMode==="dismiss"&&p?.map===state.map){
   if(f.postgame_active){
    // Only choose a nearby free point if Mimi is standing on the fixed waiting spot.
    // Return to the anchor after she moves away; never wander off to another map.
    const options=[p,{map:p.map,x:p.x+18,y:p.y},{map:p.map,x:p.x,y:p.y+18},{map:p.map,x:p.x+24,y:p.y+12},{map:p.map,x:p.x-18,y:p.y+20}];
    const clear=q=>!blocked(q.x,q.y,5,q.map)&&dist(q,state)>13&&!others.some(o=>dist(o,q)<14);
    if(actor?.map===p.map&&actor.homeWaiting){
     if((actor.x!==p.x||actor.y!==p.y)&&clear(p)&&dist(actor,state)>18){actor.x=p.x;actor.y=p.y;actor.facing="down"}
    }else{
     const q=options.find(clear)||options.find(q=>!blocked(q.x,q.y,5,q.map));
     actor=q?make(p.map,q.x,q.y):null;if(actor)actor.homeWaiting=true;
    }
    return;
   }
   if(actor?.map!==state.map){const q=!blocked(p.x,p.y,5,p.map)&&dist(p,state)>12?[p.x,p.y]:spot(state,blocked,others);actor=q?make(state.map,...q):null}
   return;
  }
  actor=null;return;
 }
 if(f.chapter1_done&&(state.map==="whisper_library"||state.map==="library_exterior")){
  if(actor?.map!==state.map){const pos=state.map==="whisper_library"?[365,265]:[350,382];const p={x:pos[0],y:pos[1]};const ok=!blocked(p.x,p.y,5,state.map)&&dist(p,state)>14&&!others.some(n=>dist(n,p)<15);const q=ok?pos:spot(state,blocked,others);actor=q?make(state.map,...q):null}
  if(actor){actor.raised=false;actor.moving=false}return;
 }
 if(state.map!==meeting.map||!f.letterRead){actor=null;return}
 if(actor?.map!==state.map){
  if(f.puzzle_fountain_complete)actor=make(state.map,303,270);
  else if(f.fountain_intro||f.fountain_solved)actor=make(state.map,400,290);
  else actor=make(state.map,meeting.x,f.ravi_met?meeting.landingY:meeting.y);
 }
 actor.moving=false;actor.raised=!f.ravi_met;
}
export function startRescue(){if(actor){rescueTime=1;actor.raised=false}}
export function tickRescue(dt){if(!rescueTime||!actor)return false;rescueTime+=dt;const p=Math.min(1,rescueTime/420);actor.y=meeting.y+(meeting.landingY-meeting.y)*p;actor.raised=false;if(p===1){rescueTime=0;return true}return false}
export function setRaviMode(state,mode){state.raviMode=mode;route=[];replan=0;if(mode==="wait"&&actor)state.raviWait={map:actor.map,x:actor.x,y:actor.y};else delete state.raviWait;if(mode==="dismiss"){if(actor)state.raviDismiss={map:actor.map,x:actor.x,y:actor.y}}else delete state.raviDismiss}
function pierArea(p){return p.x>=426&&p.x<=466&&p.y>=378&&p.y<=486}
function lakePersonalSpace(state,n){return state.map==="reflection_lake"&&!pierArea(state)&&!pierArea(n)}
function raviBlocks(state,x,y,n){
 if(!n||n.raised)return false;
 if(state.map==="reflection_lake"&&pierYield&&(pierArea(state)||pierArea({x,y})||pierArea(n)))return false;
 const radius=lakePersonalSpace(state,n)&&!pierArea({x,y})?16:11;
 return Math.hypot(n.x-x,n.y-y)<radius&&Math.hypot(n.x-x,n.y-y)<=Math.hypot(n.x-state.x,n.y-state.y);
}
export function raviCollision(state,x,y){return raviBlocks(state,x,y,raviActor(state))}
export function isPierBlock(state,x,y){
 const n=raviActor(state);
 return state.map==="reflection_lake"&&!!state.flags?.ravi_companion_unlocked&&!!n&&!pierYield&&(pierArea(state)||pierArea({x,y}))&&pierArea(n)&&raviBlocks(state,x,y,n);
}
function pierExitRoute(state,n,blocked,others,findPath){
 const targets=[[470,480],[470,492],[446,500],[438,492]];
 for(const target of targets){
  if(blocked(target[0],target[1],5,state.map)||others.some(o=>Math.hypot(o.x-target[0],o.y-target[1])<14))continue;
  if(Math.hypot(n.x-target[0],n.y-target[1])<=3)return [];
  const path=findPath(state,n,target,blocked,others);
  if(path.length)return path;
 }
 // A passagem estreita pode obrigar Ravi a passar ao lado de Mimi.
 for(const target of targets){
  if(blocked(target[0],target[1],5,state.map))continue;
  const path=findPath({...state,x:-1000,y:-1000},n,target,blocked,[]);
  if(path.length)return path;
 }
 return [];
}
export function beginPierYield(state,blocked,others=[]){
 const n=raviActor(state);if(!n)return;
 route=[];replan=0;n.following=false;n.moving=false;
 pierYield={actor:n,path:pierExitRoute(state,n,blocked,others,benchPath),walking:true};
}
export function tickPierYield(dt,state,blocked){
 const p=pierYield,n=raviActor(state);
 if(!p||!p.walking)return true;
 if(state.map!=="reflection_lake"||n!==p.actor){pierYield=null;return true}
 let budget=Math.max(0,dt*.10),traveled=0;
 while(budget>.001&&p.path.length){
  const [tx,ty]=p.path[0],dx=tx-n.x,dy=ty-n.y,d=Math.abs(dx)+Math.abs(dy);
  if(d<.001){p.path.shift();continue}
  const a=Math.abs(dx)>.001?Math.sign(dx)*Math.min(budget,Math.abs(dx)):0;
  const b=a?0:Math.sign(dy)*Math.min(budget,Math.abs(dy)),x=n.x+a,y=n.y+b;
  if(blocked(x,y,5,state.map)){p.path=[];break}
  n.x=x;n.y=y;n.facing=a?a>0?"right":"left":b>0?"down":"up";
  const used=Math.abs(a)+Math.abs(b);traveled+=used;budget-=used;
 }
 n.moving=traveled>0;n.walkPhase=(n.walkPhase||0)+traveled/.10;
 if(p.path.length)return false;
 p.walking=false;n.moving=false;faceRavi(state);
 // Mesmo se a rota ficar indisponível, a colisão fica liberada até Mimi sair.
 return true;
}
export function faceRavi(state){if(actor){let dx=state.x-actor.x,dy=state.y-actor.y;actor.facing=Math.abs(dx)>Math.abs(dy)?dx>0?"right":"left":dy>0?"down":"up";actor.moving=false}}
function path(state,n,blocked,others){
 const step=4,sx=Math.round(n.x/step)*step,sy=Math.round(n.y/step)*step;
 const minGap=lakePersonalSpace(state,n)?18:14,goalGap=lakePersonalSpace(state,n)?28:24;
 const safe=(x,y)=>!blocked(x,y,5,state.map)&&!others.some(a=>dist(a,{x,y})<13)&&dist(state,{x,y})>=minGap;
 if(!safe(sx,sy))return [];
 const key=(x,y)=>x+","+y,q=[[sx,sy]],prev=new Map([[key(sx,sy),null]]);
 let dest=null;
 for(let i=0;i<q.length&&i<14000;i++){
  const [x,y]=q[i];if(dist({x,y},state)<=goalGap){dest=[x,y];break}
  for(const [dx,dy] of [[step,0],[-step,0],[0,step],[0,-step]]){const a=x+dx,b=y+dy,k=key(a,b);if(!prev.has(k)&&safe(a,b)){prev.set(k,[x,y]);q.push([a,b])}}
 }
 if(!dest)return [];
 const out=[];while(dest){out.push(dest);dest=prev.get(key(...dest))}return out.reverse();
}
export function updateRavi(dt,state,blocked,others){
 syncRavi(state,blocked,others);
 const n=raviActor(state);
 if(pierYield&&(state.map!=="reflection_lake"||n!==pierYield.actor)){pierYield=null}
 if(!n)return;
 if(stationStoryWait(state.flags)){n.moving=false;n.following=false;n.walkPhase=0;return}
 if(pierYield){
  if(pierYield.walking||pierArea(state)){n.moving=false;return}
  pierYield=null;route=[];replan=0;
 }
 if(benchPending(state)&&state.map==="glowwood_forest"){updateBenchWalk(dt,state,n,blocked,others);return}
 if(n.benchArrived||n.benchTarget){delete n.benchArrived;delete n.benchTarget;delete n.benchRoute;delete n.benchRetry;route=[];replan=0}
 if(!state.flags?.ravi_companion_unlocked||state.raviMode!=="follow"){n.moving=false;n.following=false;n.walkPhase=0;return}
 const separation=dist(n,state),wide=lakePersonalSpace(state,n);
 if(separation<=(wide?24:20)||(!n.following&&separation<(wide?30:26))){route=[];n.moving=false;n.following=false;n.walkPhase=0;return}
 n.following=true;
 replan-=dt;
 const atNode=!route.length||dist(n,{x:route[0][0],y:route[0][1]})<.1;
 if(!route.length||(replan<=0&&atNode)){route=path(state,n,blocked,others);replan=350}
 let budget=Math.max(0,dt*.052),traveled=0;
 while(budget>.001&&route.length){
  const p=route[0],dx=p[0]-n.x,dy=p[1]-n.y;
  if(Math.abs(dx)+Math.abs(dy)<.1){route.shift();continue}
  const a=Math.abs(dx)>.05?Math.sign(dx)*Math.min(budget,Math.abs(dx)):0;
  const b=a?0:Math.sign(dy)*Math.min(budget,Math.abs(dy));
  const x=n.x+a,y=n.y+b;
  if(blocked(x,y,5,state.map)||dist(state,{x,y})<(lakePersonalSpace(state,n)&&!pierArea({x,y})?18:14)||others.some(o=>dist(o,{x,y})<13)){route=[];replan=0;break}
  n.x=x;n.y=y;n.facing=a?a>0?"right":"left":b>0?"down":"up";
  const used=Math.abs(a)+Math.abs(b);if(used<.001)break;
  traveled+=used;budget-=used;
 }
 n.moving=traveled>0;
 if(n.moving)n.walkPhase=(n.walkPhase||0)+traveled/.052;
}

/* Participação narrativa temporária, mesmo quando Ravi não está no modo seguir. */
export function stageForestRavi(state,blocked,others=[],position=null){
 const previous=actor,oldRoute=route,oldReplan=replan;
 const current=raviActor(state);
 const p=position&&!blocked(position.x,position.y,5,state.map)?[position.x,position.y]:current?[current.x,current.y]:spot(state,blocked,others);
 if(p){actor=make(state.map,...p);actor.facing=position?.facing||"down";actor.raised=!!position?.raised;if(!position)faceRavi(state)}
 return ()=>{actor=previous;route=oldRoute;replan=oldReplan;if(actor){actor.moving=false;actor.raised=false}};
}
