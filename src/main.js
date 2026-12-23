import {createPostgame,isPostgame,ensurePostgame,DAY_TICK_MS,routine,drawPostgameLight} from "./postgame.js?v=8";
import {interactionRadius,nearestInteraction} from "./interaction-range.js?v=1";
import {OUTINGS,outingOptions,activeOuting,outingObjects,outingLabel,outingDialogue,finishOuting} from "./outings.js?v=3";
import {createGiftMenu,giveGift} from "./gifts.js?v=2";
import {cookingObjects,collectForage,drawForage,createCooking,cook,requirements,COOKING_BEFORE,COOKING_AFTER} from "./cooking.js?v=2";
import {createSleepTransition} from "./sleep-transition.js?v=1";
import {gardenObjects,interactGarden,harvestNearby,sleepUntilMorning} from "./gardening.js?v=3";
import {SHOPS,createShop} from "./commerce.js?v=2";
import {createInventory} from "./inventory.js?v=13";
import {questObjects,createSidequests,drawQuestMarkers} from "./sidequests.js?v=3";
import {memoryEntries,createMemoryReplay} from "./memory-replay.js?v=4";
import {createMusicController} from "./music.js?v=2";
import {scene as raviScene,meeting,raviActor,resetRavi,syncRavi,updateRavi,startRescue,tickRescue,setRaviMode,raviCollision,faceRavi,stageForestRavi,raviAtForestBench,isPierBlock,beginPierYield,tickPierYield} from "./ravi.js?v=15";
import {visibleNPCs,updateNPCs,syncNPCs,npcCollision,talkNPC,resetNPCs} from "./npcs.js?v=5";
import {initialState,saveGame,loadGame,saveFinalCheckpoint,loadFinalCheckpoint,getGlobalGallery,CHAPTER_TITLES} from "./state.js?v=3";
import {drawWorld,blocked,safePosition,updatePet,resetPet,petPosition,petAction,mapObjects,mapName,changeMap,setForestGateState} from "./world.js?v=41";
import {drawObjectiveArrow,updateObjectiveHint,resetObjectiveHint} from "./objective-guide.js?v=36";
import {fountainObjects,scenes as fountainScenes,createFountainPuzzle,drawFountainDetails} from "./fountain.js?v=5";
import {libraryObjects,libraryScenes,createPagesPuzzle,drawLibraryDetails} from "./library.js?v=3";
import {GATE,PETAL,FOREST_BENCH,RETURN_PATH,forestObjects,forestScenes,createForestPuzzle,drawForestDetails} from "./forest.js?v=4";
import {POINTS,scenes as c3Scenes,chapter3Stage,chapter3Objects,createReflectionsPuzzle,createConstellationPuzzle,drawChapter3} from "./chapter3.js?v=8";
import {CLOCK,MARKS as CLOCK_MARKS,RULES as CLOCK_RULES,scenes as c4Scenes,chapter4Stage,chapter4Objects,createClockPuzzle,clockPath,ARGUMENT,COURTYARD_BENCH,stationStoryWait,laterScenes} from "./chapter4.js?v=4";
import {scenes as finalScenes,ENDINGS,chapter5Stage,chapter5Objects,restoreAwardedMemories,createFinalPuzzle} from "./chapter5.js?v=3";
let hintVisible=false,hintWasActive=false,pierBlockedMs=0,pierBusy=false,c3Busy=false,c3Visual=null;
import {showDialogue} from "./dialogue.js?v=4";
const $=id=>document.getElementById(id),canvas=$("game"),ctx=canvas.getContext("2d");ctx.imageSmoothingEnabled=false;
const ui={dialogue:$("dialogue"),speaker:$("speaker"),portrait:$("ravi-dialogue-portrait"),dialogueText:$("dialogue-text"),choices:$("choices"),dialogueNext:$("dialogue-next")};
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
 if(read){state.flags=state.flags||{};state.flags.letterRead=true;setObjective(storyObjective());}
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
let rescueBusy=false,fountainBusy=false,fountainWalk=null,fountainEffect=0;
const fountainUI=createFountainPuzzle(),pagesUI=createPagesPuzzle(),forestUI=createForestPuzzle(),reflectionsUI=createReflectionsPuzzle(),constellationUI=createConstellationPuzzle(),clockUI=createClockPuzzle(),finalUI=createFinalPuzzle();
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
 const c5=chapter5Stage(f);if(c5)return c5.objective;
 const c4=chapter4Stage(f);if(c4)return c4.objective;
 const c3=chapter3Stage(f);if(c3)return c3.objective;
 if(f.forest_bench_done)return "Volte pelo caminho do Bosque Luminoso.";
 if(f.puzzle_flowers_gate_complete)return "Converse com Ravi no banco da clareira.";
 if(f.forest_gate_open)return "Recolha a pétala na clareira.";
 if(f.ravi_companion_unlocked)return state.map==="glowwood_forest"?"Investigue o Portão das Flores.":"Vá ao Bosque Luminoso.";
 if(f.puzzle_pages_complete)return "Encontre Ravi no exterior da biblioteca.";
 if(f.library_intro)return "Investigue as Páginas Invisíveis.";
 if(f.chapter1_done)return "Converse com Noa na Biblioteca.";
 if(f.puzzle_fountain_complete)return "Converse com Ravi no banco perto da fonte.";
 if(f.fountain_solved)return "Recolha a Flor Cristalina.";
 if(f.ravi_met)return "Investigue a Fonte das Quatro Estações com Ravi.";
 if(f.ravi_tree_asked)return "Solte a trepadeira que prende a asa da garota.";
 if(f.garden_voice_heard)return "Investigue o barulho perto da árvore.";
 return "Vá ao Jardim das Horas, passando pela Praça das Lanternas.";
}
function storyArrival(){
 const f=state.flags??={};
 if(f.chapter4_done&&finalArrival())return true;
 if(f.postgame_active)return false;
 if(state.map==="garden_of_hours"&&f.letterRead&&!f.garden_voice_heard){
  clearInputs();beats(raviScene.arrival,()=>{f.garden_voice_heard=true;state.chapter=CHAPTER_TITLES[1];setObjective(storyObjective());clearInputs()});return true
 }
 if(state.map==="whisper_library"&&f.chapter1_done&&!f.puzzle_pages_complete)state.chapter=CHAPTER_TITLES[2];
 // C2-03 exige a conclusão do enigma das páginas.
 if(state.map==="library_exterior"&&f.ravi_met&&f.puzzle_pages_complete&&!f.ravi_companion_unlocked){
  clearInputs();beats(raviScene.unlock,()=>choose("MIMI","",raviScene.unlockReplies.map(r=>r[0]),i=>beats(raviScene.unlockReplies[i][1],()=>{f.ravi_companion_unlocked=true;f.companion_unlock_reply=i;setRaviMode(state,"follow");syncRavi(state,blocked,visibleNPCs(state.map));setObjective(storyObjective());clearInputs();if(!(state.gallery??=[]).includes("first_walk"))state.gallery.push("first_walk");saveGame(state);say("","Ravi pode acompanhar você. Converse com ela para pedir que espere, continue ou se despeça.",clearInputs)})));return true
 }
 if(f.ravi_companion_unlocked&&!f.chapter2_done){
  if(!f.forest_walk_done&&((state.map==="hydrangea_district"||state.map==="lantern_square"||state.map==="garden_of_hours")&&state.raviMode==="follow"&&state.moving||state.map==="glowwood_forest")){
   runForestScene(forestScenes.walk,()=>{f.forest_walk_done=true;saveGame(state)});return true;
  }
  if(f.forest_bench_done&&state.map==="glowwood_forest"&&state.y>=620){finishChapterTwo();return true}
 }
 if(f.chapter2_done&&!f.chapter3_done&&(state.map==="reflection_lake"||state.map==="star_hill"))state.chapter=CHAPTER_TITLES[3];
 if(f.trust_conversation_done&&!f.chapter3_done&&state.map==="star_hill"&&state.y>=460){finishChapterThree();return true}
 if(f.chapter3_done&&state.map==="instant_station"){
  state.chapter=CHAPTER_TITLES[f.chapter4_done?5:4];
  if(!f.station_intro){stationArrival();return true}
  if(f.correspondence_rules_known&&!f.station_argument_done&&!f.chapter4_done&&Math.hypot(state.x-ARGUMENT.x,state.y-ARGUMENT.y)<=ARGUMENT.r){stationArgument();return true}
 }
 if(stationStoryWait(f)&&state.map==="station_exterior"&&Math.hypot(state.x-COURTYARD_BENCH.x,state.y-COURTYARD_BENCH.y)<=COURTYARD_BENCH.r){stationReconcile();return true}
 return false
}
function inviteOuting(){
 const choices=outingOptions(state);
 if(!choices.length){say("RAVI","Vamos terminar o que estamos fazendo primeiro? Depois a gente pode passear.",clearInputs);return}
 choose("RAVI","Onde você quer ir?",[...choices.map(o=>o.title),...(activeOuting(state)?["Cancelar passeio"]:[]),"Voltar"],i=>{
  if(i===choices.length&&activeOuting(state)){state.outing=null;saveGame(state);say("RAVI","Tudo bem. A gente pode ir depois.",clearInputs);return}
  const o=choices[i];if(!o)return;
  state.outing={id:o.id};setRaviMode(state,"follow");syncRavi(state,blocked,visibleNPCs(state.map));saveGame(state);
  say("RAVI","Vamos juntas! "+o.location+".",clearInputs)
 })
}
function playOuting(o){
 let outing=activeOuting(state),a=raviActor(state);
 if(o.outing==="tea"){
  const tea=outingOptions(state).find(p=>p.id==="tea");
  if(!tea||state.map!==tea.map||(outing&&outing.id!=="tea"))return;
  if(stationStoryWait(state.flags)||(state.flags?.puzzle_flowers_gate_complete&&!state.flags?.forest_bench_done)){
   say("MIMI","Preciso encontrar a Ravi primeiro. Depois podemos tomar chá.",clearInputs);return;
  }
  if(!outing){if(!a||Math.hypot(a.x-state.x,a.y-state.y)>100){say("MIMI","Vou chamar a Ravi primeiro.",clearInputs);return}state.outing={id:"tea"};outing=tea;}
  // Restore the invitation from older saves and let Ravi resume following.
  if(state.raviMode!=="follow"||!a){
   setRaviMode(state,"follow");syncRavi(state,blocked,visibleNPCs(state.map));a=raviActor(state);saveGame(state);
  }
 } 
 if(!outing||outing.id!==o.outing)return;
 if(!a||Math.hypot(a.x-state.x,a.y-state.y)>(outing.id==="tea"?100:65)){say("MIMI","Vou esperar a Ravi chegar mais perto.",clearInputs);return}
 clearInputs();state.moving=false;faceRavi(state);
 const first=!state.flags?.[outing.flag],lines=outingDialogue(state,outing);
 beats(lines,()=>{
  if(!finishOuting(state,outing,saveGame)){say("MIMI","Não consegui salvar esse momento.",clearInputs);return}
  if(first)gardenNotice("Memória desbloqueada: "+outing.title);
  clearInputs()
 })
}
function talkRavi(){
 const f=state.flags??={};clearInputs();faceRavi(state);
 if(isPostgame(state)){postgame.talk();return}
 if(stationStoryWait(f)&&state.map==="station_exterior"){
  if(Math.hypot(state.x-COURTYARD_BENCH.x,state.y-COURTYARD_BENCH.y)<=COURTYARD_BENCH.r+8){stationReconcile();return}
  say("RAVI","Vamos conversar perto do banco?",clearInputs);return
 }
 if(state.map==="glowwood_forest"&&f.puzzle_flowers_gate_complete&&!f.forest_bench_done){
  if(raviAtForestBench(state)){finishForestBench();return}
  say("RAVI","Vou te esperar no banco da clareira.",clearInputs);return
 }
 if(!f.ravi_met){
  if(!f.garden_voice_heard){storyArrival();return}
  if(f.ravi_tree_asked){rescueBusy=true;startRescue();return}
  beats(raviScene.meeting,()=>choose("MIMI","",raviScene.replies.map(r=>r[0]),i=>beats([...raviScene.replies[i][1],["RAVI","Tá, tá. Agora pode dar uma mãozinha?"]],()=>{f.meeting_reply=i;f.ravi_tree_asked=true;setObjective(storyObjective());clearInputs()})));return
 }
 if(!f.ravi_companion_unlocked){if(state.map==="whisper_library"){say("RAVI",f.puzzle_pages_complete?"Vamos sair da biblioteca?":f.library_intro?"A inscrição deve ser uma pista.":"Vamos falar com Noa.",clearInputs);return}if(f.puzzle_fountain_complete&&!f.chapter1_done){finishChapterOne();return}say("RAVI",f.chapter1_done?"A gente precisa descobrir o que a biblioteca sabe sobre a fonte.":f.fountain_solved?"Olha, a flor!":"Tá. Agora fiquei preocupada também.",clearInputs);return}
 const mode=state.raviMode||"dismiss",options=mode==="follow"?["Espera aqui","Até depois"]:mode==="wait"?["Vamos continuar","Até depois"]:["Vamos juntas?","Até depois"];
 options.push("Dar presente","Passar um tempo juntas","Voltar");
 choose("RAVI","",options,i=>{
  if(i===2){giftUI.open();return}
  if(i===3){inviteOuting();return}
  if(i===4){clearInputs();return}
  setRaviMode(state,i===1?"dismiss":mode==="follow"?"wait":"follow");syncRavi(state,blocked,visibleNPCs(state.map));clearInputs()
 })
}

