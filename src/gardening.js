// Quatro canteiros existentes no jardim. O ponto de coleta é no corredor junto ao canteiro,
// preservando as colisões dos vasos e das bordas do mapa.
export const PLOTS=Object.freeze([
 {id:"a",x:96,y:310,cx:96,cy:276},{id:"b",x:168,y:310,cx:168,cy:276},
 {id:"c",x:96,y:382,cx:96,cy:348},{id:"d",x:168,y:382,cx:168,cy:348}
]);
export const PLANTS=Object.freeze([
 {seed:"daisy_seed",item:"daisy",name:"Margarida",days:1,petal:"#fff5d7",center:"#e8ba58"},
 {seed:"lavender_seed",item:"lavender",name:"Lavanda",days:2,petal:"#b68de8",center:"#d1b4f4"},
 {seed:"moonflower_seed",item:"moonflower",name:"Flor-da-lua",days:3,petal:"#c4d5ff",center:"#f3e7f9"}
]);
const getPlant=id=>PLANTS.find(p=>p.seed===id);
const getPlot=id=>PLOTS.find(p=>p.id===id);
export function gameMinute(s){return (Math.max(1,Math.floor(s.day||1))-1)*1440+Math.max(0,Math.min(1439,Math.floor(s.minute||0)))}
const dayStart=t=>Math.floor(t/1440)*1440;
export function plotCrop(s,id){const crop=s.garden?.[id];return crop&&getPlant(crop.seed)&&Number.isFinite(crop.readyAt)?crop:null}
export function seedCount(s,seed){return Array.isArray(s.inventory?.common)?s.inventory.common.filter(id=>id===seed).length:0}
export function mature(s,id){const crop=plotCrop(s,id);return !!crop&&gameMinute(s)>=crop.readyAt}
function commit(s,garden,inventory,save){
 const oldGarden=s.garden,oldInv=s.inventory,hasGarden=Object.hasOwn(s,"garden"),hasInv=Object.hasOwn(s,"inventory");
 s.garden=garden;s.inventory=inventory;
 let ok=false;try{ok=save(s)!==false}catch{}
 if(!ok){if(hasGarden)s.garden=oldGarden;else delete s.garden;if(hasInv)s.inventory=oldInv;else delete s.inventory}
 return ok
}
export function plant(s,id,seed,save){
 const p=getPlant(seed);
 if(s.map!=="mimi_garden"||!getPlot(id)||!p||plotCrop(s,id)||!seedCount(s,seed))return false;
 const now=gameMinute(s),items=[...s.inventory.common];items.splice(items.indexOf(seed),1);
 return commit(s,{...s.garden,[id]:{seed,plantedAt:now,readyAt:dayStart(now)+p.days*1440,watered:false}},{...s.inventory,common:items},save)
}
// Períodos de 6 horas (madrugada/manhã/tarde/noite); rega só acelera uma vez.
export function water(s,id,save){
 const crop=plotCrop(s,id),p=getPlant(crop?.seed);
 if(s.map!=="mimi_garden"||!crop||!p||crop.watered||mature(s,id))return false;
 const now=gameMinute(s);
 const nextPeriod=(Math.floor(now/360)+1)*360;
 const readyAt=p.days===1?Math.min(crop.readyAt,nextPeriod):Math.min(crop.readyAt,Math.max(now,dayStart(crop.plantedAt)+(p.days-1)*1440));
 return commit(s,{...s.garden,[id]:{...crop,readyAt,watered:true}},s.inventory,save)
}
export function harvestNearby(s,save){
 if(s.map!=="mimi_garden")return [];
 const harvested=[],garden={...s.garden},items=Array.isArray(s.inventory?.common)?[...s.inventory.common]:[];
 for(const plot of PLOTS){
  if(!mature(s,plot.id)||Math.hypot(s.x-plot.x,s.y-plot.y)>12)continue;
  const p=getPlant(plotCrop(s,plot.id).seed);
  items.push(p.item,p.item);delete garden[plot.id];harvested.push(p.name)
 }
 if(!harvested.length)return [];
 return commit(s,garden,{...s.inventory,common:items},save)?harvested:[]
}
export function gardenObjects(s){
 if(s.map!=="mimi_garden")return [];
 return PLOTS.map((p,i)=>({x:p.x,y:p.y,r:22,name:"Canteiro "+(i+1),gardenPlot:p.id}))
}
export function maturityLabel(s,crop){
 const t=crop.readyAt;if(gameMinute(s)>=t)return "Pronta para colher";
 const day=Math.floor(t/1440)+1,minute=t%1440;
 return "Madura no dia "+day+" às "+String(Math.floor(minute/60)).padStart(2,"0")+":"+String(minute%60).padStart(2,"0")
}
export function interactGarden(s,id,{choose,say,save,clearInputs,notify}){
 if(s.map!=="mimi_garden"||!getPlot(id))return;
 const crop=plotCrop(s,id);
 if(crop){
  const p=getPlant(crop.seed);
  if(mature(s,id)){say("MIMI","É só passar pelo caminho junto ao canteiro para colher.",clearInputs);return}
  if(crop.watered){say("MIMI",p.name+" · Já regada. "+maturityLabel(s,crop)+".",clearInputs);return}
  choose("MIMI",p.name+" · "+maturityLabel(s,crop)+".",["Regar","Agora não"],i=>{
   if(i===0){if(water(s,id,save)){say("MIMI","Pronto. Não precisa exagerar na sede.",clearInputs);notify(maturityLabel(s,plotCrop(s,id)))}else say("MIMI","Não consegui regar agora.",clearInputs)}
   else clearInputs()
  });return
 }
 const available=PLANTS.filter(p=>seedCount(s,p.seed)>0);
 if(!available.length){say("MIMI","Não tenho sementes. Posso comprar algumas com Íris na Praça das Lanternas.",clearInputs);return}
 choose("MIMI","O que vou plantar?",[...available.map(p=>p.name+" ("+seedCount(s,p.seed)+" sementes · "+p.days+" dia"+(p.days===1?"":"s")+")"),"Agora não"],i=>{
  if(i>=available.length){clearInputs();return}
  const p=available[i];if(plant(s,id,p.seed,save))say("MIMI","Vamos ver se você gosta de morar aqui.",clearInputs);else say("MIMI","Não consegui plantar agora.",clearInputs)
 })
}
export function drawGarden(ctx,s,camera){
 if(s.map!=="mimi_garden")return;
 ctx.save();ctx.translate(-camera.cx,-camera.cy);
 for(const plot of PLOTS){
  const crop=plotCrop(s,plot.id),x=plot.cx,y=plot.cy;
  // Bordas de terra dentro dos canteiros existentes, sem alterar os tiles ou colisões.
  ctx.fillStyle="#674d46";ctx.fillRect(x-19,y-17,38,34);
  ctx.fillStyle=crop?.watered?"#57423f":"#987057";ctx.fillRect(x-16,y-14,32,28);
  ctx.fillStyle="#ad8567";ctx.fillRect(x-14,y-10,28,1);ctx.fillRect(x-14,y+1,28,1);ctx.fillRect(x-14,y+11,28,1);
  if(!crop)continue;
  const p=getPlant(crop.seed),ripe=mature(s,plot.id),grown=gameMinute(s)>crop.plantedAt;
  for(const [dx,dy] of [[-8,-4],[8,8]]){
   const a=x+dx,b=y+dy;
   ctx.fillStyle="#344b37";ctx.fillRect(a-1,b-5,3,9);
   ctx.fillStyle="#8ba65c";ctx.fillRect(a-5,b-2,5,3);ctx.fillRect(a+1,b-5,5,3);
   if(ripe){
    ctx.fillStyle="#3c3a48";ctx.fillRect(a-5,b-12,11,9);
    ctx.fillStyle=p.petal;ctx.fillRect(a-4,b-10,9,5);ctx.fillRect(a-2,b-12,5,9);
    ctx.fillStyle=p.center;ctx.fillRect(a-1,b-9,3,3)
   }else if(grown){ctx.fillStyle="#b5c584";ctx.fillRect(a-2,b-7,5,3)}
  }
  if(ripe){ctx.fillStyle="#fff2b7";ctx.fillRect(x-1,y-23,3,7);ctx.fillRect(x-3,y-21,7,3);ctx.fillRect(plot.x-2,plot.y-2,4,4)}
 }
 ctx.restore()
}
// Avança até a próxima manhã (ou 07h do mesmo dia, se ainda for madrugada).
export function sleepUntilMorning(s,save){
 const day=s.day,minute=s.minute,moving=s.moving;
 s.day=Math.max(1,Math.floor(day||1))+(minute>=420?1:0);s.minute=420;s.moving=false;
 let ok=false;try{ok=save(s)!==false}catch{}
 if(!ok){s.day=day;s.minute=minute;s.moving=moving}
 return ok
}
