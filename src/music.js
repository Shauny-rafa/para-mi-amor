// Trilha principal e trilhas de ilustrações, com transições e retorno à posição anterior.
export function createMusicController(audio,root=document,storage=localStorage,sceneUrls={}){
 const KEY="pma-music-settings";
 let volume=35,muted=false,started=false,scene=null,fadeTimer=null,target=null;
 try{const s=JSON.parse(storage.getItem(KEY)||"null");if(s){if(Number.isFinite(s.volume))volume=Math.max(0,Math.min(100,Math.round(s.volume)));muted=s.muted===true}}catch{}
 const sliders=[...root.querySelectorAll("[data-music-volume]")],buttons=[...root.querySelectorAll("[data-music-mute]")],outputs=[...root.querySelectorAll("[data-music-value]")],statuses=[...root.querySelectorAll("[data-music-status]")];
 const tracks=new Map();
 const wanted=()=>started&&!muted&&volume>0&&!root.hidden;
 function apply(t){try{t.audio.volume=Math.max(0,Math.min(1,volume/100*t.gain));t.audio.muted=muted}catch{}}
 function paint(){
  for(const el of sliders)el.value=String(volume);
  for(const el of outputs)el.textContent=volume+"%";
  for(const el of buttons){el.textContent=muted?"Ativar música":"Silenciar música";el.setAttribute("aria-pressed",String(muted))}
  for(const el of statuses)el.textContent=main.failed?"Não foi possível carregar a música principal.":wanted()&&main.blocked&&!(target?.playing)?"Toque na tela para iniciar a música.":"";
 }
 function register(key,el){
  const t={key,audio:el,gain:0,playing:false,pending:false,blocked:false,failed:false,epoch:0};
  tracks.set(key,t);el.loop=true;el.preload="none";apply(t);
  el.addEventListener("error",()=>{t.failed=true;t.blocked=false;pause(t);sync()});
  return t;
 }
 const main=register("main",audio);
 function getScene(key){
  if(!key||!Object.prototype.hasOwnProperty.call(sceneUrls,key))return main;
  if(tracks.has(key))return tracks.get(key);
  const el=root.createElement("audio");el.hidden=true;el.preload="none";el.loop=true;el.src=sceneUrls[key];
  const t=register(key,el);root.body?.append(el);return t;
 }
 function desired(){return scene?getScene(scene):main}
 function pause(t){
  t.epoch++;t.pending=false;t.playing=false;t.audio.pause();
 }
 function stopFade(){if(fadeTimer!==null){clearInterval(fadeTimer);fadeTimer=null}}
 function silence(){
  stopFade();target=null;
  for(const t of tracks.values()){t.gain=0;apply(t);pause(t)}
 }
 function retire(t){
  if(t===target||t===desired()||t===main&&target===null)return;
  if(t.playing||t.pending||!t.audio.paused)pause(t);
  if(t!==main){try{t.audio.currentTime=0}catch{}}
 }
 function fadeTo(next){
  if(target===next)return;
  target=next;stopFade();
  const from=new Map([...tracks.values()].map(t=>[t,t.gain]));let step=0;
  fadeTimer=setInterval(()=>{
   step++;
   const p=Math.min(1,step/20);
   for(const t of tracks.values()){
    const end=t===target?1:0;
    t.gain=(from.get(t)||0)*(1-p)+end*p;apply(t);
   }
   if(p>=1){stopFade();for(const t of tracks.values())if(t!==target)retire(t)}
  },40);
 }
 function play(t){
  if(!wanted()||t.failed||t.pending||t.blocked||t.playing)return;
  t.pending=true;const epoch=++t.epoch;apply(t);
  const fail=err=>{
   if(t.epoch!==epoch)return;
   t.pending=false;t.playing=false;
   if(err?.name==="NotSupportedError")t.failed=true;else t.blocked=true;
   sync();
  };
  try{Promise.resolve(t.audio.play()).then(()=>{
   if(t.epoch!==epoch){if(!t.playing&&!t.pending)t.audio.pause();return}
   t.pending=false;t.blocked=false;t.playing=true;
   if(!wanted()||(t!==main&&t!==desired())){pause(t);return}
   sync();
  },fail)}catch(err){fail(err)}
 }
 function sync(){
  for(const t of tracks.values())apply(t);
  if(!wanted()){silence();paint();return}
  const want=desired();
  if(!want.playing)play(want);
  if(want.playing&&!want.failed){fadeTo(want)}
  else{
   if(want!==main)play(main);
   if(main.playing&&!main.failed)fadeTo(main);
   else if(target&&target!==want)fadeTo(null);
  }
  for(const t of tracks.values())if(t!==want&&t!==main&&t!==target&&t.gain===0)retire(t);
  paint();
 }
 function save(){try{storage.setItem(KEY,JSON.stringify({volume,muted}))}catch{}sync()}
 for(const el of sliders)el.addEventListener("input",()=>{const v=Number(el.value);if(Number.isFinite(v))volume=Math.max(0,Math.min(100,Math.round(v)));save()});
 for(const el of buttons)el.addEventListener("click",()=>{muted=!muted;for(const t of tracks.values())t.blocked=false;save()});
 root.addEventListener("visibilitychange",()=>{if(!root.hidden)for(const t of tracks.values())t.blocked=false;sync()});
 const retry=()=>{if(!wanted())return;let again=false;for(const t of tracks.values())if(t.blocked){t.blocked=false;again=true}if(again)sync()};
 root.addEventListener("pointerdown",retry,true);root.addEventListener("keydown",retry,true);root.addEventListener("click",retry,true);
 sync();
 return {
  start(){started=true;sync()},
  stop(){started=false;scene=null;sync()},
  setScene(key){const next=key&&Object.prototype.hasOwnProperty.call(sceneUrls,key)?key:null;if(next===scene)return;scene=next;const t=desired();t.blocked=false;sync()}
 };
}