function walkRaviForScene(points,done){
 const a=raviActor(state);clearInputs();if(!a){done();return}
 fountainBusy=true;fountainWalk={points:[...points],done};
}
function tickFountainWalk(dt){
 if(!fountainWalk)return;
 const a=raviActor(state),p=fountainWalk.points[0];
 if(!a||!p){const done=fountainWalk.done;fountainWalk=null;fountainBusy=false;if(a)a.moving=false;done();return}
 const dx=p[0]-a.x,dy=p[1]-a.y,d=Math.hypot(dx,dy),step=dt*.10;
 if(d<=step){a.x=p[0];a.y=p[1];fountainWalk.points.shift();return}
 a.walkPhase=(a.walkPhase||0)+dt;a.x+=dx/d*step;a.y+=dy/d*step;a.facing=Math.abs(dx)>Math.abs(dy)?dx>0?"right":"left":dy>0?"down":"up";a.moving=true;
}
function showFountainVision(){
 clearInputs();state.moving=false;
 const illustrated=fountainImageReady;
 const done=()=>{fountainVisual=false;syncFountainArt();fountainBusy=false;if(illustrated){state.flags.fountain_vision_seen=true;addC4Gallery("fountain_awakens")}setObjective(storyObjective());clearInputs();saveGame(state)};
 const play=()=>{fountainBusy=false;beats(illustrated?fountainScenes.reflection:fountainScenes.reflectionFallback,done)};
 if(!illustrated){play();return}
 fountainVisual=true;fountainBusy=true;syncFountainArt();setTimeout(play,1500);
}
function openFountain(){
 clearInputs();fountainUI.show(()=>{
  clearInputs();state.flags.fountain_solved=true;fountainEffect=1600;fountainBusy=true;
  setObjective(storyObjective());
 },clearInputs);
}
function collectCrystalFlower(){
 if(!state.flags.fountain_solved||state.flags.puzzle_fountain_complete)return;
 beats(fountainScenes.echo,()=>{
  const f=state.flags;f.puzzle_fountain_complete=true;
  const add=(a,item)=>{if(!a.includes(item))a.push(item)};
  state.inventory??={};add(state.inventory.special??=[],"crystal_flower");
  add(state.memories??=[],"crystal_flower");add(state.evidence??=[],"water_echo");add(state.gallery??=[],"fountain_awakens");
  state.journal??={};add(state.journal.discoveries??=[],f.fountain_vision_seen?"Ecos de lembranças — duas figuras nas pétalas da Flor Cristalina.":"Ecos de lembranças — reflexo de duas pessoas na Fonte das Quatro Estações.");
  setObjective(storyObjective());saveGame(state);
  say("DESCOBERTA","Flor Cristalina obtida · Fonte resolvida · Caso atualizado",()=>{
   walkRaviForScene([[400,270],[333,270],[303,270]],()=>{clearInputs();saveGame(state)});
  });
 });
}
function finishChapterOne(){
 if(!state.flags.puzzle_fountain_complete||state.flags.chapter1_done)return;
 beats(fountainScenes.agreement,()=>choose("MIMI","",fountainScenes.replies.map(r=>r[0]),i=>{
  state.flags.investigate_together_reply=i;
  beats([["RAVI",fountainScenes.replies[i][1]],...fountainScenes.ending],()=>{
   state.flags.chapter1_done=true;state.journal??={};state.journal.hypothesis="Ecos de lembranças";
   setObjective(storyObjective());clearInputs();saveGame(state);
  });
 }));
}
function interactFountainObject(o){
 const f=state.flags??={};
 clearInputs();
 if(o.story==="flower"){collectCrystalFlower();return}
 if(o.story==="bench"){finishChapterOne();return}
 if(!f.ravi_met){say("MIMI","Uma asa presa, galhos quebrados… acho melhor falar com aquela garota primeiro.",clearInputs);return}
 if(f.puzzle_fountain_complete){if(fountainImageReady)showFountainVision();else say("MIMI","A fonte está tranquila agora.",clearInputs);return}
 if(f.fountain_solved){say("MIMI","A flor caiu perto da fonte.",clearInputs);return}
 if(f.fountain_intro){openFountain();return}
 walkRaviForScene([[333,270],[400,270],[400,290]],()=>{
  beats(fountainScenes.intro,()=>{f.fountain_intro=true;openFountain()});
 });
}


