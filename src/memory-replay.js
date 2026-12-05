import {outingMemories} from "./outings.js?v=2";
import {COOKING_BEFORE,COOKING_AFTER} from "./cooking.js?v=1";
// A galeria reproduz apenas a narrativa: nenhuma função de mapa, recompensa ou save é chamada.
export function memoryEntries(ids,flags,art,flower,c3,final,endingId){
 return [
  {key:"flower",title:"Flor Cristalina",src:art.flower,unlocked:ids.has("fountain_awakens")||!!flags.puzzle_fountain_complete||!!flags.fountain_vision_seen,lines:flower.reflection},
  {key:"reflection",title:"Um possível amanhã",src:art.reflection,unlocked:ids.has("umbrella_reflection")||ids.has("lake_reflections")||!!flags.reflections_solved||!!flags.puzzle_reflections_complete,lines:c3.reflection},
  {key:"stars",title:"Debaixo das estrelas",src:art.stars,unlocked:ids.has("under_stars")||!!flags.trust_conversation_done,lines:c3.underStars,options:c3.starReplies.map(r=>r[0]),branches:c3.starReplies.map(r=>[...r[1],...c3.starEnd])},
  ...outingMemories(ids,flags,art),
  {key:"cooking",title:"Cozinhando juntas",src:art.cooking,unlocked:ids.has("cooking_together")||!!flags.cooking_with_ravi_seen,lines:[...COOKING_BEFORE,...COOKING_AFTER]},
  {key:"sanctuary",title:"Santuário das Memórias",src:art.sanctuary,unlocked:ids.has("sanctuary_memories")||ids.has(endingId)||!!flags.true_sanctuary_done,lines:[...final.trueLetter,...final.trueLove],options:final.affectionOptions,branches:[final.hug,final.hands,[...final.kiss,...final.kissAfter]]}
 ];
}
export function createMemoryReplay(root,dialog,onChange=()=>{}){
 const get=id=>root.getElementById(id);
 const image=get("memory-replay-image"),title=get("memory-replay-title"),speaker=get("memory-replay-speaker"),copy=get("memory-replay-text"),choices=get("memory-replay-choices"),next=get("memory-replay-next"),exit=get("memory-replay-exit"),error=get("memory-replay-error");
 let active=null,lines=[],index=0,branchPending=false,previousFocus=null;
 const focus=el=>el?.focus?.({preventScroll:true});
 function finish(){
  if(!active)return;
  active=null;lines=[];index=0;branchPending=false;choices.replaceChildren();
  if(dialog.open)dialog.close();
  onChange(null);focus(previousFocus);previousFocus=null;
 }
 function render(){
  choices.replaceChildren();next.hidden=false;
  if(index<lines.length){
   const [name,text]=lines[index++];speaker.textContent=name;speaker.hidden=!name;copy.textContent=text;
   next.textContent=index===lines.length&&!branchPending?"Voltar à galeria":"Continuar ▸";focus(next);return;
  }
  if(branchPending){
   branchPending=false;speaker.textContent="MIMI";speaker.hidden=false;copy.textContent="";next.hidden=true;
   active.options.forEach((label,i)=>{const b=root.createElement("button");b.type="button";b.textContent=label;b.onclick=()=>{if(!active)return;lines=active.branches[i]||[];index=0;render()};choices.append(b)});
   focus(choices.firstElementChild);return;
  }
  finish();
 }
 function open(entry,trigger){
  if(!entry?.unlocked||active||dialog.open)return false;
  active=entry;previousFocus=trigger;lines=entry.lines;index=0;branchPending=!!entry.options?.length;
  title.textContent=entry.title;image.alt=entry.title;error.hidden=true;image.src=entry.src;
  dialog.showModal();onChange(entry.key);render();return true;
 }
 next.onclick=()=>{if(active)render()};
 exit.onclick=finish;
 dialog.addEventListener("cancel",e=>{e.preventDefault();finish()});
 dialog.addEventListener("close",()=>{if(!dialog.open&&active)finish()});
 dialog.addEventListener("keydown",e=>{
  if(!active)return;
  if(e.repeat&&(e.key==="Enter"||e.key===" "||e.key.toLowerCase()==="e")){e.preventDefault();return}
  if(e.key.toLowerCase()==="e"&&!next.hidden){e.preventDefault();render()}
 });
 image.addEventListener("error",()=>{if(active)error.hidden=false});
 image.addEventListener("load",()=>{error.hidden=true});
 return {open,close:finish,get activeKey(){return active?.key||null}};
}
