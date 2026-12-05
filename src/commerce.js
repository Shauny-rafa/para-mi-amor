// Comércio externo aprovado: catálogo único para lojas e inventário.
export const SHOPS=Object.freeze({dona_celeste:"Padaria de Celeste",iris:"Floricultura de Íris",elio:"Banca de Élio"});
export const PRODUCTS=Object.freeze([{"id":"lavender_tea","name":"Chá de Lavanda","price":12,"category":"gifts","vendor":null,"description":"Preparado na cozinha da Mimi. Pode ser oferecido a Ravi."},
{"id":"honey_cookies","name":"Biscoitos de Mel","price":16,"category":"gifts","vendor":null,"description":"Preparado na cozinha da Mimi. Pode ser oferecido a Ravi."},
{"id":"fruit_pie","name":"Torta de Frutas","price":30,"category":"gifts","vendor":null,"description":"Preparado na cozinha da Mimi. Pode ser oferecido a Ravi."},
{"id":"star_soup","name":"Sopa das Estrelas","price":24,"category":"gifts","vendor":null,"description":"Preparado na cozinha da Mimi. Pode ser oferecido a Ravi."},
{"id":"memory_cake","name":"Bolo das Lembranças","price":40,"category":"gifts","vendor":null,"description":"Preparado na cozinha da Mimi. Pode ser oferecido a Ravi."},
  {
    "id": "flour",
    "name": "Farinha",
    "price": 8,
    "category": "common",
    "vendor": "dona_celeste",
    "description": "Ingrediente para massas e receitas da cozinha."
  },
  {
    "id": "honey",
    "name": "Mel",
    "price": 12,
    "category": "common",
    "vendor": "dona_celeste",
    "description": "Mel doce para preparar biscoitos e outras receitas."
  },
  {
    "id": "sugar",
    "name": "Açúcar",
    "price": 6,
    "category": "common",
    "vendor": "dona_celeste",
    "description": "Ingrediente para receitas doces."
  },
  {
    "id": "vegetables",
    "name": "Vegetais",
    "price": 8,
    "category": "common",
    "vendor": "dona_celeste",
    "description": "Ingredientes frescos para preparar refeições."
  },
  {
    "id": "packaged_cookies",
    "name": "Biscoitos embalados",
    "price": 24,
    "category": "gifts",
    "vendor": "dona_celeste",
    "description": "Biscoitos preparados com carinho, prontos para presentear Ravi."
  },
  {
    "id": "lavender_seed",
    "name": "Semente de lavanda",
    "price": 8,
    "category": "common",
    "vendor": "iris",
    "description": "Semente para cultivar lavanda no jardim da Mimi."
  },
  {
    "id": "daisy_seed",
    "name": "Semente de margarida",
    "price": 8,
    "category": "common",
    "vendor": "iris",
    "description": "Semente para cultivar margaridas."
  },
  {
    "id": "moonflower_seed",
    "name": "Semente de flor-da-lua",
    "price": 18,
    "category": "common",
    "vendor": "iris",
    "description": "Semente de flor-da-lua, para cultivar no jardim da Mimi."
  },
  {
    "id": "small_bouquet",
    "name": "Buquê pequeno",
    "price": 30,
    "category": "gifts",
    "vendor": "iris",
    "description": "Um pequeno arranjo de flores para presentear Ravi."
  },
  {
    "id": "lavender_bouquet",
    "name": "Buquê de lavanda",
    "price": 35,
    "category": "gifts",
    "vendor": "iris",
    "description": "Um buquê perfumado de lavanda para presentear Ravi."
  },
  {
    "id": "decorative_lantern",
    "name": "Lanterna decorativa",
    "price": 45,
    "category": "gifts",
    "vendor": "elio",
    "description": "Uma lanterna artesanal que pode ser oferecida a Ravi."
  },
  {
    "id": "star_pendant",
    "name": "Pingente de estrela",
    "price": 55,
    "category": "gifts",
    "vendor": "elio",
    "description": "Um pingente em forma de estrela para presentear Ravi."
  },
  {
    "id": "small_amulet",
    "name": "Pequeno amuleto",
    "price": 40,
    "category": "gifts",
    "vendor": "elio",
    "description": "Um pequeno amuleto artesanal para presentear Ravi."
  }
].map(Object.freeze));
export function shopProduct(id){return PRODUCTS.find(p=>p.id===id)}
export function balance(state){return Number.isFinite(state.coins)?Math.max(0,Math.floor(state.coins)):200}
export function quantity(state,p){return Array.isArray(state.inventory?.[p.category])?state.inventory[p.category].filter(id=>id===p.id).length:0}
export function sellPrice(p){return Math.floor(p.price/2)}
export function trade(state,vendor,mode,id,amount,save){
 const p=shopProduct(id);
 if(!Object.hasOwn(SHOPS,vendor)||!p||!Number.isSafeInteger(amount)||amount<1||amount>99||!["buy","sell"].includes(mode))return {ok:false,message:"Operação inválida."};
 if(mode==="buy"&&p.vendor!==vendor)return {ok:false,message:"Produto indisponível nesta banca."};
 if(mode==="sell"&&p.category!=="gifts")return {ok:false,message:"Somente presentes para Ravi podem ser revendidos."};
 const cost=(mode==="buy"?p.price:sellPrice(p))*amount,b=balance(state),count=quantity(state,p);
 if(mode==="buy"&&cost>b)return {ok:false,message:"Saldo insuficiente."};
 if(mode==="sell"&&count<amount)return {ok:false,message:"Você não tem essa quantidade na bolsa."};
 const previousInventory=state.inventory,previousCoins=state.coins,hadCoins=Object.hasOwn(state,"coins"),hadInventory=Object.hasOwn(state,"inventory");
 const items=Array.isArray(previousInventory?.[p.category])?[...previousInventory[p.category]]:[];
 if(mode==="buy")for(let i=0;i<amount;i++)items.push(p.id);
 else for(let i=0;i<amount;i++)items.splice(items.indexOf(p.id),1);
 state.inventory={...(previousInventory||{}),[p.category]:items};state.coins=b+(mode==="buy"?-cost:cost);
 let persisted=false;try{persisted=save(state)!==false}catch{}
 if(!persisted){if(hadInventory)state.inventory=previousInventory;else delete state.inventory;if(hadCoins)state.coins=previousCoins;else delete state.coins;return {ok:false,message:"Não foi possível salvar a transação. Nenhum item ou dinheiro foi alterado."}}
 return {ok:true,message:(mode==="buy"?"Comprado: ":"Vendido: ")+p.name+" ×"+amount+" · "+(mode==="buy"?"−":"+")+cost+" ✧"};
}
export function createShop(root,dialog,getState,save,onClose){
 const get=id=>root.getElementById(id),title=get("shop-title"),coins=get("shop-coins"),tabs=get("shop-tabs"),list=get("shop-list"),status=get("shop-status"),close=get("shop-close");
 let vendor=null,mode="buy",amounts={};
 function node(tag,cls,copy){const n=root.createElement(tag);if(cls)n.className=cls;if(copy!==undefined)n.textContent=copy;return n}
 function btn(label,fn){const b=node("button","",label);b.type="button";b.onclick=fn;return b}
 function render(){
  const state=getState();title.textContent=SHOPS[vendor];coins.textContent=balance(state)+" ✧";
  tabs.replaceChildren();for(const [key,label] of [["buy","Comprar"],["sell","Vender presente"]]){
   const b=btn(label,()=>{mode=key;amounts={};status.textContent="";render()});b.setAttribute("aria-pressed",String(mode===key));tabs.append(b)
  }
  list.replaceChildren();
  const visible=PRODUCTS.filter(p=>mode==="buy"?p.vendor===vendor:p.category==="gifts"&&quantity(state,p)>0);
  if(!visible.length){list.append(node("p","shop-empty","Você ainda não possui presentes que possam ser vendidos."));return}
  for(const p of visible){
   const unit=mode==="buy"?p.price:sellPrice(p),count=quantity(state,p),max=Math.min(99,mode==="buy"?Math.floor(balance(state)/unit):count);
   const amount=Math.max(1,Math.min(Math.max(1,max),amounts[p.id]||1));amounts[p.id]=amount;
   const row=node("section","shop-product"),info=node("div","shop-info"),heading=node("h3","",p.name);
   info.append(heading,node("p","shop-description",p.description),node("small","shop-owned","Na bolsa: "+count+" · "+unit+" ✧ por unidade"));
   const actions=node("div","shop-product-actions"),stepper=node("div","shop-stepper");
   const less=btn("−",()=>{amounts[p.id]=amount-1;render()});less.disabled=amount<=1;less.setAttribute("aria-label","Diminuir quantidade de "+p.name);
   const more=btn("+",()=>{amounts[p.id]=amount+1;render()});more.disabled=amount>=max;more.setAttribute("aria-label","Aumentar quantidade de "+p.name);
   stepper.append(less,node("span","shop-amount",String(amount)),more);
   const action=btn((mode==="buy"?"Comprar":"Vender")+" · "+unit*amount+" ✧",()=>{
    const result=trade(getState(),vendor,mode,p.id,amount,save);status.textContent=result.message;status.dataset.ok=String(result.ok);if(result.ok)amounts[p.id]=1;render()
   });action.disabled=max<1;actions.append(stepper,action);row.append(info,actions);list.append(row)
  }
 }
 function finish(){if(dialog.open)dialog.close();vendor=null;onClose?.()}
 close.onclick=finish;dialog.addEventListener("cancel",e=>{e.preventDefault();finish()});dialog.addEventListener("close",()=>{onClose?.()});
 return {open(id,initial="buy"){if(dialog.open||!Object.hasOwn(SHOPS,id))return;vendor=id;mode=initial==="sell"?"sell":"buy";amounts={};status.textContent="";render();dialog.showModal();close.focus({preventScroll:true})},get opened(){return dialog.open}};
}
