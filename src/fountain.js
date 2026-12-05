// Capítulo I, C1-03 a C1-05, roteiro aprovado v3.1.
export const FOUNTAIN={x:416,y:324,r:58,name:"Fonte das Quatro Estações",story:"fountain"};
export const FLOWER={x:416,y:357,r:22,name:"Flor Cristalina",story:"flower"};
export const BENCH={x:303,y:266,r:28,name:"Banco perto da fonte",story:"bench"};
export function fountainObjects(state){
 if(state.map!=="garden_of_hours")return [];
 const f=state.flags||{};
 if(f.chapter1_done)return [FOUNTAIN];
 if(f.puzzle_fountain_complete)return [BENCH,FOUNTAIN];
 if(f.fountain_solved)return [FLOWER,FOUNTAIN];
 return [FOUNTAIN];
}
export const scenes={
 intro:[["MIMI","A carta mencionava uma flor que se lembra de alguém."],["RAVI","Se flores têm memória, espero que aquela tenha esquecido minha queda."],["MIMI","Ela vai contar para todas as outras."],["RAVI","Que maldade..."],["MIMI","Parece uma sequência."],["RAVI","Eu seguro essa peça aqui. Você lida com os símbolos?"],["MIMI","Por que eu?"],["RAVI","Porque você não ficou presa numa árvore hoje."]],
 reflection:[["RAVI","Foi você?"],["MIMI","Se eu soubesse fazer isso ja teria feito."],["RAVI","Mimi... Olha dentro das flores."],["MIMI","Tem duas pessoas ali?"],["RAVI","Aquela parece você."],["MIMI","E a outra parece uma certa idiota que ficou presa numa árvore."],["RAVI","Até nas flores eu sou bonita, né?"],["MIMI","Ravi, foco."],["RAVI","Tá, tá. Mas como a flor conhece a gente?"],["MIMI","A carta dizia que ela se lembrava de alguém."],["RAVI","E se esse alguém for a gente?"],["MIMI","A gente acabou de se conhecer."],["RAVI","Talvez a flor saiba de alguma coisa que a gente não sabe."],["MIMI","Talvez."],["RAVI","Você fala ‘talvez’ quando não quer admitir que já imagina quem seja?"],["MIMI","Você pergunta demais."],["RAVI","E você responde pouco."]],
 reflectionFallback:[["RAVI","Foi você?"],["MIMI","Se eu soubesse fazer isso ja teria feito."],["RAVI","...Eu vi duas pessoas na água."],["MIMI","Também vi."],["RAVI","Mas não deu para ver os rostos."],["MIMI","Talvez fosse só luz."],["RAVI","Você fala ‘talvez’ quando não quer admitir que já imagina quem seja?"],["MIMI","Você pergunta demais."],["RAVI","E você responde pouco."]],
 echo:[["VOZ","Não deixa isso se perder."],["MIMI","Você ouviu?"],["RAVI","Ouvi. Mas não parecia vir de nenhum lugar."],["MIMI","Então a gente ouviu a mesma coisa."],["RAVI","Isso é... bom?"],["MIMI","É alguma coisa."]],
 agreement:[["RAVI","Mimi?"],["MIMI","Hm?"],["RAVI","Você vai mesmo tentar descobrir o que é isso?"],["MIMI","Vou tentar não ser de curiosidade."],["RAVI","Posso ajudar."],["MIMI","Você não conseguiu sair de uma árvore."],["RAVI","Eu consigo outras coisas."],["MIMI","Tipo?"],["RAVI","Fazer perguntas inconvenientes. E alcançar lugares altos quando não fico presa."],["MIMI","Isso pode ser útil. Uma das duas coisas."],["RAVI","Combinado, então?"]],
 replies:[["Só não suba em mais árvores.","Não prometo milagres."],["Pode ser. Não quero fazer isso sozinha.","Então você não vai."],["Ainda não confio em você.","Justo. Eu também acabou de me conhecer sob condições bem suspeitas."]],
 ending:[["RAVI","Tem uma biblioteca na cidade. Se alguém guardou histórias sobre essa fonte maluca, deve ser lá."],["MIMI","A Biblioteca."],["RAVI","Então já temos para onde ir."]]
};
const order=["flower","sun","leaf","snow"];
export function stepSeason(sequence,id){
 if(!order.includes(id))return {sequence:[],correct:false,done:false};
 if(id!==order[sequence.length])return {sequence:[],correct:false,done:false};
 const next=[...sequence,id];return {sequence:next,correct:true,done:next.length===4};
}
export function createFountainPuzzle(){
 const dialog=document.createElement("dialog");
 dialog.id="fountain-puzzle";dialog.setAttribute("aria-label","Fonte das Quatro Estações");
 dialog.style.cssText="width:min(92vw,490px);max-height:94dvh;overflow:auto;background:#30283a;color:#f7edf4;border:2px solid #c4a5c5;border-radius:12px;padding:clamp(10px,2vw,20px);text-align:center;box-shadow:0 8px 32px #16131d";
 dialog.innerHTML='<style>#fountain-puzzle::backdrop{background:#17131edb}#fountain-puzzle h2{margin:0 0 8px;font-size:clamp(16px,3vw,23px)}#fountain-puzzle p{margin:6px 0;font-size:clamp(11px,1.7vw,14px)}#fountain-puzzle .seasons{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:12px 0}#fountain-puzzle .seasons button{min-width:0;padding:6px 2px;display:grid;justify-items:center;gap:4px;font-size:clamp(10px,2vw,13px);touch-action:manipulation}#fountain-puzzle .seasons span{font-size:clamp(20px,5vw,34px);line-height:1.1}#fountain-puzzle .seasons button:disabled{background:#486057;color:#e4f5dc;opacity:1}#fountain-puzzle .puzzle-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}#fountain-puzzle .puzzle-actions button{font-size:12px;padding:6px 9px}#fountain-puzzle .puzzle-actions button:disabled{opacity:.5}</style><h2>Fonte das Quatro Estações</h2><p>“Para abrir caminho ao que foi guardado: nascer, aquecer, mudar, repousar.”</p><div class="seasons"><button data-season="snow"><span aria-hidden="true">❄</span>Neve</button><button data-season="leaf"><span aria-hidden="true">🍂</span>Folha</button><button data-season="flower"><span aria-hidden="true">✿</span>Flor</button><button data-season="sun"><span aria-hidden="true">☀</span>Sol</button></div><p id="season-progress" aria-live="polite"></p><p id="season-feedback" aria-live="polite"></p><div class="puzzle-actions"><button data-puzzle="hint">Dica</button><button data-puzzle="reset">Reiniciar</button><button data-puzzle="solve">Auto-solução</button><button data-puzzle="leave">Sair</button></div>';
 document.body.append(dialog);
 let sequence=[],onSolved=null,onLeave=null,hintCount=0,finished=false;
 const buttons=[...dialog.querySelectorAll("[data-season]")],progress=dialog.querySelector("#season-progress"),feedback=dialog.querySelector("#season-feedback");
 const redraw=()=>{progress.textContent=sequence.length+" / 4 símbolos ativados";for(const b of buttons)b.disabled=finished||sequence.includes(b.dataset.season)};
 const reset=()=>{sequence=[];finished=false;feedback.textContent="";redraw()};
 function finish(){if(finished)return;finished=true;dialog.close();const fn=onSolved;onSolved=null;onLeave=null;fn?.()}
 function leave(){if(!dialog.open)return;dialog.close();const fn=onLeave;onSolved=null;onLeave=null;reset();fn?.()}
 for(const b of buttons)b.onclick=()=>{if(finished)return;const next=stepSeason(sequence,b.dataset.season);sequence=next.sequence;feedback.textContent=next.correct?"A fonte responde.":"A luz se apaga. Tente outra sequência.";redraw();if(next.done)finish()};
 dialog.querySelector('[data-puzzle="hint"]').onclick=()=>{feedback.textContent=["RAVI: Pense na ordem natural das estações.","RAVI: Comece pela estação em que as flores nascem.","RAVI: Flor, Sol, Folha, Neve."][Math.min(hintCount++,2)]};
 dialog.querySelector('[data-puzzle="reset"]').onclick=reset;
 dialog.querySelector('[data-puzzle="solve"]').onclick=()=>{if(window.confirm("Resolver automaticamente este enigma?"))finish()};
 dialog.querySelector('[data-puzzle="leave"]').onclick=leave;
 dialog.addEventListener("cancel",e=>{e.preventDefault();leave()});
 for(const event of ["contextmenu","dragstart","selectstart"])dialog.addEventListener(event,e=>e.preventDefault());
 return {get open(){return dialog.open},show(solved,left){onSolved=solved;onLeave=left;hintCount=0;reset();dialog.showModal();buttons[0].focus({preventScroll:true})}};
}
export function drawFountainDetails(ctx,state,camera,effect){
 if(state.map!=="garden_of_hours")return;
 const f=state.flags||{};ctx.save();ctx.translate(-camera.cx,-camera.cy);
 if(effect>0){const t=Math.max(0,Math.min(1,1-effect/1600));ctx.globalAlpha=Math.sin(Math.PI*t)*.8;ctx.strokeStyle="#f8e8ff";ctx.lineWidth=1;for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(416,324,12+8*i+t*5,4+3*i+t*2,0,0,Math.PI*2);ctx.stroke()}ctx.fillStyle="#d8c4f1";for(const x of [406,425]){ctx.fillRect(x,315,4,4);ctx.fillRect(x-1,319,6,8)}ctx.globalAlpha=1}
 if(f.fountain_solved&&!f.puzzle_fountain_complete){const {x,y}=FLOWER;ctx.fillStyle="#533d73";ctx.fillRect(x-1,y-3,3,4);ctx.fillStyle="#c79bef";ctx.fillRect(x-3,y-7,7,5);ctx.fillRect(x-1,y-9,3,9);ctx.fillStyle="#fff4fd";ctx.fillRect(x,y-6,2,2)}
 ctx.restore();
}
