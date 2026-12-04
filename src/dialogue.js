export function showDialogue(ui,scene,onClose){
 const speaker=String(scene.speaker??"MIMI").trim();
 ui.speaker.textContent=speaker;
 ui.speaker.classList.toggle("ravi-portrait-visible",speaker.toUpperCase()==="RAVI");
 ui.speaker.hidden=!speaker;
 ui.dialogueText.textContent=scene.text||"";
 ui.choices.replaceChildren();
 ui.dialogueNext.disabled=false;
 ui.dialogueNext.textContent=scene.nextLabel||"Continuar ▸";
 ui.dialogueNext.onclick=()=>{ui.dialogue.classList.add("hidden");onClose?.()};
 ui.dialogue.classList.remove("hidden");
 const body=ui.dialogue.querySelector(".dialogue-body");if(body)body.scrollTop=0;
}
export function hideDialogue(ui){ui.dialogue.classList.add("hidden")}
