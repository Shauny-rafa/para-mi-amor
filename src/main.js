import {initialState,saveGame,loadGame} from "./state.js";
import {drawWorld} from "./world.js";
import {showDialogue} from "./dialogue.js";
const $=id=>document.getElementById(id),canvas=$("game"),ctx=canvas.getContext("2d");ctx.imageSmoothingEnabled=false;
const ui={dialogue:$("dialogue"),speaker:$("speaker"),dialogueText:$("dialogue-text"),choices:$("choices"),dialogueNext:$("dialogue-next")};
let state=initialState(),keys=new Set(),last=0,moveClock=0,interactions=0;
const objects=[{x:160,y:50,r:34,name:"Estante",lines:["Tantos livros. Acho que ja li todos de Guapoduo.","Até agora."]},{x:64,y:65,r:30,name:"Cama",lines:["Se eu voltar a dormir agora, ainda conta como ter vivido o dia?","Não me responde. Prefiro não saber."]},{x:252,y:60,r:30,name:"Janela",lines:["Vespera está tranquila hoje.","É exatamente quando uma coisa absurda resolve acontecer."]},{x:158,y:124,r:28,name:"Escrivaninha",lines:["Pera. Aquilo estava na mesa?","Uma carta."]}];
function setObjective(t){state.objective=t;$("objective").textContent=t}
function say(speaker,text,next){showDialogue(ui,{speaker,text},next)}
function draw(){drawWorld(ctx,state);$("chapter-label").textContent=state.chapter;$("status").textContent="Dia "+state.day+" · "+String(Math.floor(state.minute/60)).padStart(2,"0")+":"+String(state.minute%60).padStart(2,"0")}
function nearest(){return objects.map(o=>({...o,d:Math.hypot(o.x-state.x,o.y-state.y)})).sort((a,b)=>a.d-b.d)[0]}
function interact(){if(!ui.dialogue.classList.contains("hidden")){ui.dialogueNext.click();return}const o=nearest();if(o.d>38)return;if(o.name==="Escrivaninha"&&interactions<2){interactions=2;setObjective("Examine a carta na escrivaninha.");say("MIMI",o.lines[0],()=>say("MIMI","Para Ravenna, ..."))}else{interactions++;say("MIMI",o.lines[interactions%o.lines.length])}}
function move(dt){if(!ui.dialogue.classList.contains("hidden")||!$("menu").classList.contains("hidden")===false)return;let dx=0,dy=0;if(keys.has("ArrowUp")||keys.has("w"))dy=-1;if(keys.has("ArrowDown")||keys.has("s"))dy=1;if(keys.has("ArrowLeft")||keys.has("a"))dx=-1;if(keys.has("ArrowRight")||keys.has("d"))dx=1;if(dx&&dy)return;if(!dx&&!dy)return;moveClock+=dt;if(moveClock<110)return;moveClock=0;state.x=Math.max(16,Math.min(304,state.x+dx*4));state.y=Math.max(30,Math.min(158,state.y+dy*4));state.facing=dy<0?"up":dy>0?"down":dx<0?"left":"right";state.minute=(state.minute+1)%1440}
function frame(t){const dt=Math.min(40,t-last||16);last=t;move(dt);draw();requestAnimationFrame(frame)}
window.addEventListener("keydown",e=>{if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys.add(e.key);if(e.key==="e"||e.key==="Enter")interact();if(e.key==="Escape")toggleMenu()});
window.addEventListener("keyup",e=>keys.delete(e.key));
function toggleMenu(){$("menu").classList.toggle("hidden")}
$("menu-button").onclick=toggleMenu;
$("interact-touch").onclick=interact;
document.querySelectorAll("[data-dir]").forEach(b=>{const k={up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight"}[b.dataset.dir];b.addEventListener("pointerdown",e=>{e.preventDefault();keys.add(k)});["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>keys.delete(k)))});
document.querySelectorAll("[data-menu]").forEach(b=>b.onclick=()=>{const action=b.dataset.menu;if(action==="close"||action==="resume")toggleMenu();if(action==="save"){$("menu-status").textContent=saveGame(state)?"Jogo salvo neste navegador.":"Não foi possível salvar."}if(action==="load"){const s=loadGame();if(s){state=s;setObjective(state.objective);$("menu-status").textContent="Jogo carregado."}else $("menu-status").textContent="Ainda não há salvamento neste espaço."}});
setObjective(state.objective);say("MIMI","Se eu voltar a dormir agora, ainda conta como ter vivido o dia?",()=>{});requestAnimationFrame(frame);