function talkLibraryNoa(){
 clearInputs();state.moving=false;talkNPC("noa",state);faceRavi(state);
 const f=state.flags??={};
 if(!f.chapter1_done||f.puzzle_pages_complete)return false;
 if(f.library_intro){say("NOA","Essas páginas foram feitas para ser lidas fora da ordem usual.",clearInputs);return true}
 beats(libraryScenes.arrival,()=>{f.library_intro=true;setObjective(storyObjective());clearInputs();saveGame(state)});
 return true;
}
function interactPages(){
 const f=state.flags??={};clearInputs();
 if(f.puzzle_pages_complete){say(" ","O que ainda não aconteceu pode deixar uma marca. Uma marca não é uma promessa.",clearInputs);return}
 if(!f.library_intro){say("MIMI","Melhor conversar com Noa antes de mexer nisso.",clearInputs);return}
 pagesUI.show(()=>{clearInputs();beats(libraryScenes.resolved,()=>{
  f.puzzle_pages_complete=true;
  const add=(a,item)=>{if(!a.includes(item))a.push(item)};
  state.inventory??={};add(state.inventory.special??=[],"recovered_page");
  add(state.memories??=[],"recovered_page");add(state.evidence??=[],"possible_future_note");add(state.gallery??=[],"invisible_pages");
  state.journal??={};add(state.journal.discoveries??=[],"Páginas Invisíveis — uma marca do que ainda não aconteceu.");
  setObjective(storyObjective());saveGame(state);
  say("DESCOBERTA","Página Recuperada obtida · Páginas Invisíveis resolvidas · Caso atualizado",clearInputs);
 })},clearInputs);
}


function runForestScene(lines,done=()=>{},position=null){
 clearInputs();state.moving=false;
 const restore=stageForestRavi(state,blocked,visibleNPCs(state.map),position);
 beats(lines,()=>{restore();clearInputs();done()});
}
function openForestGate(){
 const f=state.flags??={};clearInputs();state.moving=false;
 const restore=stageForestRavi(state,blocked,visibleNPCs(state.map),{x:442,y:201,raised:true,facing:"up"});
 forestUI.show(()=>{
  restore();f.forest_gate_open=true;setForestGateState(state);setObjective(storyObjective());clearInputs();saveGame(state);
  say("MIMI","O portão abriu.",clearInputs);
 },()=>{restore();clearInputs()});
}
function collectPortalPetal(){
 const f=state.flags??={};if(!f.forest_gate_open||f.puzzle_flowers_gate_complete)return;
 runForestScene(forestScenes.petal,()=>{
  f.puzzle_flowers_gate_complete=true;
  const add=(a,item)=>{if(!a.includes(item))a.push(item)};
  state.inventory??={};add(state.inventory.special??=[],"portal_petal");
  add(state.gallery??=[],"forest_gate");state.journal??={};
  add(state.journal.discoveries??=[],"Uma pétala guardava a imagem de duas sombras dividindo um guarda-chuva.");
  setObjective(storyObjective());saveGame(state);
  say("DESCOBERTA","Pétala do Portão obtida · Portão das Flores resolvido · Caso atualizado",clearInputs);
 });
}
function finishForestBench(){
 const f=state.flags??={};if(!f.puzzle_flowers_gate_complete||f.forest_bench_done)return;
 if(!raviAtForestBench(state)){say("MIMI","A Ravi ainda está vindo. Vou esperar um pouco.",clearInputs);return}
 runForestScene(forestScenes.bench,()=>{
  f.forest_bench_done=true;setRaviMode(state,"follow");state.journal??={};state.journal.hypothesis="Ecos não são apenas do passado.";
  setObjective(storyObjective());saveGame(state);
 });
}
function finishChapterTwo(){
 const f=state.flags??={};if(!f.forest_bench_done||f.chapter2_done)return;
 runForestScene(forestScenes.return,()=>{
  f.chapter2_done=true;f.flower_festival_unlocked=true;
  state.journal??={};state.journal.nextClue="Lago dos Reflexos";
  setObjective(storyObjective());saveGame(state);
 });
}
function interactForest(o){
 const f=state.flags??={};clearInputs();
 if(o.forest==="petal"){collectPortalPetal();return}
 if(o.forest==="bench"){finishForestBench();return}
 if(!f.ravi_companion_unlocked){say("MIMI","Ainda preciso investigar os registros da Biblioteca.",clearInputs);return}
 if(f.forest_gate_open||f.puzzle_flowers_gate_complete)return;
 if(f.forest_gate_intro){openForestGate();return}
 runForestScene(forestScenes.gate,()=>{f.forest_gate_intro=true;openForestGate()},{x:442,y:201,raised:false,facing:"up"});
}


function c3Save(){setObjective(storyObjective());clearInputs();saveGame(state)}
function c3Add(item,evidence,gallery,discovery){
 const add=(a,v)=>{if(!a.includes(v))a.push(v)};
 state.inventory??={};add(state.inventory.special??=[],item);add(state.memories??=[],item);add(state.evidence??=[],evidence);add(state.gallery??=[],gallery);state.journal??={};add(state.journal.discoveries??=[],discovery);
}
function c3Scene(lines,done=()=>{},position=null,visual=null){
 clearInputs();state.moving=false;c3Visual=visual;syncReflectionArt();
 const restore=stageForestRavi(state,blocked,visibleNPCs(state.map),position);
 beats(lines,()=>{restore();c3Visual=null;syncReflectionArt();clearInputs();done()});
}
function lakeIntro(){
 const f=state.flags;if(f.lake_intro){say("","Não siga o espelho: encontre as margens.",clearInputs);return}
 c3Scene(c3Scenes.lakeIntro,()=>{f.lake_intro=true;c3Save()});
}
function openReflections(){
 clearInputs();state.moving=false;
 reflectionsUI.show(()=>showUmbrellaReflection(false),clearInputs);
}
function showUmbrellaReflection(replay=false){
 c3Scene(c3Scenes.reflection,()=>{
  if(!replay)state.flags.reflections_solved=true;
  addC4Gallery("umbrella_reflection");c3Save();
 },null,"reflection");
}
function collectLakeCrystal(){
 c3Scene(c3Scenes.crystal,()=>{state.flags.puzzle_reflections_complete=true;c3Add("lake_crystal","future_possible","lake_reflections","Os reflexos mostram possibilidades, não previsões.");c3Save();say("DESCOBERTA","Cristal do Lago obtido · Reflexos alinhados · Caso atualizado",clearInputs)});
}
function c3BenchRavi(bench){
 const choices=[[bench.x+33,bench.y+17],[bench.x-33,bench.y+17],[bench.x+24,bench.y+25],[bench.x-24,bench.y+25]];
 const p=choices.find(([x,y])=>!blocked(x,y,5,state.map)&&Math.hypot(x-state.x,y-state.y)>=16&&!visibleNPCs(state.map).some(n=>Math.hypot(n.x-x,n.y-y)<14));
 return p?{x:p[0],y:p[1],facing:p[0]>state.x?"left":"right"}:null;
}
function lakeBench(){
 const f=state.flags,restore=stageForestRavi(state,blocked,visibleNPCs(state.map),c3BenchRavi(POINTS.lakeBench));clearInputs();state.moving=false;
 beats(c3Scenes.lakeBench,()=>choose("MIMI","",c3Scenes.lakeReplies.map(r=>r[0]),i=>{
  f.lake_trust_reply=i;beats(c3Scenes.lakeReplies[i][1],()=>{
   c3Busy=true;clearInputs();setTimeout(()=>{c3Busy=false;beats(c3Scenes.lakeEnd,()=>{restore();f.lake_conversation_done=true;state.journal??={};state.journal.hypothesis="Reflexos são possibilidades, não previsões.";c3Save()})},2000)
  })
 }));
}
function meetAsteria(){
 if(state.flags.hill_intro)return;
 talkNPC("asteria",state);c3Scene(c3Scenes.asteria,()=>{state.flags.hill_intro=true;c3Save()});
}
function openConstellation(){
 clearInputs();state.moving=false;
 constellationUI.show(()=>{c3Scene(c3Scenes.starVision,()=>{state.flags.constellation_solved=true;c3Save()},null,"envelope")},clearInputs);
}
function collectStar(){
 c3Scene(c3Scenes.fragment,()=>{state.flags.puzzle_constellation_complete=true;c3Add("star_memory","double_clock_mark","star_constellation","Uma constelação forma uma carta; o fragmento traz a marca de um relógio dividido.");c3Save();say("DESCOBERTA","Memória Estelar obtida · Constelação Esquecida resolvida · Caso atualizado",clearInputs)});
}
// Imagem de autoria da jogadora. Se ainda não estiver publicada, mantém a cena original.
const fountainArt=$("fountain-art"),fountainImage=$("fountain-image");
const fountainArtUrl=new URL("../assets/ui/flor_cristalina.png?v=bc09428",import.meta.url).href;
let fountainVisual=false,fountainImageReady=false;
function syncFountainArt(){
 const show=fountainVisual&&state.map==="garden_of_hours"&&fountainImageReady;
 $("app").classList.toggle("fountain-art-visible",show);
 fountainArt.setAttribute("aria-hidden",String(!show));
}
fountainImage.onload=()=>{fountainImageReady=fountainImage.naturalWidth>0;syncFountainArt()};
fountainImage.onerror=()=>{fountainImageReady=false;syncFountainArt()};
fountainImage.src=fountainArtUrl;
const reflectionArt=$("umbrella-reflection-art"),reflectionImage=$("umbrella-reflection-image");
const reflectionArtUrl=new URL("../assets/ui/reflexo_guarda_chuva.png?v=fed9594",import.meta.url).href;
let reflectionArtReady=false;
function syncReflectionArt(){
 const show=c3Visual==="reflection"&&state.map==="reflection_lake"&&reflectionArtReady;
 $("app").classList.toggle("reflection-art-visible",show);
 reflectionArt.setAttribute("aria-hidden",String(!show));
}
reflectionImage.onload=()=>{reflectionArtReady=reflectionImage.naturalWidth>0;syncReflectionArt()};
reflectionImage.onerror=()=>{reflectionArtReady=false;syncReflectionArt()};
reflectionImage.src=reflectionArtUrl;
const sanctuaryArt=$("sanctuary-art"),sanctuaryImage=$("sanctuary-image");
const sanctuaryArtUrl=new URL("../assets/ui/santuario_das_memorias_composicao.png?v=cc69fd6",import.meta.url).href;
let sanctuaryArtReady=false;
function syncSanctuaryArt(){
 const show=c3Visual==="sanctuary-art"&&state.map==="true_ending_sanctuary"&&sanctuaryArtReady;
 $("app").classList.toggle("sanctuary-art-visible",show);
 sanctuaryArt.setAttribute("aria-hidden",String(!show));
}
sanctuaryImage.onload=()=>{sanctuaryArtReady=sanctuaryImage.naturalWidth>0;syncSanctuaryArt()};
sanctuaryImage.onerror=()=>{sanctuaryArtReady=false;syncSanctuaryArt()};
sanctuaryImage.src=sanctuaryArtUrl;
const starsArt=$("under-stars-art"),starsImage=$("under-stars-image");
const starsArtUrl=new URL("../assets/ui/debaixo_das_estrelas.png?v=2",import.meta.url).href;
let starsArtReady=false;
function syncStarsArt(){
 fountainVisual=false;syncFountainArt();syncReflectionArt();syncSanctuaryArt();
 const show=c3Visual==="night"&&state.map==="star_hill"&&starsArtReady;
 $("app").classList.toggle("stars-art-visible",show);
 starsArt.setAttribute("aria-hidden",String(!show));
}
starsImage.onload=()=>{starsArtReady=starsImage.naturalWidth>0;starsArt.style.setProperty("--stars-art","url("+JSON.stringify(starsArtUrl)+")");syncStarsArt()};
starsImage.onerror=()=>{starsArtReady=false;syncStarsArt()};
starsImage.src=starsArtUrl;
function underStars(){
 const f=state.flags,replay=!!f.trust_conversation_done;clearInputs();state.moving=false;c3Visual="night";syncStarsArt();
 const restore=stageForestRavi(state,blocked,visibleNPCs(state.map),c3BenchRavi(POINTS.hillBench));
 beats(c3Scenes.underStars,()=>choose("MIMI","",c3Scenes.starReplies.map(r=>r[0]),i=>{
  if(!replay)f.star_intimacy_reply=i;
  beats([...c3Scenes.starReplies[i][1],...c3Scenes.starEnd],()=>{
   restore();c3Visual=null;syncStarsArt();
   if(!replay){f.trust_conversation_done=true;if(!(state.gallery??=[]).includes("under_stars"))state.gallery.push("under_stars");c3Save()}
   else{clearInputs();setObjective(storyObjective())}
  })
 }));
}
function finishChapterThree(){
 const f=state.flags;if(!f.trust_conversation_done||f.chapter3_done)return;
 c3Scene(c3Scenes.descent,()=>{f.chapter3_done=true;f.station_unlocked=true;f.lantern_festival_unlocked=true;f.star_festival_unlocked=true;state.journal??={};state.journal.nextClue="Relógio de Duas Vozes";c3Save()});
}
function interactChapter3(o){
 clearInputs();
 if(o.c3==="clue"){say("MARCO",o.name+" — "+o.angle+"°.",clearInputs);return}
 if(o.c3==="reflectionReplay"&&state.map==="reflection_lake"&&state.flags?.puzzle_reflections_complete){showUmbrellaReflection(true);return}
 // A revisita ao banco não depende do objetivo atual.
 if(o.c3==="hillBench"&&state.map==="star_hill"&&(state.flags?.puzzle_constellation_complete||state.flags?.trust_conversation_done)){underStars();return}
 const stage=chapter3Stage(state.flags);
 if(!stage||stage.point?.c3!==o.c3)return;
 switch(o.c3){case "lakeIntro":lakeIntro();break;case "reflections":openReflections();break;case "crystal":collectLakeCrystal();break;case "lakeBench":lakeBench();break;case "asteria":meetAsteria();break;case "stars":openConstellation();break;case "fragment":collectStar();break;case "hillBench":underStars();break}
}


