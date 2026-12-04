// Música de fundo única, compartilhada entre mapas, diálogos e partidas.
export function createMusicController(audio,root=document,storage=localStorage){
 const KEY="pma-music-settings";
 let volume=35,muted=false,started=false,pending=false,blocked=false,failed=false;
 try{const s=JSON.parse(storage.getItem(KEY)||"null");if(s){if(Number.isFinite(s.volume))volume=Math.max(0,Math.min(100,Math.round(s.volume)));muted=s.muted===true}}catch{}
 const sliders=[...root.querySelectorAll("[data-music-volume]")],buttons=[...root.querySelectorAll("[data-music-mute]")],outputs=[...root.querySelectorAll("[data-music-value]")],statuses=[...root.querySelectorAll("[data-music-status]")];
 const wanted=()=>started&&!muted&&volume>0&&!root.hidden;
 function paint(){
  for(const el of sliders)el.value=String(volume);
  for(const el of outputs)el.textContent=volume+"%";
  for(const el of buttons){el.textContent=muted?"Ativar música":"Silenciar música";el.setAttribute("aria-pressed",String(muted))}
  for(const el of statuses)el.textContent=failed?"Não foi possível carregar a música.":blocked&&wanted()?"Toque na tela para iniciar a música.":"";
 }
 function sync(){
  audio.volume=volume/100;audio.muted=muted;
  if(!wanted()){audio.pause();paint();return}
  if(!audio.paused||pending||failed){paint();return}
  pending=true;
  try{Promise.resolve(audio.play()).then(()=>{pending=false;blocked=false;if(!wanted())audio.pause();paint()},()=>{pending=false;blocked=wanted();paint()})}
  catch{pending=false;blocked=wanted();paint()}
  paint();
 }
 function save(){try{storage.setItem(KEY,JSON.stringify({volume,muted}))}catch{}sync()}
 for(const el of sliders)el.addEventListener("input",()=>{const v=Number(el.value);if(Number.isFinite(v))volume=Math.max(0,Math.min(100,Math.round(v)));save()});
 for(const el of buttons)el.addEventListener("click",()=>{muted=!muted;save()});
 audio.loop=true;audio.preload="none";audio.addEventListener("error",()=>{failed=true;blocked=false;paint()});
 root.addEventListener("visibilitychange",sync);
 const retry=()=>{if(blocked&&wanted())sync()};
 root.addEventListener("pointerdown",retry,true);root.addEventListener("keydown",retry,true);root.addEventListener("click",retry,true);
 sync();
 return {start(){started=true;sync()},stop(){started=false;sync()}};
}
