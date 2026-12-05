// Alcance de interação manual: +50%, sem alterar colisões ou rotas.
function baseInteractionRadius(o){return Number.isFinite(o.r)&&o.r>0?o.r:24}
export function interactionRadius(o){return Math.ceil(baseInteractionRadius(o)*1.5)}
function interactionPriority(o){return o.c5?-2:o.c4||o.c3&&o.c3!=="clue"?-1:o.outing?0:1}
export function nearestInteraction(state,candidates){
 return candidates.map(o=>({...o,d:Math.hypot(o.x-state.x,o.y-state.y),core:baseInteractionRadius(o),range:interactionRadius(o)}))
 .filter(o=>o.d<=o.range)
 .sort((a,b)=>{
  // Close objects remain easy to select even if another event's expanded radius overlaps.
  const aClose=a.d<=a.core,bClose=b.d<=b.core;
  if(aClose!==bClose)return aClose?-1:1;
  if(aClose)return interactionPriority(a)-interactionPriority(b)||a.d-b.d;
  return a.d-b.d||interactionPriority(a)-interactionPriority(b);
 })[0]
}
