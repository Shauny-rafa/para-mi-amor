import {PLACES,DATES,DATE_LINES,RECIPES,CONSTELLATIONS,CHAT,moonPhase} from "./postgame-data.js";
import {FLOWERS,loadFlowers} from "./postgame-flowers.js";
import {PRODUCTS,balance} from "./commerce.js?v=2";
export const STAR_LETTER="Mimi,\n\nDe todas as estrelas que encontramos, a minha favorita é aquela que está ao meu lado. Obrigada por olhar para o céu comigo, por inventar nomes e por me dar tantos motivos para esperar o próximo dia.\n\nMesmo quando as estrelas não aparecem, eu sei que você está aqui.\n\nPara mi amor,\nRavi.";
export const isPostgame=s=>!!s.flags?.postgame_active;
export const DAY_TICK_MS=900000/1440;
export const isNight=s=>s.minute<420||s.minute>=1140;
const byId=(arr,id)=>arr.find(a=>a[0]===id);
const recipeName=id=>byId(RECIPES,id)?.[1]||id;
const defaultPg=()=>({version:1,encounters:0,lastActivity:null,activeDate:null,visitedDates:{},gifts:{},recipes:["cha","biscoito"],prepared:{},items:{},stars:{},discovered:[],customStars:[],responses:{},usedDay:-1,used:[],giftDay:-1,letter:false});
export function ensurePostgame(s){
 if(!isPostgame(s))return null;
 if(s.postgame?.version===1)return s.postgame;
 s.postgame={...defaultPg(),...s.postgame,version:1};
 // Both endings share free exploration, without rewriting ending/gallery flags.
 s.outing=null;return s.postgame;
}
export function postgameItem(s,id){
 const custom=s.postgame?.items?.[id];
 if(custom)return {name:custom.label,description:custom.description||"Uma lembrança do pós-jogo."};
 const f=FLOWERS.find(x=>x.id===id);
 return f?{name:f.label,description:"Aquarela da floricultura de Íris."}:null;
}
export async function renderPostgameItemArt(s,id,host){
 const item=s.postgame?.items?.[id],flower=FLOWERS.find(f=>f.id===id);
 if(!item?.bouquet&&!item?.decoration&&!flower)return;
 const panel=document.createElement("div");panel.style.cssText="position:relative;width:100%;aspect-ratio:4/3;background:#e9deef;border-radius:8px;overflow:hidden";host.append(panel);
 if(flower||item?.bouquet){try{const list=await loadFlowers();if(!panel.isConnected)return;if(flower){const img=new Image();img.src=list.find(f=>f.id===id).src;img.alt=flower.label;img.style.cssText="width:100%;height:100%;object-fit:contain;image-rendering:auto";panel.append(img)}else{
   for(const [i,e] of item.bouquet.entries()){const f=list.find(f=>f.id===e.id);if(!f)continue;const img=new Image();img.src=f.src;img.alt=f.label;img.style.cssText="position:absolute;left:"+e.x+"%;top:"+e.y+"%;width:"+e.w+"%;transform:translate(-50%,-50%) rotate("+e.angle+"deg);z-index:"+(i+1)+";image-rendering:auto";panel.append(img)}
   const bow=document.createElement("div");bow.style.cssText="position:absolute;z-index:500;left:42%;top:72%;height:8%;width:16%;background:"+item.ribbon+";clip-path:polygon(0 0,50% 33%,100% 0,100% 68%,56% 50%,78% 100%,50% 76%,23% 100%,44% 50%,0 68%)";panel.append(bow);
  }}catch{}}
 else if(item.decoration){const c=document.createElement("canvas");c.width=400;c.height=250;c.style.cssText="width:100%;height:100%;object-fit:contain;image-rendering:auto";panel.append(c);const ctx=c.getContext("2d");ctx.fillStyle="#ddad79";ctx.beginPath();ctx.ellipse(200,125,145,100,0,0,Math.PI*2);ctx.fill();for(const m of item.decoration.marks||[]){ctx.fillStyle=m.c;ctx.beginPath();ctx.arc(m.x,m.y,5,0,Math.PI*2);ctx.fill()}}
}
export function closestWalkable(map,x,y,blocked){
 for(let radius=0;radius<=100;radius+=8)for(const [dx,dy] of [[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius],[radius,radius],[-radius,radius],[radius,-radius],[-radius,-radius]])if(!blocked(x+dx,y+dy,5,map))return {x:x+dx,y:y+dy};
 return {x,y};
}
export function routine(s,blocked){
 const p=s.minute<420?PLACES[6]:s.minute<720?PLACES[0]:s.minute<1020?PLACES[7]:s.minute<1140?PLACES[2]:PLACES[3];
 return {map:p[0],...closestWalkable(p[0],p[2]+32,p[3]+14,blocked)};
}
export function drawPostgameLight(ctx,s){
 if(!isPostgame(s))return;
 const m=s.minute,amount=m<360||m>=1200?1:m<480?(480-m)/120:m<1080?0:(m-1080)/120;
 if(amount<=0)return;
 ctx.save();ctx.fillStyle="rgba(25,21,65,"+(amount*(s.map.startsWith("mimi_") ? .22 : .46))+")";ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
 const g=ctx.createRadialGradient(ctx.canvas.width*.5,ctx.canvas.height*.35,8,ctx.canvas.width*.5,ctx.canvas.height*.35,ctx.canvas.width*.65);
 g.addColorStop(0,"rgba(211,182,239,0)");g.addColorStop(1,"rgba(8,10,35,"+(amount*.19)+")");ctx.fillStyle=g;ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();
}
function pick(arr){return arr[Math.floor(Math.random()*arr.length)]}
function bag(s,category="gifts"){s.inventory??={};return s.inventory[category]??=[]}
function giveItem(s,id,category="gifts"){bag(s,category).push(id)}
function removeItem(s,id,category="gifts"){const a=bag(s,category),i=a.indexOf(id);if(i<0)return false;a.splice(i,1);return true}
function count(s,id,cat="gifts"){return bag(s,cat).filter(x=>x===id).length}
function uniqueId(p,prefix){p.serial=(p.serial||0)+1;return "pg_"+prefix+"_"+p.serial}
function makeItem(s,p,prefix,data,cat="gifts"){const id=uniqueId(p,prefix);p.items[id]=data;giveItem(s,id,cat);return id}
function dayState(s,p){if(p.usedDay!==s.day){p.usedDay=s.day;p.used=[]}}
function useLine(s,p,key,choices){dayState(s,p);const options=choices.map((v,i)=>({v,id:key+"_"+i})).filter(x=>!p.used.includes(x.id));if(!options.length)return null;const n=pick(options);p.used.push(n.id);return n.v}
const node=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
const button=(label,fn,disabled=false)=>{const b=node("button",label);b.type="button";b.disabled=disabled;b.onclick=fn;return b};
const labelInput=(label,input)=>{const l=node("label",label);l.append(input);return l};
const palette=["#d277a1","#a77acc","#f6e7c5","#93b58d","#5b3f88","#bd474d","#e5b759","#9ce0db"];
export function createPostgame(api){
 const d=node("dialog",null,"pg-dialog");d.id="postgame-screen";d.setAttribute("aria-label","Atividades do pós-jogo");document.body.append(d);
 const css=document.createElement("link");css.rel="stylesheet";css.href=new URL("./postgame.css",import.meta.url);document.head.append(css);
 let elapsed=0,nextTalk=180000+Math.random()*120000,lastSlot=null,lastMap=null,stuck=0,priorDistance=0,stationary=0,walking=0,flowers=null,daySeen=null,objectElapsed=0;
 const s=()=>api.getState(),p=()=>ensurePostgame(s()),save=()=>api.save(s()),back=()=>{if(d.open)d.close();api.clear()};
 d.addEventListener("cancel",e=>{e.preventDefault();back()});
 function view(title,wide=false){api.clear();d.replaceChildren();d.classList.toggle("pg-wide",wide);const head=node("header",null,"pg-head");head.append(node("h2",title),button("Voltar",back));d.append(head);const body=node("section",null,"pg-body");d.append(body);if(!d.open)d.showModal();return body}
 function info(body,msg){const el=node("p",msg,"pg-info");body.append(el);return el}
 function actions(body,...els){const a=node("div",null,"pg-actions");a.append(...els);body.append(a);return a}
 function say(text,done=api.clear){back();api.say("RAVI",text,done)}
 function mimi(text){back();api.say("MIMI",text,api.clear)}
 function chat(force=false){
  if(!p())return;const z=p();dayState(s(),z);
  const prev=z.responses,context=[];
  if(z.lastActivity)context.push(["last_"+z.lastActivity,"A última coisa que fizemos foi "+z.lastActivity.toLowerCase()+". Vamos repetir algum dia?",["Vamos.","Você não se cansa?"],["Já temos um plano!","De você? Nunca."]]);
  if(z.encounters)context.push(["encounters","Já tivemos "+z.encounters+" encontros. Eu ainda fico feliz quando você me chama.",["Eu também.","Você tá contando?"],["Então estamos bem.","Só um pouquinho."]]);
  if(z.lastGift)context.push(["gift_"+z.lastGift.label,"Ainda lembro do presente que você me deu: "+z.lastGift.label+".",["Fico feliz.","Vou cobrar aluguel por guardar tanta coisa."],["Eu guardo com carinho!","Pff, abusada."]]);
  if(z.lastBouquet)context.push(["bouquet","Aquele buquê ainda me faz sorrir. Você escolheu cada flor?",["Escolhi.","O laço fez todo o trabalho."],["Eu adorei.","Então agradeça ao laço por mim."]]);
  if(z.discovered.length)context.push(["constellations","Já descobrimos "+z.discovered.length+" constelações. O céu está ficando cheio de lembranças.",["Vamos descobrir mais.","Você vai me deixar dormir?"],["Vamos!","Depois de mais uma estrela."]]);
  const star=Object.values(z.stars).at(-1);if(star)context.push(["star_"+star,"Lembra da estrela que você chamou de "+star+"?",["Lembro.","Como eu esqueceria?"],["Quero olhar para ela de novo.","Ainda bem!"]]);
  const food=Object.keys(z.prepared).at(-1);if(food)context.push(["recipe_"+food,"Fiquei pensando no nosso "+recipeName(food).toLowerCase()+". Quando vamos cozinhar de novo?",["Em breve.","Quando você limpar a cozinha."],["Vou esperar.","Pff. Chantagem culinária."]]);
  if(prev.doce!==undefined)context.push(["recall_doce",prev.doce===0?"Não esqueci: chocolate quando a gente for dividir doce.":"Eu ainda tô protegendo meu estoque secreto de doces.",["Você lembra mesmo?","Dramática."],["É claro!","Com orgulho."]]);
  if(prev.carinho!==undefined)context.push(["recall_carinho",prev.carinho===0?"Você disse que gosta quando fico perto. Posso ficar?":"Eu tô praticando o silêncio. Tá funcionando?",["Pode.","Por enquanto."],["Ótimo.","Pff."]]);
  const available=[...context,...CHAT].filter(x=>!z.used.includes("chat_"+x[0]));
  if(!available.length){if(force)mimi("Já conversamos bastante hoje. Vamos aproveitar a companhia.");return}
  const entry=pick(available);z.used.push("chat_"+entry[0]);save();
  api.choose("RAVI",entry[1],entry[2],i=>{z.responses[entry[0]]=i;save();api.say("RAVI",entry[3][i],api.clear)});
 }
 function spontaneousGift(trigger){
  const z=p();if(!z||z.giftDay===s().day||Math.random()>(trigger==="date" ? .28 : .12))return false;
  const gifts=[["Flor silvestre","Uma flor que Ravi escolheu para Mimi."],["Doces da Ravi","Uma surpresa doce."],["Biscoitos da Ravi","Ravi preparou estes biscoitos."],["Pelúcia da Ravi","Uma pelúcia escolhida com carinho."],["Acessório da Ravi","Um pequeno acessório para Mimi."]];
  const [label,description]=pick(gifts);makeItem(s(),z,"ravi",{label,description,keepsake:true},"special");z.giftDay=s().day;save();say("Eu trouxe uma coisa pra você: "+label+". Não precisa me dar nada em troca, tá?");return true;
 }
 function startDate(){
  const body=view("Escolha o destino do encontro");for(const pl of PLACES)body.append(button(pl[1],()=>dateActivity(pl)));
 }
 function dateActivity(pl){
  const body=view(pl[1]);DATES.forEach((name,i)=>{
   if(i===6&&pl[0]!=="mimi_home_main")return;
   body.append(button(name,()=>{back();const z=p();z.activeDate={map:pl[0],activity:i,arrived:false};api.follow();save();api.say("RAVI","Vamos! "+name+" — "+pl[1]+".",()=>{if(!spontaneousGift("date"))api.clear()})}));
  });actions(body,button("Escolher outro local",startDate));
 }
 function finishDate(){
  const z=p(),a=z.activeDate;if(!a)return;const activity=DATES[a.activity],key=a.map+":"+a.activity;
  const lines=DATE_LINES[a.activity],last=z.visitedDates[key]?.last;
  dayState(s(),z);const choices=lines.map((v,i)=>({v,i})).filter(x=>x.i!==last&&!z.used.includes("date_"+key+"_"+x.i)),chosen=choices.length?pick(choices):{v:"Obrigada por mais um momento juntas, Mimi. ("+(z.encounters+1)+"º encontro.)",i:-1};z.used.push("date_"+key+"_"+chosen.i);
  z.visitedDates[key]={count:(z.visitedDates[key]?.count||0)+1,last:chosen.i};z.encounters++;z.lastActivity=activity;z.activeDate=null;walking=0;save();
  api.beats([["RAVI",chosen.v],["MIMI",z.encounters%2?"Pff. Você é impossível.":"Eu também gostei de ficar aqui."],["RAVI",z.encounters>1?"Encontro número "+z.encounters+". Ainda quero muitos outros.":"A gente devia fazer isso mais vezes."]],()=>{if(!spontaneousGift("date"))api.clear()});
 }
 function dateFood(){
  const body=view("Escolher algo para compartilhar"),items=bag(s()).filter(id=>p().items[id]?.food||PRODUCTS.some(x=>x.id===id&&/cookie|cake|tea|pie|soup/.test(id)));
  for(const id of new Set(items))body.append(button(postgameItem(s(),id)?.name||PRODUCTS.find(x=>x.id===id)?.name||id,()=>{removeItem(s(),id);back();save();finishDate()}));
  if(!items.length)info(body,"Nada preparado na bolsa. Ravi trouxe algo para compartilhar.");
  actions(body,button("Continuar o encontro",()=>{back();finishDate()}));
 }
 function playDate(){
  const a=p().activeDate;if(!a||a.map!==s().map)return;
  if(!api.nearRavi()){api.say("MIMI","Vou esperar a Ravi chegar.",api.clear);return}
  if(a.activity===6){openKitchen(true);return}
  if(a.activity===7){giftMenu(true,true);return}
  if([0,1,3].includes(a.activity)){dateFood();return}
  if(a.activity===5){a.arrived=true;walking=0;save();api.say("RAVI","Me dá sua mão? Vamos caminhar um pouquinho.",api.clear);return}
  finishDate();
 }
 function talk(){
  const z=p(),following=s().raviMode==="follow";
  const opts=[following?"Até depois":"Vamos juntas?","Planejar encontro","Dar presente","Conversar",...(z.activeDate?["Cancelar encontro"]:[]),"Voltar"];
  api.choose("RAVI","O que vamos fazer, Mimi?",opts,i=>{
   switch(opts[i]){
    case "Até depois":z.activeDate=null;api.dismiss();save();break;
    case "Vamos juntas?":api.follow();save();if(!spontaneousGift("walk"))api.clear();break;
    case "Planejar encontro":startDate();break;
    case "Dar presente":giftMenu();break;
    case "Conversar":chat(true);break;
    case "Cancelar encontro":z.activeDate=null;save();api.clear();break;
    default:api.clear();
   }
  })
 }
 function giftMenu(onlyBouquet=false,finish=false){
  const body=view("Um presente para Ravi");const ids=new Set([...bag(s()),...bag(s(),"common")]);let n=0;
  for(const id of ids){const item=p().items[id],f=FLOWERS.find(x=>x.id===id),product=PRODUCTS.find(x=>x.id===id&&x.category==="gifts");
   if(!item&&!f&&!product||item?.keepsake||onlyBouquet&&!item?.bouquet)continue;
   const cat=f?"common":"gifts";if(!count(s(),id,cat))continue;n++;
   const name=item?.label||f?.label||product.name;
   body.append(button(name+" · "+count(s(),id,cat),()=>{if(!api.nearRavi()){mimi("Vou chegar mais perto da Ravi.");return}if(!removeItem(s(),id,cat))return;
    const z=p(),k=item?.bouquet?"bouquet":item?.food?item.recipe:id;z.gifts[k]=(z.gifts[k]||0)+1;z.lastGift={label:name,card:item?.card||"",count:z.gifts[k]};if(item?.bouquet){z.lastBouquet={bouquet:item.bouquet,ribbon:item.ribbon,card:item.card};}if(item&&!count(s(),id,cat))delete z.items[id];save();back();
    const c=z.gifts[k],msg=c===1?(item?.bouquet?"Você montou isso pra mim? Eu adorei!":item?.food?"Você preparou isso? Quero provar agora!":/chocolate|cookies|biscoito/i.test(name)?"Ah, doce! Você sabe que eu adoro.":"Obrigada, Mimi. Vou guardar com carinho."):"É a "+c+"ª vez que você me dá esse tipo de presente. Você sabe exatamente como me conquistar.";
    api.beats([["RAVI",msg],...(item?.card?[["RAVI","Seu cartão... "+item.card]]:[])],()=>{if(finish)finishDate();else api.clear()});
   }));
  }
  if(!n)info(body,onlyBouquet?"Monte um buquê em casa antes deste encontro.":"Não tenho presentes disponíveis.");
 }
 async function flowerShop(){
  const body=view("Floricultura de Íris",true),status=info(body,"Carregando aquarelas...");
  try{flowers??=await loadFlowers()}catch{status.textContent="Não foi possível carregar as flores.";return}
  if(!body.isConnected)return;
  const grid=node("div",null,"pg-flower-grid");body.append(grid);
  const render=()=>{status.textContent="Saldo: "+balance(s())+" Lúmen · cada flor: 4 Lúmen";grid.replaceChildren();for(const f of flowers){const b=button("",()=>{if(balance(s())<4)return;s().coins=balance(s())-4;giveItem(s(),f.id,"common");save();render()},balance(s())<4);const img=new Image();img.src=f.src;img.alt=f.label;b.append(img,node("span",f.label),node("small","Na bolsa: "+count(s(),f.id,"common")));grid.append(b)}};
  render();
 }
 function recipeShop(){
  const body=view("Receitas e doces de Celeste");
  function render(){body.replaceChildren();info(body,"Saldo: "+balance(s())+" Lúmen");for(const id of ["bolo","cupcake","brownie","chocolate","sorvete"]){
    const unlocked=p().recipes.includes(id);body.append(button(recipeName(id)+(unlocked?" · Aprendida":" · 12 Lúmen"),()=>{s().coins=balance(s())-12;p().recipes.push(id);save();render()},unlocked||balance(s())<12));
   }for(const [name,price] of [["Chocolate",8],["Caixa de doces",12],["Brigadeiro de Celeste",8]])body.append(button(name+" · "+price+" Lúmen",()=>{s().coins=balance(s())-price;makeItem(s(),p(),"sweet",{label:name,description:"Doce da padaria."});save();render()},balance(s())<price));
  }render();
 }
 function learn(id,speaker="MIMI"){if(!p().recipes.includes(id)){p().recipes.push(id);save();api.say(speaker,"Receita aprendida: "+recipeName(id)+".",api.clear);return true}return false}
 function giftShop(){
  const body=view("Presentes de Élio");
  function render(){body.replaceChildren();info(body,"Saldo: "+balance(s())+" Lúmen");for(const [label,price] of [["Pelúcia de coelho",22],["Pelúcia de estrela",25],["Pulseira",18],["Presilha de cabelo",13],["Pingente roxo",26]])body.append(button(label+" · "+price+" Lúmen",()=>{s().coins=balance(s())-price;makeItem(s(),p(),"present",{label,description:"Comprado na banca de Élio."});save();render()},balance(s())<price))}render()
 }
 function npcRecipe(id){return ({marina:"sanduiche",noa:"pao",dona_celeste:"brigadeiro",asteria:"panqueca"})[id]}
 function objectList(){
  if(!p())return [];const map=s().map,out=[],push=(x,y,name,pg)=>out.push({x,y,r:28,name,pg});
  if(map==="mimi_home_main"){push(386,264,"Montar buquê","bouquet");push(450,105,"Livro de receitas","kitchen")}
  if(map==="star_hill")push(416,245,"Observar o céu","astronomy");
  if(map==="whisper_library"&&!p().recipes.includes("pao"))push(320,384,"Receita encontrada","recipe:pao");
  if(map==="reflection_lake"&&!p().recipes.includes("sanduiche"))push(597,470,"Receita encontrada","recipe:sanduiche");
  if(map==="garden_of_hours"&&!p().recipes.includes("panqueca"))push(302,251,"Receita encontrada","recipe:panqueca");
  if(map==="instant_station"&&!p().recipes.includes("brigadeiro"))push(320,385,"Receita encontrada","recipe:brigadeiro");
  const a=p().activeDate,pl=PLACES.find(x=>x[0]===map);if(a&&a.map===map&&pl&&!a.arrived){const q=closestWalkable(map,pl[2],pl[3],api.blocked);push(q.x,q.y,DATES[a.activity],"date")}
  return out;
 }
 function interact(id){if(id==="bouquet")bouquet();else if(id==="kitchen")openKitchen(false);else if(id==="astronomy")isNight(s())?astronomy():mimi("Vou voltar à noite para observar as estrelas.");else if(id==="date")playDate();else if(id.startsWith("recipe:"))learn(id.slice(7))}
 async function bouquet(){
  const body=view("Montar buquê",true),msg=info(body,"Carregando flores...");
  try{flowers??=await loadFlowers()}catch{msg.textContent="Não foi possível carregar as flores.";return}if(!body.isConnected)return;
  const stage=node("div",null,"pg-bouquet"),layout=node("div",null,"pg-bouquet-layout"),catalog=node("div",null,"pg-flower-grid"),control=node("div",null,"pg-bouquet-tools");layout.append(stage,catalog);body.append(layout,control);msg.textContent="Escolha uma flor e arraste-a para compor o buquê.";
  let entries=[],sel=-1,ribbon="#a77acc";
  const bow=node("div","🎀","pg-bow");stage.append(bow);
  const card=node("textarea");card.maxLength=240;card.placeholder="Mensagem do cartão (opcional)";body.append(labelInput("Cartão",card));
  function render(){
   stage.querySelectorAll(".pg-stem").forEach(el=>el.remove());entries.forEach((e,i)=>{
    const f=flowers.find(x=>x.id===e.id),el=node("img",null,"pg-stem"+(i===sel?" pg-selected":""));el.src=f.src;el.alt=f.label;el.draggable=false;el.style.left=e.x+"%";el.style.top=e.y+"%";el.style.width=e.w+"%";el.style.transform="translate(-50%,-50%) rotate("+e.angle+"deg)";el.style.zIndex=i+1;
    el.onpointerdown=ev=>{ev.preventDefault();sel=i;el.setPointerCapture(ev.pointerId);const saved={x:e.x,y:e.y},sx=ev.clientX,sy=ev.clientY,r=stage.getBoundingClientRect();stage.querySelectorAll(".pg-stem").forEach(n=>n.classList.toggle("pg-selected",n===el));
      el.onpointermove=mv=>{e.x=Math.max(0,Math.min(100,saved.x+(mv.clientX-sx)*100/r.width));e.y=Math.max(0,Math.min(100,saved.y+(mv.clientY-sy)*100/r.height));el.style.left=e.x+"%";el.style.top=e.y+"%"};
      el.onpointerup=el.onpointercancel=()=>{el.onpointermove=null;el.onpointerup=null;el.onpointercancel=null};
    };stage.append(el);
   });
   bow.style.color=ribbon;bow.style.background=ribbon;catalog.replaceChildren();for(const f of flowers.filter(f=>count(s(),f.id,"common")>0)){
    const remaining=count(s(),f.id,"common")-entries.filter(e=>e.id===f.id).length;const b=button("",()=>{entries.push({id:f.id,x:50,y:45,w:28,angle:0});sel=entries.length-1;render()},remaining<=0);const img=new Image();img.src=f.src;img.alt=f.label;b.append(img,node("small",String(remaining)));catalog.append(b)
   }if(!catalog.children.length)info(catalog,"Compre flores na floricultura.");
  }
  const change=fn=>{if(entries[sel]){fn(entries[sel]);render()}};
  actions(control,button("Girar ↺",()=>change(e=>e.angle-=15)),button("Girar ↻",()=>change(e=>e.angle+=15)),button("Aumentar",()=>change(e=>e.w=Math.min(80,e.w+5))),button("Diminuir",()=>change(e=>e.w=Math.max(10,e.w-5))),button("Trazer à frente",()=>{if(entries[sel]){entries.push(entries.splice(sel,1)[0]);sel=entries.length-1;render()}}),button("Remover",()=>{if(entries[sel]){entries.splice(sel,1);sel=-1;render()}}));
  const colors=node("div",null,"pg-actions");colors.append(node("span","Laço:"));for(const c of palette){const b=button("",()=>{ribbon=c;render()});b.style.background=c;b.setAttribute("aria-label","Escolher laço "+c);colors.append(b)}body.append(colors);
  actions(body,button("Guardar buquê",()=>{
   if(!entries.length){msg.textContent="Escolha pelo menos uma flor.";return}
   const needs=new Map();for(const e of entries)needs.set(e.id,(needs.get(e.id)||0)+1);if([...needs].some(([id,n])=>count(s(),id,"common")<n)){msg.textContent="Faltam flores.";return}
   for(const e of entries)removeItem(s(),e.id,"common");
   makeItem(s(),p(),"bouquet",{label:"Buquê personalizado",description:"Buquê de "+entries.length+" flores e folhagens.",bouquet:entries.map(e=>({...e})),ribbon,card:card.value.trim()});save();mimi("Pronto. Espero que a Ravi goste.")
  }));render();
 }
 function openKitchen(date=false){
  if(s().map!=="mimi_home_main"){mimi("Só posso cozinhar na minha casa.");return}
  const body=view("Livro de receitas",true);info(body,"Ingredientes gratuitos. Escolha uma receita desbloqueada.");
  if(date)info(body,"Ravi vai cozinhar com Mimi.");
  const grid=node("div",null,"pg-recipe-grid");body.append(grid);
  for(const r of RECIPES){const unlocked=p().recipes.includes(r[0]);grid.append(button(r[1]+(unlocked?"":" · Bloqueada"),()=>cookStart(r,date),!unlocked))}
 }
 function cookStart(r,date){
  const together=date||api.nearRavi()&&s().raviMode==="follow";
  const recipe={shape:"redondo",marks:[],mistakes:0,ingredients:r[2].slice()};
  let idx=0,complete=false;
  function step(){
   if(idx>=r[3].length){finish();return}
   const kind=r[3][idx],body=view(r[1]+" · "+({ordem:"Ingredientes",misturar:"Misturar",formato:"Formato",forno:"Forno",decorar:"Decorar",cortar:"Cortar"})[kind],kind==="decorar");
   if(together)info(body,pick(["Ravi: Eu ajudo! Você mexe e eu fiscalizo.","Ravi: E se colocarmos mais chocolate?","Ravi: Eu sou ótima em experimentar."]));
   const next=()=>{idx++;step()};
   if(kind==="ordem"){
    info(body,"Adicione nesta ordem: "+r[2].join(" · "));let selected=0;const status=info(body,"0 / "+r[2].length);
    for(const ing of [...r[2]].sort(()=>Math.random()-.5))body.append(button(ing,()=>{if(ing!==r[2][selected]){recipe.mistakes++;status.textContent="Pff. Essa não era a ordem. Tente a próxima correta!";return}selected++;status.textContent=selected+" / "+r[2].length;if(selected===r[2].length)next()}));
   }else if(kind==="misturar"||kind==="cortar"){
    let n=0;const meter=node("progress");meter.max=10;meter.value=0;body.append(meter,button(kind==="misturar"?"Mexer a massa":"Cortar ingrediente",()=>{meter.value=++n;if(n===10)next()}));
   }else if(kind==="formato"){
    for(const sh of ["Redondo","Coração","Estrela","Lua"])body.append(button(sh,()=>{recipe.shape=sh.toLowerCase();next()}));
   }else if(kind==="forno"){
    info(body,"Retire quando o ponteiro entrar na faixa verde.");const meter=node("div",null,"pg-oven"),pointer=node("span");meter.append(pointer);body.append(meter);let start=performance.now(),raf=0,value=0;
    const tick=()=>{if(!meter.isConnected)return;value=((performance.now()-start)%2400)/2400;pointer.style.left=value*100+"%";raf=requestAnimationFrame(tick)};tick();
    body.append(button("Retirar",()=>{cancelAnimationFrame(raf);if(value<.38||value>.65)recipe.mistakes++;next()}));
   }else if(kind==="decorar"){
    info(body,"Desenhe livremente com a cobertura.");const c=node("canvas",null,"pg-cake");c.width=400;c.height=250;body.append(c);const ctx=c.getContext("2d");let color=palette[0],down=false;
    function render(){ctx.clearRect(0,0,400,250);ctx.fillStyle="#ddad79";if(recipe.shape==="coração"){ctx.beginPath();ctx.moveTo(200,215);ctx.bezierCurveTo(20,110,110,20,200,80);ctx.bezierCurveTo(290,20,380,110,200,215);ctx.fill()}else if(recipe.shape==="estrela"){ctx.beginPath();for(let i=0;i<10;i++){const rad=i%2?50:108,a=i*Math.PI/5-Math.PI/2;ctx.lineTo(200+Math.cos(a)*rad,125+Math.sin(a)*rad)}ctx.closePath();ctx.fill()}else if(recipe.shape==="lua"){ctx.beginPath();ctx.arc(200,125,105,0,Math.PI*2);ctx.fill();ctx.globalCompositeOperation="destination-out";ctx.beginPath();ctx.arc(245,100,90,0,Math.PI*2);ctx.fill();ctx.globalCompositeOperation="source-over"}else{ctx.beginPath();ctx.ellipse(200,125,145,100,0,0,Math.PI*2);ctx.fill()}
    for(const m of recipe.marks){ctx.fillStyle=m.c;ctx.beginPath();ctx.arc(m.x,m.y,5,0,Math.PI*2);ctx.fill()}}
    function mark(e){const box=c.getBoundingClientRect();const x=(e.clientX-box.left)*400/box.width,y=(e.clientY-box.top)*250/box.height;if(recipe.marks.length<5000){recipe.marks.push({x,y,c:color});render()}}
    c.onpointerdown=e=>{down=true;c.setPointerCapture(e.pointerId);mark(e)};c.onpointermove=e=>{if(down)mark(e)};c.onpointerup=c.onpointercancel=()=>{down=false};
    const colors=node("div",null,"pg-actions");palette.forEach(cl=>{const b=button("",()=>color=cl);b.style.background=cl;b.setAttribute("aria-label","Cor "+cl);colors.append(b)});body.append(colors);actions(body,button("Apagar tudo",()=>{recipe.marks=[];render()}),button("Concluir",next));render();
   }
  }
  function finish(){
   if(complete)return;complete=true;const z=p();z.prepared[r[0]]=(z.prepared[r[0]]||0)+1;
   const id=makeItem(s(),z,"food",{label:r[1],description:"Preparado na cozinha da Mimi.",recipe:r[0],food:true,decoration:recipe});
   save();const body=view(r[1]+" pronto!");info(body,recipe.mistakes?"O preparo saiu um pouquinho estranho, mas ficou comestível.":"Receita concluída.");
   if(together)info(body,recipe.mistakes?"Ravi: Isso é uma receita ou arte abstrata? Eu provo!":z.prepared[r[0]]>1?"Ravi: Lembro da última vez que você fez isso.":"Ravi: Quero experimentar!");
   actions(body,button(together?"Comer juntas":"Comer",()=>{removeItem(s(),id);delete z.items[id];save();back();if(date)finishDate();else api.clear()}),button("Guardar para piquenique ou presente",()=>{back();if(date)finishDate();else api.clear()}));
  }
  step();
 }
 function astronomy(){
  const body=view("Céu de Vespera",true),z=p();const phase=moonPhase(),symbol={"Lua nova":"🌑","Crescente":"🌒","Quarto crescente":"🌓","Gibosa crescente":"🌔","Lua cheia":"🌕","Gibosa minguante":"🌖","Quarto minguante":"🌗","Minguante":"🌘"}[phase];info(body,symbol+" "+phase+" · baseada na data real (aproximação astronômica)");
  info(body,"Constelações descobertas: "+z.discovered.length+" / "+CONSTELLATIONS.length);
  const list=node("div",null,"pg-recipe-grid");body.append(list);CONSTELLATIONS.forEach(([name],i)=>list.append(button(name+(z.discovered.includes(i)?" ✓":""),()=>constellation(i))));
  actions(body,button("Álbum",album),button("Nomear estrelas / criar constelação",freeSky));if(z.letter)actions(body,button("Carta de Ravi",starLetter));
 }
 function starBoard(body,points,onClick,edges=[],hint=null){
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 400 260");svg.classList.add("pg-sky");body.append(svg);
  const add=(tag,attrs)=>{const el=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);svg.append(el);return el};
  for(let i=0;i<80;i++)add("circle",{cx:(i*73+17)%400,cy:(i*41+12)%260,r:i%6===0?1.4:.6,fill:"#c3bfeb",opacity:.25+(i%3)*.15});
  const xy=i=>[points[i][0]*3.5+25,points[i][1]*2.2+18];
  for(const [a,b] of edges){const [x1,y1]=xy(a),[x2,y2]=xy(b);add("line",{x1,y1,x2,y2,stroke:"#caaafa","stroke-width":2})}
  points.forEach((pt,i)=>{const [cx,cy]=xy(i);if(points.findIndex(p=>p[0]===pt[0]&&p[1]===pt[1])!==i)return;const disc=add("circle",{cx,cy,r:hint===i?9:5,fill:hint===i?"#ffd57f":"#f4e5ff"});const hit=add("circle",{cx,cy,r:14,fill:"transparent",tabindex:0,role:"button","aria-label":"Estrela "+(i+1)});hit.style.cursor="pointer";hit.onclick=()=>onClick(i);hit.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onClick(i)}}});
  return svg;
 }
 function constellation(i){
  const row=CONSTELLATIONS[i],points=row[1],order=points.map(pt=>points.findIndex(p=>p[0]===pt[0]&&p[1]===pt[1]));let progress=0,hint=null;
  function render(){
   const body=view(row[0],true);info(body,"Ligue as estrelas na sequência da figura. "+progress+" / "+order.length);const note=info(body,"");
   const edges=order.slice(0,progress).map((v,j)=>j?[order[j-1],v]:null).filter(Boolean);
   starBoard(body,points,idx=>{if(idx!==order[progress]){note.textContent="Outra estrela. Tente novamente ou solicite uma dica.";return}progress++;hint=null;if(progress===order.length){const z=p(),first=!z.discovered.includes(i);if(first)z.discovered.push(i);if(z.discovered.length===CONSTELLATIONS.length&&!z.letter){z.letter=true;makeItem(s(),z,"starletter",{label:"Carta das estrelas de Ravi",description:STAR_LETTER,keepsake:true},"special")}save();const b=view(row[0]);info(b,"Constelação descoberta!");info(b,row[2]);if(api.nearRavi())info(b,"Ravi: "+row[2]+" Olha só, encontramos juntas.");if(z.letter)actions(b,button("Ler a carta de Ravi",starLetter));actions(b,button("Voltar ao céu",astronomy))}else render()},edges,hint);
   actions(body,button("Dica",()=>{hint=order[progress];render()}),button("Recomeçar",()=>{progress=0;render()}),button("Voltar ao céu",astronomy));
  }render();
 }
 const FREE=Array.from({length:25},(_,i)=>[7+(i*37)%87,7+(i*53)%87]);
 function freeSky(){let chain=[];let mode="name";function render(){const z=p(),body=view("Meu céu",true);info(body,"Escolha uma estrela para nomear ou conecte estrelas para criar um desenho próprio.");
   starBoard(body,FREE,i=>{if(mode==="draw"){if(chain.at(-1)!==i)chain.push(i);render()}else{const form=view("Nome da estrela");if(z.stars[i]){info(form,"Nome escolhido: "+z.stars[i]);actions(form,button("Voltar",render));return}const input=node("input");input.maxLength=40;input.placeholder="Nome da estrela";form.append(input);actions(form,button("Nomear",()=>{const name=input.value.trim();if(!name)return;z.stars[i]=name;save();if(api.nearRavi()){back();api.say("RAVI",name+"? Eu gostei! Vou lembrar.",render)}else render()}))}},chain.map((i,j)=>j?[chain[j-1],i]:null).filter(Boolean));
   actions(body,button("Nomear estrelas",()=>{mode="name";chain=[];render()}),button("Criar constelação",()=>{mode="draw";chain=[];render()}),button("Guardar desenho",()=>{if(chain.length<2)return;z.customStars.push([...chain]);save();chain=[];render()},chain.length<2),button("Álbum",album));for(const [i,name] of Object.entries(z.stars))info(body,"Estrela "+(+i+1)+": "+name);
  }render()}
 function album(){const body=view("Álbum de constelações",true);const z=p();for(const i of z.discovered){const [name,pts,story]=CONSTELLATIONS[i];const sec=node("section",null,"pg-album");sec.append(node("h3",name));starBoard(sec,pts,()=>{},pts.slice(1).map((_,j)=>[j,j+1]));sec.append(node("p",story));body.append(sec)}for(const [i,chain] of z.customStars.entries()){const sec=node("section",null,"pg-album");sec.append(node("h3","Constelação própria "+(i+1)));starBoard(sec,FREE,()=>{},chain.slice(1).map((v,j)=>[chain[j],v]));body.append(sec)}if(!body.children.length)info(body,"Nenhuma constelação descoberta ainda.");actions(body,button("Voltar ao céu",astronomy))}
 function starLetter(){const body=view("Para Mimi");info(body,"Mimi,\n\nDe todas as estrelas que encontramos, a minha favorita é aquela que está ao meu lado. Obrigada por olhar para o céu comigo, por inventar nomes e por me dar tantos motivos para esperar o próximo dia.\n\nMesmo quando as estrelas não aparecem, eu sei que você está aqui.\n\nPara mi amor,\nRavi.")}
 function tick(dt){
  const z=p();if(!z)return;
  if(lastSlot!==s().activeSlot||lastMap!==s().map){lastSlot=s().activeSlot;lastMap=s().map;stuck=0;priorDistance=0}
  if(s().raviMode!=="follow")return;
  if(daySeen!==s().day){daySeen=s().day;if(spontaneousGift("daily"))return}
  const actor=api.actor();if(!actor)return;
  const distance=Math.hypot(actor.x-s().x,actor.y-s().y);
  if(distance>90&&distance>=priorDistance-1)stuck+=dt;else stuck=0;priorDistance=distance;
  if(stuck>1800||distance>220){api.relocate();stuck=0}
  if(z.activeDate?.arrived&&z.activeDate.map===s().map&&s().moving){walking+=dt;if(walking>=6500){finishDate();return}}
  elapsed+=dt;stationary=s().moving?0:stationary+dt;objectElapsed+=dt;
  if(objectElapsed>=90000&&api.nearObject?.()&&!s().moving){
    objectElapsed=0;const line=useLine(s(),z,"object",["Deixa eu dar uma olhada nisso... Pff, as coisas daqui são engraçadas.","Vou investigar esse objeto. Ciência importantíssima.","Olha só! Às vezes Vespera ainda consegue me surpreender."]);
    if(line){save();api.say("RAVI",line,api.clear);return}
  }
  if(elapsed>=nextTalk||stationary>240000){stationary=0;elapsed=0;nextTalk=180000+Math.random()*120000;if(spontaneousGift("walk"))return;chat()}
 }
 return {get open(){return d.open},talk,objects:objectList,interact,tick,flowerShop,recipeShop,giftShop,npcRecipe,learn,openKitchen,starLetter,get label(){const a=p()?.activeDate;return a?"Encontro: "+DATES[a.activity]+" · "+PLACES.find(x=>x[0]===a.map)?.[1]:null}}
}