function stationArrival(){
 const f=state.flags;if(f.station_intro)return;
 const silas=visibleNPCs(state.map).find(n=>n.id==="silas");
 c3Scene([...c4Scenes.arrival,...(silas?c4Scenes.silas:[]),["INSCRIÇÃO","Uma voz guarda cinco pétalas; outra responde sete batidas."]],()=>{f.station_intro=true;c3Save()});
}
function openDoubleClock(){
 const f=state.flags;if(f.chapter4_done){interactFinalMechanism();return}
 if(f.puzzle_double_clock_complete){say("","17:17",clearInputs);return}
 if(!f.station_intro){stationArrival();return}
 clearInputs();state.moving=false;
 const restore=stageForestRavi(state,blocked,visibleNPCs(state.map));
 const n=raviActor(state),target={x:390,y:158};
 const route=n?clockPath(state,n,target,blocked,visibleNPCs(state.map)):null;
 const ready=()=>{
  if(n){n.moving=false;n.facing="up"}
  const open=()=>clockUI.show(()=>{
   f.puzzle_double_clock_complete=true;
   beats(c4Scenes.solved,()=>{
    restore();f.puzzle_double_clock_complete=true;
    if(!(state.gallery??=[]).includes("double_clock"))state.gallery.push("double_clock");
    state.journal??={};(state.journal.discoveries??=[]).push("Relógio de Duas Vozes — 17:17.");
    c3Save();say("DESCOBERTA","Relógio de Duas Vozes resolvido · Caso atualizado",clearInputs)
   });
  },()=>{restore();clearInputs()});
  if(f.double_clock_intro)open();else beats(c4Scenes.intro,()=>{f.double_clock_intro=true;open()});
 };
 if(route?.length)walkRaviForScene(route,ready);else ready();
}
function readClockRule(o){
 const f=state.flags;if(!f.puzzle_double_clock_complete)return;
 say("INSCRIÇÃO",CLOCK_RULES[o.index],()=>{
  const read=f.clock_rules_read??=[];if(!read.includes(o.index))read.push(o.index);
  if(read.length===4&&!f.correspondence_rules_known){
   c3Scene(c4Scenes.rules,()=>{
    f.correspondence_rules_known=true;
    const evidence=state.evidence??=[];if(!evidence.includes("correspondence_rules"))evidence.push("correspondence_rules");
    state.journal??={};state.journal.hypothesis="A correspondência leva palavras, não pessoas. Nenhum futuro é obrigatório.";
    c3Save();
   })
  }else c3Save();
 });
}


let courtyardHeart=false;
function addC4Gallery(id){const a=state.gallery??=[];if(!a.includes(id))a.push(id)}
function stationArgument(){
 const f=state.flags;if(!f.correspondence_rules_known||f.station_argument_done||state.map!=="instant_station")return;
 clearInputs();state.moving=false;
 const restore=stageForestRavi(state,blocked,visibleNPCs(state.map));
 beats(laterScenes.argument,()=>{
  const n=raviActor(state),target={x:320,y:419};
  const route=n?clockPath(state,n,target,blocked,visibleNPCs(state.map)):null;
  const done=()=>{restore();f.station_argument_done=true;addC4Gallery("argument");syncRavi(state,blocked,visibleNPCs(state.map));c3Save()};
  if(route?.length)walkRaviForScene(route,done);else done();
 });
}
function stationReconcile(){
 const f=state.flags;if(!stationStoryWait(f)||state.map!=="station_exterior")return;
 clearInputs();state.moving=false;
 const restore=stageForestRavi(state,blocked,visibleNPCs(state.map));
 const finish=()=>{
  courtyardHeart=false;restore();
  f.chapter4_done=true;state.chapter=CHAPTER_TITLES[4];setRaviMode(state,"follow");syncRavi(state,blocked,visibleNPCs(state.map));
  state.journal??={};state.journal.nextClue="O mecanismo central aceita quatro âncoras; pode-se apenas encerrar a correspondência de forma segura ou aprofundar a estabilização.";
  c3Save();
 };
 const end=()=>beats(laterScenes.ending,finish);
 const closer=()=>{
  if(f.first_kiss_happened||f.first_kiss_waited){end();return}
  beats(laterScenes.closer,()=>choose("MIMI","",laterScenes.kissOptions,i=>{
   f.first_kiss_choice=i===0?"A":"B";
   beats(i===0?laterScenes.kiss:laterScenes.hands,()=>{
    const n=raviActor(state);
    if(n){
     const dx=n.x-state.x,dy=n.y-state.y,d=Math.hypot(dx,dy);
     if(d>0){const target={x:state.x+dx/d*12,y:state.y+dy/d*12};const route=clockPath(state,n,target,blocked,visibleNPCs(state.map));
      if(route?.length){walkRaviForScene(route,after);return}
     }
    }
    after();
    function after(){
     faceRavi(state);const a=raviActor(state);if(a){const dx=a.x-state.x,dy=a.y-state.y;state.facing=Math.abs(dx)>Math.abs(dy)?dx>0?"right":"left":dy>0?"down":"up"}
     courtyardHeart=true;
     beats(i===0?laterScenes.kissAfter:laterScenes.handsAfter,()=>{
      courtyardHeart=false;if(i===0)f.first_kiss_happened=true;else f.first_kiss_waited=true;
      addC4Gallery("closer_together");c3Save();end()
     })
    }
   })
  }));
 };
 if(f.reconciled){closer();return}
 beats(laterScenes.reconcile,()=>choose("MIMI","",laterScenes.replies.map(o=>o[0]),i=>{
  f.reconciliation_reply=i;beats([...laterScenes.replies[i][1],...laterScenes.confession],()=>{
   f.reconciled=true;addC4Gallery("reconciliation");c3Save();closer()
  })
 }));
}
function drawCourtyardHeart(ctx,camera){
 if(!courtyardHeart)return;
 const n=raviActor(state);if(!n)return;
 const x=Math.round((state.x+n.x)/2-camera.cx),y=Math.round(Math.min(state.y,n.y)-camera.cy-34);
 ctx.save();ctx.fillStyle="#ffb4d1";
 ctx.fillRect(x-4,y,3,3);ctx.fillRect(x+1,y,3,3);ctx.fillRect(x-4,y+2,8,3);ctx.fillRect(x-3,y+5,6,1);ctx.fillRect(x-2,y+6,4,1);ctx.fillRect(x-1,y+7,2,1);
 ctx.restore();
}


