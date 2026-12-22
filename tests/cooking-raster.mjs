import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {RASTER_SPRITES} from "../src/cooking-raster-catalog.js";
import {SUPPLEMENT_RECIPE,COOKIE_SPRITE,TOPPING_SPRITE} from "../src/cooking-raster.js";
import {RECIPES} from "../src/postgame-data.js";
import {SHAPES,TOPPINGS} from "../src/cooking-gestures.js";
assert.equal(Object.keys(RASTER_SPRITES).length,52);
const groups={food:20,tools:16,stages:16};
for(const [group,count] of Object.entries(groups)){
 const sprites=Object.values(RASTER_SPRITES).filter(v=>v.group===group);assert.equal(sprites.length,count);
 for(const s of sprites){assert.ok(s.w>0&&s.h>0&&s.x>=0&&s.y>=0);assert.ok(s.x+s.w<=1104&&s.y+s.h<=Math.ceil(count/4)*276)}
 const bytes=readFileSync(new URL("../assets/postgame/food/original-"+group+".webp",import.meta.url));assert.equal(bytes.toString("ascii",0,4),"RIFF");assert.equal(bytes.toString("ascii",8,12),"WEBP");
}
for(const [id] of RECIPES)assert.ok(RASTER_SPRITES[SUPPLEMENT_RECIPE[id]]);
for(const [id] of SHAPES)assert.ok(RASTER_SPRITES[COOKIE_SPRITE[id]]);
for(const [id] of TOPPINGS)assert.ok(RASTER_SPRITES[TOPPING_SPRITE[id]]);
console.log("PASS 52 sprites raster, 11 pratos, 4 moldes e 5 toppings.");
