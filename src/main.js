import {visibleNPCs,updateNPCs,syncNPCs,npcCollision,talkNPC,resetNPCs} from "./npcs.js?v=2";
import {initialState,saveGame,loadGame} from "./state.js";
import {drawWorld,blocked,safePosition,updatePet,resetPet,petPosition,petAction,mapObjects,mapName,changeMap} from "./world.js?v=10";
import {showDialogue} from "./dialogue.js";
const $=id=>document.getElementById(id),canvas=$("game"),ctx=canvas.getContext("2d");ctx.imageSmoothingEnabled=false;
const ui={dialogue:$("dialogue"),speaker:$("speaker"),dialogueText:$("dialogue-text"),choices:$("choices"),dialogueNext:$("dialogue-next")};
let state=safePosition(initialState()),keys=new Set(),last=0,moveClock=0,timeClock=0,interactions=0;
// O teclado e os toques são independentes; cada dedo possui seu próprio estado.
const touchPointers=new Map();
const directionKeys={up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight"};
function renderTouchState(){
 for(const b of document.querySelectorAll("[data-dir]"))b.classList.toggle("is-held",Array.from(touchPointers.values()).some(p=>p.key===directionKeys[b.dataset.dir]));
}
function clearInputs(){keys.clear();touchPointers.clear();renderTouchState()}
function activeTouch(){return Array.from(touchPointers.values()).at(-1)?.key}
// Documento original enviado pela autora; a imagem permanece intacta.
const letterDialog=$("letter-document"),letterImage=$("letter-image"),letterClose=$("letter-close"),letterZoom=$("letter-zoom"),letterViewport=$("letter-viewport");
function openLetter(){
 if(letterDialog.open)return;
 clearInputs();state.moving=false;
 letterDialog.classList.remove("zoomed");
 letterZoom.textContent="Ampliar";letterZoom.setAttribute("aria-pressed","false");
 letterViewport.scrollTop=0;letterViewport.scrollLeft=0;
 letterDialog.showModal();letterClose.focus({preventScroll:true});
}
function closeLetter(){
 if(!letterDialog.open)return;
 const read=letterImage.complete&&letterImage.naturalWidth>0;
 letterDialog.close();clearInputs();
 if(read){state.flags=state.flags||{};state.flags.letterRead=true;setObjective("Vá até a porta do quarto.");}
}
letterClose.addEventListener("click",closeLetter);
letterDialog.addEventListener("cancel",e=>{e.preventDefault();closeLetter()});
letterDialog.addEventListener("close",clearInputs);
letterZoom.addEventListener("click",()=>{
 const zoom=letterDialog.classList.toggle("zoomed");
 letterZoom.textContent=zoom?"Reduzir":"Ampliar";
 letterZoom.setAttribute("aria-pressed",String(zoom));
 letterViewport.scrollTop=0;letterViewport.scrollLeft=0;
});
letterImage.addEventListener("error",()=>{$("letter-error").hidden=false;letterImage.hidden=true;letterZoom.hidden=true});
for(const event of ["contextmenu","dragstart","selectstart"])letterDialog.addEventListener(event,e=>e.preventDefault());
function sequence(speaker,lines,onClose=()=>{}){let i=0;const next=()=>{if(i<lines.length)say(speaker,lines[i++],next);else onClose()};next()}
function setObjective(t){state.objective=t;$("objective").textContent=t}
function say(speaker,text,next){showDialogue(ui,{speaker,text},next)}
function draw(){drawWorld(ctx,state);const o=nearest();$("interact-touch").textContent=o?.to?"ENTRAR":o?.npc?"CONVERSAR":"INTERAGIR";$("objective").textContent=o?.to?"E / Interagir: "+o.name:o?.npc?"Conversar: "+o.name:state.objective;$("chapter-label").textContent=state.chapter;$("status").textContent=mapName(state.map)+" · Dia "+state.day+" · "+String(Math.floor(state.minute/60)).padStart(2,"0")+":"+String(state.minute%60).padStart(2,"0")}
function nearest(){const candidates=[...mapObjects(state.map),...visibleNPCs(state.map).map(n=>({x:n.x,y:n.y,r:24,name:n.name,npc:n.id}))];if(state.map==="mimi_bedroom")candidates.push({...petPosition(),r:18,name:"Cuppy"});return candidates.map(o=>({...o,d:Math.hypot(o.x-state.x,o.y-state.y)})).filter(o=>o.d<=o.r).sort((a,b)=>a.d-b.d)[0]}
function interact(){if(letterDialog.open||!started||!$("menu").classList.contains("hidden"))return;if(!ui.dialogue.classList.contains("hidden")){ui.dialogueNext.click();return}const o=nearest();if(!o)return;
if(o.npc){const n=talkNPC(o.npc,state);if(n){clearInputs();state.moving=false;sequence(n.name.toUpperCase(),n.lines,clearInputs)}return}
if(o.name==="Cuppy"){showDialogue(ui,{speaker:"CUPPY",text:"Cuppy se aproxima de Mimi.",nextLabel:"Voltar"},()=>{});for(const [label,msg] of [["Fazer carinho","Cuppy fecha os olhinhos, contente."],["Alimentar","Cuppy come um pouco da comida da sua tigela."]]){const b=document.createElement("button");b.textContent=label;b.onclick=()=>{petAction();say("CUPPY",msg,()=>{})};ui.choices.append(b)}return}
if(o.to){if(!changeMap(state,o)){say("","O mapa ainda não está disponível. Tente novamente.",()=>{});return}clearInputs();syncNPCs(state,blocked);if(state.flags?.letterRead){setObjective(state.map==="mimi_bedroom"?"Explore seu quarto.":"Explore: "+mapName(state.map)+".")}else if(state.map!=="mimi_bedroom"){setObjective("Volte ao quarto e investigue a escrivaninha.")}else setObjective("Explore seu quarto.");return}
if(o.name==="Escrivaninha"){if(!state.flags?.letterRead)sequence("MIMI",o.lines,openLetter);else openLetter();return}
sequence("MIMI",o.lines); }
function paused(){return !started||letterDialog.open||!ui.dialogue.classList.contains("hidden")||!$("menu").classList.contains("hidden")}
function move(dt){
 state.moving=false;
 if(paused())return;
 let dx=0,dy=0;
 const touch=activeTouch();
 const held=(arrow,letter)=>touch?touch===arrow:keys.has(arrow)||keys.has(letter);
 if(held("ArrowUp","w"))dy=-1;
 else if(held("ArrowDown","s"))dy=1;
 else if(held("ArrowLeft","a"))dx=-1;
 else if(held("ArrowRight","d"))dx=1;
 if(!dx&&!dy)return;
 state.facing=dy<0?"up":dy>0?"down":dx<0?"left":"right";
 const nx=state.x+dx*dt*0.045,ny=state.y+dy*dt*0.045;
 if(!blocked(nx,ny,3,state.map)&&!npcCollision(state,nx,ny)){state.x=nx;state.y=ny;state.moving=true;}
}
function frame(t){
 const dt=Math.min(40,t-last||16);last=t;
 if(!paused()){timeClock+=dt;while(timeClock>=6000){timeClock-=6000;state.minute++;if(state.minute>=1440){state.minute=0;state.day++;}}}
 if(!paused())updateNPCs(dt,state,blocked);move(dt);if(!paused())updatePet(dt,state);draw();requestAnimationFrame(frame);
}
window.addEventListener("keydown",e=>{if(letterDialog.open){if(e.key==="Escape"){e.preventDefault();if(!e.repeat)closeLetter()}else if(e.repeat&&e.key==="Enter")e.preventDefault();return}if(!started)return;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys.add(e.key);if(!e.repeat&&(e.key.toLowerCase()==="e"||e.key==="Enter"))interact();if(e.key==="Escape")toggleMenu()});
window.addEventListener("keyup",e=>keys.delete(e.key));
window.addEventListener("blur",clearInputs);
window.addEventListener("pagehide",clearInputs);
document.addEventListener("visibilitychange",()=>{if(document.hidden)clearInputs()});
function toggleMenu(){if(!started||letterDialog.open)return;clearInputs();$("menu").classList.toggle("hidden")}
$("menu-button").onclick=toggleMenu;
$("interact-touch").onclick=interact;
const controls=document.querySelector(".touch-controls");
const pad=controls.querySelector(".dpad");
// Evita seleção, menus de toque prolongado e arraste nativo somente na área jogável.
for(const surface of [controls,$("game")]){
 for(const event of ["contextmenu","selectstart","dragstart"])surface.addEventListener(event,e=>e.preventDefault());
}
pad.addEventListener("touchstart",e=>e.preventDefault(),{passive:false});
pad.addEventListener("touchmove",e=>e.preventDefault(),{passive:false});
function releaseTouch(e){
 if(touchPointers.delete(e.pointerId))renderTouchState();
}
for(const b of pad.querySelectorAll("[data-dir]")){
 b.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse"&&e.button!==0)return;
  e.preventDefault();if(!started||paused())return;
  touchPointers.set(e.pointerId,{key:directionKeys[b.dataset.dir]});
  try{b.setPointerCapture(e.pointerId)}catch{}
  renderTouchState();
 },{passive:false});
 b.addEventListener("pointermove",e=>{
  if(!touchPointers.has(e.pointerId))return;
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-dir]");
  if(target&&pad.contains(target)){
   const key=directionKeys[target.dataset.dir];
   if(touchPointers.get(e.pointerId).key!==key){touchPointers.delete(e.pointerId);touchPointers.set(e.pointerId,{key});renderTouchState()}
  }
 });
 for(const event of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(event,releaseTouch);
}
// Também libera o movimento se a captura do ponteiro não estiver disponível.
window.addEventListener("pointerup",releaseTouch);
window.addEventListener("pointercancel",releaseTouch);
document.querySelectorAll("[data-menu]").forEach(b=>b.onclick=()=>{const action=b.dataset.menu;if(action==="close"||action==="resume")toggleMenu();if(action==="save")$("menu-status").textContent=saveGame(state)?"Jogo salvo neste navegador.":"Não foi possível salvar.";if(action==="load"){const s=loadGame(state.activeSlot);if(s){clearInputs();state=safePosition(s);resetPet();resetNPCs();syncNPCs(state,blocked);setObjective(state.objective);$("menu-status").textContent="Jogo carregado."}else $("menu-status").textContent="Ainda não há salvamento neste espaço."}});
let started=false;
const slotSelect=$("start-slot");
function refreshSlots(){for(const option of slotSelect.options){const n=Number(option.value),saved=loadGame(n);option.textContent="Partida "+(n+1)+(saved?" — Dia "+saved.day:" — Vazia");}$("start-continue").disabled=!loadGame(Number(slotSelect.value));}
function begin(resume){const slot=Number(slotSelect.value),saved=loadGame(slot);if(resume&&!saved)return;if(!resume&&saved&&!window.confirm("Iniciar uma nova partida neste espaço? O salvamento anterior só será substituído ao salvar."))return;state=safePosition(resume?saved:{...initialState(),activeSlot:slot});resetPet();resetNPCs();syncNPCs(state,blocked);interactions=0;timeClock=0;clearInputs();started=true;$("start-screen").classList.add("hidden");setObjective(state.objective);if(!resume)say("MIMI","Se eu voltar a dormir agora, ainda conta como ter vivido o dia?",()=>{});}
$("title-play").onclick=()=>{$("title-actions").classList.add("hidden");$("slot-panel").classList.remove("hidden");refreshSlots()};$("title-back").onclick=()=>{$("slot-panel").classList.add("hidden");$("title-actions").classList.remove("hidden")};slotSelect.onchange=refreshSlots;$("start-new").onclick=()=>begin(false);$("start-continue").onclick=()=>begin(true);refreshSlots();requestAnimationFrame(frame);
