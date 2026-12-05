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
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const edge=(s,p)=>({x:clamp(s.x,p.cx-24,p.cx+24),y:clamp(s.y,p.cy-24,p.cy+24)});
const distanceToPlot=(s,p)=>{const a=edge(s,p);return Math.hypot(s.x-a.x,s.y-a.y)};
export function trialAvailable(s,seed){return !!getPlant(seed)&&!s.garden?._trials?.[seed]}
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
export function plant(s,id,seed,save,trial=false){
 const p=getPlant(seed);
 if(s.map!=="mimi_garden"||!getPlot(id)||!p||plotCrop(s,id))return false;
 if(trial?!trialAvailable(s,seed):!seedCount(s,seed))return false;
 const now=gameMinute(s),items=Array.isArray(s.inventory?.common)?[...s.inventory.common]:[];
 if(!trial)items.splice(items.indexOf(seed),1);
 const garden={...s.garden,[id]:{seed,plantedAt:now,readyAt:dayStart(now)+p.days*1440,watered:false}};
 if(trial)garden._trials={...s.garden?._trials,[seed]:true};
 return commit(s,garden,{...s.inventory,common:items},save)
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
  if(!mature(s,plot.id)||distanceToPlot(s,plot)>15)continue;
  const p=getPlant(plotCrop(s,plot.id).seed);
  items.push(p.item,p.item);delete garden[plot.id];harvested.push(p.name)
 }
 if(!harvested.length)return [];
 return commit(s,garden,{...s.inventory,common:items},save)?harvested:[]
}
export function gardenObjects(s){
 if(s.map!=="mimi_garden")return [];
 return PLOTS.map((p,i)=>({...edge(s,p),r:17,name:"Canteiro "+(i+1),gardenPlot:p.id}))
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
 const available=PLANTS.filter(p=>seedCount(s,p.seed)>0).map(p=>({...p,trial:false}));
 const trials=PLANTS.filter(p=>!seedCount(s,p.seed)&&trialAvailable(s,p.seed)).map(p=>({...p,trial:true}));
 const options=[...available,...trials];
 if(!options.length){say("MIMI","Já usei as sementes de teste. Posso comprar mais com Íris na Praça das Lanternas.",clearInputs);return}
 choose("MIMI",available.length?"O que vou plantar?":"Posso experimentar o cultivo sem gastar sementes.",[...options.map(p=>p.name+(p.trial?" (teste grátis)":" ("+seedCount(s,p.seed)+" sementes)")+" · "+p.days+" dia"+(p.days===1?"":"s")),"Agora não"],i=>{
  if(i>=options.length){clearInputs();return}
  const p=options[i];if(plant(s,id,p.seed,save,p.trial))say("MIMI","Vamos ver se você gosta de morar aqui.",clearInputs);else say("MIMI","Não consegui plantar agora.",clearInputs)
 })
}
// Extrai a própria textura de terra do PNG original. As 36 células de 16px
// dos quatro canteiros compartilham essa textura; descartamos as cores das plantas.
// Nenhum pixel fora dos quatro canteiros é modificado.
const soilCache=new WeakMap();
export function soilTile(pixels,width){
 const counts=new Map(),samples=[];
 const brown=(r,g,b)=>r>=g+5&&g>=b+2&&r>=40&&r<=175&&g>=22&&g<=130&&b>=10;
 const keyAt=(x,y)=>{const i=(y*width+x)*4;return (pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]};
 for(const p of PLOTS)for(let ty=0;ty<3;ty++)for(let tx=0;tx<3;tx++){
  const tile=[];
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
   const k=keyAt(p.cx-24+tx*16+x,p.cy-24+ty*16+y);
   const r=k>>16,g=(k>>8)&255,b=k&255;
   if(brown(r,g,b)){tile.push(k);counts.set(k,(counts.get(k)||0)+1)}else tile.push(null)
  }
  samples.push(tile)
 }
 const palette=[...counts].sort((a,b)=>b[1]-a[1]).filter(([k,n])=>n>=12).map(([k])=>k);
 const allowed=new Set(palette.slice(0,24));
 const tile=Array.from({length:256},(_,i)=>{
  const freq=new Map();
  for(const s of samples){const k=s[i];if(k!==null&&allowed.has(k))freq.set(k,(freq.get(k)||0)+1)}
  return [...freq].sort((a,b)=>b[1]-a[1]||(counts.get(b[0])||0)-(counts.get(a[0])||0))[0]?.[0]??null
 });
 // Em pontos totalmente cobertos por folhas, use um vizinho da mesma textura.
 for(let i=0;i<256;i++)if(tile[i]===null){
  const x=i%16,y=i>>4;let pick=null;
  for(let d=1;d<=16&&pick===null;d++)for(const [dx,dy] of [[d,0],[-d,0],[0,d],[0,-d]]){
   if(x+dx<0||x+dx>15||y+dy<0||y+dy>15)continue;
   const k=tile[(y+dy)*16+x+dx];if(k!==null){pick=k;break}
  }
  tile[i]=pick??palette[0]??0x76503c
 }
 const result=new Uint8ClampedArray(16*16*4);
 tile.forEach((k,i)=>{result[i*4]=k>>16;result[i*4+1]=(k>>8)&255;result[i*4+2]=k&255;result[i*4+3]=255});
 return result
}
function originalSoil(img){
 if(soilCache.has(img))return soilCache.get(img);
 const source=document.createElement("canvas");source.width=img.naturalWidth;source.height=img.naturalHeight;
 const sc=source.getContext("2d",{willReadFrequently:true});sc.drawImage(img,0,0);
 const rgba=sc.getImageData(0,0,source.width,source.height).data;
 const tile=document.createElement("canvas");tile.width=tile.height=16;
 const tc=tile.getContext("2d"),data=tc.createImageData(16,16);data.data.set(soilTile(rgba,source.width));tc.putImageData(data,0,0);
 soilCache.set(img,tile);return tile
}
export function drawGarden(ctx,s,camera,img){
 if(s.map!=="mimi_garden"||!img)return;
 const soil=originalSoil(img);
 ctx.save();ctx.translate(-camera.cx,-camera.cy);
 for(const plot of PLOTS){
  const crop=plotCrop(s,plot.id),x=plot.cx,y=plot.cy;
  for(let ty=0;ty<3;ty++)for(let tx=0;tx<3;tx++)ctx.drawImage(soil,x-24+tx*16,y-24+ty*16);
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
  if(ripe){ctx.fillStyle="#fff2b7";ctx.fillRect(x-1,y-21,3,7);ctx.fillRect(x-3,y-19,7,3)}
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
