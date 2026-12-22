// Original kitchen minigames for Só mais uma noite. No external game artwork.
// Logical coordinates are independent of mouse/touch and CSS orientation.
export const W=640,H=340;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const near=(p,x,y,r)=>Math.hypot(p.x-x,p.y-y)<=r;
const area=(p,x,y,w,h)=>p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h;
const tau=Math.PI*2;
const centers=[[195,113],[320,113],[445,113],[195,226],[320,226],[445,226]];
const cutXs=[208,268,328,388,448];
const layers=["queijo","tomate","folhas","pão"];
export const KITCHEN_STEPS={
 cortar:["Cortar","Deslize sobre o alimento, acompanhando cada linha de corte."],
 misturar:["Misturar","Segure e mova a colher em círculos dentro da tigela."],
 ovos:["Quebrar os ovos","Arraste o ovo até a borda da tigela. Depois, puxe uma das cascas para o lado."],
 peneirar:["Peneirar a farinha","Segure a peneira e sacuda de um lado para o outro sobre a tigela."],
 despejar:["Adicionar ingredientes","Arraste cada recipiente até a tigela na ordem indicada. Mantenha-o inclinado para despejar."],
 amassar:["Amassar a massa","Pressione e arraste sobre a massa, trabalhando em direções diferentes."],
 abrir:["Abrir a massa","Segure o rolo e deslize de um lado para o outro sobre a massa."],
 moldes:["Cortar com moldes","Escolha um molde e pressione três espaços da massa."],
 virar:["Virar a panqueca","Segure a frigideira e faça um movimento rápido para cima. Repita para dourar os dois lados."],
 forno:["Assar","Ajuste a temperatura do forno e inicie o preparo. Mantenha o indicador na faixa verde."],
 derreter:["Derreter o chocolate","Ajuste o aquecimento. Mexa o chocolate em círculos enquanto ele vai derretendo."],
 rechear:["Espalhar recheio","Arraste a espátula pelo alimento até espalhar o recheio pela superfície."],
 montar:["Montar sanduíche","Arraste o ingrediente indicado para o pão, um de cada vez."],
 decorar:["Confeitar","Escolha a cor da cobertura e arraste o saco de confeitar sobre o doce. Desenhe o que quiser."],
 toppings:["Adicionar frutas e confeitos","Escolha um enfeite, toque ou arraste para a sobremesa. Posicione quantos quiser."]
};
export const KITCHEN_COLORS=["#d875a5","#a578c5","#fff3d2","#91b58a","#72518e","#bc4d60","#e6b652","#89cacc"];
export const TOPPINGS=[["morango","Morango"],["mirtilo","Mirtilo"],["estrela","Estrelinha"],["chocolate","Chocolate"],["confeito","Confeitos"]];
export const SHAPES=[["redondo","Redondo"],["coração","Coração"],["estrela","Estrela"],["lua","Lua"]];
export function createKitchenStep(kind,recipe){
 if(!KITCHEN_STEPS[kind])throw Error("Etapa desconhecida: "+kind);
 const state={kind,recipe,progress:0,done:false,errors:0,elapsed:0,phase:0,held:false,start:null,last:null,pointer:{x:320,y:160},rotation:0,tracks:new Set(),stamps:[],shape:recipe.shape||"redondo",color:KITCHEN_COLORS[0],topping:"morango",ingredients:recipe.ingredients?.slice()||[],ingredientIdx:0,drag:null,pour:0,temp:kind==="derreter"?30:150,baking:false,heat:0,melt:0,flipTime:0,flips:0,holdTime:0,lastDirection:0,stroke:0,cells:new Set(),cracked:false,feedback:""};
 function complete(){state.progress=1;state.done=true;state.feedback="Pronto!";}
 function inc(n){if(state.done&&kind!=="decorar"&&kind!=="toppings")return;state.progress=clamp(state.progress+n);if(state.progress>=.999)complete()}
 function feedback(txt){state.feedback=txt}
 function currentTargets(){
   return state.ingredients.map((ing,i)=>({ing,i,x:state.ingredients.length===1?145:86+i*(468/Math.max(1,state.ingredients.length-1)),y:74}));
 }
 function recordMark(p){if(!insideDish(p))return;const m=recipe.marks??=[];if(m.length>=2500)return;const prev=m.at(-1);if(prev&&prev.c===state.color&&Math.hypot(prev.x-p.x/640*400,prev.y-p.y/340*250)<1.7)return;m.push({x:p.x/640*400,y:p.y/340*250,c:state.color});}
 function addTopping(p){if(!insideDish(p))return;const ts=recipe.toppings??=[];if(ts.length>=100)return;ts.push({x:p.x/640*400,y:p.y/340*250,type:state.topping,angle:(ts.length%5-2)*.16})}
 function removeTopping(){recipe.toppings?.pop()}
 function insideDish(p){
  if((kind==="decorar"||kind==="toppings")&&recipe.id==="biscoito"&&recipe.cookies?.length)return recipe.cookies.some((_,i)=>((p.x-(175+i*145))/65)**2+((p.y-185)/70)**2<=1);
  return ((p.x-320)/196)**2+((p.y-185)/119)**2<=1
 }
 function cell(p){
  if(!insideDish(p))return;
  const key=Math.floor((p.x-125)/30)+":"+Math.floor((p.y-66)/30);state.cells.add(key);recipe.filling=Array.from(state.cells);
 }
 function circular(a,b){const ax=a.x-320,ay=a.y-176,bx=b.x-320,by=b.y-176;if(Math.hypot(ax,ay)<32||Math.hypot(bx,by)<32||Math.hypot(bx,by)>178)return 0;
  let delta=Math.atan2(by,bx)-Math.atan2(ay,ax);if(delta>Math.PI)delta-=tau;if(delta<-Math.PI)delta+=tau;
  return Math.abs(delta)<1.4?delta:0;
 }
 function begin(p){
  if(state.done&&!["decorar","toppings"].includes(kind))return;
  state.held=true;state.start=p;state.last=p;state.pointer=p;state.stroke=0;state.lastDirection=0;
  if(kind==="despejar"){
   const t=currentTargets().find(x=>near(p,x.x,x.y,43));if(t?.i===state.ingredientIdx)state.drag=t.i;else if(t&&t.i>=state.ingredientIdx){state.errors++;feedback("Esse vem depois! Veja o próximo ingrediente.")}
  }else if(kind==="ovos"){
   if(!state.cracked&&near(p,130,142,60))state.drag="egg";
   else if(state.cracked&&near(p,320,132,90))state.drag="shell";
  }else if(kind==="montar"){
   if(near(p,110,95+state.ingredientIdx*52,55))state.drag=state.ingredientIdx;
   else if(p.x<190&&p.y>48&&p.y<298)feedback("Escolha o ingrediente destacado.");
  }else if(kind==="moldes"){
   const pos=centers.findIndex(c=>near(p,c[0],c[1],52));if(pos>=0&&!state.tracks.has(pos)&&state.stamps.length<3){state.tracks.add(pos);state.stamps.push({x:centers[pos][0]/640*400,y:centers[pos][1]/340*250,shape:state.shape});recipe.shape=state.shape;recipe.cookies=state.stamps.slice();inc(1/3)}
  }else if(kind==="decorar"){recordMark(p);state.done=true;state.progress=1}
  else if(kind==="toppings"){state.done=true;state.progress=1}
  else if(kind==="rechear")cell(p);
 }
 function move(p){
  const a=state.last||p;state.pointer=p;
  if(!state.held){state.last=p;return}
  const dx=p.x-a.x,dy=p.y-a.y,dist=distance(a,p);state.stroke+=dist;
  if(kind==="cortar"){
   for(const [i,x] of cutXs.entries())if(!state.tracks.has(i)&&Math.abs(p.y-172)<100){
    // Cut vertically along a marked division, or swipe across the food.
    const across=(a.x<x&&p.x>=x||a.x>x&&p.x<=x)&&Math.abs(dy)<Math.abs(dx)*1.8;
    const vertical=Math.abs(p.x-x)<24&&Math.abs(a.x-x)<35&&Math.abs(p.y-state.start.y)>68;
    if(across||vertical){state.tracks.add(i);inc(.2)}
   }
  }else if(kind==="misturar"||kind==="derreter"){
   const d=circular(a,p);state.rotation+=d;
   if(kind==="misturar")inc(Math.abs(d)/(tau*2.2));
   else if(state.temp>=38&&state.temp<=75){state.melt=clamp(state.melt+Math.abs(d)/(tau*3));state.progress=Math.max(state.progress,state.melt);if(state.melt>=.999)complete()}
  }else if(kind==="ovos"){
   if(state.drag==="egg"&&near(p,320,117,91)){state.cracked=true;state.drag=null;state.progress=.5;state.held=false;feedback("Agora, abra as cascas para os lados.")}
   else if(state.drag==="shell"&&Math.abs(p.x-state.start.x)>95){state.drag=null;state.held=false;complete()}
  }else if(kind==="peneirar"){
   if(area(p,115,60,410,180)&&Math.abs(dx)>Math.abs(dy)*.7){const sign=Math.sign(dx);if(state.lastDirection&&sign!==state.lastDirection&&state.stroke>30)state.stroke=0;state.lastDirection=sign;inc(Math.abs(dx)/750);}
  }else if(kind==="amassar"){
   if(insideDish(p)&&dist>1)inc(dist/680);
  }else if(kind==="abrir"){
   if(area(p,115,74,410,210)&&Math.abs(dx)>Math.abs(dy)){inc(Math.abs(dx)/830);state.rotation+=dx/35}
  }else if(kind==="virar"){
   if(state.drag!=="flipped"&&state.start.y-p.y>65&&state.stroke>70){state.flipTime=480;state.flips++;state.drag="flipped";state.progress=state.flips/2;feedback(state.flips===1?"Outro lado!":"Dourou dos dois lados.");if(state.flips>=2)complete()}
  }else if(kind==="rechear"){
   if(dist>0){const n=Math.min(30,Math.max(1,Math.ceil(dist/12)));for(let i=1;i<=n;i++)cell({x:a.x+dx*i/n,y:a.y+dy*i/n})}
   state.progress=clamp(state.cells.size/68);if(state.cells.size>=68)complete()
  }else if(kind==="decorar"){
   const n=Math.min(40,Math.max(1,Math.ceil(dist/4)));for(let i=1;i<=n;i++)recordMark({x:a.x+dx*i/n,y:a.y+dy*i/n});
  }
  state.last=p;
 }
 function end(p,cancel=false){
  if(cancel){state.held=false;state.drag=null;state.start=null;return}
  if(kind==="montar"&&state.drag===state.ingredientIdx&&near(p,345,179,137)){
   state.ingredientIdx++;recipe.layers=layers.slice(0,state.ingredientIdx);state.progress=state.ingredientIdx/layers.length;
   if(state.ingredientIdx===layers.length)complete();
  }else if(kind==="amassar"&&state.start&&insideDish(p)&&state.stroke<30)inc(.08);
  else if(kind==="toppings")addTopping(p);
  else if(kind==="despejar"&&state.drag!==null&&state.pour<1){feedback("Segure o recipiente sobre a tigela até esvaziar.")}
  state.held=false;state.drag=null;state.start=null;state.last=p;
 }
 function tick(dt){
  state.elapsed+=dt;state.flipTime=Math.max(0,state.flipTime-dt);
  if(kind==="despejar"&&state.held&&state.drag===state.ingredientIdx&&near(state.pointer,320,190,145)){
   state.pour=clamp(state.pour+dt/1100);state.progress=(state.ingredientIdx+state.pour)/Math.max(1,state.ingredients.length);
   if(state.pour>=1){state.ingredientIdx++;state.pour=0;state.drag=null;state.held=false;feedback("Ingrediente adicionado!");if(state.ingredientIdx>=state.ingredients.length)complete()}
  }
  if(kind==="forno"&&state.baking&&!state.done){
   const good=state.temp>=165&&state.temp<=190;state.heat=clamp(state.heat+dt/(good?4000:10000));
   state.progress=state.heat;if(!good){state.errors=Math.max(state.errors,1);feedback("A temperatura saiu da faixa; o preparo continua. Ajuste o controle.")}
   else feedback("Assando...");
   if(state.heat>=1)complete();
  }
  if(kind==="derreter"&&state.temp>75&&state.held){state.errors=Math.max(state.errors,1);feedback("Está quente demais! Diminua o aquecimento.")}
 }
 function setTemperature(v){state.temp=Number(v);if(kind==="derreter"&&state.temp>=38&&state.temp<=75)feedback("Agora mexa o chocolate.");else if(kind==="forno"&&state.baking)feedback("Ajustando o forno.")}
 function startOven(){state.baking=true;feedback("Assando...")}
 return {state,begin,move,end,tick,setTemperature,startOven,targets:currentTargets,setShape:x=>state.shape=x,setColor:x=>state.color=x,setTopping:x=>state.topping=x,undoTopping:removeTopping,clearDecor:()=>{recipe.marks=[]},allowFinish:()=>["decorar","toppings"].includes(kind)||state.done};
}
