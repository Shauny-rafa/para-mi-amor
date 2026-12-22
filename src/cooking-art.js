// Hand-drawn-style canvas kitchen props, created for Mimi and Ravi.
import {W,H} from "./cooking-gestures.js";
import {drawFoodAsset,loadKitchenAssets,INGREDIENT_ASSET,MIXTURE_ASSET} from "./cooking-assets.js?v=1";
export {loadKitchenAssets};
const TAU=Math.PI*2;
function ellipse(c,x,y,rx,ry,color,stroke=null,width=2){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function rounded(c,x,y,w,h,r,fill,stroke=null,line=2){c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w/2,h/2));c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}}
function line(c,x,y,X,Y,color,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineCap="round";c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function label(c,text,x,y,size=17,color="#644756",align="center"){c.font="600 "+size+"px system-ui,sans-serif";c.textAlign=align;c.textBaseline="middle";c.fillStyle=color;c.fillText(text,x,y)}
function gradient(c,x,y,X,Y,a,b){const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function shadow(c,x,y,rx,ry){ellipse(c,x,y,rx,ry,"#50344326")}
function scene(c){
 c.clearRect(0,0,W,H);c.fillStyle=gradient(c,0,0,0,H,"#e9d3c2","#cda58f");c.fillRect(0,0,W,H);
 for(let y=0;y<H;y+=68){line(c,0,y,W,y,"#986e6b27",2);line(c,0,y+2,W,y+2,"#ffecd541",1)}
 for(let i=0;i<18;i++){const x=(i*137)%W,y=(i*83)%H;line(c,x,y,x+38+(i%4)*17,y,"#a8796b25",1)}
 // small purple gingham tea towel, decorative but clear of the work area
 if(!drawFoodAsset(c,17,69,306,113,70,-.12)){c.save();c.translate(26,276);c.rotate(-.16);rounded(c,0,0,122,64,7,"#e8d4e9");for(let x=3;x<119;x+=18){c.fillStyle="#aa80b343";c.fillRect(x,2,9,59)}for(let y=3;y<62;y+=18){c.fillStyle="#aa80b343";c.fillRect(2,y,118,9)}c.restore();}
}
function board(c){shadow(c,321,289,247,20);rounded(c,70,42,500,248,25,gradient(c,87,50,480,280,"#f5dfb4","#d2a46e"),"#af7954",3);rounded(c,82,54,476,224,19,"#f0d1a2","#c7935e",2);for(let i=0;i<5;i++)line(c,100,84+i*44,536,84+i*44,"#bd8e5e2d",2);ellipse(c,535,79,9,9,"#b48e6d","#ad7952")}
function bowl(c,x=320,y=200,fill="#f0c07a",scale=1,asset=0){
 if(asset&&drawFoodAsset(c,asset,x,y,322*scale,222*scale))return;
 c.save();c.translate(x,y);c.scale(scale,scale);shadow(c,0,50,148,23);
 ellipse(c,0,0,161,111,"#886982");
 ellipse(c,0,-6,154,103,gradient(c,0,-100,0,100,"#e6bfd9","#b58ab8"),"#805979",3);
 ellipse(c,0,-6,137,82,"#fff3e8","#785a76",2);
 ellipse(c,0,5,122,68,fill);
 ellipse(c,-29,-18,64,28,"#ffffff17");
 c.restore()
}
function whisk(c,x,y,a){
 c.save();c.translate(x,y);c.rotate(a);
 rounded(c,-10,-88,20,78,9,gradient(c,-10,0,10,0,"#a5b791","#6a8b73"),"#56715e");
 rounded(c,-5,-20,10,25,4,"#c5b3b0","#82787b",1);
 for(const i of [-1,0,1]){c.beginPath();c.ellipse(i*8,31,15,33,i*.17,0,TAU);c.strokeStyle="#89818b";c.lineWidth=3;c.stroke()}
 c.restore();
}
function spoon(c,x,y,a){
 if(drawFoodAsset(c,88,x,y,85,155,a+Math.PI))return;
 c.save();c.translate(x,y);c.rotate(a);rounded(c,-7,-89,14,94,7,"#96633e","#72472a");ellipse(c,0,15,19,30,"#b78350","#754c35");ellipse(c,-3,9,10,19,"#c5915f");c.restore();
}
function knife(c,x,y,a=0){
 if(drawFoodAsset(c,67,x,y-28,150,150,a))return;
 c.save();c.translate(x,y);c.rotate(a);
 rounded(c,-17,-116,28,76,9,"#785976","#513e53",3);rounded(c,-11,-103,15,8,3,"#d9c3a4");rounded(c,-11,-81,15,8,3,"#d9c3a4");
 c.beginPath();c.moveTo(-16,-40);c.lineTo(22,-40);c.lineTo(48,4);c.quadraticCurveTo(48,25,16,35);c.lineTo(-16,35);c.closePath();c.fillStyle=gradient(c,-16,0,40,0,"#f7ece9","#aea7b6");c.fill();c.strokeStyle="#776a79";c.lineWidth=2;c.stroke();line(c,-8,25,24,25,"#ffffffc0",2);c.restore();
}
function dough(c,x,y,rx,ry){shadow(c,x,y+ry-1,rx*.9,10);ellipse(c,x,y,rx,ry,gradient(c,x,y-ry,x,y+ry,"#ffeac5","#dcaa73"),"#b47d52",3);for(let i=0;i<12;i++){const a=i*2.39,r=.3+(i%4)*.12;ellipse(c,x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r,2.5,1.8,"#d4a16c80")}}
function roller(c,x,y,a=0){c.save();c.translate(x,y);c.rotate(a);line(c,-83,0,83,0,"#9c6646",13);rounded(c,-62,-20,124,40,16,gradient(c,0,-20,0,20,"#f5d2a2","#b87c4b"),"#926343",2);line(c,-50,-8,50,-8,"#fff1d24d",3);c.restore()}
function egg(c,x,y,a=0){c.save();c.translate(x,y);c.rotate(a);shadow(c,0,38,31,9);c.beginPath();c.moveTo(0,-41);c.bezierCurveTo(30,-40,40,13,25,31);c.bezierCurveTo(11,49,-20,44,-29,24);c.bezierCurveTo(-40,0,-26,-39,0,-41);c.fillStyle=gradient(c,-30,-20,26,38,"#fff4e0","#d7a982");c.fill();c.strokeStyle="#b68567";c.lineWidth=2;c.stroke();ellipse(c,-11,-15,10,17,"#fffcf67d");c.restore()}
function shell(c,x,y,angle){c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(-30,-5);c.lineTo(-14,4);c.lineTo(-6,-6);c.lineTo(7,5);c.lineTo(21,-5);c.lineTo(33,1);c.bezierCurveTo(26,43,-24,43,-30,-5);c.fillStyle="#f6dfc0";c.fill();c.strokeStyle="#ab8067";c.lineWidth=2;c.stroke();c.restore()}
function sieve(c,x,y,t){shadow(c,x,y+35,81,12);ellipse(c,x,y,79,37,"#e6ddd8","#766b7a",5);ellipse(c,x,y,70,29,"#f7e8d2","#8f868d",2);c.save();c.beginPath();c.ellipse(x,y,69,28,0,0,TAU);c.clip();for(let i=-70;i<75;i+=12){line(c,x+i,y-30,x+i+25,y+30,"#a6a0aa80",1)}for(let i=-30;i<30;i+=8)line(c,x-70,y+i,x+70,y+i,"#a6a0aa66",1);c.restore();rounded(c,x+73,y-8,90,16,8,"#93a986","#546e58");ellipse(c,x-12,y-3,43*(1-t),17,"#fff7e6");}
function ingredientsColor(ing){
 if(/chocolate/.test(ing))return "#926145";
 if(/leite|água|creme/.test(ing))return "#fff5df";
 if(/folhas/.test(ing))return "#708e67";
 if(/frutas|tomate/.test(ing))return "#d76e7d";
 if(/manteiga|mel|queijo/.test(ing))return "#ecc174";
 if(/ovos/.test(ing))return "#f4ca68";
 return "#efe2be";
}
function jar(c,x,y,ing,angle=0,fill=1){
 c.save();c.translate(x,y);c.rotate(angle);rounded(c,-37,-35,74,62,13,"#f9e9dfe0","#916d82",2);rounded(c,-30,25-51*fill,60,Math.max(2,51*fill),8,ingredientsColor(ing));rounded(c,-37,-35,74,10,5,"#ad8fa9","#775f74",1);ellipse(c,1,-13,8,14,"#ffffff5c");c.restore();
}
function shape(c,x,y,rx,ry,kind){
 c.beginPath();
 if(kind==="coração"){
  c.moveTo(x,y+ry*.86);c.bezierCurveTo(x-rx*1.15,y-ry*.1,x-rx*.57,y-ry*1.15,x,y-ry*.32);c.bezierCurveTo(x+rx*.57,y-ry*1.15,x+rx*1.15,y-ry*.1,x,y+ry*.86);
 }else if(kind==="estrela"){for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?.46:1;const X=x+Math.cos(a)*rx*r,Y=y+Math.sin(a)*ry*r;if(i===0)c.moveTo(X,Y);else c.lineTo(X,Y)}}else if(kind==="lua"){
  c.ellipse(x,y,rx,ry,0,0,TAU);c.ellipse(x+rx*.45,y-ry*.22,rx*.77,ry*.78,0,TAU,0,true);
 }else c.ellipse(x,y,rx,ry,0,0,TAU);
 c.closePath();
}
function cutShape(c,x,y,rx,ry,kind,fill,stroke){shape(c,x,y,rx,ry,kind);if(fill){c.fillStyle=fill;c.fill("evenodd")}if(stroke){c.strokeStyle=stroke;c.lineWidth=3;c.stroke()}}
function pan(c,x,y,flipTime,flips,kind="pan"){
 // Keep pancake motion separate from the uploaded pan illustration.
 if(drawFoodAsset(c,2,x+62,y-22,400,290)){const t=flipTime/480,yy=flipTime>0?-Math.sin(t*Math.PI)*95:0;ellipse(c,x+20,y+yy+13,100,flipTime>0?Math.max(5,51*Math.abs(Math.cos(t*Math.PI))):51,flips%2?"#dca35d":"#f1cb83","#c38d56",2);return}
 c.save();c.translate(x,y);shadow(c,0,70,145,21);rounded(c,138,-15,119,24,10,"#a77b9f","#654e65",3);ellipse(c,0,0,153,99,"#60576b","#453c54",3);ellipse(c,0,-4,137,82,"#938899","#493f56",3);ellipse(c,0,-7,119,65,flips%2?"#dca35d":"#f1cb83","#c38d56",2);
 if(flipTime>0){const t=flipTime/480;const yy=-Math.sin(t*Math.PI)*95;ellipse(c,0,yy-8,110,Math.max(5,65*Math.abs(Math.cos(t*Math.PI))),"#f1cb83","#c38d56",2)}
 for(let i=0;i<15;i++){const a=i*2.4;ellipse(c,Math.cos(a)*90,Math.sin(a)*44,3+(i%3),2.5,"#ac794731")}
 c.restore()
}
function stove(c){shadow(c,320,293,190,16);rounded(c,100,38,440,257,24,"#a899aa","#635674",3);rounded(c,121,54,398,221,18,"#625769","#9b859e",2);}
function flames(c,x,y,t){for(let i=0;i<6;i++){const X=x-56+i*22;const h=10+Math.sin(t/110+i)*5;ellipse(c,X,y,8,h,"#f6a15b");ellipse(c,X,y+4,4,h*.6,"#ffe2a0")}}
function oven(c,s){shadow(c,320,298,257,15);rounded(c,92,22,456,283,19,"#9d8da9","#63546e",3);rounded(c,114,42,412,63,11,"#d5c5d8","#7d6b85",2);
 rounded(c,127,54,209,37,8,"#373244");label(c,s.temp+"°C",194,72,22,"#e1eecb");ellipse(c,446,74,27,27,"#977da7","#5e486a",3);line(c,446,74,446+Math.sin((s.temp-100)/100)*15,74-Math.cos((s.temp-100)/100)*15,"#fff1dd",3);
 rounded(c,120,121,400,161,14,"#4b3845","#7f6274",3);rounded(c,137,135,366,133,9,gradient(c,0,135,0,268,s.baking?"#d57f52":"#806676",s.baking?"#7f3d3e":"#493747"));
 line(c,147,244,493,244,"#c6b2af",4);rounded(c,230,204,181,33,9,"#8f7b89");ellipse(c,320,212,68,20,s.done?"#d59c5f":"#f0c285");if(s.baking){for(let i=0;i<5;i++){const x=245+i*38;line(c,x,147,x+Math.sin(s.elapsed/180+i)*8,175,"#ffd1a079",3)}}line(c,144,135,488,135,"#fff3e83d",4)
}
function chocolate(c,s){stove(c);bowl(c,320,174,gradient(c,0,0,0,150,"#995a43","#603c3f"),.85,59);flames(c,320,265,s.elapsed);const n=Math.round((1-s.melt)*9);for(let i=0;i<n;i++){const a=i*2.4+s.rotation;rounded(c,315+Math.cos(a)*70,170+Math.sin(a)*38,20,15,4,"#744032","#512e2b",1)}spoon(c,320+Math.cos(s.rotation)*80,176+Math.sin(s.rotation)*42,-.6+s.rotation*.2)}
function bread(c,x,y,w=230,h=145,top=true){rounded(c,x-w/2,y-h/2,w,h,31,"#b57b49","#8f5d3e",3);rounded(c,x-w/2+9,y-h/2+9,w-18,h-18,23,"#f6d6a1","#d0a16e",2);for(let i=0;i<18;i++){const X=x-w*.38+(i*47)%(w*.76),Y=y-h*.34+(i*29)%(h*.68);ellipse(c,X,Y,2.5,1.6,"#d9b280")}}
function topping(c,type,x,y,a=0){
 c.save();c.translate(x,y);c.rotate(a);
 if(type==="morango"){c.beginPath();c.moveTo(0,17);c.bezierCurveTo(-28,-9,-12,-25,0,-12);c.bezierCurveTo(12,-25,28,-9,0,17);c.fillStyle="#bd5368";c.fill();c.strokeStyle="#974052";c.lineWidth=1.8;c.stroke();for(const [X,Y] of [[-8,-5],[7,-3],[0,5],[-3,10]])ellipse(c,X,Y,1.5,2,"#fadf9b");cutShape(c,0,-15,10,7,"estrela","#77996b",null)}
 else if(type==="mirtilo"){ellipse(c,0,0,12,11,"#6874a9","#4d5885");cutShape(c,-2,-3,5,4,"estrela","#9ca4cf",null)}
 else if(type==="estrela")cutShape(c,0,0,13,13,"estrela","#f5d479","#c79c57");
 else if(type==="chocolate"){rounded(c,-12,-9,24,18,4,"#915f4c","#663f3a",2);line(c,-4,-8,-4,8,"#cc94704d",2)}
 else {for(let i=0;i<4;i++){const p=i*1.9;line(c,Math.cos(p)*8,Math.sin(p)*8,Math.cos(p)*8+6,Math.sin(p)*8-4,["#ce78a4","#7eb49a","#e7ba69","#a68ed0"][i],3)}}
 c.restore();
}
function dishSurface(c,recipe,id){
 const shapeId=recipe.shape||"redondo";
 shadow(c,320,284,218,20);if(!drawFoodAsset(c,id==="sanduiche"||id==="panqueca"?56:74,320,185,450,270,0,true)){ellipse(c,320,188,224,138,"#faf0e7","#9a858f",3);ellipse(c,320,188,204,119,"#d4b4cd","#a687ad",2);}
 if(id==="biscoito"&&recipe.cookies?.length>0){
  for(const [i,cookie] of recipe.cookies.entries()){const x=175+i*145;shadow(c,x,244,61,8);cutShape(c,x,185,65,70,cookie.shape,gradient(c,0,115,0,255,"#efc78a","#c68f54"),"#97613c")}
 }else if(id==="cupcake"){rounded(c,232,145,176,119,22,"#b17eab","#76526c",3);for(let i=0;i<10;i++)line(c,245+i*16,160,252+i*15,250,"#dcb5cf",3);ellipse(c,320,137,129,88,"#eac3d2","#a16b91",3)}
 else if(id==="brigadeiro"){ellipse(c,320,185,122,106,"#9d6855","#704238",3)}
 else if(id==="sorvete"){ellipse(c,320,211,163,68,"#b6c9b8","#7b9883",3);ellipse(c,320,168,130,92,"#efd5d8","#c59eb2",3)}
 else if(id==="bolo"||id==="brownie"){rounded(c,155,129,330,140,30,id==="brownie"?"#9b664c":"#deaf84","#956242",3);ellipse(c,320,132,165,66,id==="brownie"?"#a67057":"#f3d7d8","#a77575",2)}
 else if(id==="panqueca"){for(let i=0;i<3;i++)ellipse(c,320,210-i*17,172,75,"#dcb273","#bb8b58",2);if(recipe.filling?.length)ellipse(c,320,176,128,51,"#ad7785")}
 else if(id==="sanduiche"){bread(c,320,229,295,102);rounded(c,179,184,282,19,7,"#b6bf87","#77996a");for(let j=0;j<4;j++)ellipse(c,198+j*77,188,26,9,"#bf6774","#9c4f58");rounded(c,182,169,276,18,6,"#ebc36d","#cda05e");bread(c,320,155,295,100)}
 else if(id==="chocolate"||id==="cha"){bowl(c,320,185,id==="chocolate"?"#945a43":"#cfb376",.76,id==="chocolate"?59:54)}
 else cutShape(c,320,185,172,105,shapeId,"#e5ba80","#aa784d");
}
function marks(c,recipe){
 for(const m of recipe.marks||[]){ellipse(c,m.x/400*640,m.y/250*340,5,5,m.c);ellipse(c,m.x/400*640-1.5,m.y/250*340-1.5,1.6,1.6,"#ffffff45")}
 for(const t of recipe.toppings||[])topping(c,t.type,t.x/400*640,t.y/250*340,t.angle||0)
}
export function drawFinishedDish(c,recipe,id){scene(c);dishSurface(c,recipe,id);marks(c,recipe)}
function plateIngredient(c,kind,x,y){
 if(drawFoodAsset(c,{"queijo":34,"tomate":18,"folhas":40}[kind],x,y,76,48))return;
 if(kind==="pão")bread(c,x,y,82,48);
 else if(kind==="queijo"){rounded(c,x-34,y-20,68,40,4,"#edcc77","#bf9a52",2);ellipse(c,x-13,y-4,6,5,"#c59e55");ellipse(c,x+17,y+7,6,5,"#c59e55")}
 else if(kind==="tomate"){ellipse(c,x,y,34,19,"#ce7080","#9e4f61",2);ellipse(c,x,y,22,12,"#dd9394");for(let i=0;i<5;i++)ellipse(c,x+Math.cos(i*TAU/5)*14,y+Math.sin(i*TAU/5)*7,2,3,"#f5d59d")}
 else{for(let i=0;i<4;i++)ellipse(c,x-16+i*11,y+(i%2)*5,15,17,"#83ac79","#668d64",1)}
}
export function drawKitchen(c,engine,recipeId){
 const s=engine.state,p=s.pointer,r=s.recipe;
 scene(c);
 switch(s.kind){
 case "cortar":{
  board(c);shadow(c,320,218,180,13);
  const fruit=recipeId==="sorvete";
  for(let j=0;j<3;j++){const X=210+j*110,Y=172;shadow(c,X,Y+45,49,9);
   if(fruit){c.save();c.translate(X,Y);c.scale(3.2,3.2);topping(c,"morango",0,0,0);c.restore()}
   else if(!drawFoodAsset(c,18,X,Y,103,94)){ellipse(c,X,Y,52,47,gradient(c,X-25,Y-40,X+35,Y+40,"#f19c9a","#b95766"),"#a44b5c",3);ellipse(c,X-10,Y-11,25,19,"#f7b8aa43");cutShape(c,X,Y-37,28,13,"estrela","#709163","#577b5c")}
  }
  for(let i=0;i<5;i++){const x=208+i*60;if(s.tracks.has(i)){line(c,x,143,x,205,"#f4c6b6",5);line(c,x+3,143,x+3,205,"#a85560",2)}
   else{c.save();c.setLineDash([8,8]);line(c,x,93,x,243,"#fff8e2",3);c.restore()}}
  knife(c,s.held?p.x:513,s.held?p.y:205,s.held?.12:-.4);break}
 case "misturar":bowl(c,320,190,gradient(c,0,100,0,300,"#f4d49c","#d6a86c"),1,MIXTURE_ASSET[recipeId]);for(let i=0;i<3;i++){c.beginPath();c.ellipse(320,180,36+i*27,19+i*16,0,s.rotation+i,s.rotation+i+3.5);c.strokeStyle="#fff4db82";c.lineWidth=4;c.stroke()}if(!drawFoodAsset(c,45,320+Math.cos(s.rotation)*75,160+Math.sin(s.rotation)*47,145,150,s.rotation*.17+.42))whisk(c,320+Math.cos(s.rotation)*75,177+Math.sin(s.rotation)*47,s.rotation*.17+.42);break;
 case "ovos":bowl(c,320,203,"#f2dfbd",.91,s.cracked?10:49);if(!s.cracked){drawFoodAsset(c,20,83,235,120,90);egg(c,s.drag==="egg"?p.x:130,s.drag==="egg"?p.y:142,-.15)}else{shell(c,s.drag==="shell"?p.x:286,125,-.4);shell(c,353,122,.4)}break;
 case "peneirar":bowl(c,320,203,"#f6d8ac",.92,s.progress>.7?55:49);if(s.progress>0)ellipse(c,320,201,74*s.progress,30*s.progress,"#f9edd6");sieve(c,s.held?Math.max(145,Math.min(395,p.x)):240,118,s.progress);if(s.held)for(let i=0;i<24;i++){const x=240+(i*19)%130,y=143+(i*29+s.elapsed*.18)%70;ellipse(c,x,y,1.6,1.6,"#fff9e7")}break;
 case "despejar":{
  bowl(c,320,229,"#edd5ac",.94,s.ingredientIdx?MIXTURE_ASSET[recipeId]:49);const targets=engine.targets();for(const t of targets){if(t.i<s.ingredientIdx)continue;if(t.i===s.drag){if(!drawFoodAsset(c,INGREDIENT_ASSET[t.ing],p.x,p.y-38,80*(1-s.pour*.3),70,nearDish(p)?.78:.18))jar(c,p.x,p.y-38,t.ing,nearDish(p)?.78:.18,1-s.pour);
   if(nearDish(p)){for(let i=0;i<9;i++)ellipse(c,p.x+26-i*.9,p.y-9+i*8,3,4,ingredientsColor(t.ing))}
  }else{if(t.i===s.ingredientIdx)rounded(c,t.x-49,t.y-46,98,89,12,"#e9f0c5","#718f72",3);if(!drawFoodAsset(c,INGREDIENT_ASSET[t.ing],t.x,t.y,86,72))jar(c,t.x,t.y,t.ing,0,t.i===s.ingredientIdx?1-s.pour:1);label(c,t.ing,t.x,t.y+51,13,"#674c5a")}}
  break}
 case "amassar":board(c);dough(c,320,174,111+s.progress*27,80-s.progress*10);if(s.held&&!drawFoodAsset(c,92,p.x,p.y,98,98,-.2)){ellipse(c,p.x,p.y,32,21,"#f7d6bd99","#b68f7f",2);for(let i=0;i<4;i++)ellipse(c,p.x-21+i*14,p.y-17,6,12,"#f4c6ab")};break;
 case "abrir":board(c);dough(c,320,172,96+s.progress*126,65+s.progress*32);roller(c,s.held?p.x:320,s.held?p.y:160,s.held?.11:0);break;
 case "moldes":board(c);dough(c,320,170,220,110);for(const [i,pos] of [[0,[195,113]],[1,[320,113]],[2,[445,113]],[3,[195,226]],[4,[320,226]],[5,[445,226]]]){
  const stamp=s.stamps.find(q=>Math.abs(q.x/400*640-pos[0])<1&&Math.abs(q.y/250*340-pos[1])<1);
  cutShape(c,pos[0],pos[1],39,34,stamp?.shape||s.shape,stamp?"#d6a06d":"#fff3d12d",stamp?"#ac754e":"#af8b75");
 }if(s.held){cutShape(c,p.x,p.y,41,36,s.shape,"#efe8e839","#817181")}break;
 case "virar":stove(c);pan(c,280,172,s.flipTime,s.flips);drawFoodAsset(c,58,s.held?p.x:544,s.held?p.y:243,102,110,-.25);if(s.held){line(c,541,173,541,98,"#fff5dd",5);line(c,541,98,524,115,"#fff5dd",5);line(c,541,98,558,115,"#fff5dd",5)}break;
 case "forno":oven(c,s);break;
 case "derreter":chocolate(c,s);break;
 case "rechear":{
  board(c);if(recipeId==="panqueca")ellipse(c,320,185,196,119,"#efd099","#ab784e",3);else if(recipeId==="bolo")ellipse(c,320,185,196,119,"#e2b47e","#ad784c",3);else bread(c,320,185,360,218);c.save();c.beginPath();c.ellipse(320,185,196,119,0,0,TAU);c.clip();
  for(const key of s.cells){const [x,y]=key.split(":").map(Number);rounded(c,125+x*30,66+y*30,32,32,10,recipeId==="sanduiche"?"#bfc79a":"#a97583")}
  c.restore();if(drawFoodAsset(c,5,s.held?p.x:507,s.held?p.y:200,130,130,-.4))break;c.save();c.translate(s.held?p.x:507,s.held?p.y:200);c.rotate(-.6);rounded(c,-7,-87,14,68,6,"#92759a");rounded(c,-15,-20,30,54,9,"#e4d5d0","#877c86",2);c.restore();break}
 case "montar":{
  board(c);bread(c,345,184,284,166);for(let i=0;i<s.ingredientIdx;i++){const y=184-i*10;if(i===3)bread(c,345,y,284,166);else for(let j=0;j<3;j++)plateIngredient(c,["queijo","tomate","folhas"][i],268+j*75,y+(j%2)*28)}
  for(let i=s.ingredientIdx;i<4;i++){const y=95+i*52;if(i===s.ingredientIdx)rounded(c,75,y-25,70,50,9,"#e9f0c5","#718f72",2);if(s.drag===i)plateIngredient(c,["queijo","tomate","folhas","pão"][i],p.x,p.y);else plateIngredient(c,["queijo","tomate","folhas","pão"][i],110,y)}break}
 case "decorar":case "toppings":dishSurface(c,r,recipeId);marks(c,r);if(s.held&&s.kind==="decorar"){c.save();c.translate(p.x,p.y);c.rotate(-.42);c.beginPath();c.moveTo(0,3);c.lineTo(-27,-53);c.quadraticCurveTo(0,-78,27,-53);c.closePath();c.fillStyle=s.color;c.fill();c.strokeStyle="#875f80";c.lineWidth=2;c.stroke();rounded(c,-6,-8,12,18,3,"#ddd0d9","#857284");c.restore()}else if(s.held)topping(c,s.topping,p.x,p.y);break;
 default:break;
 }
}
function nearDish(p){return Math.hypot(p.x-320,p.y-190)<145}
