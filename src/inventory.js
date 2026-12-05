// Inventário visual: leitura dos dados reais de cada partida, sem modificar os itens.
export const CATEGORIES=[["common","Comuns"],["special","Especiais"],["gifts","Presentes"],["missions","Missões"]];
const ITEMS={
 crystal_flower:["Flor Cristalina","A flor descoberta na Fonte das Quatro Estações. Guarda um eco de duas figuras entre as pétalas.","flower","#ec93dc"],
 recovered_page:["Página Recuperada","Uma página encontrada na Biblioteca. O que ainda não aconteceu pode deixar uma marca.","page","#e9d9a9"],
 portal_petal:["Pétala do Bosque","Uma pétala que guardava duas sombras dividindo um guarda-chuva.","petal","#c9a5f5"],
 lake_crystal:["Cristal do Lago","O cristal encontrado depois de alinhar os quatro reflexos. As possibilidades não são previsões.","crystal","#88cfe8"],
 star_memory:["Memória Estelar","Uma lembrança da Constelação Esquecida, marcada pelo símbolo de um relógio dividido.","star","#f5d590"],
 celeste_flower:["Flor especial de Celeste","Flor encontrada perto da banca após restaurar a receita antiga de Celeste.","flower","#f0b087"],
 moonflower_seed:["Semente de flor-da-lua","Semente recolhida após ajudar Íris com seu canteiro. Poderá ser plantada quando a jardinagem estiver disponível.","seed","#d3b4e9"],
 literary_bookmark:["Marcador literário","Um marcador encontrado na Biblioteca depois de organizar o catálogo de Noa.","bookmark","#9bc6a0"],
 letter:["Carta para Ravenna","A carta encontrada sobre a escrivaninha da Mimi. Pode ser relida a qualquer momento.","letter","#efd4ad"],
 recipe_memory_cake:["Receita do bolo de memória","A ordem de preparo recuperada com Dona Celeste: farinha, mel, frutas, misturar e assar.","page","#e9c79c"],
 lumi_lights:["Brilhinhos de Lumi","Luzes encontradas na clareira durante a história de Lumi.","star","#d3bcff"],
 pipo_drawings:["Desenhos de Pipo","Desenhos encontrados no bairro, na praça e no Jardim das Horas.","page","#e8b4ca"],
 station_records:["Fichas históricas","Registros antigos organizados para Silas na Estação dos Instantes.","page","#d8d4ef"]
};
const PIXELS={
 flower:["............",".....aa.....","..aa.aa.aa..","..aaa..aaa..","....bbbb....","..aabbbbaa..","..aaa..aaa..",".....cc.....","..cc.cc.....","...cccc.cc..",".....cccc...",".....cc....."],
 page:["............","..aaaaaaaa..","..aaaaaaab..","..aaaaaabb..","..abbbbaaa..","..aaaaaaaa..","..abbbbbba..","..aaaaaaaa..","..abbbbbaa..","..aaaaaaaa..","..aaaaaaaa..","............"],
 petal:["............",".......aaa..",".....aaaaa..","....aaaaaa..","...aaaaaaa..","..aaaaaaa...","..aaaaaa....","...aaba.....","....ba......","...b........","..b.........","............"],
 crystal:["............",".....aa.....","....abaa....","...abaaa....","..abaaaaaa..","..abaaaaaa..","...aaaaaa...","...aabaaa...","....abaaa...",".....aa.....","............","............"],
 star:[".....aa.....",".....aa.....","....aaaa....","aaaaaaaaaaaa",".aaaaaaaaaa.","..aaaaaaaa..","...aaaaaa...","...aaaaaa...","..aaa..aaa..","..aa....aa..","............","............"],
 seed:["............","......cc....",".....ccc....","....cc......","...aaaa.....","..aaaaaa....","..abaaba....","..aaaaaa....","...aaaa.....","............","............","............"],
 bookmark:["............","...aaaaaa...","...aaaaaa...","...aabbaaa..","...aaaaaa...","...aabbaaa..","...aaaaaa...","...aaaaaa...","...aa..aa...","...a....a...","............","............"],
 letter:["............","............",".aaaaaaaaaa.",".abaaaaaaba.",".aabaaaabaa.",".aaabbbbaaa.",".aabaaaabaa.",".abaaaaaaba.",".aaaaaaaaaa.","............","............","............"],
 bag:["............","....aaaa....","...abbbba...","..aaaaaaaa..","..aaaaaaaa..","..aabbaaaa..","..aabbaaaa..","..aaaaaaaa..","..aaaaaaaa..","..aaaaaaaa..","...aaaaaa...","............"]
};
const catName=k=>CATEGORIES.find(([id])=>id===k)?.[1]||"Comuns";
export function inventoryEntries(state){
 const entries=[];
 for(const [category] of CATEGORIES){
  const counts=new Map();
  for(const id of Array.isArray(state.inventory?.[category])?state.inventory[category]:[])if(typeof id==="string")counts.set(id,(counts.get(id)||0)+1);
  // Versões antigas guardavam a carta e a receita como flags, não como itens.
  if(category==="special"){
   if(state.flags?.letterRead&&!counts.has("letter"))counts.set("letter",1);
   if(state.flags?.recipe_memory_cake_unlocked&&!counts.has("recipe_memory_cake"))counts.set("recipe_memory_cake",1);
   const anchors={crystal_flower:"puzzle_fountain_complete",recovered_page:"puzzle_pages_complete",portal_petal:"puzzle_flowers_gate_complete",lake_crystal:"puzzle_reflections_complete",star_memory:"puzzle_constellation_complete"};
   for(const [id,flag] of Object.entries(anchors))if((state.flags?.[flag]&&id!=="portal_petal"||state.memories?.includes(id))&&!counts.has(id))counts.set(id,1);
  }
  // Somente objetos realmente recolhidos durante uma busca, enquanto a missão está ativa.
  if(category==="missions")for(const [quest,id] of [["lumi","lumi_lights"],["pipo","pipo_drawings"],["silas","station_records"]]){
   const q=state.sidequests?.[quest];if(q&&q.stage!=="done"&&q.found?.length&&!counts.has(id))counts.set(id,new Set(q.found).size);
  }
  for(const [id,count] of counts){
   const [name,description,shape,color]=ITEMS[id]||[id.replace(/_/g," ").replace(/^./,x=>x.toUpperCase()),"Item guardado na bolsa da Mimi.","bag","#b8cba3"];
   entries.push({id,category,count,name,description,shape,color});
  }
 }
 return entries;
}
function makeIcon(root,item){
 const svg=root.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 14 14");svg.setAttribute("aria-hidden","true");svg.setAttribute("shape-rendering","crispEdges");
 const pattern=PIXELS[item.shape]||PIXELS.bag;
 const colors={a:item.color,b:item.shape==="flower"?"#f8d984":"#887797",c:"#83b18b"};
 const rect=(x,y,fill)=>{const p=root.createElementNS("http://www.w3.org/2000/svg","rect");for(const [key,val] of Object.entries({x,y,width:1,height:1,fill}))p.setAttribute(key,String(val));svg.append(p)};
 pattern.forEach((row,y)=>[...row].forEach((pixel,x)=>{if(colors[pixel])rect(x+2,y+2,"#282337")}));
 pattern.forEach((row,y)=>[...row].forEach((pixel,x)=>{if(colors[pixel])rect(x+1,y+1,colors[pixel])}));
 return svg;
}
export function createInventory(root,dialog,getState,onClose,readLetter){
 const get=id=>root.getElementById(id),tabs=get("inventory-tabs"),grid=get("inventory-grid"),detail=get("inventory-detail"),coins=get("inventory-coins"),summary=get("inventory-summary"),close=get("inventory-close");
 let category="all",selected=null,entries=[];
 function node(tag,cls,copy){const n=root.createElement(tag);if(cls)n.className=cls;if(copy!==undefined)n.textContent=copy;return n}
 function showDetail(item){
  selected=item?item.category+":"+item.id:null;detail.replaceChildren();
  for(const b of grid.querySelectorAll("[data-item]"))b.setAttribute("aria-pressed",String(b.dataset.item===selected));
  if(!item){detail.append(node("p","inventory-placeholder","Selecione um item para ver seus detalhes."));return}
  const icon=node("div","inventory-detail-icon");icon.append(makeIcon(root,item));detail.append(icon,node("h3","",item.name),node("p","inventory-item-meta",catName(item.category)+" · Quantidade: "+item.count),node("p","inventory-description",item.description));
  if(item.id==="letter"){const b=node("button","inventory-read","Reler carta");b.type="button";b.onclick=()=>readLetter?.();detail.append(b)}
  if(item.category==="special"&&item.id!=="letter")detail.append(node("p","inventory-protected","Guardado com carinho · Item especial"));
 }
 function render(){
  entries=inventoryEntries(getState());const balance=getState().coins;coins.textContent=(Number.isFinite(balance)?balance:200)+" ✧";
  summary.textContent=entries.reduce((n,e)=>n+e.count,0)+" itens na bolsa";
  tabs.replaceChildren();
  for(const [key,label] of [["all","Tudo"],...CATEGORIES]){const count=entries.filter(e=>key==="all"||e.category===key).reduce((n,e)=>n+e.count,0);const b=node("button","inventory-tab",label+" ("+count+")");b.type="button";b.setAttribute("aria-pressed",String(key===category));b.onclick=()=>{category=key;selected=null;render()};tabs.append(b)}
  grid.replaceChildren();const visible=entries.filter(e=>category==="all"||e.category===category);
  for(const item of visible){const b=node("button","inventory-slot");b.type="button";b.dataset.item=item.category+":"+item.id;b.setAttribute("aria-label",item.name+", quantidade "+item.count);b.append(makeIcon(root,item),node("span","inventory-slot-name",item.name),node("span","inventory-count","×"+item.count));b.onclick=()=>showDetail(item);grid.append(b)}
  if(!visible.length)grid.append(node("p","inventory-empty","Ainda não há itens nesta categoria."));
  showDetail(visible.find(i=>i.category+":"+i.id===selected)||null);
 }
 function finish(){if(dialog.open)dialog.close();onClose?.()}
 close.onclick=finish;dialog.addEventListener("cancel",e=>{e.preventDefault();finish()});
 return {open(){if(dialog.open)return;category="all";selected=null;render();dialog.showModal();close.focus({preventScroll:true})},get opened(){return dialog.open}};
}
