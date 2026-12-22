import {createKitchenStep,KITCHEN_STEPS,KITCHEN_COLORS,SHAPES,TOPPINGS,W,H} from "./cooking-gestures.js";
import {drawKitchen,drawFinishedDish} from "./cooking-art.js?v=2";
import {drawFoodAsset,loadKitchenAssets,RECIPE_ASSET} from "./cooking-assets.js?v=1";
const el=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt!=null)a.textContent=txt;if(cls)a.className=cls;return a};
const btn=(text,fn)=>{const b=el("button",text);b.type="button";b.onclick=fn;return b};
function bar(container,...children){const e=el("div",null,"kitchen-buttons");e.append(...children);container.append(e);return e}
function chooser(container,options,onPick,selected,colors=false){
 const group=el("div",null,"kitchen-choices");group.setAttribute("role","group");
 const buttons=options.map(([id,label])=>{const b=btn(colors?"":label,()=>{onPick(id);for(const [j,b] of buttons.entries())b.setAttribute("aria-pressed",String(options[j][0]===id))});if(colors){const swatch=el("span",null,"kitchen-swatch");swatch.style.background=id;b.append(swatch);b.setAttribute("aria-label",label)}b.setAttribute("aria-pressed",String(id===selected));return b});
 group.append(...buttons);container.append(group);return group;
}
export function openCookingStep(container,kind,recipe,recipeId,{index,total,onNext}){
 const engine=createKitchenStep(kind,recipe),state=engine.state;
 container.classList.add("kitchen-mode");
 const header=el("div",null,"kitchen-stage-head"),instruction=el("p",KITCHEN_STEPS[kind][1],"kitchen-instruction"),step=el("span",index+" / "+total,"kitchen-step-counter");header.append(instruction,step);container.append(header);
 const board=el("canvas",null,"kitchen-board");board.width=W;board.height=H;board.tabIndex=0;board.setAttribute("aria-label",KITCHEN_STEPS[kind][0]+". Use o mouse ou toque. Com o teclado, setas movem o cursor e espaço segura ou solta.");container.append(board);
 const ctx=board.getContext("2d");
 const status=el("div",null,"kitchen-status"),progress=el("progress");progress.max=1;progress.value=0;progress.setAttribute("aria-label","Progresso da etapa");
 const copy=el("p","","kitchen-feedback");copy.setAttribute("aria-live","polite");status.append(progress,copy);container.append(status);
 const tools=el("div",null,"kitchen-tool-controls");container.append(tools);
 let finished=false,raf=0,prev=performance.now(),activePointer=null,keyboard=false,cursor={x:320,y:176},lastProgress=-1,lastFeedback="";
 function setTemp(v){engine.setTemperature(v);drawKitchen(ctx,engine,recipeId)}
 if(kind==="forno"||kind==="derreter"){
  const label=el("label",kind==="forno"?"Temperatura do forno":"Temperatura do chocolate","kitchen-temperature"),range=el("input"),readout=el("span",state.temp+" °C");
  range.type="range";range.min=kind==="forno"?100:20;range.max=kind==="forno"?240:90;range.step=1;range.value=state.temp;range.setAttribute("aria-label",label.textContent);
  range.oninput=()=>{setTemp(range.value);readout.textContent=state.temp+" °C"};label.append(range,readout);tools.append(label,el("p",kind==="forno"?"Faixa ideal: 165–190 °C":"Faixa ideal nesta atividade: 38–75 °C","kitchen-caption"));
  if(kind==="forno"){const b=btn("Começar a assar",()=>{engine.startOven();b.disabled=true;b.textContent="Assando..."});tools.append(b)}
 }
 if(kind==="moldes")chooser(tools,SHAPES,id=>engine.setShape(id),state.shape);
 if(kind==="decorar"){
  chooser(tools,KITCHEN_COLORS.map((c,i)=>[c,["Rosa","Lilás","Creme","Verde","Roxo","Vermelho","Dourado","Azul"][i]]),id=>engine.setColor(id),state.color,true);
  tools.append(btn("Limpar cobertura",()=>engine.clearDecor()))
 }
 if(kind==="toppings"){
  chooser(tools,TOPPINGS,id=>engine.setTopping(id),state.topping);tools.append(btn("Remover último enfeite",()=>engine.undoTopping()))
 }
 function normalize(e){const b=board.getBoundingClientRect();return {x:Math.max(0,Math.min(W,(e.clientX-b.left)*W/b.width)),y:Math.max(0,Math.min(H,(e.clientY-b.top)*H/b.height))}}
 board.addEventListener("pointerdown",e=>{if(activePointer!==null)return;e.preventDefault();if(keyboard&&state.held)engine.end(cursor,true);keyboard=false;activePointer=e.pointerId;board.setPointerCapture?.(e.pointerId);engine.begin(normalize(e));drawKitchen(ctx,engine,recipeId)});
 board.addEventListener("pointermove",e=>{if(activePointer!==e.pointerId)return;e.preventDefault();engine.move(normalize(e));drawKitchen(ctx,engine,recipeId)});
 function release(e,cancel=false){if(activePointer!==e.pointerId)return;const point=normalize(e);if(!cancel&&state.held)engine.move(point);engine.end(point,cancel);activePointer=null;drawKitchen(ctx,engine,recipeId)}
 board.addEventListener("pointerup",e=>release(e));board.addEventListener("pointercancel",e=>release(e,true));board.addEventListener("lostpointercapture",e=>{if(activePointer===e.pointerId){engine.end(state.pointer,true);activePointer=null}});
 board.addEventListener("keydown",e=>{
  if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"," ","Enter"].includes(e.key))return;e.preventDefault();e.stopPropagation();if(activePointer!==null)return;
  if(!keyboard){cursor={...state.pointer};keyboard=true}
  if(e.key===" "||e.key==="Enter"){if(e.repeat)return;if(state.held)engine.end(cursor);else engine.begin(cursor)}
  else{const amount=e.shiftKey?35:12;cursor={x:Math.max(0,Math.min(W,cursor.x+(e.key==="ArrowRight"?amount:e.key==="ArrowLeft"?-amount:0))),y:Math.max(0,Math.min(H,cursor.y+(e.key==="ArrowDown"?amount:e.key==="ArrowUp"?-amount:0)))};engine.move(cursor)}
 });
 board.addEventListener("blur",()=>{if(keyboard&&state.held)engine.end(cursor,true);keyboard=false});
 const next=btn(index===total?"Finalizar receita":"Próxima etapa",()=>{if(finished||!engine.allowFinish())return;finished=true;cancelAnimationFrame(raf);recipe.mistakes=(recipe.mistakes||0)+state.errors;onNext()});
 next.disabled=!engine.allowFinish();next.className="kitchen-next";bar(container,next);
 function render(t){
  if(finished||!board.isConnected||!board.closest("dialog")?.open)return;
  const dt=Math.min(100,Math.max(0,t-prev));prev=t;if(!document.hidden)engine.tick(dt);
  drawKitchen(ctx,engine,recipeId);
  if(keyboard){ctx.save();ctx.beginPath();ctx.arc(cursor.x,cursor.y,9,0,Math.PI*2);ctx.strokeStyle="#fdf7df";ctx.lineWidth=3;ctx.stroke();ctx.strokeStyle="#54355d";ctx.lineWidth=1;ctx.stroke();ctx.restore()}
  if(state.progress!==lastProgress){progress.value=state.progress;lastProgress=state.progress}
  const hint=state.kind==="despejar"&&state.ingredientIdx<state.ingredients.length?"Próximo: "+state.ingredients[state.ingredientIdx]:state.kind==="montar"&&state.ingredientIdx<4?"Próximo: "+["queijo","tomate","folhas","pão"][state.ingredientIdx]:"";
  const text=[hint,state.feedback|| (state.done?"Pronto!":"")].filter(Boolean).join(" · ");
  if(text!==lastFeedback){copy.textContent=text;lastFeedback=text}
  next.disabled=!engine.allowFinish();raf=requestAnimationFrame(render)
 }
 drawKitchen(ctx,engine,recipeId);raf=requestAnimationFrame(render);
 return {engine,dispose(){finished=true;cancelAnimationFrame(raf)}}
}
export function appendDishPreview(container,recipe,id){const c=el("canvas",null,"kitchen-preview");c.width=W;c.height=H;c.setAttribute("aria-label","Prato preparado");container.append(c);const render=()=>drawFinishedDish(c.getContext("2d"),recipe,id);render();loadKitchenAssets().then(()=>{if(c.isConnected)render()});return c}

export function appendRecipeIcon(button,id){const c=el("canvas",null,"kitchen-recipe-icon");c.width=140;c.height=86;c.setAttribute("aria-hidden","true");button.prepend(c);const render=()=>{const ctx=c.getContext("2d");ctx.clearRect(0,0,c.width,c.height);if(!drawFoodAsset(ctx,RECIPE_ASSET[id],70,43,132,82))c.hidden=true;else c.hidden=false};render();loadKitchenAssets().then(()=>{if(c.isConnected)render()});return c}
