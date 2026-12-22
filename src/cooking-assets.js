import {FOOD_ASSETS} from "./cooking-asset-catalog.js?v=1";
export {FOOD_ASSETS};
export const ASSET_GROUP_NAMES={utensilio:"Utensílios e louça",ingrediente:"Ingredientes e preparações",prato:"Pratos prontos"};
const lookup=new Map(FOOD_ASSETS.map(a=>[a.id,a]));
const sheets=new Map();
export function assetURL(category){return new URL("../assets/postgame/food/"+category+".webp?v=1",import.meta.url).href}
export function loadKitchenAssets(){
 if(typeof Image==="undefined")return Promise.resolve([]);
 for(const cat of Object.keys(ASSET_GROUP_NAMES)){
  if(sheets.has(cat))continue;
  const img=new Image();
  const entry={img,ready:false};
  entry.promise=new Promise(resolve=>{img.onload=()=>{entry.ready=true;resolve(true)};img.onerror=()=>resolve(false)});
  sheets.set(cat,entry);img.src=assetURL(cat);
 }
 return Promise.all([...sheets.values()].map(v=>v.promise))
}
export function drawFoodAsset(ctx,id,x,y,w,h,angle=0,stretch=false){
 const a=lookup.get(id);if(!a)return false;
 const entry=sheets.get(a.category);if(!entry?.ready){loadKitchenAssets();return false}
 const scale=Math.min(w/a.w,h/a.h),dw=stretch?w:a.w*scale,dh=stretch?h:a.h*scale;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
 ctx.drawImage(entry.img,a.x,a.y,a.w,a.h,-dw/2,-dh/2,dw,dh);ctx.restore();return true
}
// Illustrations are references for the recipe book, not extra unlocks or exact recipes.
export const RECIPE_ASSET={biscoito:75,bolo:21,cupcake:69,brownie:12,chocolate:59,cha:50,panqueca:41,sanduiche:80,brigadeiro:89,pao:34,sorvete:52};
export const INGREDIENT_ASSET={"farinha":55,"açúcar":22,"manteiga":14,"ovos":10,"leite":73,"chocolate":3,"água":27,"folhas":85,"mel":24,"queijo":34,"tomate":18,"leite condensado":82,"fermento":61,"creme":33};
export const MIXTURE_ASSET={biscoito:75,bolo:69,cupcake:69,brownie:12,chocolate:59,cha:54,panqueca:24,brigadeiro:59,pao:75,sorvete:82};
// Supplied sprites used by the raster kitchen. Other original images remain catalogued.
export const KITCHEN_ASSET_IDS=new Set([...Object.entries(INGREDIENT_ASSET).filter(([k])=>!["leite","queijo","tomate","folhas"].includes(k)).map(([,v])=>v),...Object.values(MIXTURE_ASSET),2,10,17,18,20,40,45,49,56,58,59,67,68,74,88,92]);
