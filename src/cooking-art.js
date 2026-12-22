// Compositing only: supplied raster assets and original complementary sprites.
// Canvas is a surface for gesture animation, not a vector illustration system.
import {W,H} from "./cooking-gestures.js";
import {INGREDIENT_ASSET,MIXTURE_ASSET} from "./cooking-assets.js?v=2";
import {sprite,loadKitchenAssets,kitchenAssetsReady,makeLayer,frosting,SUPPLEMENT_RECIPE,COOKIE_SPRITE,TOPPING_SPRITE} from "./cooking-raster.js?v=1";
export {loadKitchenAssets};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const RAW={redondo:"raw_round","coração":"raw_heart",estrela:"raw_star",lua:"raw_moon"};
const MOLD={redondo:"mold_round","coração":"mold_heart",estrela:"mold_star",lua:"mold_moon"};
const MIX={...MIXTURE_ASSET};
function scene(c){
 c.clearRect(0,0,W,H);c.fillStyle="#f0e4df";c.fillRect(0,0,W,H);
 sprite(c,17,64,301,100,68,-.13);
}
function board(c){sprite(c,"board",320,174,545,310,0,true)}
function bowl(c,id=49,x=320,y=202,w=334,h=218){sprite(c,id,x,y,w,h)}
function label(c,text,x,y,size=15,color="#533e50"){
 c.font="600 "+size+"px system-ui,sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillStyle=color;c.fillText(text,x,y)
}
function guide(c,x,y,x2,y2,done=false){
 c.save();c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineWidth=3;c.strokeStyle=done?"#619267":"#fffbed";if(!done)c.setLineDash([7,7]);c.shadowColor="#533e5080";c.shadowBlur=3;c.stroke();c.restore()
}
function active(c,x,y,w,h){
 c.save();c.strokeStyle="#8ab67e";c.lineWidth=3;c.setLineDash([5,4]);c.strokeRect(x-w/2,y-h/2,w,h);c.restore()
}
function dough(c,x,y,w,h,flat){sprite(c,flat?"dough_sheet":"dough_ball",x,y,w,h,0,true)}
function ingredient(c,kind,x,y,w=76,h=53,angle=0){
 const id={pão:"toast",queijo:"cheese_slice",tomate:18,folhas:40,frutas:"strawberry",leite:"milk_jug"}[kind]??INGREDIENT_ASSET[kind];
 if(id)sprite(c,id,x,y,w,h,angle)
}
function topping(c,type,x,y,angle=0,small=false){
 const s=small?22:37;
 sprite(c,TOPPING_SPRITE[type]||"sprinkles",x,y,type==="confeito"?s*1.45:s,type==="confeito"?s:s*1.12,angle)
}
function plate(c,id){sprite(c,["sanduiche","panqueca","pao"].includes(id)?56:74,320,187,492,286,0,true)}
function baseFood(c,recipe,id){
 if(id==="biscoito"){
  const cookies=recipe.cookies?.length?recipe.cookies:[{shape:recipe.shape},{shape:recipe.shape},{shape:recipe.shape}];
  for(const [i,cookie] of cookies.entries())sprite(c,COOKIE_SPRITE[cookie.shape]||"cookie_round",175+i*145,185,128,140)
 }else{
  const size={bolo:[342,242],cupcake:[255,253],brownie:[300,227],chocolate:[265,245],cha:[280,230],panqueca:[340,220],sanduiche:[345,220],brigadeiro:[350,244],pao:[330,225],sorvete:[244,255]}[id]||[315,235];
  sprite(c,SUPPLEMENT_RECIPE[id]||"cake",320,176,...size)
 }
}
const layers=new WeakMap();
function dish(c,recipe,id){
 plate(c,id);
 let layer=layers.get(c);
 if(!layer){const food=makeLayer(W,H),decor=makeLayer(W,H);if(food&&decor){layer={food,decor};layers.set(c,layer)}}
 if(!layer){baseFood(c,recipe,id);return}
 const food=layer.food.getContext("2d"),dec=layer.decor.getContext("2d");
 const baseKey=id+"|"+(recipe.shape||"")+"|"+(recipe.cookies||[]).map(v=>v.shape).join(",");
 const ready=kitchenAssetsReady(),rebuild=!ready||layer.baseKey!==baseKey;
 if(rebuild){food.clearRect(0,0,W,H);baseFood(food,recipe,id);layer.baseKey=ready?baseKey:null}
 c.drawImage(layer.food,0,0);
 const marks=recipe.marks||[];
 if(rebuild||layer.marks!==marks||layer.markCount!==marks.length){
  dec.clearRect(0,0,W,H);
  for(const m of marks)frosting(dec,m.c,m.x/400*W,m.y/250*H,17);
  dec.globalCompositeOperation="destination-in";dec.drawImage(layer.food,0,0);dec.globalCompositeOperation="source-over";
  layer.marks=marks;layer.markCount=marks.length;
 }
 c.drawImage(layer.decor,0,0);
 // Fruits and sprinkles can project beyond the edge of the food, like real toppings.
 for(const t of recipe.toppings||[])topping(c,t.type,t.x/400*W,t.y/250*H,t.angle||0,id==="biscoito")
}
export function drawFinishedDish(c,recipe,id){scene(c);dish(c,recipe,id)}
export function drawKitchen(c,engine,recipeId){
 const s=engine.state,p=s.pointer,r=s.recipe;
 scene(c);
 switch(s.kind){
 case "cortar":{
  board(c);const fruit=recipeId==="sorvete";
  for(let i=0;i<3;i++){
   const x=210+i*110,y=172,cut=s.tracks.has(i)||s.tracks.has(i+2);
   sprite(c,fruit?(cut?"strawberry_half":"strawberry"):(cut?18:"tomato"),x,y,105,112);
   if(cut&&!fruit)sprite(c,18,x+18,y+13,83,70,.12);
  }
  for(let i=0;i<5;i++)guide(c,208+i*60,92,208+i*60,244,s.tracks.has(i));
  sprite(c,67,s.held?p.x:515,s.held?p.y-27:214,136,136,s.held?.1:-.35);break}
 case "misturar":{
  bowl(c,MIX[recipeId],320,190,350,236);
  const x=320+Math.cos(s.rotation)*75,y=168+Math.sin(s.rotation)*48;
  sprite(c,"whisk",x,y-15,122,160,.12+Math.sin(s.rotation)*.35);break}
 case "ovos":{
  bowl(c,s.cracked?10:49,320,205,335,228);
  if(!s.cracked){sprite(c,20,88,252,112,82);sprite(c,"egg",s.drag==="egg"?p.x:130,s.drag==="egg"?p.y:142,78,102,-.14)}
  else sprite(c,"eggshells",s.drag==="shell"?p.x:320,s.drag==="shell"?p.y:123,170,102,.12);
  break}
 case "peneirar":{
  bowl(c,s.progress>.77?55:49,320,203,332,230);
  const x=s.held?clamp(p.x,140,405):270;
  sprite(c,"sifter",x,116,174,125,-.2);
  if(s.progress<.97)sprite(c,"flour_heap",x-26,128,70*(1-s.progress*.6),46*(1-s.progress*.5));
  if(s.held)for(let i=0;i<12;i++)sprite(c,"flour_heap",x-28+(i*17)%60,153+(i*13+s.elapsed*.14)%65,6,5);
  break}
 case "despejar":{
  bowl(c,s.ingredientIdx?MIX[recipeId]:49,320,229,320,210);
  for(const t of engine.targets()){
   if(t.i<s.ingredientIdx)continue;
   if(t.i===s.drag){
    const near=Math.hypot(p.x-320,p.y-190)<145;
    ingredient(c,t.ing,p.x,p.y-37,95*(1-s.pour*.28),80,near?.72:.15);
    if(near)for(let i=0;i<6;i++)sprite(c,"icing_drop",p.x+18-i*2,p.y+((i*13+s.elapsed*.1)%64)-4,7,9);
   }else{
    if(t.i===s.ingredientIdx)active(c,t.x,t.y,92,80);
    ingredient(c,t.ing,t.x,t.y,90,72);label(c,t.ing,t.x,t.y+52,13);
   }
  }break}
 case "amassar":
  board(c);dough(c,320,174,220+s.progress*60,162-s.progress*22,false);
  if(s.held)sprite(c,92,p.x,p.y,104,104,-.18);break;
 case "abrir":
  board(c);dough(c,320,172,190+s.progress*230,126+s.progress*70,s.progress>.26);
  sprite(c,"rolling_pin",s.held?p.x:320,s.held?p.y:161,210,78,s.held?.1:0);break;
 case "moldes":{
  board(c);dough(c,320,171,470,243,true);
  for(const pos of [[195,113],[320,113],[445,113],[195,226],[320,226],[445,226]]){
   const stamp=s.stamps.find(q=>Math.abs(q.x/400*640-pos[0])<1&&Math.abs(q.y/250*340-pos[1])<1);
   c.save();c.globalAlpha=stamp?1:.36;sprite(c,stamp?(RAW[stamp.shape]||"raw_round"):(MOLD[s.shape]||"mold_round"),...pos,82,76);c.restore()
  }
  if(s.held)sprite(c,MOLD[s.shape]||"mold_round",p.x,p.y,89,82);break}
 case "virar":{
  sprite(c,"hotplate",318,196,408,280);
  sprite(c,2,342,151,395,264);
  const flip=s.flipTime/480,dy=s.flipTime>0?-Math.sin(flip*Math.PI)*112:0;
  const h=s.flipTime>0?Math.max(8,86*Math.abs(Math.cos(flip*Math.PI))):100;
  sprite(c,s.flips?"pancake_cooked":"pancake_raw",300,177+dy,188,h,0,true);
  sprite(c,58,s.held?p.x:535,s.held?p.y:250,114,117,-.25);
  if(s.held){guide(c,550,189,550,105);guide(c,550,105,535,124);guide(c,550,105,565,124)}break}
 case "forno":{
  sprite(c,"oven",320,172,435,306);
  // Keep the baking tray separate, so the result appears as a real raster asset.
  const cooked=recipeId==="biscoito"?"cookie_tray":SUPPLEMENT_RECIPE[recipeId]||"cake";
  if(s.baking&&!s.done){c.save();c.globalAlpha=.86;sprite(c,s.heat>.5?cooked:"batter_tin",277,196,126,74);c.restore()}
  else sprite(c,s.done?cooked:"batter_tin",505,239,145,100);
  label(c,s.temp+" °C",492,59,18);label(c,s.baking?(s.done?"Pronto!":"Assando..."):"Ajuste a temperatura",320,321,15);
  break}
 case "derreter":{
  sprite(c,"hotplate",319,198,405,280);
  bowl(c,59,320,171,300,198);
  const n=Math.round((1-s.melt)*7);
  for(let i=0;i<n;i++){const a=i*2.4+s.rotation;sprite(c,"chocolate_piece",320+Math.cos(a)*70,163+Math.sin(a)*36,22,19,a)}
  sprite(c,88,320+Math.cos(s.rotation)*67,162+Math.sin(s.rotation)*39,66,139,.4+s.rotation*.13);
  break}
 case "rechear":{
  board(c);
  sprite(c,recipeId==="sanduiche"?"toast":recipeId==="panqueca"?"pancake_cooked":"cake",320,185,365,235);
  sprite(c,"frosting_bowl",539,77,105,85);
  for(const key of s.cells){
   const [x,y]=key.split(":").map(Number);
   const X=125+x*30+14,Y=66+y*30+14;
   sprite(c,"jam",X,Y,39,32,(x+y)%4*.3)
  }
  sprite(c,45,s.held?p.x:520,s.held?p.y:201,126,139,-.35);break}
 case "montar":{
  board(c);sprite(c,"toast",345,184,283,181);
  for(let i=0;i<s.ingredientIdx;i++){
   if(i===3)sprite(c,"toast",345,160,283,181);
   else for(let j=0;j<3;j++)ingredient(c,["queijo","tomate","folhas"][i],270+j*75,184-i*9+(j%2)*26,90,59)
  }
  for(let i=s.ingredientIdx;i<4;i++){
   const y=95+i*52;if(i===s.ingredientIdx)active(c,110,y,78,49);
   ingredient(c,["queijo","tomate","folhas","pão"][i],s.drag===i?p.x:110,s.drag===i?p.y:y,82,50)
  }break}
 case "decorar":case "toppings":
  dish(c,r,recipeId);
  if(s.held&&s.kind==="decorar")sprite(c,"piping_bag",p.x+20,p.y-56,110,136,-.08);
  else if(s.held)topping(c,s.topping,p.x,p.y,0,recipeId==="biscoito");
  break;
 }
}
