import {initialState,saveGame,loadGame} from "./state.js";
import {drawWorld} from "./world.js?v=3";
import {showDialogue} from "./dialogue.js";
const $=id=>document.getElementById(id),canvas=$("game"),ctx=canvas.getContext("2d");ctx.imageSmoothingEnabled=false;
const ui={dialogue:$("dialogue"),speaker:$("speaker"),dialogueText:$("dialogue-text"),choices:$("choices"),dialogueNext:$("dialogue-next")};
let state=initialState(),keys=new Set(),last=0,moveClock=0,timeClock=0,interactions=0;
const objects=[{x:160,y:50,r:34,name:"Estante",lines:["Tantos livros. Acho que ja li todos de Guapoduo.","Até agora."]},{x:64,y:65,r:30,name:"Cama",lines:["Se eu voltar a dormir agora, ainda conta como ter vivido o dia?","Não me responde. Prefiro não saber."]},{x:252,y:60,r:30,name:"Janela",lines:["Vespera está tranquila hoje.","É exatamente quando uma coisa absurda resolve acontecer."]},{x:158,y:124,r:28,name:"Escrivaninha",lines:["Pera. Aquilo estava na mesa?","Uma carta."]}];
function setObjective(t){state.objective=t;$("objective").textContent=t}
function say(speaker,text,next){showDialogue(ui,{speaker,text},next)}
function draw(){drawWorld(ctx,state);$("chapter-label").textContent=state.chapter;$("status").textContent="Dia "+state.day+" · "+String(Math.floor(state.minute/60)).padStart(2,"0")+":"+String(state.minute%60).padStart(2,"0")}
function nearest(){return objects.map(o=>({...o,d:Math.hypot(o.x-state.x,o.y-state.y)})).sort((a,b)=>a.d-b.d)[0]}
function interact(){if(!started)return;if(!ui.dialogue.classList.contains("hidden")){ui.dialogueNext.click();return}const o=nearest();if(o.d>38)return;if(o.name==="Escrivaninha"&&interactions<2){interactions=2;setObjective("Examine a carta na escrivaninha.");say("MIMI",o.lines[0],()=>say("MIMI","Para Ravenna, ..."))}else{interactions++;say("MIMI",o.lines[interactions%o.lines.length])}}
function paused(){return !started||!ui.dialogue.classList.contains("hidden")||!$("menu").classList.contains("hidden")}
function move(dt){
 state.moving=false;
 if(paused())return;
 let dx=0,dy=0;
 if(keys.has("ArrowUp")||keys.has("w"))dy=-1;
 else if(keys.has("ArrowDown")||keys.has("s"))dy=1;
 else if(keys.has("ArrowLeft")||keys.has("a"))dx=-1;
 else if(keys.has("ArrowRight")||keys.has("d"))dx=1;
 if(!dx&&!dy)return;
 state.facing=dy<0?"up":dy>0?"down":dx<0?"left":"right";
 const nx=Math.max(16,Math.min(304,state.x+dx*dt*0.045)),ny=Math.max(30,Math.min(158,state.y+dy*dt*0.045));
 const blocked=(x,y)=>[[24,40,78,48],[220,34,66,54],[134,38,48,26]].some(([a,b,w,h])=>x+3>a&&x-3<a+w&&y>b&&y-4<b+h);
 if(!blocked(nx,ny)){state.x=nx;state.y=ny;state.moving=true;}
}
function frame(t){
 const dt=Math.min(40,t-last||16);last=t;
 if(!paused()){timeClock+=dt;while(timeClock>=6000){timeClock-=6000;state.minute++;if(state.minute>=1440){state.minute=0;state.day++;}}}
 move(dt);draw();requestAnimationFrame(frame);
}
window.addEventListener("keydown",e=>{if(!started)return;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys.add(e.key);if(e.key==="e"||e.key==="Enter")interact();if(e.key==="Escape")toggleMenu()});
window.addEventListener("keyup",e=>keys.delete(e.key));
window.addEventListener("blur",()=>keys.clear());
function toggleMenu(){if(!started)return;$("menu").classList.toggle("hidden")}
$("menu-button").onclick=toggleMenu;
$("interact-touch").onclick=interact;
document.querySelectorAll("[data-dir]").forEach(b=>{const k={up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight"}[b.dataset.dir];b.addEventListener("pointerdown",e=>{e.preventDefault();keys.add(k)});["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>keys.delete(k)))});
document.querySelectorAll("[data-menu]").forEach(b=>b.onclick=()=>{const action=b.dataset.menu;if(action==="close"||action==="resume")toggleMenu();if(action==="save")$("menu-status").textContent=saveGame(state)?"Jogo salvo neste navegador.":"Não foi possível salvar.";if(action==="load"){const s=loadGame(state.activeSlot);if(s){state=s;setObjective(state.objective);$("menu-status").textContent="Jogo carregado."}else $("menu-status").textContent="Ainda não há salvamento neste espaço."}});
let started=false;
const slotSelect=$("start-slot");
function refreshSlots(){for(const option of slotSelect.options){const n=Number(option.value),saved=loadGame(n);option.textContent="Partida "+(n+1)+(saved?" — Dia "+saved.day:" — Vazia");}$("start-continue").disabled=!loadGame(Number(slotSelect.value));}
function begin(resume){const slot=Number(slotSelect.value),saved=loadGame(slot);if(resume&&!saved)return;if(!resume&&saved&&!window.confirm("Iniciar uma nova partida neste espaço? O salvamento anterior só será substituído ao salvar."))return;state=resume?saved:{...initialState(),activeSlot:slot};interactions=0;timeClock=0;keys.clear();started=true;$("start-screen").classList.add("hidden");setObjective(state.objective);if(!resume)say("MIMI","Se eu voltar a dormir agora, ainda conta como ter vivido o dia?",()=>{});}
$("title-play").onclick=()=>{$("title-actions").classList.add("hidden");$("slot-panel").classList.remove("hidden");refreshSlots()};$("title-back").onclick=()=>{$("slot-panel").classList.add("hidden");$("title-actions").classList.remove("hidden")};slotSelect.onchange=refreshSlots;$("start-new").onclick=()=>begin(false);$("start-continue").onclick=()=>begin(true);refreshSlots();requestAnimationFrame(frame);
