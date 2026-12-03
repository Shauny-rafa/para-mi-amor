// C2-01 a C2-03 — roteiro v3.1, nomes atualizados pela autora.
export const PAGES={"x":387,"y":170,"r":36,"name":"Páginas Invisíveis","library":"pages"};
export const NOA={"x":320,"y":264,"r":28,"name":"Noa","library":"noa"};
export const libraryScenes={arrival:[["NOA","Se vieram procurar o catálogo, ele está na mesa."],["RAVI","E se viemos procurar uma fonte que guarda vozes?"],["NOA","..."],["NOA","O catálogo está na mesa da direita."],["MIMI","Boa tentativa."],["NOA","Há registros antigos. Não garanto que sejam confiáveis."],["MIMI","Tudo bem. Nós também não somos."],["RAVI","Ei! Eu sou parcialmente confiável."],["NOA","Essas páginas foram feitas para ser lidas fora da ordem usual."],["MIMI","Por quê?"],["NOA","Porque gente antiga adora complicar a vida de quem vem depois."]],resolved:[[" ","O que ainda não aconteceu pode deixar uma marca. Uma marca não é uma promessa."],["MIMI","Uma lembrança do futuro."],["RAVI","Isso é permitido?"],["MIMI","Aparentemente ninguém perguntou."],["RAVI","Eu vi... uma luz de lanternas. E duas mãos."],["MIMI","Você viu rostos?"],["RAVI","Não. Só pareceu... familiar."],["MIMI","Eu também senti."],["NOA","Se forem a algum lugar por causa disso, procurem sinais que existem no presente. Papel antigo também sabe mentir."],["RAVI","Eu gostei dela."],["MIMI","Ela acabou de chamar sua teoria de mentira."],["RAVI","E fez isso com classe."]]};
export function stepPage(sequence,id){
 const order=["moon","flower","star"];
 if(id!==order[sequence.length])return {sequence:[],correct:false,done:false};
 const next=[...sequence,id];return {sequence:next,correct:true,done:next.length===order.length};
}
export function createPagesPuzzle(){
 const dialog=document.createElement("dialog");
 dialog.id="pages-puzzle";dialog.setAttribute("aria-label","Páginas Invisíveis");
 dialog.style.cssText="width:min(92vw,490px);max-height:94dvh;overflow:auto;background:#30283a;color:#f7edf4;border:2px solid #c4a5c5;border-radius:12px;padding:clamp(10px,2vw,20px);text-align:center;box-shadow:0 8px 32px #16131d";
 dialog.innerHTML='<style>#pages-puzzle::backdrop{background:#17131edb}#pages-puzzle h2{margin:0 0 8px;font-size:clamp(16px,3vw,23px)}#pages-puzzle p{margin:6px 0;font-size:clamp(11px,1.7vw,14px)}#pages-puzzle .seasons{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:12px 0}#pages-puzzle .seasons button{min-width:0;padding:6px 2px;display:grid;justify-items:center;gap:4px;font-size:clamp(10px,2vw,13px);touch-action:manipulation}#pages-puzzle .seasons span{font-size:clamp(20px,5vw,34px);line-height:1.1}#pages-puzzle .seasons button:disabled{background:#486057;color:#e4f5dc;opacity:1}#pages-puzzle .puzzle-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}#pages-puzzle .puzzle-actions button{font-size:12px;padding:6px 9px}#pages-puzzle .puzzle-actions button:disabled{opacity:.5}</style><h2>Páginas Invisíveis</h2><p>“A noite dá o primeiro nome; a flor guarda o segundo; a estrela devolve o terceiro.”</p><div class="seasons"><button data-season="star"><span aria-hidden="true">★</span>Estrela</button><button data-season="moon"><span aria-hidden="true">☾</span>Lua</button><button data-season="flower"><span aria-hidden="true">✿</span>Flor</button></div><p id="season-progress" aria-live="polite"></p><p id="season-feedback" aria-live="polite"></p><div class="puzzle-actions"><button data-puzzle="hint">Dica</button><button data-puzzle="reset">Reiniciar</button><button data-puzzle="solve">Auto-solução</button><button data-puzzle="leave">Sair</button></div>';
 document.body.append(dialog);
 let sequence=[],onSolved=null,onLeave=null,hintCount=0,finished=false;
 const buttons=[...dialog.querySelectorAll("[data-season]")],progress=dialog.querySelector("#season-progress"),feedback=dialog.querySelector("#season-feedback");
 const redraw=()=>{progress.textContent=sequence.length+" / 3 símbolos ativados";for(const b of buttons)b.disabled=finished||sequence.includes(b.dataset.season)};
 const reset=()=>{sequence=[];finished=false;feedback.textContent="";redraw()};
 function finish(){if(finished)return;finished=true;dialog.close();const fn=onSolved;onSolved=null;onLeave=null;fn?.()}
 function leave(){if(!dialog.open)return;dialog.close();const fn=onLeave;onSolved=null;onLeave=null;reset();fn?.()}
 for(const b of buttons)b.onclick=()=>{if(finished)return;const next=stepPage(sequence,b.dataset.season);sequence=next.sequence;feedback.textContent=next.correct?"Uma palavra aparece.":"A tinta desaparece. Tente outra sequência.";redraw();if(next.done)finish()};
 dialog.querySelector('[data-puzzle="hint"]').onclick=()=>{feedback.textContent=["RAVI: A inscrição parece dizer a ordem.","RAVI: Qual símbolo representa a noite?","RAVI: Lua, Flor, Estrela."][Math.min(hintCount++,2)]};
 dialog.querySelector('[data-puzzle="reset"]').onclick=reset;
 dialog.querySelector('[data-puzzle="solve"]').onclick=()=>{if(window.confirm("Resolver automaticamente este enigma?"))finish()};
 dialog.querySelector('[data-puzzle="leave"]').onclick=leave;
 dialog.addEventListener("cancel",e=>{e.preventDefault();leave()});
 for(const event of ["contextmenu","dragstart","selectstart"])dialog.addEventListener(event,e=>e.preventDefault());
 return {get open(){return dialog.open},show(solved,left){onSolved=solved;onLeave=left;hintCount=0;reset();dialog.showModal();buttons[0].focus({preventScroll:true})}};
}

export function libraryObjects(state){
 if(state.map!=="whisper_library"||!state.flags?.chapter1_done)return [];
 return [PAGES];
}
export function drawLibraryDetails(ctx,state,camera){
 if(state.map!=="whisper_library"||!state.flags?.library_intro||state.flags?.puzzle_pages_complete)return;
 const x=PAGES.x-camera.cx,y=PAGES.y-camera.cy-21;
 ctx.save();ctx.globalAlpha=.5+.3*Math.sin(performance.now()/450);ctx.fillStyle="#e6d5fb";
 ctx.fillRect(x,y-3,1,7);ctx.fillRect(x-3,y,7,1);ctx.restore();
}
