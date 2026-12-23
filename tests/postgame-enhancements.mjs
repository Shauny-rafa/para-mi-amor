import assert from "node:assert/strict";
globalThis.Image=class {};
const {LOCATION_MOMENTS,DATE_MOMENTS,giftKey,giftTaste,giftReaction,foodReaction,chooseSurprise,SURPRISES,createStarPuzzle,moonDetails,EXTRA_CHAT}=await import("../src/postgame-enhancements.js");
const {PLACES,DATES,RECIPES,CONSTELLATIONS,CHAT}=await import("../src/postgame-data.js");
const {ensurePostgame,createPostgame}=await import("../src/postgame.js");
assert.equal(Object.keys(LOCATION_MOMENTS).length,PLACES.length);
assert.equal(Object.keys(DATE_MOMENTS).length,DATES.length);
assert.equal(new Set([...CHAT,...EXTRA_CHAT].map(x=>x[0])).size,CHAT.length+EXTRA_CHAT.length);
assert.equal(giftKey("pg_food_1",{recipe:"biscoito",food:true},"Biscoitos"),giftKey("pg_food_8",{recipe:"biscoito",food:true},"Biscoitos"));
assert.equal(giftTaste("p",{label:"Pelúcia de estrela"},"Pelúcia de estrela"),"favorite");
assert.notEqual(giftReaction("p",{label:"Pelúcia de estrela"},"Pelúcia de estrela",1),giftReaction("p",{label:"Pelúcia de estrela"},"Pelúcia de estrela",2));
for(const [id] of RECIPES){assert.notEqual(foodReaction(id,{},1),foodReaction(id,{},2));assert.match(foodReaction(id,{mistakes:1}),/história própria/)}
const hist={surprises:[],responses:{}};
for(let i=0;i<SURPRISES.length;i++){const next=chooseSurprise(hist,"star_hill",()=>0);assert(!hist.surprises.some(x=>x.key===next.key));hist.surprises.push(next)}
assert.notEqual(chooseSurprise(hist,"star_hill",()=>0).key,hist.surprises.at(-1).key);
for(const [name,pts] of CONSTELLATIONS){const p=createStarPuzzle(pts);assert(p.edges.length>=4,name);assert.equal(p.connect(0,0),"same");assert.equal(p.connect(0,999),"wrong");for(const [a,b] of [...p.edges].reverse()){assert.equal(p.connect(b,a),"ok");assert.equal(p.connect(a,b),"repeat")}assert(p.done);assert.equal(p.hint(),null)}
for(let i=0;i<40;i++){const m=moonDetails(new Date(Date.UTC(2026,0,i+1)));assert(m.illumination>=0&&m.illumination<=100)}
const old={flags:{postgame_active:true},postgame:{version:1,recipes:["cha","biscoito"],encounters:7,stars:{2:"Mimi"},gifts:{biscoito:5}}};
assert.equal(ensurePostgame(old).encounters,7);assert.deepEqual(old.postgame.recipes,["biscoito"]);assert.equal(old.postgame.stars[2],"Mimi");assert.equal(old.postgame.gifts.biscoito,5);assert.deepEqual(old.postgame.surprises,[]);
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.style={};this.open=false;this.attrs={};this.classList={add(){},remove(){},toggle(){}};this.textContent="";this.isConnected=true}
 append(...els){this.children.push(...els)} prepend(...els){this.children.unshift(...els)} replaceChildren(...els){this.children=els}
 setAttribute(k,v){this.attrs[k]=v} addEventListener(){} showModal(){this.open=true} close(){this.open=false}
}
globalThis.document={createElement:t=>new Element(t),createElementNS:(n,t)=>new Element(t),head:new Element("head"),body:new Element("body")};
const state={flags:{postgame_active:true},day:1,minute:1200,map:"garden_of_hours",raviMode:"follow",x:300,y:270,activeSlot:0,inventory:{common:[],gifts:[],special:[]}};
let choice=null;const sayings=[];const api={getState:()=>state,save(){},blocked:()=>false,clear(){},say:(speaker,msg,done)=>{sayings.push(msg);done?.()},choose:(speaker,msg,opts,fn)=>{choice={msg,opts,fn}},beats:(lines,done)=>{sayings.push(...lines.map(x=>x[1]));done?.()},actor:()=>({x:300,y:270}),nearRavi:()=>true,follow:()=>{state.raviMode="follow"},dismiss(){},relocate(){}};
const rand=Math.random;Math.random=()=>.99;
const pg=createPostgame(api),dialog=document.body.children[0];
function all(el){return [el,...el.children.flatMap(all)]}
function button(label){const b=all(dialog).find(e=>e.tagName==="button"&&(e.textContent===label||e.children.some(x=>x.textContent===label)));assert(b,label);b.onclick()}
function select(label){const i=choice.opts.indexOf(label);assert(i>=0,label);choice.fn(i)}
pg.talk();select("Planejar encontro");button("Jardim das Horas");button("Conversar no banco");assert.equal(state.postgame.activeDate.activity,4);pg.interact("date");select("Aproveitar o silêncio");assert.equal(state.postgame.encounters,1);assert.equal(state.postgame.dateHistory[0].choice,"Aproveitar o silêncio");
pg.talk();select("Conhecer os gostos da Ravi");select("Comida");assert.match(sayings.at(-1),/Chocolate/);
pg.talk();select("Conversar");choice.fn(0);const prev=state.postgame.lastChat;pg.talk();select("Conversar");assert.notEqual(state.postgame.lastChat,prev);
state.map="star_hill";pg.interact("astronomy");
for(const [i,[name,pts]] of CONSTELLATIONS.entries()){
 button(name);const puzzle=createStarPuzzle(pts);for(const [a,b] of puzzle.edges){for(const idx of [a,b]){const hit=all(dialog).find(e=>e.attrs["aria-label"]==="Estrela "+(idx+1));assert(hit);hit.onkeydown({key:"Enter",preventDefault(){}})}}
 assert(state.postgame.discovered.includes(i),name);button("Voltar ao céu")
}
assert(state.postgame.letter);assert.equal(state.inventory.special.length,1);
state.day++;Math.random=()=>0;pg.tick(16);assert.equal(state.postgame.surprises.length,1);assert.equal(state.inventory.special.length,2);
Math.random=rand;
console.log("PASS encontros, memórias, gostos, 10 constelações e carta, surpresas, diários e saves antigos.");
