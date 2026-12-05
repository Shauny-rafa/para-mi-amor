import {giftDialogue} from "./gift-dialogues.js?v=1";
import {PRODUCTS} from "./commerce.js?v=2";
// Presentes não interferem em afinidade, história principal ou finais.
const gardenFlowers=[
 {id:"daisy",name:"Margarida",description:"Flor cultivada no jardim da Mimi.",category:"common"},
 {id:"lavender",name:"Lavanda",description:"Lavanda cultivada no jardim da Mimi.",category:"common"},
 {id:"moonflower",name:"Flor-da-lua",description:"Flor-da-lua cultivada no jardim da Mimi.",category:"common"}
];
const catalog=[...PRODUCTS.filter(p=>p.category==="gifts"),...gardenFlowers];
export function giftOptions(s){
 return catalog.map(p=>({...p,count:Array.isArray(s.inventory?.[p.category])?s.inventory[p.category].filter(id=>id===p.id).length:0})).filter(p=>p.count>0)
}
export function giveGift(s,id,save,available){
 if(!available||!s.flags?.ravi_met||!s.flags?.ravi_companion_unlocked)return {ok:false,message:"Agora não é um bom momento."};
 const p=giftOptions(s).find(p=>p.id===id);
 if(!p)return {ok:false,message:"Esse presente não está na bolsa."};
 const oldInventory=s.inventory,oldLog=s.giftsGiven,hadLog=Object.hasOwn(s,"giftsGiven");
 const items=[...s.inventory[p.category]];items.splice(items.indexOf(p.id),1);
 s.inventory={...s.inventory,[p.category]:items};
 // Registro simples das lembranças oferecidas, não é uma pontuação de relacionamento.
 const log=Array.isArray(oldLog)?oldLog:[];
 const previousCount=log.filter(entry=>entry?.id===p.id).length;
 const dialogue=giftDialogue(id,previousCount);
 s.giftsGiven=[...log,{id:p.id,day:s.day||1,minute:s.minute||0}];
 let ok=false;try{ok=save(s)!==false}catch{}
 if(!ok){s.inventory=oldInventory;if(hadLog)s.giftsGiven=oldLog;else delete s.giftsGiven;return {ok:false,message:"Não consegui salvar. O presente continua na bolsa."}}
 return {ok:true,item:p,dialogue,deliveryNumber:previousCount+1}
}
export function createGiftMenu(root,dialog,getState,onSelect,onClose){
 const list=root.getElementById("gift-list"),close=root.getElementById("gift-close");
 function node(tag,cls,copy){const el=root.createElement(tag);if(cls)el.className=cls;if(copy!==undefined)el.textContent=copy;return el}
 function finish(){if(dialog.open)dialog.close();onClose?.()}
 function open(){
  if(dialog.open)return;
  list.replaceChildren();
  const gifts=giftOptions(getState());
  if(!gifts.length)list.append(node("p","shop-empty","Ainda não tenho nenhum presente para a Ravi. Posso comprar algo nas bancas, preparar uma receita ou cultivar flores."));
  for(const p of gifts){
   const row=node("section","shop-product"),info=node("div","shop-info"),btn=node("button","gift-select","Oferecer");
   info.append(node("h3","",p.name),node("p","shop-description",p.description),node("small","shop-owned","Na bolsa: "+p.count));
   btn.type="button";btn.setAttribute("aria-label","Oferecer "+p.name);btn.onclick=()=>{finish();onSelect(p)};
   row.append(info,btn);list.append(row)
  }
  dialog.showModal();close.focus({preventScroll:true})
 }
 close.onclick=finish;dialog.addEventListener("cancel",e=>{e.preventDefault();finish()});
 return {open,get opened(){return dialog.open}}
}
