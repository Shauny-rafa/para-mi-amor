export const CHAPTER_TITLES=Object.freeze(["Prólogo — A Carta","Capítulo I — Um Encontro","Capítulo II — As Memórias","Capítulo III — Se Fosse Amanhã","Capítulo IV — Quanto Tempo Ainda Temos","Capítulo V — para mi amor"]);
function chapterTitle(old){
 const prefix=String(old||"").split("—")[0].trim().toUpperCase();
 const i=["PRÓLOGO","CAPÍTULO I","CAPÍTULO II","CAPÍTULO III","CAPÍTULO IV","CAPÍTULO V"].indexOf(prefix);
 return i>=0?CHAPTER_TITLES[i]:(old||CHAPTER_TITLES[0]);
}
export const initialState = () => ({map:"mimi_bedroom",x:160,y:108,facing:"down",moving:false,dialogue:null,flags:{},inventory:{common:[],special:[],gifts:[],missions:[]},objective:"Explore seu quarto.",chapter:CHAPTER_TITLES[0],minute:16*60,day:1,activeSlot:0});
const KEY="para-mi-amor-save-v1";
function read(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch{return {}}}
function write(all){try{localStorage.setItem(KEY,JSON.stringify(all));return true}catch{return false}}
function valid(slot){return Number.isInteger(slot)&&slot>=0&&slot<3}
export function saveGame(state,slot=state.activeSlot){if(!valid(slot))return false;const all=read();all[slot]={...state,activeSlot:slot,savedAt:Date.now()};all.globalGallery=[...new Set([...(all.globalGallery||[]),...(state.gallery||[])])];return write(all)}
export function loadGame(slot=0){if(!valid(slot))return null;const s=read()[slot];return s&&typeof s.x==="number"&&typeof s.y==="number"?{...initialState(),...s,chapter:chapterTitle(s.chapter),activeSlot:slot,moving:false}:null}
export function hasSave(slot=0){return !!loadGame(slot)}
export function autosave(state){const slot=state.activeSlot;if(!valid(slot))return false;const all=read();all.auto={...state,savedAt:Date.now()};return write(all)}
export function loadAutosave(slot=0){const s=read().auto;return s?.activeSlot===slot?{...initialState(),...s,chapter:chapterTitle(s.chapter),moving:false}:null}

export function getGlobalGallery(){const all=read();return [...new Set([...(all.globalGallery||[]),...([0,1,2].flatMap(i=>all[i]?.gallery||[]))])]}
export function saveFinalCheckpoint(state){if(!valid(state.activeSlot)||!state.flags?.puzzle_correspondence_read_complete||state.flags?.final_choice)return false;const all=read();all.finalCheckpoints??={};all.finalCheckpoints[state.activeSlot]={...state,savedAt:Date.now()};return write(all)}
export function loadFinalCheckpoint(slot){if(!valid(slot))return null;const s=read().finalCheckpoints?.[slot];return s&&s.flags?.puzzle_correspondence_read_complete&&!s.flags?.final_choice?{...initialState(),...s,activeSlot:slot,moving:false}:null}
