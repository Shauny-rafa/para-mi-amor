export const initialState = () => ({map:"mimi_bedroom",x:160,y:108,facing:"down",moving:false,dialogue:null,flags:{},inventory:{common:[],special:[],gifts:[],missions:[]},objective:"Explore seu quarto.",chapter:"PRÓLOGO — A CARTA",minute:16*60,day:1,activeSlot:0});
const KEY="para-mi-amor-save-v1";
function read(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch{return {}}}
function write(all){try{localStorage.setItem(KEY,JSON.stringify(all));return true}catch{return false}}
function valid(slot){return Number.isInteger(slot)&&slot>=0&&slot<3}
export function saveGame(state,slot=state.activeSlot){if(!valid(slot))return false;const all=read();all[slot]={...state,activeSlot:slot,savedAt:Date.now()};return write(all)}
export function loadGame(slot=0){if(!valid(slot))return null;const s=read()[slot];return s&&typeof s.x==="number"&&typeof s.y==="number"?{...initialState(),...s,activeSlot:slot,moving:false}:null}
export function hasSave(slot=0){return !!loadGame(slot)}
export function autosave(state){const slot=state.activeSlot;if(!valid(slot))return false;const all=read();all.auto={...state,savedAt:Date.now()};return write(all)}
export function loadAutosave(slot=0){const s=read().auto;return s?.activeSlot===slot?{...initialState(),...s,moving:false}:null}
