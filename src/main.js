import {scene as raviScene,meeting,raviActor,resetRavi,syncRavi,updateRavi,startRescue,tickRescue,setRaviMode,raviCollision,faceRavi} from "./ravi.js?v=1";
import {visibleNPCs,updateNPCs,syncNPCs,npcCollision,talkNPC,resetNPCs} from "./npcs.js?v=2";
import {initialState,saveGame,loadGame} from "./state.js";
import {drawWorld,blocked,safePosition,updatePet,resetPet,petPosition,petAction,mapObjects,mapName,changeMap} from "./world.js?v=12";
import {drawObjectiveArrow,updateObjectiveHint,resetObjectiveHint} from "./objective-guide.js?v=3";
let hintVisible=false,hintWasActive=false;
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
let rescueBusy=false;
function beats(lines,done=()=>{}){let i=0;const next=()=>{if(i>=lines.length){done();return}const [speaker,text]=lines[i++];say(speaker,text,next)};next()}
function choose(speaker,text,options,onPick){
 showDialogue(ui,{speaker,text},()=>{});ui.dialogueNext.disabled=true;
 for(const [i,label] of options.entries()){
  const b=document.createElement("button");b.textContent=label;b.onclick=()=>{ui.dialogueNext.disabled=false;ui.dialogue.classList.add("hidden");clearInputs();onPick(i)};ui.choices.append(b)
 }
 ui.choices.querySelector("button")?.focus({preventScroll:true});
}
function storyObjective(){
 const f=state.flags||{};
 if(!f.letterRead)return state.map==="mimi_bedroom"?"Explore seu quarto.":"Volte ao quarto e investigue a escrivaninha.";
 if(f.ravi_met)return "Investigue a Fonte das Quatro Estações.";
 if(f.ravi_tree_asked)return "Solte a trepadeira que prende a asa da garota.";
 if(f.garden_voice_heard)return "Investigue o barulho perto da árvore.";
 return "Vá ao Jardim das Horas, passando pela Praça das Lanternas.";
}
function storyArrival(){
 const f=state.flags??={};
 if(state.map==="garden_of_hours"&&f.letterRead&&!f.garden_voice_heard){
  clearInputs();beats(raviScene.arrival,()=>{f.garden_voice_heard=true;state.chapter="CAPÍTULO I — FLORES QUE SE LEMBRAM";setObjective(storyObjective());clearInputs()});return true
 }
 // C2-03 is gated by the future library puzzle; never bypass the story.
 if(state.map==="library_exterior"&&f.ravi_met&&f.puzzle_pages_complete&&!f.ravi_companion_unlocked){
  clearInputs();beats(raviScene.unlock,()=>choose("MIMI","",raviScene.unlockReplies.map(r=>r[0]),i=>beats(raviScene.unlockReplies[i][1],()=>{f.ravi_companion_unlocked=true;f.companion_unlock_reply=i;setRaviMode(state,"follow");syncRavi(state,blocked,visibleNPCs(state.map));setObjective("Vá ao Bosque Luminoso.");clearInputs()})));return true
 }return false
}
function talkRavi(){
 const f=state.flags??={};clearInputs();faceRavi(state);
 if(!f.ravi_met){
  if(!f.garden_voice_heard){storyArrival();return}
  if(f.ravi_tree_asked){rescueBusy=true;startRescue();return}
  beats(raviScene.meeting,()=>choose("MIMI","",raviScene.replies.map(r=>r[0]),i=>beats([...raviScene.replies[i][1],["RAVI","Tá, tá. Uma mãozinha?"]],()=>{f.meeting_reply=i;f.ravi_tree_asked=true;setObjective(storyObjective());clearInputs()})));return
 }
 if(!f.ravi_companion_unlocked){say("RAVI","Tá. Agora fiquei preocupada também.",clearInputs);return}
 const mode=state.raviMode||"dismiss",options=mode==="follow"?["Espera aqui","Até depois"]:mode==="wait"?["Vamos continuar","Até depois"]:["Vamos juntas?","Até depois"];
 choose("RAVI","",options,i=>{setRaviMode(state,i===1?"dismiss":mode==="follow"?"wait":"follow");syncRavi(state,blocked,visibleNPCs(state.map));clearInputs()})
}
function setObjective(t){state.objective=t;$("objective").textContent=t}
function say(speaker,text,next){showDialogue(ui,{speaker,text},next)}
function draw(){const camera=drawWorld(ctx,state);if(camera&&!paused()&&hintVisible)drawObjectiveArrow(ctx,state,camera);const o=nearest();$("interact-touch").textContent=o?.to?"ENTRAR":o?.npc||o?.ravi?"CONVERSAR":"INTERAGIR";$("objective").textContent=o?.to?"E / Interagir: "+o.name:o?.npc||o?.ravi?"Interagir: "+o.name:state.objective;$("chapter-label").textContent=state.chapter;$("status").textContent=mapName(state.map)+" · Dia "+state.day+" · "+String(Math.floor(state.minute/60)).padStart(2,"0")+":"+String(state.minute%60).padStart(2,"0")}
function nearest(){const candidates=[...mapObjects(state.map),...visibleNPCs(state.map).map(n=>({x:n.x,y:n.y,r:24,name:n.name,npc:n.id}))];const ravi=raviActor(state);if(ravi)candidates.push({x:ravi.x,y:ravi.y,r:30,name:state.flags?.ravi_met?"Ravi":state.flags?.ravi_tree_asked?"Trepadeira":"Garota na árvore",ravi:true});if(state.map==="mimi_bedroom")candidates.push({...petPosition(),r:18,name:"Cuppy"});return candidates.map(o=>({...o,d:Math.hypot(o.x-state.x,o.y-state.y)})).filter(o=>o.d<=o.r).sort((a,b)=>a.d-b.d)[0]}
function interact(){if(rescueBusy||letterDialog.open||!started||!$("menu").classList.contains("hidden"))return;if(!ui.dialogue.classList.contains("hidden")){if(!ui.dialogueNext.disabled)ui.dialogueNext.click();return}const o=nearest();if(!o)return;
if(o.ravi){talkRavi();return}
if(o.npc){const n=talkNPC(o.npc,state);if(n){clearInputs();state.moving=false;sequence(n.name.toUpperCase(),n.lines,clearInputs)}return}
if(o.name==="Cuppy"){showDialogue(ui,{speaker:"CUPPY",text:"Cuppy se aproxima de Mimi.",nextLabel:"Voltar"},()=>{});for(const [label,msg] of [["Fazer carinho","Cuppy fecha os olhinhos, contente."],["Alimentar","Cuppy come um pouco da comida da sua tigela."]]){const b=document.createElement("button");b.textContent=label;b.onclick=()=>{petAction();say("CUPPY",msg,()=>{})};ui.choices.append(b)}return}
if(o.to){
 const travel=()=>{if(!changeMap(state,o)){say("","O mapa ainda não está disponível. Tente novamente.",()=>{});return}clearInputs();syncNPCs(state,blocked);syncRavi(state,blocked,visibleNPCs(state.map));setObjective(storyObjective());storyArrival()};
 if(state.raviMode==="wait"&&state.flags?.ravi_companion_unlocked){choose("MIMI","Ravi está esperando aqui.",["Vamos continuar","Até depois"],i=>{setRaviMode(state,i===0?"follow":"dismiss");travel()})}else travel();return
}
if(o.name==="Escrivaninha"){if(!state.flags?.letterRead)sequence("MIMI",o.lines,openLetter);else openLetter();return}
sequence("MIMI",o.lines); }
function paused(){return rescueBusy||!started||letterDialog.open||!ui.dialogue.classList.contains("hidden")||!$("menu").classList.contains("hidden")}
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
 if(!blocked(nx,ny,3,state.map)&&!npcCollision(state,nx,ny)&&!raviCollision(state,nx,ny)){state.x=nx;state.y=ny;state.moving=true;}
}
function frame(t){
 const hintDt=last?Math.min(1000,Math.max(0,t-last)):0;
 const dt=Math.min(40,t-last||16);last=t;
 if(!paused()){timeClock+=dt;while(timeClock>=6000){timeClock-=6000;state.minute++;if(state.minute>=1440){state.minute=0;state.day++;}}}
 if(rescueBusy&&tickRescue(dt)){rescueBusy=false;beats(raviScene.rescue,()=>{state.flags.ravi_met=true;setObjective(storyObjective());syncRavi(state,blocked,visibleNPCs(state.map));clearInputs()})}
 if(!paused())updateNPCs(dt,state,blocked);move(dt);if(!paused()){updatePet(dt,state);updateRavi(dt,state,blocked,visibleNPCs(state.map));storyArrival()}
 const hintActive=!paused()&&!document.hidden;
 if(hintActive)hintVisible=updateObjectiveHint(state,hintWasActive?hintDt:0);
 hintWasActive=hintActive;draw();requestAnimationFrame(frame);
}
window.addEventListener("keydown",e=>{if(letterDialog.open){if(e.key==="Escape"){e.preventDefault();if(!e.repeat)closeLetter()}else if(e.repeat&&e.key==="Enter")e.preventDefault();return}if(!started)return;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys.add(e.key);if(!e.repeat&&(e.key.toLowerCase()==="e"||e.key==="Enter"))interact();if(e.key==="Escape")toggleMenu()});
window.addEventListener("keyup",e=>keys.delete(e.key));
window.addEventListener("blur",clearInputs);
window.addEventListener("pagehide",clearInputs);
document.addEventListener("visibilitychange",()=>{hintWasActive=false;if(document.hidden)clearInputs()});
function toggleMenu(){if(!started||letterDialog.open||rescueBusy||!ui.dialogue.classList.contains("hidden")&&$("menu").classList.contains("hidden"))return;clearInputs();$("menu").classList.toggle("hidden")}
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
document.querySelectorAll("[data-menu]").forEach(b=>b.onclick=()=>{const action=b.dataset.menu;if(action==="close"||action==="resume")toggleMenu();if(action==="save")$("menu-status").textContent=saveGame(state)?"Jogo salvo neste navegador.":"Não foi possível salvar.";if(action==="load"){const s=loadGame(state.activeSlot);if(s){clearInputs();state=safePosition(s);resetObjectiveHint();hintVisible=false;hintWasActive=false;resetPet();resetNPCs();syncNPCs(state,blocked);resetRavi();syncRavi(state,blocked,visibleNPCs(state.map));setObjective(storyObjective());$("menu-status").textContent="Jogo carregado."}else $("menu-status").textContent="Ainda não há salvamento neste espaço."}});
let started=false;
const slotSelect=$("start-slot");
function refreshSlots(){for(const option of slotSelect.options){const n=Number(option.value),saved=loadGame(n);option.textContent="Partida "+(n+1)+(saved?" — Dia "+saved.day:" — Vazia");}$("start-continue").disabled=!loadGame(Number(slotSelect.value));}
function begin(resume){const slot=Number(slotSelect.value),saved=loadGame(slot);if(resume&&!saved)return;if(!resume&&saved&&!window.confirm("Iniciar uma nova partida neste espaço? O salvamento anterior só será substituído ao salvar."))return;state=safePosition(resume?saved:{...initialState(),activeSlot:slot});resetObjectiveHint();hintVisible=false;hintWasActive=false;resetPet();resetNPCs();syncNPCs(state,blocked);resetRavi();syncRavi(state,blocked,visibleNPCs(state.map));rescueBusy=false;interactions=0;timeClock=0;clearInputs();started=true;$("start-screen").classList.add("hidden");setObjective(resume?storyObjective():state.objective);if(resume)storyArrival();if(!resume)say("MIMI","Se eu voltar a dormir agora, ainda conta como ter vivido o dia?",()=>{});}
$("title-play").onclick=()=>{$("title-actions").classList.add("hidden");$("slot-panel").classList.remove("hidden");refreshSlots()};$("title-back").onclick=()=>{$("slot-panel").classList.add("hidden");$("title-actions").classList.remove("hidden")};slotSelect.onchange=refreshSlots;$("start-new").onclick=()=>begin(false);$("start-continue").onclick=()=>begin(true);refreshSlots();requestAnimationFrame(frame);
