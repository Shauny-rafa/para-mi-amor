import assert from "node:assert/strict";
import {createKitchenStep,KITCHEN_STEPS} from "../src/cooking-gestures.js";
import {RECIPES} from "../src/postgame-data.js";
const P=(x,y)=>({x,y});
const stroke=(e,a,b,n=20)=>{e.begin(a);for(let i=1;i<=n;i++)e.move(P(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n));e.end(b)};
const round=(e,n)=>{e.begin(P(400,176));for(let i=1;i<=n*40;i++){const a=i*Math.PI*2/40;e.move(P(320+Math.cos(a)*80,176+Math.sin(a)*70));}e.end(P(400,176))};
const stepsUsed=new Set(RECIPES.flatMap(r=>r[3]));assert.deepEqual([...stepsUsed].sort(),Object.keys(KITCHEN_STEPS).sort());
const tested=[];
for(const [i,kind] of Object.keys(KITCHEN_STEPS).entries()){
 const r={id:"bolo",shape:"redondo",marks:[],toppings:[],ingredients:["farinha","leite","açúcar"],mistakes:0};const e=createKitchenStep(kind,r);
 const initial=e.state.progress;
 if(kind==="cortar"){stroke(e,P(165,172),P(475,172))}
 if(kind==="misturar"){round(e,3)}
 if(kind==="ovos"){stroke(e,P(130,142),P(320,117));assert.equal(e.state.progress,.5);stroke(e,P(320,132),P(440,132))}
 if(kind==="peneirar"){for(let i=0;i<5;i++)stroke(e,P(155,112),P(390,112))}
 if(kind==="despejar"){const t=e.targets();e.begin(P(t[1].x,t[1].y));assert.equal(e.state.errors,1);e.end(P(t[1].x,t[1].y));for(const v of t){e.begin(P(v.x,v.y));e.move(P(320,190));for(let t=0;t<13;t++)e.tick(100);e.end(P(320,190))}}
 if(kind==="amassar"){for(let i=0;i<4;i++)stroke(e,P(185,170),P(450,170))}
 if(kind==="abrir"){for(let i=0;i<4;i++)stroke(e,P(165,170),P(470,170))}
 if(kind==="moldes"){for(const [x,y,s] of [[195,113,"coração"],[320,113,"estrela"],[445,113,"lua"]]){e.setShape(s);e.begin(P(x,y));e.end(P(x,y))}assert.deepEqual(r.cookies.map(c=>c.shape),["coração","estrela","lua"])}
 if(kind==="virar"){for(let i=0;i<2;i++)stroke(e,P(530,205),P(530,80));assert.equal(e.state.flips,2)}
 if(kind==="forno"){e.setTemperature(220);e.startOven();e.tick(100);assert.equal(e.state.errors,1);e.setTemperature(180);for(let i=0;i<41;i++)e.tick(100)}
 if(kind==="derreter"){round(e,1);assert.equal(e.state.progress,0);e.setTemperature(50);round(e,4)}
 if(kind==="rechear"){for(let y=80;y<290;y+=20)stroke(e,P(105,y),P(535,y));console.log("spread cells",e.state.cells.size)}
 if(kind==="montar"){for(let i=0;i<4;i++)stroke(e,P(110,95+i*52),P(345,179));assert.equal(r.layers.length,4)}
 if(kind==="decorar"){e.setColor("#ab77aa");stroke(e,P(220,155),P(400,210));assert.ok(r.marks.length>8)}
 if(kind==="toppings"){e.setTopping("morango");e.begin(P(300,180));e.end(P(300,180));e.setTopping("estrela");e.begin(P(355,205));e.end(P(355,205));assert.equal(r.toppings.length,2);e.undoTopping();assert.equal(r.toppings.length,1)}
 assert.ok(e.allowFinish(),kind+" incomplete: "+e.state.progress+" "+e.state.feedback);
 if(!["decorar","toppings"].includes(kind))assert.ok(e.state.progress>initial,kind);
 tested.push(kind);

}
console.log("PASS",tested.length,"mecânicas; fluxos de todas as 10 receitas cobertos.");