const endingDialog=$("ending-screen"),galleryDialog=$("gallery-screen");
function finalSave(){state.chapter=CHAPTER_TITLES[5];c3Save()}
function finalArrival(){
 const f=state.flags;if(f.postgame_active)return false;
 if(f.final_choice==="A"&&f.tomorrow_declaration_done){
 if(!f.tomorrow_walk_done&&state.map==="lantern_square"){c3Scene(finalScenes.tomorrowWalk,()=>{f.tomorrow_walk_done=true;finalSave()});return true}
 if(f.tomorrow_walk_done&&state.map==="mimi_home_main"){completeEnding("tomorrow");return true}}
 if(f.final_choice==="B"&&f.true_sanctuary_done&&state.map==="lantern_square"){state.minute=6*60;c3Scene(finalScenes.trueWalk,()=>completeEnding("true"));return true}
 return false;
}
function interactFinalMechanism(){
 const f=state.flags;
 if(f.postgame_active){say("MIMI","A estação está tranquila agora.",clearInputs);return}
 if(f.final_choice==="A"){if(!f.tomorrow_declaration_done)tomorrowEnding();else say("MIMI","Vamos voltar para casa.",clearInputs);return}
 if(f.final_choice==="B"){if(!f.correspondence_fully_stabilized)openFinalPuzzle(true);else say("MIMI","O santuário está aberto.",clearInputs);return}
 if(f.puzzle_correspondence_read_complete){chooseEnding();return}
 if(!f.final_intro){c3Scene(finalScenes.intro,()=>{f.final_intro=true;finalSave();openFinalPuzzle(false)});return}
 openFinalPuzzle(false);
}
function openFinalPuzzle(deep){
 const f=state.flags,missing=restoreAwardedMemories(state);
 if(missing.length){say("MEMÓRIAS","Faltam: "+missing.map(a=>a[1]+" ("+mapName(a[4])+")").join(", ")+". Verifique as descobertas ou carregue um salvamento anterior.",clearInputs);return}
 clearInputs();state.moving=false;const restore=stageForestRavi(state,blocked,visibleNPCs(state.map));
 finalUI.show(deep,()=>{restore();
 if(deep){f.correspondence_fully_stabilized=true;f.sanctuary_unlocked=true;addC4Gallery("four_anchors");finalSave();say("DESCOBERTA","Santuário das Memórias desbloqueado.",clearInputs);return}
 c3Scene(finalScenes.solved,()=>{f.puzzle_correspondence_read_complete=true;addC4Gallery("four_anchors");state.journal??={};state.journal.nextClue="As quatro memórias estão em sintonia.";finalSave();saveFinalCheckpoint(state);chooseEnding()})
 },()=>{restore();clearInputs()});
}
function chooseEnding(){
 const f=state.flags;if(f.final_choice)return;saveFinalCheckpoint(state);
 choose("MIMI","",finalScenes.options,i=>{
 if(!window.confirm("Essa escolha inicia o final "+(i===0?ENDINGS.tomorrow.title:ENDINGS.true.title)+". Continuar?")){chooseEnding();return}
 f.final_choice=i===0?"A":"B";finalSave();if(i===0)tomorrowEnding();else openFinalPuzzle(true)
 });
}
function tomorrowEnding(){
 const f=state.flags;if(f.tomorrow_declaration_done)return;
 clearInputs();state.moving=false;const restore=stageForestRavi(state,blocked,visibleNPCs(state.map));
 beats(finalScenes.tomorrowClose,()=>{f.correspondence_closed=true;beats(finalScenes.tomorrowLove,()=>{beats(f.first_kiss_happened?finalScenes.tomorrowKiss:finalScenes.tomorrowHands,()=>romanticGesture(()=>{restore();f.tomorrow_declaration_done=true;state.minute=20*60;setRaviMode(state,"follow");syncRavi(state,blocked,visibleNPCs(state.map));finalSave()}))})})
}
function romanticGesture(done){
 clearInputs();state.moving=false;faceRavi(state);const a=raviActor(state);if(a){const dx=a.x-state.x,dy=a.y-state.y;state.facing=Math.abs(dx)>Math.abs(dy)?dx>0?"right":"left":dy>0?"down":"up"}courtyardHeart=true;c3Busy=true;setTimeout(()=>{courtyardHeart=false;c3Busy=false;done()},1200)
}
function sanctuaryScene(){
 const f=state.flags;if(f.postgame_active||f.true_sanctuary_done){say("MIMI","Todas as lembranças estão aqui.",clearInputs);return}
 if(f.final_choice!=="B"||!f.correspondence_fully_stabilized)return;
 clearInputs();state.moving=false;const restore=stageForestRavi(state,blocked,visibleNPCs(state.map));
 const done=i=>{f.final_affection=i;f.true_sanctuary_done=true;addC4Gallery("sanctuary_memories");restore();c3Visual=null;syncSanctuaryArt();setRaviMode(state,"follow");syncRavi(state,blocked,visibleNPCs(state.map));finalSave()};
 const pick=()=>choose("MIMI","",finalScenes.affectionOptions,i=>{
 if(i===2){beats(finalScenes.kiss,()=>romanticGesture(()=>{f.first_kiss_happened=true;beats(finalScenes.kissAfter,()=>done(i))}));return}
 romanticGesture(()=>beats(i===0?finalScenes.hug:finalScenes.hands,()=>done(i)))
 });
 c3Visual="sanctuary-envelope";beats(finalScenes.trueArrival,()=>{c3Visual="sanctuary-art";syncSanctuaryArt();beats([...finalScenes.trueLetter,...finalScenes.trueLove],()=>{c3Visual=null;syncSanctuaryArt();pick()})});
}
function completeEnding(kind){
 const f=state.flags;if(f.postgame_active)return;const ending=ENDINGS[kind];
 f[ending.id+"_seen"]=true;f.postgame_active=true;f.correspondence_closed=true;f.ending_id=ending.id;if(kind==="true")f.sanctuary_unlocked=true;ensurePostgame(state);
 addC4Gallery(ending.id);state.journal??={};state.journal.epilogue=ending.text;state.journal.nextClue="";state.map="mimi_home_main";state.x=256;state.y=242;state.facing="down";state.minute=kind==="true"?7*60:20*60;safePosition(state);clearInputs();resetRavi();setRaviMode(state,"follow");syncNPCs(state,blocked);syncRavi(state,blocked,visibleNPCs(state.map));finalSave();
 $("ending-title").textContent=ending.title;$("ending-copy").textContent=ending.text;endingDialog.showModal()
}
function postgameLetter(){beats([...finalScenes.postLetter,...(state.raviMode==="follow"&&raviActor(state)?finalScenes.postRavi:[]),...finalScenes.postEnd],openLetter)}
$("ending-continue").onclick=()=>{endingDialog.close();clearInputs()};
endingDialog.addEventListener("cancel",e=>{e.preventDefault();endingDialog.close();clearInputs()});
const memoryReplay=createMemoryReplay(document,$("memory-replay"),()=>{clearInputs();syncSceneMusic()});
$("final-gallery-button").onclick=()=>{
 const ids=new Set([...getGlobalGallery(),...(state.gallery||[])]),list=$("ending-gallery-list");list.replaceChildren();
 for(const item of Object.values(ENDINGS)){const p=document.createElement("p");p.textContent=ids.has(item.id)?"Desbloqueado — "+item.title:"Final ainda não descoberto";list.append(p)}
 const heading=document.createElement("h3");heading.textContent="Memórias";list.append(heading);
 const hint=document.createElement("p");hint.className="gallery-hint";hint.textContent="Toque em uma imagem para reviver a cena, com diálogos e música.";list.append(hint);
 const grid=document.createElement("div");grid.className="gallery-memory-grid";list.append(grid);
 const art={flower:fountainArtUrl,reflection:reflectionArtUrl,stars:starsArtUrl,sanctuary:sanctuaryArtUrl,cooking:new URL("../assets/maps/mimi_home_main.png",import.meta.url).href,...Object.fromEntries(OUTINGS.map(o=>[o.map,new URL("../assets/maps/"+o.map+".png",import.meta.url).href]))};
 for(const entry of memoryEntries(ids,state.flags||{},art,fountainScenes,c3Scenes,finalScenes,ENDINGS.true.id)){
  const button=document.createElement("button");button.type="button";button.className="gallery-memory-card";button.disabled=!entry.unlocked;
  if(entry.unlocked){
   const img=document.createElement("img");img.src=entry.src;img.alt="";img.loading="lazy";img.draggable=false;button.append(img);
   const caption=document.createElement("span");caption.textContent=entry.title;button.append(caption);
   const action=document.createElement("small");action.textContent="Rever memória ▸";button.append(action);
   button.setAttribute("aria-label","Rever memória: "+entry.title);button.onclick=()=>memoryReplay.open(entry,button);
  }else{const locked=document.createElement("span");locked.textContent="Memória ainda não descoberta";button.append(locked)}
  grid.append(button);
 }
 galleryDialog.showModal();
};
$("gallery-close").onclick=()=>{galleryDialog.close();clearInputs()};galleryDialog.addEventListener("cancel",e=>{e.preventDefault();galleryDialog.close();clearInputs()});
$("final-checkpoint-button").onclick=()=>{
 const previous=loadFinalCheckpoint(state.activeSlot);if(!previous){$("menu-status").textContent="Ainda não há um ponto de escolha de final nesta partida.";return}
 if(!window.confirm("Voltar ao ponto anterior à escolha de final? A exploração após o final nesta partida será substituída. Os finais da galeria permanecem."))return;
 clearInputs();state=safePosition(previous);resetObjectiveHint();hintVisible=false;hintWasActive=false;resetPet();resetNPCs();resetRavi();courtyardHeart=false;c3Visual=null;syncStarsArt();syncNPCs(state,blocked);syncRavi(state,blocked,visibleNPCs(state.map));saveGame(state);setObjective(storyObjective());$("menu-status").textContent="Ponto de escolha restaurado.";toggleMenu();
};

