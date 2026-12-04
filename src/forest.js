// C2-04 a C2-06 — roteiro v3.1.
export const GATE={"x":416,"y":181,"r":36,"name":"Portão das Flores","forest":"gate"},PETAL={"x":416,"y":68,"r":22,"name":"Pétala do Portão","forest":"petal"},FOREST_BENCH={"x":479,"y":111,"r":42,"name":"Banco da clareira","forest":"bench"},RETURN_PATH={"x":432,"y":630,"r":30,"name":"Caminho de volta"};
export const FOREST_BENCH_SOLID=[458,101,42,10];
export const GATE_BARRIER=[394,174,46,13];
export const forestScenes={"walk":[["RAVI","Então, Mimi, você sempre anda com cara de quem está resolvendo um crime?"],["MIMI","Ta falando que eu pareço uma detetive?"],["RAVI","Uma bem bonita. Mas isso conta como um crime?"],["MIMI","Conta se eu disser que conta."]],"gate":[["MIMI","Tem uma inscrição arranhada."],["RAVI","Azul, rosa, branco e roxo..."],["MIMI","Você já está indo no mecanismo de cima, né?"],["RAVI","Eu sempre olho pra cima pois sou confiante!"],["MIMI","Igual da última vez?."],["RAVI","Você não vai esquecer a árvore tão cedo né?"],["MIMI","Talvez."]],"petal":[["VOZ","Não precisa saber tudo agora."],["RAVI","Eu conheço essa sensação."],["MIMI","A de estar debaixo de um guarda-chuva?"],["RAVI","A de confiar em alguém, mesmo quando não tem certeza de nada."],["MIMI","..."],["RAVI","Não era uma indireta. Talvez um pouquinho."],["MIMI","Claro que não."]],"bench":[["RAVI","Aquela lembrança... você viu as duas pessoas?"],["MIMI","Não dava para ver direito."],["RAVI","Uma parecia você."],["MIMI","Você está inventando."],["RAVI","Eu estava olhando. Não é a mesma coisa."],["MIMI","Então talvez eu tenha parecido comigo porque você estava pensando em mim."],["RAVI","Talvez."],["MIMI","..."],["RAVI","Você ficou vermelha?"],["MIMI","É o reflexo das flores."],["RAVI","As flores são azuis."],["MIMI","Flores inconvenientes."]],"return":[["RAVI","Quando isso acabar, você vai parar de conversar comigo?"],["MIMI","Você pretende voltar a discutir com árvores?"],["RAVI","Não muda de assunto."],["MIMI","Não sei. A gente pode continuar conversando."],["RAVI","Boa. Eu queria."],["MIMI","Você fala isso como se fosse fácil."],["RAVI","Às vezes é. Se eu gosto de estar perto de alguém..."],["MIMI","..."],["RAVI","Bem, de qualquer forma eu posso sempre esperar quando estiver disponível pra falar comigo."],[" ","Um brilho percorre a página recuperada, revelando o desenho de água e céu."],["MIMI","Lago dos Reflexos."],["RAVI","Próximo lugar que vai tentar nos derrubar?"],["MIMI","Espero que não."]]};
export function stepFlower(sequence,id){
 const order=["blue","pink","white","purple"];
 if(id!==order[sequence.length])return {sequence:[],correct:false,done:false};
 const next=[...sequence,id];return {sequence:next,correct:true,done:next.length===order.length};
}
export function createForestPuzzle(){
 const dialog=document.createElement("dialog");
 dialog.id="forest-puzzle";dialog.setAttribute("aria-label","Portão das Flores");
 dialog.style.cssText="width:min(92vw,490px);max-height:94dvh;overflow:auto;background:#30283a;color:#f7edf4;border:2px solid #c4a5c5;border-radius:12px;padding:clamp(10px,2vw,20px);text-align:center;box-shadow:0 8px 32px #16131d";
 dialog.innerHTML='<style>#forest-puzzle::backdrop{background:#17131edb}#forest-puzzle h2{margin:0 0 8px;font-size:clamp(16px,3vw,23px)}#forest-puzzle p{margin:6px 0;font-size:clamp(11px,1.7vw,14px)}#forest-puzzle .seasons{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:12px 0}#forest-puzzle .seasons button{min-width:0;padding:6px 2px;display:grid;justify-items:center;gap:4px;font-size:clamp(10px,2vw,13px);touch-action:manipulation}#forest-puzzle .seasons span{font-size:clamp(20px,5vw,34px);line-height:1.1}#forest-puzzle .seasons button:disabled{background:#486057;color:#e4f5dc;opacity:1}#forest-puzzle .puzzle-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}#forest-puzzle .puzzle-actions button{font-size:12px;padding:6px 9px}#forest-puzzle .puzzle-actions button:disabled{opacity:.5}</style><h2>Portão das Flores</h2><p>“Quatro entalhes coloridos. Ravi mantém a argola firme.”</p><div class="seasons"><button data-season="purple"><span style="color:#c08cf0" aria-hidden="true">✿</span>Roxa</button><button data-season="white"><span style="color:#fff9ef" aria-hidden="true">✿</span>Branca</button><button data-season="blue"><span style="color:#7dc9fa" aria-hidden="true">✿</span>Azul</button><button data-season="pink"><span style="color:#f5a7cc" aria-hidden="true">✿</span>Rosa</button></div><p id="season-progress" aria-live="polite"></p><p id="season-feedback" aria-live="polite"></p><div class="puzzle-actions"><button data-puzzle="hint">Dica</button><button data-puzzle="reset">Reiniciar</button><button data-puzzle="solve">Auto-solução</button><button data-puzzle="leave">Sair</button></div>';
 document.body.append(dialog);
 let sequence=[],onSolved=null,onLeave=null,hintCount=0,finished=false;
 const buttons=[...dialog.querySelectorAll("[data-season]")],progress=dialog.querySelector("#season-progress"),feedback=dialog.querySelector("#season-feedback");
 const redraw=()=>{progress.textContent=sequence.length+" / 4 flores ativadas";for(const b of buttons)b.disabled=finished||sequence.includes(b.dataset.season)};
 const reset=()=>{sequence=[];finished=false;feedback.textContent="";redraw()};
 function finish(){if(finished)return;finished=true;dialog.close();const fn=onSolved;onSolved=null;onLeave=null;fn?.()}
 function leave(){if(!dialog.open)return;dialog.close();const fn=onLeave;onSolved=null;onLeave=null;reset();fn?.()}
 for(const b of buttons)b.onclick=()=>{if(finished)return;const next=stepFlower(sequence,b.dataset.season);sequence=next.sequence;feedback.textContent=next.correct?"O entalhe brilha.":"As flores se apagam. Tente novamente.";redraw();if(next.done)finish()};
 dialog.querySelector('[data-puzzle="hint"]').onclick=()=>{feedback.textContent=["RAVI: Lembra das cores que vimos na inscrição?","RAVI: Começa pela azul e depois a rosa.","RAVI: Azul, Rosa, Branca, Roxa."][Math.min(hintCount++,2)]};
 dialog.querySelector('[data-puzzle="reset"]').onclick=reset;
 dialog.querySelector('[data-puzzle="solve"]').onclick=()=>{if(window.confirm("Resolver automaticamente este enigma?"))finish()};
 dialog.querySelector('[data-puzzle="leave"]').onclick=leave;
 dialog.addEventListener("cancel",e=>{e.preventDefault();leave()});
 for(const event of ["contextmenu","dragstart","selectstart"])dialog.addEventListener(event,e=>e.preventDefault());
 return {get open(){return dialog.open},show(solved,left){onSolved=solved;onLeave=left;hintCount=0;reset();dialog.showModal();buttons[0].focus({preventScroll:true})}};
}


