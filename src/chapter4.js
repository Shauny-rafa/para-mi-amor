// Capítulo IV — Quanto Tempo Ainda Temos: C4-01 a C4-03.
export const CLOCK={"x":320,"y":287,"r":36,"name":"Relógio de Duas Vozes","c4":"clock"},MARKS=[{"x":255,"y":306,"r":23,"name":"Inscrição 1","c4":"mark","index":0},{"x":385,"y":306,"r":23,"name":"Inscrição 2","c4":"mark","index":1},{"x":255,"y":158,"r":23,"name":"Inscrição 3","c4":"mark","index":2},{"x":389,"y":158,"r":23,"name":"Inscrição 4","c4":"mark","index":3}],RULES=["Uma carta atravessa uma possibilidade quando uma lembrança encontra eco.","A correspondência leva palavras, não pessoas.","Nenhuma mensagem torna um futuro obrigatório.","A assinatura pode sobreviver quando o remetente e o caminho já não podem ser vistos."],scenes={"arrival":[["RAVI","Eu esperava trilhos."],["MIMI","Talvez o trem esteja atrasado há cem anos."],["RAVI","Esse comentário foi tão específico que agora estou desconfiada."]],"silas":[["SILAS","Aqui, o relógio não avisa partidas. Ele avisa encontros."],["MIMI","Encontros com quem?"],["SILAS","Essa é a parte que ninguém consegue registrar direito."],["RAVI","Você gosta de respostas vagas."],["SILAS","Trabalho numa estação sem horários. É uma habilidade."]],"intro":[["RAVI","Dessa vez eu fico com o painel da direita."],["MIMI","Por quê?"],["RAVI","Porque ele combina com o meu lado bonito."],["MIMI","Você escolheu o lado direito da sala."],["RAVI","E eu estou linda nele."]],"solved":[["MIMI","De novo."],["RAVI","O mesmo minuto."],["MIMI","O que aconteceu na minha casa..."],["RAVI","Talvez tenha acontecido aqui também. Só que em outro momento."]],"rules":[["MIMI","Então a carta pode ser de um amanhã que nunca vai acontecer."],["RAVI","Pode."],["MIMI","E mesmo assim estar aqui."],["RAVI","Está."],["MIMI","Por que chegou a mim? Era para você."],["RAVI","Talvez porque você precisava ler."],["MIMI","Isso não é resposta."],["RAVI","É a única coisa que tenho."],["MIMI","Talvez eu tenha escrito isso. Em algum lugar."],["RAVI","Talvez. Mas a gente não sabe."],["MIMI","Você fala como se não fosse importante."],["RAVI","Eu acho importante. Só acho que não é a única coisa importante."]]};
export function chapter4Stage(f={}){
 if(!f.chapter3_done)return null;
 if(f.correspondence_rules_known)return {key:"c4_next",destination:"instant_station",point:null,objective:"Correspondência investigada. A próxima cena ainda será desbloqueada."};
 if(f.puzzle_double_clock_complete){const p=MARKS.find(m=>!(f.clock_rules_read||[]).includes(m.index));return {key:"clock_rule_"+(p?.index??"done"),destination:"instant_station",point:p||CLOCK,objective:"Examine as quatro inscrições da estação ("+(f.clock_rules_read||[]).length+"/4)."}}
 return {key:f.station_intro?"double_clock":"station_intro",destination:"instant_station",point:CLOCK,objective:f.station_intro?"Ative o Relógio de Duas Vozes.":"Investigue o Relógio de Duas Vozes na Estação dos Instantes."};
}
export function chapter4Objects(state){
 const f=state.flags||{};if(!f.chapter3_done||state.map!=="instant_station")return [];
 return f.puzzle_double_clock_complete?[...MARKS,CLOCK]:[CLOCK];
}
export function clockSolved(a,b){return a===5&&b===7}
export function clockPath(state,start,target,blocked,others=[]){
 const step=4,ox=start.x,oy=start.y,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const safe=(x,y)=>!blocked(x,y,5,state.map)&&dist({x,y},state)>=Math.min(14,dist(start,state))&&!others.some(o=>dist({x,y},o)<Math.min(13,dist(start,o)));
 const key=(x,y)=>x+","+y,queue=[[0,0]],prev=new Map([["0,0",null]]);
 let end=null;
 for(let i=0;i<queue.length&&i<30000;i++){
  const [x,y]=queue[i],px=ox+x*step,py=oy+y*step;
  if(Math.hypot(px-target.x,py-target.y)<=3){end=[x,y];break}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const a=x+dx,b=y+dy,k=key(a,b);
   if(!prev.has(k)&&safe(ox+a*step,oy+b*step)&&safe(ox+(x+a)*step/2,oy+(y+b)*step/2)){prev.set(k,[x,y]);queue.push([a,b])}
  }
 }
 if(!end)return null;const out=[];while(end){out.push([ox+end[0]*step,oy+end[1]*step]);end=prev.get(key(...end))}
 return out.reverse().slice(1);
}
export function createClockPuzzle(){
 const d=document.createElement("dialog");d.id="double-clock-puzzle";d.setAttribute("aria-label","Relógio de Duas Vozes");
 d.style.cssText="width:min(94vw,560px);max-height:92dvh;overflow:auto;background:#15121c;color:white;border:2px solid #e7dfed;padding:12px;text-align:center;font-family:Determination,monospace";
 d.innerHTML='<h2 style="margin:4px">Relógio de Duas Vozes</h2><p>Uma voz guarda cinco pétalas; outra responde sete batidas.</p><div class="clock-dials" style="display:grid;grid-template-columns:1fr 1fr;gap:12px"></div><p class="clock-status" aria-live="polite"></p><div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px"><button data-a="confirm">Sincronizar</button><button data-a="hint">Dica</button><button data-a="reset">Reiniciar</button><button data-a="solve">Auto-solução</button><button data-a="exit">Sair</button></div>';
 document.body.append(d);
 const board=d.querySelector(".clock-dials"),status=d.querySelector(".clock-status");let values=[0,0],hints=0,done=null,cancel=null;
 function render(){
  board.replaceChildren();
  values.forEach((v,i)=>{
   const b=document.createElement("button");b.type="button";b.style.cssText="display:grid;justify-items:center;gap:5px;padding:8px;min-width:0;touch-action:manipulation;background:#25212d;border:1px solid #b5a6c7";
   const label=document.createElement("span");label.textContent=i?"RAVI":"MIMI";label.style.color=i?"#d3a6f3":"#f4bbd5";
   const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 100 100");svg.style.cssText="width:min(100%,120px);max-height:26dvh";
   const add=(tag,attrs)=>{const el=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);svg.append(el);return el};
   add("circle",{cx:50,cy:50,r:44,fill:"#15121c",stroke:i?"#be9cda":"#e7a4ba","stroke-width":2});
   for(let j=0;j<12;j++){const a=j*Math.PI/6-Math.PI/2;add("circle",{cx:50+34*Math.cos(a),cy:50+34*Math.sin(a),r:j===v?3:1.6,fill:"#e7dfed"})}
   const a=v*Math.PI/6-Math.PI/2;add("line",{x1:50,y1:50,x2:50+29*Math.cos(a),y2:50+29*Math.sin(a),stroke:i?"#be9cda":"#e7a4ba","stroke-width":3,"stroke-linecap":"round"});add("circle",{cx:50,cy:50,r:3,fill:"#fff"});
   const value=document.createElement("strong");value.textContent=String(v);value.style.fontSize="22px";
   b.append(label,svg,value);b.setAttribute("aria-label",(i?"Ravi":"Mimi")+", "+v+", girar");b.onclick=()=>{values[i]=(values[i]+1)%12;status.textContent="";render()};board.append(b);
  });
 }
 function close(ok){if(!d.open)return;d.close();const cb=ok?done:cancel;done=cancel=null;cb?.()}
 function confirm(){if(clockSolved(...values)){close(true)}else status.textContent="As duas vozes não estão em sintonia. Tente novamente."}
 d.querySelector('[data-a="confirm"]').onclick=confirm;
 d.querySelector('[data-a="hint"]').onclick=()=>{status.textContent=["RAVI: A inscrição fala de duas quantidades.","RAVI: Pétalas para Mimi, batidas para mim.","RAVI: Cinco e sete. Agora vamos sincronizar."][Math.min(hints++,2)]};
 d.querySelector('[data-a="reset"]').onclick=()=>{values=[0,0];status.textContent="";render()};
 d.querySelector('[data-a="solve"]').onclick=()=>{if(window.confirm("Resolver automaticamente este enigma?")){values=[5,7];confirm()}};
 d.querySelector('[data-a="exit"]').onclick=()=>close(false);d.addEventListener("cancel",e=>{e.preventDefault();close(false)});
 for(const e of ["contextmenu","dragstart","selectstart"])d.addEventListener(e,ev=>ev.preventDefault());
 return {get open(){return d.open},show(onDone,onCancel){done=onDone;cancel=onCancel;hints=0;values=[0,0];status.textContent="";render();d.showModal()}};
}
export function drawClockGround(ctx,state){
 const f=state.flags||{};if(state.map!=="instant_station"||!f.chapter3_done)return;
 ctx.save();
 if(f.puzzle_double_clock_complete||f.clock_flash){
  const alpha=f.clock_flash?.9:.65;
  ctx.globalAlpha=alpha;ctx.fillStyle="#bda9ed";ctx.fillRect(247,124,21,10);ctx.fillStyle="#a8dfff";ctx.fillRect(371,124,21,10);ctx.globalAlpha=1;
  ctx.fillStyle="#201c30";ctx.fillRect(302,99,36,13);ctx.fillStyle="#ffe7b5";ctx.font="bold 9px monospace";ctx.textAlign="center";ctx.fillText("17:17",320,109);
 }
 if(f.puzzle_double_clock_complete){
  for(const p of MARKS){ctx.globalAlpha=(f.clock_rules_read||[]).includes(p.index)?.55:.9;ctx.fillStyle="#473d68";ctx.fillRect(p.x-6,p.y-7,12,9);ctx.fillStyle="#e9d9fd";ctx.fillRect(p.x-4,p.y-6,8,6);ctx.fillStyle="#a988d5";ctx.fillRect(p.x-2,p.y-4,4,2)}
 }
 ctx.restore();
}
