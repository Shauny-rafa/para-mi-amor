// Roteiro v3.1: encontro C1-01/C1-02 e companhia C2-03.
// A companhia livre exige a conclusão futura do puzzle da biblioteca.
export const scene={"arrival":[["VOZ","Não, não, não—!"],["VOZ","Eu falei para você não fazer isso!"],["MIMI","...Com quem ela está falando?"]],"meeting":[["RAVI","Se você é uma árvore mágica, sua educação é péssima."],["MIMI","..."],["RAVI","..."],["MIMI","Você está discutindo com uma árvore?"],["RAVI","Estou negociando."],["MIMI","E quem está ganhando?"],["RAVI","A árvore. Mas é temporário."],["MIMI","Claro."],["RAVI","Você veio ajudar ou comentar minha derrota?"],["MIMI","Estou vendo como você perde pra uma árvore, pff."],["RAVI","Tem ingressos? Porque eu não autorizei."]],"replies":[["Eu cobro por resgates de árvores.",[["RAVI","Pago com gratidão. Ela vale uns três Lúmen."],["MIMI","Você está devendo à árvore também?"]]],["Fica quietinha. Vou ajudar.",[["RAVI","Mal me conhece e já está mandando em mim."],["MIMI","Você prefere continuar pendurada?"]]],["Por que você subiu aí?",[["RAVI","Investigação muito séria."],["MIMI","Isso explica a pose?"],["RAVI","Essa parte é confidencial."]]]],"rescue":[["RAVI","Pouso impecável."],["MIMI","Você quase beijou o chão."],["RAVI","Era minha intenção. Agradecer pela recepção."],["MIMI","Que pessoa peculiar."],["RAVI","Ravenna. Mas se você falar Ravenna com essa cara séria, vou achar que fiz alguma coisa errada. Me chama de Ravi."],["MIMI","..."],["RAVI","O quê?"],["MIMI","Seu nome é Ravenna?"],["RAVI","É. Tô sendo procurada?"],["MIMI","Talvez por uma árvore."],["RAVI","Essa não conta."],["MIMI","Mimi."],["RAVI","Prazer, Mimi. Meio torto, mas prazer."],["RAVI","Eu estava tentando pegar aquela flor."],["MIMI","Valia quase morrer?"],["RAVI","Eu não ia morrer. Ia só passar vergonha."],["MIMI","Conseguiu."],["RAVI","Ela... parecia me chamar. Sei que soa bobo."],["MIMI","Hoje eu recebi uma carta na minha letra, endereçada a uma desconhecida."],["RAVI","Nossa. E eu achei que meu dia tinha sido estranho."],["MIMI","A desconhecida se chama Ravenna."],["RAVI","..."],["RAVI","Tá. Agora fiquei preocupada também."]],"unlock":[["RAVI","Posso ir com você até o bosque?"],["MIMI","A gente acabou de sair da biblioteca."],["RAVI","É uma ótima distância para começar."],["MIMI","Você tem algum lugar para estar?"],["RAVI","Tenho. Aqui, por enquanto."]],"unlockReplies":[["Tá. Mas sem se perder.",[["RAVI","Eu? Nunca. A árvore se perdeu em mim."]]],["Eu queria te chamar, na verdade.",[["RAVI","Você podia ter começado por aí."]]],["Vamos ver se você sabe acompanhar.",[["RAVI","Desafio aceito."]]]]};
export const meeting={"map":"garden_of_hours","x":333,"y":100,"landingY":132};
let actor=null,route=[],replan=0,rescueTime=0;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function resetRavi(){actor=null;route=[];replan=0;rescueTime=0}
export function raviActor(state){return actor?.map===state.map?actor:null}
function make(map,x,y){return {map,x,y,facing:"down",moving:false,walkPhase:0,following:false}}
function spot(state,blocked,others){
 for(let r=20;r<=80;r+=4)for(const [dx,dy] of [[0,r],[0,-r],[r,0],[-r,0],[r,r],[-r,r],[r,-r],[-r,-r]]){
  const x=Math.round((state.x+dx)/4)*4,y=Math.round((state.y+dy)/4)*4;
  if(!blocked(x,y,5,state.map)&&!others.some(n=>dist(n,{x,y})<15))return [x,y]
 }return null;
}
export function syncRavi(state,blocked,others=[]){
 const f=state.flags||{};
 if(rescueTime)return;
 if(f.ravi_companion_unlocked&&state.raviMode==="follow"){
  if(actor?.map!==state.map){const p=spot(state,blocked,others);actor=p?make(state.map,...p):null;route=[];replan=0}
  return;
 }
 if(f.ravi_companion_unlocked&&state.raviMode==="wait"&&state.raviWait?.map===state.map){
  if(actor?.map!==state.map){const p=state.raviWait;actor=!blocked(p.x,p.y,5,p.map)&&dist(p,state)>12?make(p.map,p.x,p.y):null;if(!actor){const q=spot(state,blocked,others);if(q)actor=make(state.map,...q)}}
  return;
 }
 if(f.ravi_companion_unlocked){
  const p=state.raviDismiss;
  if(state.raviMode==="dismiss"&&p?.map===state.map){if(actor?.map!==state.map){const q=!blocked(p.x,p.y,5,p.map)&&dist(p,state)>12?[p.x,p.y]:spot(state,blocked,others);actor=q?make(state.map,...q):null}return}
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
export function raviCollision(state,x,y){const n=raviActor(state);return !!n&&!n.raised&&dist(n,{x,y})<11&&dist(n,{x,y})<=dist(n,state)}
export function faceRavi(state){if(actor){let dx=state.x-actor.x,dy=state.y-actor.y;actor.facing=Math.abs(dx)>Math.abs(dy)?dx>0?"right":"left":dy>0?"down":"up";actor.moving=false}}
function path(state,n,blocked,others){
 const step=4,sx=Math.round(n.x/step)*step,sy=Math.round(n.y/step)*step;
 const safe=(x,y)=>!blocked(x,y,5,state.map)&&!others.some(a=>dist(a,{x,y})<13)&&dist(state,{x,y})>=14;
 if(!safe(sx,sy))return [];
 const key=(x,y)=>x+","+y,q=[[sx,sy]],prev=new Map([[key(sx,sy),null]]);
 let dest=null;
 for(let i=0;i<q.length&&i<14000;i++){
  const [x,y]=q[i];if(dist({x,y},state)<=24){dest=[x,y];break}
  for(const [dx,dy] of [[step,0],[-step,0],[0,step],[0,-step]]){const a=x+dx,b=y+dy,k=key(a,b);if(!prev.has(k)&&safe(a,b)){prev.set(k,[x,y]);q.push([a,b])}}
 }
 if(!dest)return [];
 const out=[];while(dest){out.push(dest);dest=prev.get(key(...dest))}return out.reverse();
}
export function updateRavi(dt,state,blocked,others){
 syncRavi(state,blocked,others);
 const n=raviActor(state);if(!n)return;
 if(!state.flags?.ravi_companion_unlocked||state.raviMode!=="follow"){n.moving=false;n.following=false;n.walkPhase=0;return}
 const separation=dist(n,state);
 if(separation<=20||(!n.following&&separation<26)){route=[];n.moving=false;n.following=false;n.walkPhase=0;return}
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
  if(blocked(x,y,5,state.map)||dist(state,{x,y})<14||others.some(o=>dist(o,{x,y})<13)){route=[];replan=0;break}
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