export function forestObjects(state){
 if(state.map!=="glowwood_forest")return [];
 const f=state.flags||{};
 if(!f.ravi_companion_unlocked)return [GATE];
 if(!f.forest_gate_open&&!f.puzzle_flowers_gate_complete)return [GATE];
 if(!f.puzzle_flowers_gate_complete)return [PETAL];
 if(!f.forest_bench_done)return [FOREST_BENCH];
 return [];
}
export function drawForestDetails(ctx,state,camera){
 if(state.map!=="glowwood_forest")return;
 const f=state.flags||{},open=f.forest_gate_open||f.puzzle_flowers_gate_complete;
 ctx.save();ctx.translate(-camera.cx,-camera.cy);
 if(!open){
  for(let i=0;i<3;i++){ctx.strokeStyle=i%2?"#789463":"#385c49";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(394,175+i*4);ctx.bezierCurveTo(405,169+i*5,426,190-i*4,440,176+i*4);ctx.stroke()}
  for(let i=0;i<4;i++){ctx.fillStyle=["#75b9ec","#dfa1bc","#f4ebda","#a67ac4"][i];ctx.fillRect(399+i*11,179+(i%2)*3,3,3)}
 }
 if(open&&!f.puzzle_flowers_gate_complete){
  ctx.globalAlpha=.65+.35*Math.sin(performance.now()/230);ctx.fillStyle="#f7d6f9";
  ctx.fillRect(PETAL.x-2,PETAL.y-5,5,3);ctx.fillRect(PETAL.x,PETAL.y-7,2,7);ctx.globalAlpha=1;
 }

 ctx.restore();
}

// Banco reutilizado do cenário do lago. A máscara recorta o piso em volta.
export function drawForestBench(ctx,source){
 if(!source?.complete||!source.naturalWidth)return;
 const x=FOREST_BENCH.x-21,y=FOREST_BENCH.y-20;
 ctx.save();ctx.translate(x,y);
 ctx.beginPath();
 ctx.rect(1,1,40,14);ctx.rect(2,14,5,6);ctx.rect(35,14,5,6);ctx.rect(5,14,33,3);
 ctx.clip();ctx.drawImage(source,184,463,42,20,0,0,42,20);ctx.restore();
}
