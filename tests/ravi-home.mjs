import assert from "node:assert/strict";
// These modules load image URLs at import time; collision/actor tests don't render them.
globalThis.Image=class {};
const {blocked,mapName}=await import("../src/world.js?v=41");
const {routine,RAVI_HOME}=await import("../src/postgame.js?v=8");
const {syncRavi,resetRavi,raviActor,setRaviMode,updateRavi}=await import("../src/ravi.js?v=15");
assert.equal(mapName(RAVI_HOME.map),"Distrito das Hortênsias");
assert.equal(blocked(RAVI_HOME.x,RAVI_HOME.y,5,RAVI_HOME.map),false);
const s={map:RAVI_HOME.map,x:250,y:615,minute:0,flags:{postgame_active:true,ravi_companion_unlocked:true},raviMode:"dismiss"};
for(const minute of [0,420,720,1140,1439]){s.minute=minute;assert.deepEqual(routine(s,blocked),RAVI_HOME)}
s.raviDismiss=routine(s,blocked);
resetRavi();syncRavi(s,blocked,[]);assert.deepEqual({map:raviActor(s).map,x:raviActor(s).x,y:raviActor(s).y},RAVI_HOME);
s.map="mimi_home_main";updateRavi(16,s,blocked,[]);assert.equal(raviActor(s),null);
s.map=RAVI_HOME.map;s.x=RAVI_HOME.x;s.y=RAVI_HOME.y;syncRavi(s,blocked,[]);
let n=raviActor(s);assert.ok(n);assert.ok(Math.hypot(n.x-RAVI_HOME.x,n.y-RAVI_HOME.y)>13);assert.ok(Math.hypot(n.x-RAVI_HOME.x,n.y-RAVI_HOME.y)<35);assert.equal(blocked(n.x,n.y,5,s.map),false);
s.x=265;s.y=621;updateRavi(16,s,blocked,[]);assert.equal(raviActor(s).x,RAVI_HOME.x);assert.equal(raviActor(s).y,RAVI_HOME.y);
setRaviMode(s,"follow");s.map="mimi_home_main";s.x=256;s.y=242;syncRavi(s,blocked,[]);assert.ok(raviActor(s));assert.equal(raviActor(s).map,s.map);
setRaviMode(s,"dismiss");s.raviDismiss=routine(s,blocked);resetRavi();syncRavi(s,blocked,[]);assert.equal(raviActor(s),null);
s.map=RAVI_HOME.map;s.x=250;s.y=615;syncRavi(s,blocked,[]);assert.equal(raviActor(s).x,RAVI_HOME.x);
console.log("PASS ponto fixo, horários, colisão real, entrada/saída de mapa, retorno ao ponto e companhia.");
