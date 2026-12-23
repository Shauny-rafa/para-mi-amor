import {PLACES,DATES,DATE_LINES,RECIPES,CONSTELLATIONS,CHAT,moonPhase} from "./postgame-data.js?v=3";
import {openCookingStep,appendDishPreview,appendRecipeIcon} from "./cooking-ui.js?v=4";
import {KITCHEN_STEPS} from "./cooking-gestures.js";
import {drawFinishedDish,loadKitchenAssets} from "./cooking-art.js?v=4";
import {FLOWERS,loadFlowers} from "./postgame-flowers.js";
import {PRODUCTS,balance} from "./commerce.js?v=2";
import {LOCATION_MOMENTS,DATE_MOMENTS,FOOD_LINES,foodReaction,giftKey,giftTaste,giftReaction,chooseSurprise,surpriseDecoration,EXTRA_CHAT,RAVI_STAR_LINES,constellationGraph,createStarPuzzle,moonDetails} from "./postgame-enhancements.js?v=1";
export const STAR_LETTER="Mimi,\n\nDe todas as estrelas que encontramos, a minha favorita é aquela que está ao meu lado. Obrigada por olhar para o céu comigo, por inventar nomes e por me dar tantos motivos para esperar o próximo dia.\n\nMesmo quando as estrelas não aparecem, eu sei que você está aqui.\n\nPara mi amor,\nRavi.";
export const isPostgame=s=>!!s.flags?.postgame_active;
export const DAY_TICK_MS=900000/1440;
export const isNight=s=>s.minute<420||s.minute>=1140;
const byId=(arr,id)=>arr.find(a=>a[0]===id);
const recipeName=id=>byId(RECIPES,id)?.[1]||(id==="cha"?"Chá":id);
const defaultPg=()=>({version:1,encounters:0,lastActivity:null,activeDate:null,visitedDates:{},gifts:{},recipes:["biscoito"],prepared:{},items:{},stars:{},discovered:[],customStars:[],responses:{},usedDay:-1,used:[],giftDay:-1,letter:false,surprises:[],dateHistory:[],lastChat:null,previousChats:{},tasted:{}});
export function ensurePostgame(s){
 if(!isPostgame(s))return null;
 if(s.postgame?.version===1){if(s.postgame.recipes?.includes("cha"))s.postgame.recipes=s.postgame.recipes.filter(id=>id!=="cha");s.postgame.surprises??=[];s.postgame.dateHistory??=[];s.postgame.previousChats??={};s.postgame.tasted??={};return s.postgame}
 s.postgame={...defaultPg(),...s.postgame,version:1};
 if(s.postgame.recipes?.includes("cha"))s.postgame.recipes=s.postgame.recipes.filter(id=>id!=="cha");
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
 const item=s.postgame?.items?.[id],flower=FLOWERS.find(f=>f.id===(item?.flowerId||id));
 if(!item?.bouquet&&!item?.decoration&&!flower)return;
 const panel=document.createElement("div");panel.style.cssText="position:relative;width:100%;aspect-ratio:4/3;background:#e9deef;border-radius:8px;overflow:hidden";host.append(panel);
 if(flower||item?.bouquet){try{const list=await loadFlowers();if(!panel.isConnected)return;if(flower){const img=new Image();img.src=list.find(f=>f.id===flower.id).src;img.alt=flower.label;img.style.cssText="width:100%;height:100%;object-fit:contain;image-rendering:auto";panel.append(img)}else{
   for(const [i,e] of item.bouquet.entries()){const f=list.find(f=>f.id===e.id);if(!f)continue;const img=new Image();img.src=f.src;img.alt=f.label;img.style.cssText="position:absolute;left:"+e.x+"%;top:"+e.y+"%;width:"+e.w+"%;transform:translate(-50%,-50%) rotate("+e.angle+"deg);z-index:"+(i+1)+";image-rendering:auto";panel.append(img)}
   const bow=document.createElement("div");bow.style.cssText="position:absolute;z-index:500;left:42%;top:72%;height:8%;width:16%;background:"+item.ribbon+";clip-path:polygon(0 0,50% 33%,100% 0,100% 68%,56% 50%,78% 100%,50% 76%,23% 100%,44% 50%,0 68%)";panel.append(bow);
  }}catch{}}
 else if(item.decoration){const c=document.createElement("canvas");c.width=640;c.height=340;c.style.cssText="width:100%;height:100%;object-fit:contain;image-rendering:auto";panel.append(c);const render=()=>drawFinishedDish(c.getContext("2d"),item.decoration,item.recipe||item.decoration.id||"bolo");render();await loadKitchenAssets();if(c.isConnected)render()}
}
export function closestWalkable(map,x,y,blocked){
 for(let radius=0;radius<=100;radius+=8)for(const [dx,dy] of [[0,0],[radius,0],[-radius,0],[0,radius],[0,-radius],[radius,radius],[-radius,radius],[radius,-radius],[-radius,-radius]])if(!blocked(x+dx,y+dy,5,map))return {x:x+dx,y:y+dy};
 return {x,y};
}
// Casa roxa no canto sudoeste do Distrito das Hortênsias; à direita da escada.
export const RAVI_HOME=Object.freeze({map:"hydrangea_district",x:215,y:580});
export function routine(s,blocked){
 const {map,x,y}=RAVI_HOME;
 return {map,...closestWalkable(map,x,y,blocked)};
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
 const css=document.createElement("link");css.rel="stylesheet";css.href=new URL("./postgame.css?v=5",import.meta.url);document.head.append(css);
 let revisit=null,revisitElapsed=0,elapsed=0,nextTalk=180000+Math.random()*120000,lastSlot=null,lastMap=null,stuck=0,priorDistance=0,stationary=0,walking=0,flowers=null,daySeen=null,objectElapsed=0;
 const s=()=>api.getState(),p=()=>ensurePostgame(s()),save=()=>api.save(s()),back=()=>{if(d.open)d.close();api.clear()};
 d.addEventListener("cancel",e=>{e.preventDefault();back()});
 function view(title,wide=false){api.clear();d.replaceChildren();d.classList.remove("pg-sky-dialog");d.classList.toggle("pg-wide",wide);const head=node("header",null,"pg-head");head.append(node("h2",title),button("Voltar",back));d.append(head);const body=node("section",null,"pg-body");d.append(body);if(!d.open)d.showModal();return body}
 function info(body,msg){const el=node("p",msg,"pg-info");body.append(el);return el}
 function actions(body,...els){const a=node("div",null,"pg-actions");a.append(...els);body.append(a);return a}
 function say(text,done=api.clear){back();api.say("RAVI",text,done)}
 function mimi(text){back();api.say("MIMI",text,api.clear)}
 function chat(force=false,topic="all"){
  if(!p())return;const z=p();dayState(s(),z);
  const prev=z.responses,context=[],lastDate=z.dateHistory.at(-1);
  if(lastDate)context.push(["date_memory_"+lastDate.map+"_"+lastDate.activity,"Lembra do nosso encontro "+(PLACES.find(x=>x[0]===lastDate.map)?.[1]||"na cidade")+"? "+(lastDate.choice?"Você escolheu "+lastDate.choice.toLowerCase()+". ":"")+"Eu gostei muito.",["Vamos repetir.","Você lembra de tudo?"],["Quando quiser, amor.","Das coisas boas, com certeza."]]);
  if(z.lastActivity)context.push(["last_"+z.lastActivity,"A última coisa que fizemos foi "+z.lastActivity.toLowerCase()+". Vamos repetir algum dia?",["Vamos.","Você não se cansa?"],["Já temos um plano!","De você? Nunca."]]);
  if(z.encounters)context.push(["encounters","Já tivemos "+z.encounters+" encontros. Eu ainda fico feliz quando você me chama.",["Eu também.","Você tá contando?"],["Então estamos bem.","Só um pouquinho."]]);
  if(z.lastGift)context.push(["gift_"+z.lastGift.label,"Ainda lembro do presente que você me deu: "+z.lastGift.label+". "+(z.lastGift.count>1?"Você já me deu algo assim outras vezes.":""),["Fico feliz.","Vou cobrar aluguel por guardar tanta coisa."],["Eu guardo com carinho!","Pff, abusada."]]);
  if(z.lastBouquet)context.push(["bouquet","Aquele buquê ainda me faz sorrir. Você escolheu cada flor?",["Escolhi.","O laço fez todo o trabalho."],["Eu adorei.","Então agradeça ao laço por mim."]]);
  if(z.discovered.length)context.push(["constellations","Já descobrimos "+z.discovered.length+" constelações. O céu está ficando cheio de lembranças.",["Vamos descobrir mais.","Você vai me deixar dormir?"],["Vamos!","Depois de mais uma estrela."]]);
  const star=Object.values(z.stars).at(-1);if(star)context.push(["star_"+star,"Lembra da estrela que você chamou de "+star+"?",["Lembro.","Como eu esqueceria?"],["Quero olhar para ela de novo.","Ainda bem!"]]);
  const food=Object.keys(z.prepared).filter(id=>byId(RECIPES,id)).at(-1);if(food)context.push(["recipe_"+food,"Você já preparou "+recipeName(food).toLowerCase()+" "+z.prepared[food]+" vez(es). Eu ainda lembro do gosto.",["Vamos cozinhar de novo.","Só se você limpar a cozinha."],["Qualquer dia desses!","Pff. Chantagem culinária."]]);
  const surprise=z.surprises.at(-1);if(surprise)context.push(["surprise_"+surprise.key,"Espero que você tenha gostado da surpresa que deixei na sua bolsa.",["Gostei muito.","Você está me mimando."],["Vou lembrar disso.","Esse era exatamente o plano."]]);
  if(prev.doce!==undefined)context.push(["recall_doce",prev.doce===0?"Não esqueci: chocolate quando a gente for dividir doce.":"Eu ainda tô protegendo meu estoque secreto de doces.",["Você lembra mesmo?","Dramática."],["É claro!","Com orgulho."]]);
  if(prev.carinho!==undefined)context.push(["recall_carinho",prev.carinho===0?"Você disse que gosta quando fico perto. Posso ficar?":"Eu tô praticando o silêncio. Tá funcionando?",["Pode.","Por enquanto."],["Ótimo.","Pff."]]);
  if(prev.choose_flower!==undefined)context.push(["recall_flowers",prev.choose_flower===0?"Você prefere flores delicadas. Vou prestar atenção nas próximas.":"Vou procurar uma flor tão chamativa quanto nós duas.",["Você lembra disso?","Pff. Boa sorte."],["Lembro das suas escolhas.","Desafio aceito."]]);
  if(prev.gifts!==undefined)context.push(["recall_surprise",prev.gifts===0?"Você gosta de surpresas, né? Vou tentar manter segredo.":"Você me disse que prefere escolher os presentes. Vou perguntar mais vezes.",["Exatamente.","Você é muito peculiar."],["Vou lembrar.","Com todo orgulho."]]);
  const remembered=Object.entries(z.previousChats).filter(([id,v])=>v.day<s().day&&!id.startsWith("recall_")).at(-1);
  if(remembered)context.push(["recall_answer_"+remembered[0],"Eu lembro do que você disse outro dia: “"+remembered[1].choice+"”. Pff, ficou na minha cabeça.",["Você lembra mesmo.","Seu cérebro é uma armadilha."],["Claro que lembro!","Uma armadilha especializada em Mimi."]]);
  const loc=LOCATION_MOMENTS[s().map];if(loc)context.push(["place_"+s().map,loc[0],["Também gosto daqui.","Você fala isso de todo lugar."],[loc[1],"Pff! É porque estou com você."]]);
  const all=[...CHAT,...EXTRA_CHAT],tasteKeys=new Set(["doce","gosto","sweet_taste","choose_flower","purple","gifts","picnic_pref","pasta"]),loveKeys=new Set(["amor","carinho","declaracao","hug","hand","rain","little_moment","sunset"]);
  let pool=topic==="memory"?[...context,...all.filter(x=>["memoria","arvore","book","stargaze","safety"].includes(x[0]))]:topic==="taste"?all.filter(x=>tasteKeys.has(x[0])):topic==="love"?all.filter(x=>loveKeys.has(x[0])):topic==="random"?all:[...context,...all];
  let available=pool.filter(x=>!z.used.includes("chat_"+x[0]));
  available=available.filter(x=>x[0]!==z.lastChat);
  if(!available.length){if(force)mimi("Já conversamos bastante sobre isso hoje. Vamos aproveitar a companhia.");return}
  const entry=pick(available);z.used.push("chat_"+entry[0]);z.lastChat=entry[0];save();
  api.choose("RAVI",entry[1],entry[2],i=>{z.responses[entry[0]]=i;z.previousChats[entry[0]]={choice:entry[2][i],day:s().day};save();api.say("RAVI",entry[3][i],api.clear)});
 }
 function topics(){
  const topics=[["Sobre nossas lembranças","memory","Ravi, lembra das nossas aventuras?"],["Descobrir seus gostos","taste","Ei, me conta do que você gosta."],["Falar de carinho","love","Vem cá, quero te perguntar uma coisa."],["Algo aleatório","random","Posso puxar um assunto estranho?"]];
  api.choose("MIMI","Sobre o que vamos conversar?",topics.map(x=>x[0]).concat("Voltar"),i=>{if(!topics[i]){api.clear();return}const t=topics[i];api.say("MIMI",t[2],()=>chat(true,t[1]))});
 }
 function spontaneousGift(trigger){
  const z=p();if(!z||!api.nearRavi()||z.giftDay===s().day||Math.random()>(["date","finish","cooking"].includes(trigger)?.36:trigger==="daily"?.2:.16))return false;
  const selected=chooseSurprise(z,s().map);if(!selected)return false;
  const data={label:selected.label,description:selected.description,keepsake:true,kind:selected.key};
  if(selected.recipe){data.recipe=selected.recipe;data.decoration=surpriseDecoration(selected.recipe)}
  if(selected.kind==="flower")data.flowerId=pick(FLOWERS).id;
  const id=makeItem(s(),z,"ravi",data,"special");z.surprises.push({key:selected.key,id,label:selected.label,day:s().day,trigger});z.surprises=z.surprises.slice(-50);
  z.giftDay=s().day;save();
  const introduction=selected.recipe?"Preparei uma surpresinha na cozinha para você.":selected.key==="note"?"Eu escrevi uma coisinha. Não ri de mim, tá?":"Passei por uma coisa que me fez lembrar de você.";
  back();api.beats([["RAVI",introduction],["RAVI","É pra você: "+selected.label+". Não precisa me dar nada em troca."]],api.clear);
  return true;
 }
 function startDate(){
  const body=view("Escolha o destino do encontro",true),grid=node("div",null,"pg-date-grid");body.append(grid);
  for(const pl of PLACES){const tile=button("",()=>dateActivity(pl)),img=node("img",null,"pg-date-thumb");img.src=new URL("../assets/maps/"+pl[0]+".png",import.meta.url).href;img.alt="";img.loading="lazy";tile.append(img,node("span",pl[1]));grid.append(tile)}
 }
 function dateActivity(pl){
  const body=view(pl[1]);const loc=LOCATION_MOMENTS[pl[0]];if(loc)info(body,loc[0]);
  DATES.forEach((name,i)=>{
   if(i===6&&pl[0]!=="mimi_home_main")return;
   body.append(button(name,()=>{back();const z=p();z.activeDate={map:pl[0],activity:i,arrived:false,startedDay:s().day,walkMs:0};api.follow();save();api.beats([["RAVI","Vamos! "+name+" — "+pl[1]+"."],["RAVI",loc?.[1]||"Vamos aproveitar o caminho."]],()=>{if(!spontaneousGift("date"))api.clear()})}));
  });actions(body,button("Escolher outro local",startDate));
 }
 function finishDate(){
  const z=p(),a=z.activeDate;if(!a)return;const activity=DATES[a.activity],key=a.map+":"+a.activity;
  const lines=DATE_LINES[a.activity],last=z.visitedDates[key]?.last;
  dayState(s(),z);const choices=lines.map((v,i)=>({v,i})).filter(x=>x.i!==last&&!z.used.includes("date_"+key+"_"+x.i)),chosen=choices.length?pick(choices):{v:pick(["Obrigada por mais um momento juntas, Mimi.","Eu gostei de repetir isso com você.","Vamos guardar esse momento, mesmo que seja pequeno."]),i:-1};z.used.push("date_"+key+"_"+chosen.i);
  z.visitedDates[key]={count:(z.visitedDates[key]?.count||0)+1,last:chosen.i};z.encounters++;z.lastActivity=activity;
  z.dateHistory.push({map:a.map,activity:a.activity,choice:a.choice||null,food:a.food||null,day:s().day});z.dateHistory=z.dateHistory.slice(-100);
  z.activeDate=null;walking=0;save();back();
  const special=z.encounters===1?"Quero que esse seja o primeiro de muitos.":z.encounters===5?"Cinco encontros! Ainda me dá friozinho na barriga quando você me chama.":z.encounters===10?"Dez encontros, e eu ainda escolheria você todas as vezes.":z.encounters%3===0?"Com você, qualquer lugar vira uma lembrança boa.":"A gente devia fazer isso mais vezes.";
  api.beats([["RAVI",chosen.v],["MIMI",z.encounters%2?"Pff. Você é impossível.":"Eu também gostei de ficar aqui."],["RAVI",special]],()=>{if(!spontaneousGift("finish"))api.clear()});
 }
 function dateMoment(done=finishDate){
  const a=p().activeDate;if(!a)return;const moment=DATE_MOMENTS[a.activity];if(!moment){done();return}
  back();api.choose("RAVI",moment.prompt,moment.choices.map(q=>q[0]),i=>{
   if(!p().activeDate||!moment.choices[i])return;const choice=moment.choices[i];p().activeDate.choice=choice[0];save();api.say("RAVI",choice[1],done)
  })
 }
 function foodKind(id,item,label){
  if(item?.recipe)return item.recipe;
  if(/brigadeiro/i.test(label))return "brigadeiro";if(/brownie/i.test(label))return "brownie";if(/chocolate quente/i.test(label))return "chocolate";if(/biscoito|cookie/i.test(label))return "biscoito";if(/cupcake/i.test(label))return "cupcake";if(/bolo|cake/i.test(label))return "bolo";if(/chá|tea/i.test(label))return "cha";return null;
 }
 function dateFood(){
  const a=p().activeDate;if(!a)return;const z=p(),body=view(DATES[a.activity]+" · Escolher algo para compartilhar",true);
  const items=new Set(bag(s()).filter(id=>z.items[id]?.food||/doce|brigadeiro|chocolate/i.test(z.items[id]?.label||"")||PRODUCTS.some(x=>x.id===id&&/cookie|cake|tea|pie|soup|chocolate/.test(id))));
  const grid=node("div",null,"pg-date-grid");body.append(grid);
  function present(id,label,kind){
   const b=view(DATES[a.activity],true),item=id?z.items[id]:null;
   info(b,label);const stage=node("div",null,"pg-date-food");b.append(stage);
   if(kind)appendDishPreview(stage,item?.decoration||surpriseDecoration(kind),kind);else stage.remove();
   info(b,id?"Ravi: Que bom que você trouxe isso! Vamos dividir?":"Ravi: Eu trouxe uma coisinha para nós.");
   actions(b,button("Compartilhar",()=>{
    if(id&&!removeItem(s(),id)){mimi("Não está mais na bolsa.");return}
    if(id&&item&&!count(s(),id))delete z.items[id];if(!p().activeDate)return;
    p().activeDate.food=label;z.tasted[kind]=(z.tasted[kind]||0)+1;save();back();
    api.say("RAVI",a.activity===1?"Que gostoso poder tomar chá juntas, sem pressa.":foodReaction(kind,item?.decoration,z.tasted[kind]),()=>dateMoment())
   }),button("Escolher outra coisa",dateFood));
  }
  if(a.activity===1){info(body,"Ravi trouxe chá para duas.");grid.append(button("Servir as xícaras",()=>present(null,"Chá da Ravi","cha")));return}
  for(const id of items){const label=postgameItem(s(),id)?.name||PRODUCTS.find(x=>x.id===id)?.name||id,kind=foodKind(id,z.items[id],label);const btn=button(label,()=>present(id,label,kind));if(kind)appendRecipeIcon(btn,kind);grid.append(btn)}
  const fallback=a.activity===3?"brigadeiro":"sanduiche";grid.append(button(a.activity===3?"Doces que Ravi trouxe":"Lanche que Ravi trouxe",()=>present(null,a.activity===3?"Doces da Ravi":"Sanduíches da Ravi",fallback)));
  if(!items.size)info(body,"Não precisa comprar nada para o encontro; Ravi trouxe algo para vocês.");
 }
 function playDate(){
  const a=p().activeDate;if(!a||a.map!==s().map)return;
  if(!api.nearRavi()){api.say("MIMI","Vou esperar a Ravi chegar.",api.clear);return}
  if(a.activity===6){openKitchen(true);return}
  if(a.activity===7){giftMenu(true,true);return}
  if([0,1,3].includes(a.activity)){dateFood();return}
  if(a.activity===2&&s().map==="star_hill"&&isNight(s())){astronomy(true);return}
  if(a.activity===5){dateMoment(()=>{if(!p().activeDate)return;a.arrived=true;a.walkMs=0;walking=0;save();api.say("RAVI","Vamos caminhar um pouco, sem pressa. Eu acompanho você.",api.clear)});return}
  dateMoment();
 }
 function talk(){
  const z=p(),following=s().raviMode==="follow";
  const opts=[following?"Até depois":"Vamos juntas?","Planejar encontro","Dar presente","Conversar","Puxar assunto","Conhecer os gostos da Ravi",...(z.activeDate?["Cancelar encontro"]:[]),"Voltar"];
  api.choose("RAVI","O que vamos fazer, Mimi?",opts,i=>{
   switch(opts[i]){
    case "Até depois":z.activeDate=null;api.dismiss();save();break;
    case "Vamos juntas?":api.follow();save();if(!spontaneousGift("walk"))api.clear();break;
    case "Planejar encontro":if(z.activeDate){api.choose("RAVI","Já temos um encontro marcado. Quer trocar o plano?",["Trocar encontro","Manter o encontro"],j=>{if(j===0)startDate();else api.clear()});}else startDate();break;
    case "Dar presente":giftMenu();break;
    case "Conversar":chat(true);break;
    case "Puxar assunto":topics();break;
    case "Conhecer os gostos da Ravi":api.choose("MIMI","Sobre quais gostos vamos conversar?",["Comida","Flores e presentes","Passeios","Voltar"],j=>{const lines=["Chocolate, brownie e brigadeiro são meus pontos fracos. Biscoitos também. Mas eu adoro provar o que você faz!","Eu tenho uma quedinha por roxo, flores de lavanda e coisas com estrelinhas. Mas qualquer presente seu é especial.","Gosto da Colina das Estrelas, de piqueniques e de ficar pertinho de você."];if(lines[j])api.say("RAVI",lines[j],api.clear);else api.clear()});break;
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
    const z=p(),k=giftKey(id,item,name);z.gifts[k]=(z.gifts[k]||0)+1;z.lastGift={label:name,card:item?.card||"",count:z.gifts[k],taste:giftTaste(id,item,name)};if(item?.bouquet){z.lastBouquet={bouquet:item.bouquet,ribbon:item.ribbon,card:item.card};}if(item&&!count(s(),id,cat))delete z.items[id];save();back();
    const c=z.gifts[k],msg=giftReaction(id,item,name,c);
    api.beats([["RAVI",msg],...(item?.card?[["RAVI","Seu cartão... "+item.card]]:[])],()=>{if(finish)dateMoment();else if(!spontaneousGift("gift"))api.clear()});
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
 function learn(id,speaker="MIMI"){if(!byId(RECIPES,id))return false;if(!p().recipes.includes(id)){p().recipes.push(id);save();api.say(speaker,"Receita aprendida: "+recipeName(id)+".",api.clear);return true}return false}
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
  const grid=node("div",null,"pg-recipe-grid kitchen-recipe-grid");body.append(grid);
  loadKitchenAssets();
  for(const r of RECIPES){const unlocked=p().recipes.includes(r[0]);const card=button(r[1]+(unlocked?"":" · Bloqueada"),()=>cookStart(r,date),!unlocked);grid.append(card);appendRecipeIcon(card,r[0])}
 }
 function cookStart(r,date){
  const together=date||api.nearRavi()&&s().raviMode==="follow";
  const recipe={version:2,id:r[0],shape:"redondo",marks:[],toppings:[],mistakes:0,ingredients:r[2].slice()};
  let idx=0,complete=false,active=null;
  function step(){
   active?.dispose();active=null;
   if(idx>=r[3].length){finish();return}
   const kind=r[3][idx],body=view(r[1]+" · "+KITCHEN_STEPS[kind][0],true);
   if(together){const lead={cortar:"Eu seguro os ingredientes!",misturar:"Vamos mexer no mesmo ritmo.",forno:"Eu fico de olho no tempo.",decorar:"Que tal uma cobertura roxa?",toppings:"Uma estrelinha fica linda, né?",ovos:"Prometo não quebrar a casca no lugar errado.",derreter:"Chocolate! Essa é minha etapa favorita.",montar:"Coloca bastante queijo!"};info(body,"Ravi: "+(lead[kind]||pick(["Eu ajudo! Você mexe e eu fiscalizo.","Eu sou ótima em experimentar.","Vai dar certo, Mimi. Mesmo se a cozinha discordar."])))}
   active=openCookingStep(body,kind,recipe,r[0],{index:idx+1,total:r[3].length,onNext:()=>{idx++;step()}});
  }
  function finish(){
   if(complete)return;complete=true;const z=p();z.prepared[r[0]]=(z.prepared[r[0]]||0)+1;
   const id=makeItem(s(),z,"food",{label:r[1],description:"Preparado na cozinha da Mimi.",recipe:r[0],food:true,decoration:recipe});
   save();const body=view(r[1]+" pronto!",true);appendDishPreview(body,recipe,r[0]);info(body,recipe.mistakes?"O preparo saiu um pouquinho estranho, mas ficou comestível.":"Receita concluída.");
   if(together)info(body,"Ravi: "+foodReaction(r[0],recipe,z.prepared[r[0]]));
   actions(body,button(together?"Comer juntas":"Comer",()=>{removeItem(s(),id);delete z.items[id];save();back();if(date)dateMoment();else if(!together||!spontaneousGift("cooking"))api.clear()}),button("Guardar para piquenique ou presente",()=>{back();if(date)dateMoment();else if(!together||!spontaneousGift("cooking"))api.clear()}));
  }
  step();
 }
 function skyView(title){const b=view(title,true);d.classList.add("pg-sky-dialog");return b}
 function astronomy(date=false){
  if(s().map!=="star_hill"||!isNight(s())){mimi("O céu pode ser observado na Colina das Estrelas, à noite.");return}
  const dateMode=!!date&&p().activeDate?.activity===2,body=skyView("Céu de Vespera"),z=p(),phase=moonPhase(),moon=moonDetails(),symbol={"Lua nova":"🌑","Crescente":"🌒","Quarto crescente":"🌓","Gibosa crescente":"🌔","Lua cheia":"🌕","Gibosa minguante":"🌖","Quarto minguante":"🌗","Minguante":"🌘"}[phase];
  const status=node("div",null,"pg-moon-status");status.append(node("span",symbol,"pg-moon"),node("span",phase+" · "+moon.illumination+"% iluminada (estimativa pela data real)"));body.append(status);
  info(body,"Constelações descobertas: "+z.discovered.length+" / "+CONSTELLATIONS.length);
  const list=node("div",null,"pg-recipe-grid");body.append(list);CONSTELLATIONS.forEach(([name],i)=>list.append(button(name+(z.discovered.includes(i)?" ✓":""),()=>constellation(i,dateMode))));
  actions(body,button("Álbum",()=>album(dateMode)),button("Nomear estrelas / criar constelação",()=>freeSky(dateMode)));if(z.letter)actions(body,button("Carta de Ravi",()=>starLetter(dateMode)));if(dateMode)actions(body,button("Contemplar o céu juntas",()=>dateMoment()));
 }
 function starBoard(body,points,onClick,edges=[],hint=null,opts={}){
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 400 260");svg.classList.add("pg-sky");body.append(svg);
  const add=(tag,attrs)=>{const el=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);svg.append(el);return el};
  for(let i=0;i<155;i++)add("circle",{cx:(i*73+17)%400,cy:(i*41+12)%260,r:i%9===0?1.4:.55,fill:"#c3bfeb",opacity:.15+(i%4)*.13});
  const xy=i=>[points[i][0]*3.5+25,points[i][1]*2.2+18];
  for(const [a,b] of edges){if(!points[a]||!points[b])continue;const [x1,y1]=xy(a),[x2,y2]=xy(b);add("line",{x1,y1,x2,y2,stroke:"#caaafa","stroke-width":2.1,"stroke-linecap":"round"})}
  if(Array.isArray(hint)){const [x1,y1]=xy(hint[0]),[x2,y2]=xy(hint[1]);add("line",{x1,y1,x2,y2,stroke:"#ffd57f","stroke-width":1.7,"stroke-dasharray":"3 5",opacity:.8})}
  points.forEach((pt,i)=>{const [cx,cy]=xy(i),marked=(Array.isArray(hint)&&hint.includes(i))||opts.selected===i;
   if(marked)add("circle",{cx,cy,r:10,fill:"none",stroke:"#ffd57f","stroke-width":1.4});
   add("circle",{cx,cy,r:marked?4.5:3.6,fill:marked?"#ffdc98":"#faf1ff"});
   if(opts.labels?.[i]){const label=add("text",{x:cx,y:cy-10,fill:"#eedaff","font-size":9,"text-anchor":"middle","paint-order":"stroke",stroke:"#19132f","stroke-width":2});label.textContent=opts.labels[i]}
   if(opts.readOnly||!onClick)return;
   const hit=add("circle",{cx,cy,r:13,fill:"transparent",tabindex:0,role:"button","aria-label":opts.labels?.[i]||"Estrela "+(i+1)});hit.style.cursor="pointer";
   hit.onclick=e=>{if(!opts.onPair||e.detail===0)onClick(i)};hit.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onClick(i)}};
  });
  if(opts.onPair){
   svg.style.touchAction="none";let down=null;
   function nearest(e){const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=svg.getScreenCTM();if(!m)return null;const local=pt.matrixTransform(m.inverse());let hit=null,best=16;for(let i=0;i<points.length;i++){const [x,y]=xy(i),dist=Math.hypot(local.x-x,local.y-y);if(dist<best){best=dist;hit=i}}return hit}
   svg.addEventListener("pointerdown",e=>{const i=nearest(e);if(i===null)return;down=i;svg.setPointerCapture?.(e.pointerId);e.preventDefault()});
   svg.addEventListener("pointerup",e=>{if(down===null)return;const from=down,to=nearest(e);down=null;if(to===null)return;if(from===to)onClick(from);else opts.onPair(from,to)});
   svg.addEventListener("pointercancel",()=>{down=null});
  }return svg;
 }
 function constellation(i,dateMode=false){
  const row=CONSTELLATIONS[i],puzzle=createStarPuzzle(row[1]);let selected=null,hint=null,reference=false,message="";
  function complete(){
   const z=p(),first=!z.discovered.includes(i);if(first)z.discovered.push(i);
   const newLetter=z.discovered.length===CONSTELLATIONS.length&&!z.letter;if(newLetter){z.letter=true;makeItem(s(),z,"starletter",{label:"Carta das estrelas de Ravi",description:STAR_LETTER,keepsake:true},"special")}save();
   const b=skyView(row[0]);info(b,first?"Constelação descoberta!":"Constelação redescoberta!");starBoard(b,puzzle.points,null,puzzle.links,null,{readOnly:true});info(b,row[2]);
   if(api.nearRavi())info(b,"Ravi: "+RAVI_STAR_LINES[i]);
   if(newLetter)info(b,"Você descobriu todas as constelações! A carta de Ravi está no inventário.");
   if(z.letter)actions(b,button("Ler a carta de Ravi",()=>starLetter(dateMode)));
   actions(b,button("Voltar ao céu",()=>astronomy(dateMode)),...(dateMode?[button("Concluir encontro",()=>dateMoment())]:[]));
  }
  function connect(a,b){const result=puzzle.connect(a,b);selected=null;hint=null;message=result==="wrong"?"Essas estrelas não formam uma ligação da figura.":result==="repeat"?"Essa ligação já está feita.":result==="ok"?"Ligação encontrada!":"";if(puzzle.done)complete();else render()}
  function render(){const body=skyView(row[0]);info(body,"Arraste de uma estrela à outra ou toque em duas estrelas para ligá-las. "+puzzle.links.length+" / "+puzzle.edges.length+" ligações.");
   starBoard(body,puzzle.points,idx=>{if(selected===null){selected=idx;message="Escolha outra estrela.";render()}else if(selected===idx){selected=null;render()}else connect(selected,idx)},puzzle.links,hint,{selected,onPair:connect});
   const note=info(body,message||"Encontre as ligações da constelação.");note.setAttribute("aria-live","polite");
   if(reference){const ref=node("div",null,"pg-sky-reference");body.append(ref);info(ref,"Figura de referência");starBoard(ref,puzzle.points,null,puzzle.edges,null,{readOnly:true})}
   actions(body,button("Dica",()=>{hint=puzzle.hint();render()}),button(reference?"Ocultar figura":"Ver figura",()=>{reference=!reference;render()}),button("Recomeçar",()=>constellation(i,dateMode)),button("Voltar ao céu",()=>astronomy(dateMode)));
  }render();
 }
 const FREE=Array.from({length:25},(_,i)=>[7+(i*37)%87,7+(i*53)%87]);
 function freeSky(dateMode=false){let chain=[],mode="name";function render(){const z=p(),body=skyView("Meu céu");info(body,mode==="name"?"Toque em uma estrela para dar um nome permanente.":"Toque em estrelas na ordem em que deseja ligá-las.");
   const custom=z.customStars.flatMap(c=>c.slice(1).map((v,j)=>[c[j],v])),draft=chain.slice(1).map((v,j)=>[chain[j],v]);
   starBoard(body,FREE,i=>{if(mode==="draw"){if(chain.at(-1)!==i)chain.push(i);render()}else{const form=view("Nome da estrela");if(z.stars[i]){info(form,"Nome escolhido: "+z.stars[i]);actions(form,button("Voltar ao céu",render));return}const input=node("input");input.maxLength=40;input.placeholder="Nome da estrela";form.append(input);actions(form,button("Nomear",()=>{const name=input.value.trim();if(!name)return;z.stars[i]=name;save();if(api.nearRavi()){back();api.say("RAVI",name+"? Eu gostei! Vou lembrar.",render)}else render()}),button("Voltar ao céu",render))}},[...custom,...draft],null,{labels:z.stars,selected:chain.at(-1)});
   actions(body,button("Nomear estrelas",()=>{mode="name";chain=[];render()},mode==="name"),button("Criar constelação",()=>{mode="draw";chain=[];render()},mode==="draw"),...(mode==="draw"?[button("Desfazer",()=>{chain.pop();render()},!chain.length),button("Guardar desenho",()=>{if(chain.length<2)return;z.customStars.push([...chain]);save();chain=[];render()},chain.length<2)]:[]),button("Álbum",()=>album(dateMode)),button("Voltar ao céu",()=>astronomy(dateMode)));
  }render()}
 function album(dateMode=false){const body=view("Álbum de constelações",true),z=p();for(const i of z.discovered){if(!CONSTELLATIONS[i])continue;const [name,pts,story]=CONSTELLATIONS[i],graph=constellationGraph(pts),sec=node("section",null,"pg-album");sec.append(node("h3",name));starBoard(sec,graph.points,null,graph.edges,null,{readOnly:true});sec.append(node("p",story));body.append(sec)}for(const [i,chain] of z.customStars.entries()){const sec=node("section",null,"pg-album");sec.append(node("h3","Constelação própria "+(i+1)));starBoard(sec,FREE,null,chain.slice(1).map((v,j)=>[chain[j],v]),null,{readOnly:true,labels:z.stars});body.append(sec)}if(!body.children.length)info(body,"Nenhuma constelação descoberta ainda.");actions(body,button("Voltar ao céu",()=>astronomy(dateMode)))}
 function starLetter(dateMode=false){const body=view("Para Mimi");info(body,STAR_LETTER);if(s().map==="star_hill"&&isNight(s()))actions(body,button("Voltar ao céu",()=>astronomy(dateMode)))}
 function tick(dt){
  const z=p();if(!z)return;
  if(lastSlot!==s().activeSlot){lastSlot=s().activeSlot;elapsed=stationary=objectElapsed=walking=0;daySeen=null;revisit=null;revisitElapsed=0;nextTalk=180000+Math.random()*120000}
  if(lastMap!==s().map){lastMap=s().map;stuck=0;priorDistance=0;revisit=z.dateHistory.some(v=>v.map===lastMap)?lastMap:null;revisitElapsed=0}
  if(s().raviMode!=="follow")return;
  if(daySeen!==s().day&&api.nearRavi()){daySeen=s().day;if(spontaneousGift("daily"))return}
  const actor=api.actor();if(!actor)return;
  const distance=Math.hypot(actor.x-s().x,actor.y-s().y);
  if(distance>90&&distance>=priorDistance-1)stuck+=dt;else stuck=0;priorDistance=distance;
  if(stuck>1800||distance>220){api.relocate();stuck=0}
  if(z.activeDate?.arrived&&z.activeDate.activity===5){if(z.activeDate.map===s().map&&s().moving&&distance<70){z.activeDate.walkMs=(z.activeDate.walkMs||0)+dt;if(z.activeDate.walkMs>=10000){finishDate();return}}return}
  if(revisit&&!z.activeDate){revisitElapsed+=dt;if(revisitElapsed>=12000&&api.nearRavi()&&!s().moving){const place=revisit;revisit=null;const phrase=useLine(s(),z,"revisit_"+place,["Voltamos aqui! Lembra do nosso encontro?","É bom revisitar um lugar que já virou uma lembrança nossa."]);if(phrase){save();api.choose("RAVI",phrase,["Também lembro.","Vamos fazer novas lembranças."],i=>{z.responses["revisit_"+place]=i;save();api.say("RAVI",i===0?"Gosto de saber que você lembra.":"Sempre que quiser, Mimi.",api.clear)});return}}}
  elapsed+=dt;stationary=s().moving?0:stationary+dt;objectElapsed+=dt;
  if(objectElapsed>=90000&&api.nearRavi()&&api.nearObject?.()&&!s().moving){
    objectElapsed=0;const line=useLine(s(),z,"object",["Deixa eu dar uma olhada nisso... Pff, as coisas daqui são engraçadas.","Vou investigar esse objeto. Ciência importantíssima.","Olha só! Às vezes Vespera ainda consegue me surpreender."]);
    if(line){save();api.say("RAVI",line,api.clear);return}
  }
  if(api.nearRavi()&&(elapsed>=nextTalk||stationary>240000)){stationary=0;elapsed=0;nextTalk=180000+Math.random()*120000;if(spontaneousGift("walk"))return;chat()}
 }
 return {get open(){return d.open},talk,objects:objectList,interact,tick,flowerShop,recipeShop,giftShop,npcRecipe,learn,openKitchen,starLetter,get label(){const a=p()?.activeDate;return a?"Encontro: "+DATES[a.activity]+" · "+PLACES.find(x=>x[0]===a.map)?.[1]:null}}
}
