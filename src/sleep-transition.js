// Transição de sono. O avanço do relógio acontece exatamente uma vez, com a tela escura.
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export const SLEEP_DURATION=3400;
export function sleepVisual(elapsed,reduced=false){
 const t=Math.max(0,elapsed);
 const fadeIn=ease(t/900),fadeOut=1-ease((t-2450)/950);
 return {dark:fadeIn*fadeOut,stars:reduced?0:ease((t-500)/400)*(1-ease((t-1640)/360)),morning:ease((t-1920)/280)*(1-ease((t-2800)/600)),done:t>=SLEEP_DURATION}
}
export function createSleepTransition(root,{advance,finish,reducedMotion=()=>false}){
 const overlay=root.getElementById("sleep-transition"),night=root.getElementById("sleep-night"),morning=root.getElementById("sleep-morning"),day=root.getElementById("sleep-day");
 let active=false,elapsed=0,advanced=false,result=null;
 function render(){
  const v=sleepVisual(elapsed,reducedMotion());
  overlay.style.backgroundColor="rgba(12, 9, 25, "+(v.dark*.99)+")";
  night.style.opacity=String(v.stars);morning.style.opacity=String(result?.ok?v.morning:0);
  if(result?.ok)day.textContent="Dia "+result.day+" · 07:00";
  return v
 }
 function start(){
  if(active)return false;
  active=true;elapsed=0;advanced=false;result=null;
  day.textContent="";overlay.hidden=false;overlay.setAttribute("aria-busy","true");render();return true
 }
 function tick(dt){
  if(!active)return;
  elapsed+=Math.max(0,Math.min(100,Number.isFinite(dt)?dt:0));
  if(!advanced&&elapsed>=1850){advanced=true;try{result=advance()||{ok:false}}catch{result={ok:false}}}
  const v=render();
  if(v.done){active=false;overlay.hidden=true;overlay.setAttribute("aria-busy","false");finish(result||{ok:false})}
 }
 return {start,tick,get active(){return active}}
}
