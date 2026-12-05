// Receitas aprovadas; água sempre disponível, nenhuma fome, cura ou punição.
export const RECIPES=[
  {
    "id": "lavender_tea",
    "name": "Chá de Lavanda",
    "ingredients": {
      "lavender": 1
    },
    "water": true,
    "yield": 1,
    "price": 12
  },
  {
    "id": "honey_cookies",
    "name": "Biscoitos de Mel",
    "ingredients": {
      "flour": 1,
      "honey": 1
    },
    "yield": 2,
    "price": 16
  },
  {
    "id": "fruit_pie",
    "name": "Torta de Frutas",
    "ingredients": {
      "fruit": 2,
      "flour": 1,
      "sugar": 1
    },
    "yield": 1,
    "price": 30,
    "unlock": "cooked_once"
  },
  {
    "id": "star_soup",
    "name": "Sopa das Estrelas",
    "ingredients": {
      "vegetables": 1,
      "luminous_herb": 1
    },
    "water": true,
    "yield": 1,
    "price": 24,
    "unlock": "luminous_herb_found"
  },
  {
    "id": "memory_cake",
    "name": "Bolo das Lembranças",
    "ingredients": {
      "flour": 1,
      "honey": 1,
      "fruit": 2,
      "celeste_flower": 1
    },
    "yield": 1,
    "price": 40,
    "unlock": "recipe_memory_cake_unlocked"
  }
];
export const COOKING_BEFORE=[["RAVI","Eu corto as frutas."],["MIMI","Por favor, não use suas asas como talher."],["RAVI","Você pensa pouco fora da caixa."],["MIMI","Eu penso muito em manter minha cozinha inteira."]];
export const COOKING_AFTER=[["RAVI","O cheiro está ótimo."],["MIMI","Ainda não prova."],["RAVI","Já gosto."],["MIMI","Você é muito fácil de conquistar."],["RAVI","Não tão fácil. Você teve que me tirar de uma árvore."]];
export const FOOD_NAMES={lavender:"Lavanda",flour:"Farinha",honey:"Mel",fruit:"Frutas",sugar:"Açúcar",vegetables:"Vegetais",luminous_herb:"Erva luminosa",celeste_flower:"Flor especial de Celeste"};
export const FORAGE=[
 {id:"fruit_garden",map:"mimi_garden",x:240,y:340,item:"fruit"},
 {id:"fruit_district",map:"hydrangea_district",x:312,y:500,item:"fruit"},
 {id:"herb_forest_1",map:"glowwood_forest",x:448,y:545,item:"luminous_herb"},
 {id:"herb_forest_2",map:"glowwood_forest",x:608,y:513,item:"luminous_herb"}
];
const count=(s,id)=>Array.isArray(s.inventory?.common)?s.inventory.common.filter(x=>x===id).length:0;
const today=s=>Math.max(1,Math.floor(s.day||1));
export function unlocked(s,r){return !r.unlock||!!s.flags?.[r.unlock]||(r.id==="star_soup"&&count(s,"luminous_herb")>0)}
export function missing(s,r){return Object.entries(r.ingredients).filter(([id,n])=>count(s,id)<n).map(([id,n])=>[id,n-count(s,id)])}
export function requirements(r){return Object.entries(r.ingredients).map(([id,n])=>n+" "+FOOD_NAMES[id]).concat(r.water?["Água (gratuita)"]:[]).join(" + ")}
function persist(s,changes,save){
 const old=Object.keys(changes).map(k=>[k,Object.hasOwn(s,k),s[k]]);Object.assign(s,changes);
 let ok=false;try{ok=save(s)!==false}catch{}
 if(!ok)for(const [k,had,v] of old){if(had)s[k]=v;else delete s[k]}
 return ok
}
export function cook(s,id,save){
 const r=RECIPES.find(r=>r.id===id);
 if(s.map!=="mimi_home_main"||!r||!unlocked(s,r))return {ok:false,message:"Receita ainda indisponível."};
 const absent=missing(s,r);if(absent.length)return {ok:false,message:"Faltam: "+absent.map(([id,n])=>n+" "+FOOD_NAMES[id]).join(", ")+"."};
 const common=[...s.inventory.common],gifts=[...(s.inventory.gifts||[])],first=!s.flags?.cooked_once;
 for(const [item,n] of Object.entries(r.ingredients))for(let j=0;j<n;j++)common.splice(common.indexOf(item),1);
 for(let j=0;j<r.yield;j++)gifts.push(r.id);
 const ok=persist(s,{inventory:{...s.inventory,common,gifts},flags:{...s.flags,cooked_once:true}},save);
 return ok?{ok:true,first,recipe:r,message:"+"+r.yield+" "+r.name}:{ok:false,message:"Não foi possível salvar. Os ingredientes foram preservados."}
}
export function cookingObjects(s){return s.map==="mimi_home_main"?[{x:450,y:105,r:29,name:"Fogão",cooking:true}]:[]}
export function forageReady(s,p){return s.map===p.map&&today(s)>=(s.forage?.[p.id]||1)}
export function collectForage(s,save){
 const points=FORAGE.filter(p=>forageReady(s,p)&&Math.hypot(s.x-p.x,s.y-p.y)<=18);
 if(!points.length)return [];
 const common=[...(s.inventory?.common||[])],forage={...s.forage},flags={...s.flags};
 for(const p of points){common.push(p.item);forage[p.id]=today(s)+2;if(p.item==="luminous_herb")flags.luminous_herb_found=true}
 return persist(s,{inventory:{...s.inventory,common},forage,flags},save)?points.map(p=>FOOD_NAMES[p.item]):[]
}
export function drawForage(ctx,s,camera){
 ctx.save();ctx.translate(-camera.cx,-camera.cy);
 for(const p of FORAGE){if(!forageReady(s,p))continue;
  const x=p.x,y=p.y;ctx.fillStyle="#344b37";ctx.fillRect(x-1,y-9,2,8);
  ctx.fillStyle=p.item==="fruit"?"#d88995":"#bce6a3";ctx.fillRect(x-5,y-7,5,5);ctx.fillRect(x+1,y-9,5,5);
  ctx.fillStyle="#fff0bf";ctx.fillRect(x-1,y-13,3,3);
 }
 ctx.restore()
}
export function createCooking(root,dialog,getState,onPrepare,onClose,hasRavi){
 const get=id=>root.getElementById(id),list=get("cooking-list"),close=get("cooking-close");
 const node=(tag,cls,copy)=>{const n=root.createElement(tag);if(cls)n.className=cls;if(copy!==undefined)n.textContent=copy;return n};
 const lockText={cooked_once:"Prepare sua primeira receita.",luminous_herb_found:"Encontre uma erva luminosa no Bosque Luminoso.",recipe_memory_cake_unlocked:"Conclua a história de Dona Celeste."};
 function finish(){if(dialog.open)dialog.close();onClose()}
 function render(){
  list.replaceChildren();const s=getState();
  for(const r of RECIPES){
   const row=node("section","shop-product"),info=node("div","shop-info"),actions=node("div","shop-product-actions"),available=unlocked(s,r),absent=missing(s,r);
   info.append(node("h3","",r.name+" · "+r.yield+(r.yield===1?" porção":" porções")));
   if(!available){info.append(node("p","shop-description",lockText[r.unlock]));row.append(info);list.append(row);continue}
   info.append(node("p","shop-description",requirements(r)));
   info.append(node("small","shop-owned",Object.entries(r.ingredients).map(([id,n])=>FOOD_NAMES[id]+": "+count(s,id)+"/"+n).join(" · ")));
   if(absent.length)info.append(node("p","cooking-missing","Faltam: "+absent.map(([id,n])=>n+" "+FOOD_NAMES[id]).join(", ")));
   for(const [label,together] of [["Preparar sozinha",false],...(hasRavi()?[["Cozinhar juntas",true]]:[])]){
    const b=node("button","",label);b.type="button";b.disabled=!!absent.length;b.onclick=()=>{finish();onPrepare(r,together)};actions.append(b)
   }
   row.append(info,actions);list.append(row)
  }
 }
 close.onclick=finish;dialog.addEventListener("cancel",e=>{e.preventDefault();finish()});
 return {open(){if(dialog.open)return;render();dialog.showModal();close.focus({preventScroll:true})}}
}