function setObjective(t){state.objective=t;$("objective").textContent=t}
function say(speaker,text,next){showDialogue(ui,{speaker,text},next)}

function cameraSize(width,height){
 // Uma área menor do mundo, ajustada à proporção da tela sem barras nem distorção.
 const scale=Math.max(Math.min(width,height)/120,width/384,height/256);
 return {width:Math.max(1,Math.min(384,Math.round(width/scale))),height:Math.max(1,Math.min(256,Math.round(height/scale)))};
}
function resizeGameCanvas(){
 const width=canvas.clientWidth,height=canvas.clientHeight;
 if(!width||!height)return;
 const size=cameraSize(width,height);
 if(canvas.width!==size.width||canvas.height!==size.height){
  canvas.width=size.width;canvas.height=size.height;ctx.imageSmoothingEnabled=false;
 }
}
function enterFullscreen(){
 if(document.fullscreenElement||!document.documentElement.requestFullscreen)return;
 try{const result=document.documentElement.requestFullscreen();result?.catch(()=>{});}catch{}
}
const fullscreenButton=$("fullscreen-toggle");
function updateFullscreenButton(){
 fullscreenButton.textContent=document.fullscreenElement?"Sair da tela cheia":"Tela cheia";
 fullscreenButton.hidden=!document.documentElement.requestFullscreen;
}
fullscreenButton.onclick=()=>{if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{})}else enterFullscreen()};
document.addEventListener("fullscreenchange",updateFullscreenButton);updateFullscreenButton();

