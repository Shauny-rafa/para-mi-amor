// Original complementary raster artwork + supplied PNG atlas. No vector food or tool fallback.
import {drawFoodAsset as supplied,loadKitchenAssets as loadSupplied} from "./cooking-assets.js?v=3";
import {RASTER_SPRITES} from "./cooking-raster-catalog.js?v=1";
const atlas=new Map(),brushes=new Map();
const categories=["food","tools","stages"];
let readyPromise=null,allReady=false;
export const kitchenAssetsReady=()=>allReady;
export const SUPPLEMENT_RECIPE={biscoito:"cookie_round",bolo:"cake",cupcake:"cupcake",brownie:"brownie",chocolate:"hot_chocolate",cha:"tea",panqueca:"pancakes",sanduiche:"sandwich",brigadeiro:"brigadeiros",pao:"bread",sorvete:"icecream"};
export const COOKIE_SPRITE={redondo:"cookie_round","coração":"cookie_heart",estrela:"cookie_star",lua:"cookie_moon"};
export const TOPPING_SPRITE={morango:"strawberry",mirtilo:"blueberry",estrela:"sugar_star",chocolate:"chocolate_piece",confeito:"sprinkles"};
export function loadKitchenAssets(){
 if(typeof Image==="undefined")return Promise.resolve([]);
 if(readyPromise)return readyPromise;
 for(const group of categories){
  if(atlas.has(group))continue;
  const img=new Image(),entry={img,ready:false};
  entry.promise=new Promise(resolve=>{img.onload=()=>{entry.ready=true;resolve(true)};img.onerror=()=>resolve(false)});
  atlas.set(group,entry);img.src=new URL("../assets/postgame/food/original-"+group+".webp?v=1",import.meta.url).href;
 }
 return readyPromise=Promise.all([loadSupplied(),...Array.from(atlas.values(),e=>e.promise)]).then(([existing,...added])=>{const results=[...existing,...added];allReady=results.every(Boolean);return results});
}
export function sprite(c,id,x,y,w,h,angle=0,stretch=false){
 if(typeof id==="number")return supplied(c,id,x,y,w,h,angle,stretch);
 const a=RASTER_SPRITES[id],entry=a&&atlas.get(a.group);
 if(!a)return false;
 if(!entry?.ready){loadKitchenAssets();return false}
 const ratio=Math.min(w/a.w,h/a.h),dw=stretch?w:a.w*ratio,dh=stretch?h:a.h*ratio;
 c.save();c.translate(x,y);c.rotate(angle);c.imageSmoothingEnabled=true;c.imageSmoothingQuality="high";
 c.drawImage(entry.img,a.x,a.y,a.w,a.h,-dw/2,-dh/2,dw,dh);c.restore();return true;
}
export function makeLayer(w,h){
 if(typeof document!=="undefined"){const c=document.createElement("canvas");c.width=w;c.height=h;return c}
 if(typeof OffscreenCanvas!=="undefined")return new OffscreenCanvas(w,h);
 return null
}
// The brush is a raster frosting dollop. Its color is changed while preserving source shading.
export function frosting(c,color,x,y,size=12,angle=0){
 let b=brushes.get(color);
 if(!b){
  b=makeLayer(64,64);if(!b)return false;
  const ctx=b.getContext("2d");
  if(!sprite(ctx,"icing_drop",32,32,62,62))return false;
  const mask=makeLayer(64,64),mc=mask.getContext("2d");mc.drawImage(b,0,0);
  ctx.globalCompositeOperation="multiply";ctx.fillStyle=color;ctx.fillRect(0,0,64,64);
  ctx.globalCompositeOperation="destination-in";ctx.drawImage(mask,0,0);
  ctx.globalCompositeOperation="source-over";brushes.set(color,b);
 }
 c.save();c.translate(x,y);c.rotate(angle);c.drawImage(b,-size/2,-size/2,size,size);c.restore();return true;
}
