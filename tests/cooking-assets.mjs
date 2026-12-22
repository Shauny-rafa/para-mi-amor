import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {FOOD_ASSETS,RECIPE_ASSET,KITCHEN_ASSET_IDS,ASSET_GROUP_NAMES} from "../src/cooking-assets.js";
import {RECIPES} from "../src/postgame-data.js";
assert.equal(FOOD_ASSETS.length,93);
assert.equal(new Set(FOOD_ASSETS.map(a=>a.original)).size,93);
assert.equal(new Set(FOOD_ASSETS.map(a=>a.id)).size,93);
assert.deepEqual(FOOD_ASSETS.map(a=>a.id),Array.from({length:93},(_,i)=>i+1));
for(const a of FOOD_ASSETS){assert.ok(a.label&&ASSET_GROUP_NAMES[a.category]);assert.ok(a.w>0&&a.h>0&&a.x>=0&&a.y>=0)}
for(const k of KITCHEN_ASSET_IDS)assert.ok(FOOD_ASSETS.some(a=>a.id===k));
for(const [id] of RECIPES)assert.ok(FOOD_ASSETS.some(a=>a.id===RECIPE_ASSET[id]));
for(const category of Object.keys(ASSET_GROUP_NAMES)){const b=readFileSync(new URL("../assets/postgame/food/"+category+".webp",import.meta.url));assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WEBP")}
console.log("PASS 93 identificações, 3 atlas, 11 ilustrações de receitas.");
