export const initialState = () => ({map:"mimi_bedroom",x:160,y:108,facing:"down",moving:false,dialogue:null,flags:{},inventory:{common:[],special:[],gifts:[],missions:[]},objective:"Explore seu quarto.",chapter:"PRÓLOGO — A CARTA",minute:16*60,day:1,activeSlot:0});
const KEY="para-mi-amor-save-v1";
export function saveGame(state,slot=state.activeSlot){const all=JSON.parse(localStorage.getItem(KEY)||"{}");all[slot]={...state,savedAt:Date.now()};localStorage.setItem(KEY,JSON.stringify(all));return true}
export function loadGame(slot=0){const all=JSON.parse(localStorage.getItem(KEY)||"{}");return all[slot]||null}
export function hasSave(slot=0){return !!loadGame(slot)}