let gardenNoticeTimer=null;
function gardenNotice(message){const el=$("garden-notice");el.textContent=message;el.hidden=false;clearTimeout(gardenNoticeTimer);gardenNoticeTimer=setTimeout(()=>{el.hidden=true},3200)}
function draw(){resizeGameCanvas();const camera=drawWorld(ctx,state,c3Visual);if(camera){drawFountainDetails(ctx,state,camera,fountainEffect);drawLibraryDetails(ctx,state,camera);drawForestDetails(ctx,state,camera);drawChapter3(ctx,state,camera,c3Visual);drawCourtyardHeart(ctx,camera);drawQuestMarkers(ctx,state,camera);drawForage(ctx,state,camera)}if(camera)drawPostgameLight(ctx,state);if(camera&&!paused()&&hintVisible&&!isPostgame(state))drawObjectiveArrow(ctx,state,camera);const o=nearest();$("interact-touch").textContent=o?.to?"ENTRAR":o?.outing==="tea"?"TOMAR CHÁ":o?.npc||o?.ravi?"CONVERSAR":"INTERAGIR";$("objective").textContent=o?.to?"E / Interagir: "+o.name:o?.name?"Interagir: "+o.name:(isPostgame(state)?postgame.label||state.objective:outingLabel(state)||state.objective);$("status").textContent=isPostgame(state)?mapName(state.map):mapName(state.map)+" · Dia "+state.day+" · "+String(Math.floor(state.minute/60)).padStart(2,"0")+":"+String(state.minute%60).padStart(2,"0")}
function nearest(){const candidates=[...(isPostgame(state)?postgame.objects():[...outingObjects(state,raviActor(state)),...cookingObjects(state),...fountainObjects(state),...libraryObjects(state),...forestObjects(state),...chapter5Objects(state),...chapter4Objects(state),...chapter3Objects(state,visibleNPCs(state.map))]),...gardenObjects(state),...questObjects(state),...mapObjects(state.map).filter(o=>!(state.map==="reflection_lake"&&state.flags?.chapter2_done&&o.name==="Placa do lago"&&!state.flags?.lake_intro)),...visibleNPCs(state.map).map(n=>({x:n.x,y:n.y,r:24,name:n.name,npc:n.id}))];const ravi=raviActor(state);if(ravi)candidates.push({x:ravi.x,y:ravi.y,r:30,name:state.flags?.ravi_met?"Ravi":state.flags?.ravi_tree_asked?"Trepadeira":"Garota na árvore",ravi:true});if(state.map==="mimi_bedroom")candidates.push({...petPosition(),r:18,name:"Cuppy"});return nearestInteraction(state,candidates)}
function interact(){if(sleepTransition.active||c3Busy||pierBusy||fountainBusy||(postgame.open||fountainUI.open||pagesUI.open||forestUI.open||reflectionsUI.open||constellationUI.open||clockUI.open||finalUI.open||endingDialog.open||galleryDialog.open||sidequests.open||questJournal.open||inventoryDialog.open||shopDialog.open||cookingDialog.open||giftDialog.open)||rescueBusy||letterDialog.open||!started||!$("menu").classList.contains("hidden"))return;if(!ui.dialogue.classList.contains("hidden")){if(!ui.dialogueNext.disabled)ui.dialogueNext.click();return}const o=nearest();if(!o){if(activeOuting(state)?.id==="tea"&&state.map==="mimi_home_main")say("MIMI","Vou me aproximar da mesa de centro ou da mesa de jantar.",clearInputs);return;}
if(o.pg){postgame.interact(o.pg);return}
if(o.outing){playOuting(o);return}
if(o.cooking){clearInputs();state.moving=false;cookingUI.open();return}
if(o.gardenPlot){clearInputs();state.moving=false;interactGarden(state,o.gardenPlot,{choose,say,save:saveGame,clearInputs,notify:gardenNotice});return}
if(o.sidequest){sidequests.interact(o);return}
if(o.forest){interactForest(o);return}
if(o.c5){if(o.c5==="mechanism")interactFinalMechanism();else sanctuaryScene();return}
if(o.c4){if(o.c4==="clock")openDoubleClock();else if(o.c4==="argument")stationArgument();else if(o.c4==="reconcile")stationReconcile();else readClockRule(o);return}
if(o.c3){interactChapter3(o);return}
if(!isPostgame(state)&&o.npc==="marina"&&state.map==="reflection_lake"&&state.flags?.chapter2_done&&!state.flags?.puzzle_reflections_complete&&!state.flags?.marina_lake_seen){talkNPC("marina",state);c3Scene(c3Scenes.marina,()=>{state.flags.marina_lake_seen=true;c3Save()});return}
if(!isPostgame(state)&&o.npc==="asteria"&&state.map==="star_hill"&&state.flags?.lake_conversation_done&&!state.flags?.hill_intro){meetAsteria();return}
if(!isPostgame(state)&&o.npc==="lumi"&&state.map==="glowwood_forest"&&state.flags?.ravi_companion_unlocked&&!state.flags?.puzzle_flowers_gate_complete){talkNPC("lumi",state);runForestScene([["LUMI","É mais fácil ouvir o bosque se você não ficar gritando com ele."],["RAVI","Desculpa, bosque."]]);return}
if(o.library==="pages"){interactPages();return}
if(!isPostgame(state)&&o.npc==="noa"&&state.map==="whisper_library"&&state.flags?.chapter1_done&&!state.flags?.puzzle_pages_complete){talkLibraryNoa();return}
if(o.story){interactFountainObject(o);return}
if(o.ravi){talkRavi();return}
if(o.npc){const n=talkNPC(o.npc,state);if(n){clearInputs();state.moving=false;
 const merchant=state.map==="lantern_square"&&Object.hasOwn(SHOPS,o.npc);
 const options=merchant?["Conversar","História do morador","Comprar","Vender presente","Sair"]:["Conversar","História do morador"];
 if(isPostgame(state)){if(o.npc==="iris")options.push("Flores para buquês");if(o.npc==="dona_celeste")options.push("Receitas e doces");if(o.npc==="elio")options.push("Pelúcias e acessórios");const recipe=postgame.npcRecipe(o.npc);if(recipe&&!ensurePostgame(state).recipes.includes(recipe))options.push("Pedir receita");}
 choose(n.name.toUpperCase(),"",options,i=>{
  if(options[i]==="Flores para buquês"){postgame.flowerShop();return}
  if(options[i]==="Receitas e doces"){postgame.recipeShop();return}
  if(options[i]==="Pelúcias e acessórios"){postgame.giftShop();return}
  if(options[i]==="Pedir receita"){postgame.learn(postgame.npcRecipe(o.npc),n.name.toUpperCase());return}
  if(merchant&&i>=2){clearInputs();if(i===2||i===3)shopUI.open(o.npc,i===3?"sell":"buy");return}
  if(i===0||!sidequests.talk(o.npc))sequence(n.name.toUpperCase(),n.lines,clearInputs)
 })}return}
if(o.name==="Cuppy"){showDialogue(ui,{speaker:"CUPPY",text:"Cuppy se aproxima de Mimi.",nextLabel:"Voltar"},()=>{});for(const [label,msg] of [["Fazer carinho","Cuppy fecha os olhinhos, contente."],["Alimentar","Cuppy come um pouco da comida da sua tigela."]]){const b=document.createElement("button");b.textContent=label;b.onclick=()=>{petAction();say("CUPPY",msg,()=>{})};ui.choices.append(b)}return}
if(o.to){
 if(state.map==="star_hill"&&state.flags?.trust_conversation_done&&!state.flags?.chapter3_done){finishChapterThree();return}
 if(o.to==="true_ending_sanctuary"&&!state.flags?.correspondence_fully_stabilized&&!isPostgame(state)){say("MIMI","O mecanismo ainda não abriu esta passagem.",clearInputs);return}
 if((o.to==="station_exterior"||o.to==="instant_station")&&!state.flags?.chapter3_done){say("MIMI","Ainda não descobri o que preciso procurar na estação.",clearInputs);return}
 if(state.map==="glowwood_forest"&&state.flags?.forest_bench_done&&!state.flags?.chapter2_done){finishChapterTwo();return}
 const travel=()=>{if(!changeMap(state,o)){say("","O mapa ainda não está disponível. Tente novamente.",()=>{});return}clearInputs();syncNPCs(state,blocked);syncRavi(state,blocked,visibleNPCs(state.map));setObjective(storyObjective());if(state.flags?.chapter4_done)saveGame(state);storyArrival()};
 if(!stationStoryWait(state.flags)&&state.raviMode==="wait"&&state.flags?.ravi_companion_unlocked){choose("MIMI","Ravi está esperando aqui.",["Vamos continuar","Até depois"],i=>{setRaviMode(state,i===0?"follow":"dismiss");travel()})}else travel();return
}
if(o.name==="Cama"&&state.flags?.letterRead){choose("MIMI","Dormir até as 07:00?",["Sim","Agora não"],i=>{if(i!==0)return;clearInputs();state.moving=false;sleepTransition.start()});return}
if(o.name==="Escrivaninha"){if(state.flags?.postgame_active){postgameLetter();return}if(!state.flags?.letterRead)sequence("MIMI",o.lines,openLetter);else openLetter();return}
sequence("MIMI",o.lines); }
function paused(){return sleepTransition.active||c3Busy||pierBusy||fountainBusy||(postgame.open||fountainUI.open||pagesUI.open||forestUI.open||reflectionsUI.open||constellationUI.open||clockUI.open||finalUI.open||endingDialog.open||galleryDialog.open||sidequests.open||questJournal.open||inventoryDialog.open||shopDialog.open||cookingDialog.open||giftDialog.open)||rescueBusy||!started||letterDialog.open||!ui.dialogue.classList.contains("hidden")||!$("menu").classList.contains("hidden")}
function pierJoke(){
 pierBlockedMs=0;clearInputs();state.moving=false;faceRavi(state);
 const f=state.flags??={};
 const lines=f.pier_joke_seen?[["RAVI","De novo? Pff, já saio."]]:[
  ["RAVI","Tá presa aí?"],
  ["MIMI","Não, tô admirando a paisagem. Sai da frente, Ravi."],
  ["RAVI","Pff. Podia ter pedido com carinho."],
  ["MIMI","Com carinho: sai."],
  ["RAVI","Tá bom, tá bom!"]
 ];
 beats(lines,()=>{f.pier_joke_seen=true;clearInputs();beginPierYield(state,blocked,visibleNPCs(state.map));pierBusy=true});
}
function move(dt){
 state.moving=false;
 if(paused()){pierBlockedMs=0;return}
 let dx=0,dy=0;
 const touch=activeTouch();
 const held=(arrow,letter)=>touch?touch===arrow:keys.has(arrow)||keys.has(letter);
 if(held("ArrowUp","w"))dy=-1;
 else if(held("ArrowDown","s"))dy=1;
 else if(held("ArrowLeft","a"))dx=-1;
 else if(held("ArrowRight","d"))dx=1;
 if(!dx&&!dy){pierBlockedMs=0;return}
 state.facing=dy<0?"up":dy>0?"down":dx<0?"left":"right";
 const nx=state.x+dx*dt*0.045,ny=state.y+dy*dt*0.045;
 if(!blocked(nx,ny,3,state.map)&&!npcCollision(state,nx,ny)){
  if(!raviCollision(state,nx,ny)){pierBlockedMs=0;state.x=nx;state.y=ny;state.moving=true;return}
  if(isPierBlock(state,nx,ny)){pierBlockedMs+=dt;if(pierBlockedMs>=650)pierJoke();return}
 }
 pierBlockedMs=0;
}
function frame(t){
 setForestGateState(state);
 const hintDt=last?Math.max(0,t-last):0;
 const dt=Math.min(40,t-last||16);last=t;
 if(!paused()&&!document.hidden){const tick=isPostgame(state)?DAY_TICK_MS:6000;timeClock+=isPostgame(state)?hintDt:dt;while(timeClock>=tick){timeClock-=tick;state.minute++;if(state.minute>=1440){state.minute=0;state.day++;if(isPostgame(state))saveGame(state);}}}
 if(pierBusy&&tickPierYield(dt,state,blocked)){pierBusy=false;clearInputs()}
 if(fountainWalk)tickFountainWalk(dt);
 if(fountainEffect>0){fountainEffect=Math.max(0,fountainEffect-dt);if(!fountainEffect){showFountainVision()}}
 if(rescueBusy&&tickRescue(dt)){rescueBusy=false;beats(raviScene.rescue,()=>{state.flags.ravi_met=true;setObjective(storyObjective());syncRavi(state,blocked,visibleNPCs(state.map));clearInputs()})}
 if(!paused())updateNPCs(dt,state,blocked);move(dt);if(!paused()){updatePet(dt,state);if(isPostgame(state))syncFreeRoutine();updateRavi(dt,state,blocked,visibleNPCs(state.map));if(isPostgame(state))postgame.tick(dt);if(!paused()&&state.moving){const gathered=collectForage(state,saveGame);if(gathered.length)gardenNotice(gathered.map(name=>"+1 "+name).join(" · "))}if(state.moving&&state.map==="mimi_garden"){const collected=harvestNearby(state,saveGame);if(collected.length)gardenNotice(collected.map(name=>"+2 "+name).join(" · "))}storyArrival()}
 const hintActive=!paused()&&!document.hidden&&!isPostgame(state);
 if(hintActive)hintVisible=updateObjectiveHint(state,hintWasActive?hintDt:0);
 hintWasActive=hintActive;sleepTransition.tick(dt);draw();requestAnimationFrame(frame);
}
window.addEventListener("keydown",e=>{if(sleepTransition.active){e.preventDefault();return}if((postgame.open||fountainUI.open||pagesUI.open||forestUI.open||reflectionsUI.open||constellationUI.open||clockUI.open||finalUI.open||endingDialog.open||galleryDialog.open||sidequests.open||questJournal.open||inventoryDialog.open||shopDialog.open||cookingDialog.open||giftDialog.open))return;if(letterDialog.open){if(e.key==="Escape"){e.preventDefault();if(!e.repeat)closeLetter()}else if(e.repeat&&e.key==="Enter")e.preventDefault();return}if(!started)return;if(!e.repeat&&e.key.toLowerCase()==="i"){e.preventDefault();openInventory();return}if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();keys.add(e.key);if(!e.repeat&&(e.key.toLowerCase()==="e"||e.key==="Enter"))interact();if(e.key==="Escape")toggleMenu()});
window.addEventListener("keyup",e=>keys.delete(e.key));
window.addEventListener("blur",clearInputs);
window.addEventListener("pagehide",clearInputs);
document.addEventListener("visibilitychange",()=>{hintWasActive=false;last=0;if(document.hidden)clearInputs()});
function toggleMenu(){if(sleepTransition.active||!started||c3Busy||pierBusy||fountainBusy||(postgame.open||fountainUI.open||pagesUI.open||forestUI.open||reflectionsUI.open||constellationUI.open||clockUI.open||finalUI.open||endingDialog.open||galleryDialog.open||sidequests.open||questJournal.open||inventoryDialog.open||shopDialog.open||cookingDialog.open||giftDialog.open)||letterDialog.open||rescueBusy||!ui.dialogue.classList.contains("hidden")&&$("menu").classList.contains("hidden"))return;clearInputs();$("menu").classList.toggle("hidden")}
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
document.querySelectorAll("[data-menu]").forEach(b=>b.onclick=()=>{const action=b.dataset.menu;if(action==="close"||action==="resume")toggleMenu();if(action==="save")$("menu-status").textContent=saveGame(state)?"Jogo salvo neste navegador.":"Não foi possível salvar.";if(action==="load"){const s=loadGame(state.activeSlot);if(s){clearInputs();state=safePosition(s);resetObjectiveHint();hintVisible=false;hintWasActive=false;resetPet();resetNPCs();syncNPCs(state,blocked);resetRavi();pierBusy=false;pierBlockedMs=0;c3Busy=false;c3Visual=null;courtyardHeart=false;syncStarsArt();syncFreeRoutine();syncRavi(state,blocked,visibleNPCs(state.map));setObjective(storyObjective());$("menu-status").textContent="Jogo carregado."}else $("menu-status").textContent="Ainda não há salvamento neste espaço."}});
let started=false;
const sceneTracks=Object.freeze({
 flower:new URL("../assets/audio/flor_cristalina.mp3?v=d82df3f",import.meta.url).href,
 reflection:new URL("../assets/audio/reflexo.mp3?v=1e38313",import.meta.url).href,
 stars:new URL("../assets/audio/estrelas.mp3?v=2d0710f",import.meta.url).href,
 sanctuary:new URL("../assets/audio/santuario.mp3?v=4fcd6a8",import.meta.url).href
});
const backgroundMusic=createMusicController($("background-music"),document,localStorage,sceneTracks);
// A música acompanha a ilustração efetivamente visível; a galeria não aciona a trilha.
const musicSceneClasses=[["fountain-art-visible","flower"],["reflection-art-visible","reflection"],["stars-art-visible","stars"],["sanctuary-art-visible","sanctuary"]];
const syncSceneMusic=()=>backgroundMusic.setScene(memoryReplay.activeKey||musicSceneClasses.find(([cls])=>$("app").classList.contains(cls))?.[1]||null);
new MutationObserver(syncSceneMusic).observe($("app"),{attributes:true,attributeFilter:["class"]});
syncSceneMusic();
const sidequests=createSidequests({getState:()=>state,save:()=>saveGame(state),beats,choose,say,clearInputs,raviPresent:()=>!!raviActor(state)&&state.flags?.ravi_met,mapName});
const giftDialog=$("gift-screen");
const giftUI=createGiftMenu(document,giftDialog,()=>state,p=>{
 choose("MIMI","Dar "+p.name+" para Ravi?",["Sim","Agora não"],i=>{
  if(i!==0){giftUI.open();return}
  const a=raviActor(state);
  const available=!!a&&Math.hypot(a.x-state.x,a.y-state.y)<=interactionRadius({r:36});
  const result=giveGift(state,p.id,saveGame,available);
  if(!result.ok){say("MIMI",result.message,clearInputs);return}
  beats(result.dialogue,clearInputs)
 })
},clearInputs);
const cookingDialog=$("cooking-screen");
const canCookTogether=()=>state.map==="mimi_home_main"&&!!state.flags?.ravi_companion_unlocked&&!!raviActor(state);
const cookingUI=createCooking(document,cookingDialog,()=>state,(recipe,together)=>{
 choose("MIMI","Preparar "+recipe.name+" usando "+requirements(recipe)+"?",["Sim","Agora não"],i=>{
  if(i!==0)return;
  const pair=together&&canCookTogether(),firstPair=pair&&!state.flags?.cooking_with_ravi_seen;
  const prepare=()=>{
   const result=cook(state,recipe.id,saveGame);
   if(!result.ok){say("MIMI",result.message,clearInputs);return}
   gardenNotice(result.message);
   if(firstPair){
    beats(COOKING_AFTER,()=>{state.flags.cooking_with_ravi_seen=true;addC4Gallery("cooking_together");saveGame(state);clearInputs()});return
   }
   if(result.first)say("MIMI","Não incendiou nada. Já é vitória.",clearInputs);else clearInputs();
  };
  if(firstPair)beats(COOKING_BEFORE,prepare);else prepare();
 })
},clearInputs,canCookTogether);
const shopDialog=$("shop-screen");
const shopUI=createShop(document,shopDialog,()=>state,saveGame,clearInputs);
const inventoryDialog=$("inventory-screen");
const inventoryUI=createInventory(document,inventoryDialog,()=>state,clearInputs,openLetter);
function openInventory(){if(sleepTransition.active||!started||c3Busy||pierBusy||fountainBusy||rescueBusy||letterDialog.open||!ui.dialogue.classList.contains("hidden")||postgame.open||fountainUI.open||pagesUI.open||forestUI.open||reflectionsUI.open||constellationUI.open||clockUI.open||finalUI.open||endingDialog.open||galleryDialog.open||sidequests.open||questJournal.open||inventoryDialog.open||shopDialog.open||cookingDialog.open||giftDialog.open)return;clearInputs();state.moving=false;inventoryUI.open()}
$("inventory-button").onclick=openInventory;
const questJournal=$("sidequest-journal");
$("sidequests-button").onclick=()=>{sidequests.renderJournal($("sidequest-list"));questJournal.showModal()};
$("sidequest-close").onclick=()=>{questJournal.close();clearInputs()};
questJournal.addEventListener("cancel",e=>{e.preventDefault();questJournal.close();clearInputs()});
const sleepTransition=createSleepTransition(document,{
 reducedMotion:()=>window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches===true,
 advance:()=>{const oldDay=state.day;if(isPostgame(state)&&state.minute<420)state.day++;if(!sleepUntilMorning(state,saveGame)){state.day=oldDay;return {ok:false}};timeClock=0;syncNPCs(state,blocked);syncFreeRoutine();syncRavi(state,blocked,visibleNPCs(state.map));return {ok:true,day:state.day}},
 finish:result=>{clearInputs();if(result.ok)say("MIMI","Certo. Vamos ver o que Vespera inventa hoje.",clearInputs);else say("MIMI","Não consegui salvar o descanso.",clearInputs)}
});
function syncFreeRoutine(){
 if(!isPostgame(state))return;
 ensurePostgame(state);
 if(state.raviMode==="follow")return;
 if(state.raviMode!=="dismiss")setRaviMode(state,"dismiss");
 const dest=routine(state,blocked),old=state.raviDismiss;
 if(!old||old.map!==dest.map||old.x!==dest.x||old.y!==dest.y){state.raviDismiss=dest;resetRavi()}
}
const postgame=createPostgame({
 getState:()=>state,save:saveGame,blocked,clear:clearInputs,say,choose,beats,
 actor:()=>raviActor(state),nearObject:()=>mapObjects(state.map).some(o=>!o.to&&Math.hypot(o.x-state.x,o.y-state.y)<50),nearRavi:()=>{const a=raviActor(state);return !!a&&Math.hypot(a.x-state.x,a.y-state.y)<=interactionRadius({r:36})},
 follow:()=>{setRaviMode(state,"follow");syncRavi(state,blocked,visibleNPCs(state.map));clearInputs()},
 dismiss:()=>{setRaviMode(state,"dismiss");syncFreeRoutine();syncRavi(state,blocked,visibleNPCs(state.map));clearInputs()},
 relocate:()=>{resetRavi();syncRavi(state,blocked,visibleNPCs(state.map))}
});
const slotSelect=$("start-slot");
function refreshSlots(){for(const option of slotSelect.options){const n=Number(option.value),saved=loadGame(n);option.textContent="Partida "+(n+1)+(saved?" — Dia "+saved.day:" — Vazia");}$("start-continue").disabled=!loadGame(Number(slotSelect.value));}
function begin(resume){const slot=Number(slotSelect.value),saved=loadGame(slot);if(resume&&!saved)return;if(!resume&&saved&&!window.confirm("Iniciar uma nova partida neste espaço? O salvamento anterior só será substituído ao salvar."))return;state=safePosition(resume?saved:{...initialState(),activeSlot:slot});ensurePostgame(state);resetObjectiveHint();hintVisible=false;hintWasActive=false;resetPet();resetNPCs();syncNPCs(state,blocked);resetRavi();pierBusy=false;pierBlockedMs=0;c3Busy=false;c3Visual=null;courtyardHeart=false;syncStarsArt();syncFreeRoutine();syncRavi(state,blocked,visibleNPCs(state.map));rescueBusy=false;interactions=0;timeClock=0;clearInputs();started=true;backgroundMusic.start();$("start-screen").classList.add("hidden");enterFullscreen();setObjective(resume?storyObjective():state.objective);if(resume)storyArrival();if(!resume)say("MIMI","Será que eu posso voltar a dormir agora?",()=>{});}
$("title-play").onclick=()=>{$("title-actions").classList.add("hidden");$("slot-panel").classList.remove("hidden");refreshSlots()};$("title-back").onclick=()=>{$("slot-panel").classList.add("hidden");$("title-actions").classList.remove("hidden")};slotSelect.onchange=refreshSlots;$("start-new").onclick=()=>begin(false);$("start-continue").onclick=()=>begin(true);refreshSlots();requestAnimationFrame(frame);
