// NPCs de Vespera. Falas comuns: roteiro v3.1. Horários e trajetos provisórios.
export const definitions=[
  {
    "id": "marina",
    "name": "Marina",
    "role": "Guardiã do Lago",
    "map": "reflection_lake",
    "route": [
      [
        756,
        500
      ],
      [
        780,
        500
      ],
      [
        780,
        516
      ],
      [
        756,
        516
      ]
    ],
    "start": 420,
    "end": 1320,
    "lines": [
      "O lago fica bonito de qualquer lado. Mas eu prefiro a margem leste.",
      "Volte quando quiser ficar um pouquinho quieta."
    ]
  },
  {
    "id": "iris",
    "name": "Íris",
    "role": "Florista",
    "map": "lantern_square",
    "route": [
      [
        536,
        232
      ],
      [
        560,
        232
      ],
      [
        560,
        248
      ],
      [
        536,
        248
      ]
    ],
    "start": 420,
    "end": 1200,
    "lines": [
      "Cuidado para não pisar nas flores. Algumas são dramáticas.",
      "Até depois! E rega não é afogamento, viu?"
    ]
  },
  {
    "id": "asteria",
    "name": "Astéria",
    "role": "Astrônoma",
    "map": "star_hill",
    "route": [
      [
        536,
        352
      ],
      [
        560,
        352
      ],
      [
        560,
        368
      ],
      [
        536,
        368
      ]
    ],
    "start": 720,
    "end": 1440,
    "lines": [
      "Não é preciso saber o nome de uma estrela para gostar dela.",
      "Olhe para cima de vez em quando."
    ]
  },
  {
    "id": "noa",
    "name": "Noa",
    "role": "Bibliotecária",
    "map": "whisper_library",
    "route": [
      [
        320,
        264
      ],
      [
        344,
        264
      ],
      [
        344,
        280
      ],
      [
        320,
        280
      ]
    ],
    "start": 480,
    "end": 1320,
    "lines": [
      "Há sempre um livro aberto para quem procura sossego.",
      "Lembre-se de devolver os livros."
    ]
  },
  {
    "id": "silas",
    "name": "Silas",
    "role": "Guardião da Estação",
    "map": "instant_station",
    "route": [
      [
        152,
        264
      ],
      [
        176,
        264
      ],
      [
        176,
        280
      ],
      [
        152,
        280
      ]
    ],
    "start": 420,
    "end": 1380,
    "lines": [
      "A estação não vai a lugar nenhum, mas às vezes ajuda gente a chegar.",
      "Tome cuidado com os horários que você inventa."
    ]
  },
  {
    "id": "lumi",
    "name": "Lumi",
    "role": "Criatura do Bosque",
    "map": "glowwood_forest",
    "route": [
      [
        340,
        380
      ],
      [
        364,
        380
      ],
      [
        364,
        396
      ],
      [
        340,
        396
      ]
    ],
    "start": 360,
    "end": 1380,
    "lines": [
      "Você viu uma luz dançando por aqui? Talvez fosse eu.",
      "Até a próxima trilha!"
    ]
  },
  {
    "id": "elio",
    "name": "Élio",
    "role": "Artesão de Lanternas",
    "map": "lantern_square",
    "route": [
      [
        672,
        232
      ],
      [
        696,
        232
      ],
      [
        696,
        248
      ],
      [
        672,
        248
      ]
    ],
    "start": 480,
    "end": 1380,
    "lines": [
      "Uma lanterna boa é aquela que faz você querer voltar pra casa.",
      "Cuidado com os degraus quando a luz estiver baixa."
    ]
  },
  {
    "id": "dona_celeste",
    "name": "Dona Celeste",
    "role": "Padeira",
    "map": "lantern_square",
    "route": [
      [
        164,
        236
      ],
      [
        188,
        236
      ],
      [
        188,
        252
      ],
      [
        164,
        252
      ]
    ],
    "start": 360,
    "end": 1200,
    "lines": [
      "O cheiro da padaria é o único despertador em que eu confio.",
      "Volte quando quiser. Nem tudo precisa estar com pressa."
    ]
  },
  {
    "id": "pipo",
    "name": "Pipo",
    "role": "Criança da Vila",
    "map": "hydrangea_district",
    "route": [
      [
        476,
        604
      ],
      [
        500,
        604
      ],
      [
        500,
        620
      ],
      [
        476,
        620
      ]
    ],
    "start": 480,
    "end": 1200,
    "lines": [
      "Eu vi uma nuvem que parecia um pato de chapéu.",
      "Se vir outra, me conta!"
    ]
  },
  {
    "id": "theo",
    "name": "Theo",
    "role": "Carteiro",
    "map": "hydrangea_district",
    "route": [
      [
        364,
        320
      ],
      [
        388,
        320
      ],
      [
        388,
        336
      ],
      [
        364,
        336
      ]
    ],
    "start": 360,
    "end": 1260,
    "lines": [
      "Tenho certeza de que trouxe todas as cartas. Quase certeza.",
      "Se encontrar um envelope perdido, eu provavelmente preciso dele."
    ]
  }
];
const images=new Map(definitions.map(n=>{const i=new Image();i.src=new URL("../assets/npcs/"+n.id+".png",import.meta.url).href;return [n.id,i]}));
const actors=new Map();
let activeMap=null;
const ready=id=>{const i=images.get(id);return i?.complete&&i.naturalWidth===128&&i.naturalHeight===128};
export function resetNPCs(){actors.clear();activeMap=null}
export function visibleNPCs(map){return activeMap===map?[...actors.values()].filter(n=>ready(n.id)):[]}
function near(a,b,r){return Math.hypot(a.x-b.x,a.y-b.y)<r}
function facing(dx,dy){return Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up")}
export function syncNPCs(state,blocked){
 if(activeMap!==state.map){actors.clear();activeMap=state.map}
 const min=state.minute;
 for(const d of definitions){
  const storyNoa=d.id==="noa"&&state.map==="whisper_library"&&state.flags?.chapter1_done&&!state.flags?.puzzle_pages_complete;
  const storyAsteria=d.id==="asteria"&&state.map==="star_hill"&&state.flags?.lake_conversation_done&&!state.flags?.hill_intro;
  const active=d.map===state.map&&(state.flags?.postgame_active||storyNoa||storyAsteria||min>=d.start&&min<d.end)&&ready(d.id);
  if(!active){actors.delete(d.id);continue}
  if(actors.has(d.id))continue;
  // Do not spawn over Mimi or another NPC; try another point on the same patrol.
  const first=(min<720?0:min<1080?1:2)%d.route.length;
  for(let j=0;j<d.route.length;j++){
   const i=(first+j)%d.route.length,[x,y]=d.route[i];
   if(blocked(x,y,5,d.map)||near({x,y},state,16)||[...actors.values()].some(a=>near(a,{x,y},18)))continue;
   actors.set(d.id,{...d,x,y,facing:"down",moving:false,phase:0,next:(i+1)%d.route.length,wait:1800+j*350});
   break;
  }
 }
}
export function npcCollision(state,x,y){
 return visibleNPCs(state.map).some(n=>{
 const after=Math.hypot(n.x-x,n.y-y),before=Math.hypot(n.x-state.x,n.y-state.y);
 return after<10&&after<=before;
 });
}
export function updateNPCs(dt,state,blocked){
 syncNPCs(state,blocked);
 const all=visibleNPCs(state.map);
 for(const n of all){
  n.moving=false;
  if(n.id==="noa"&&state.flags?.chapter1_done&&!state.flags?.puzzle_pages_complete||n.id==="asteria"&&state.flags?.lake_conversation_done&&!state.flags?.hill_intro)continue;
  if(n.wait>0){n.wait-=dt;continue}
  const [tx,ty]=n.route[n.next],dx=tx-n.x,dy=ty-n.y;
  if(Math.hypot(dx,dy)<.25){n.x=tx;n.y=ty;n.next=(n.next+1)%n.route.length;n.wait=(state.minute>=1080?3500:1800)+(n.id.length%4)*550;continue}
  const step=dt*.022;
  const a=Math.abs(dx)>.01?Math.sign(dx)*Math.min(step,Math.abs(dx)):0;
  const b=a?0:Math.sign(dy)*Math.min(step,Math.abs(dy));
  const x=n.x+a,y=n.y+b;
  if(blocked(x,y,5,state.map)||near({x,y},state,13)||all.some(o=>o!==n&&near(o,{x,y},13)))continue;
  n.facing=facing(a,b);n.x=x;n.y=y;n.moving=true;n.phase+=dt;
 }
}
export function talkNPC(id,state){
 const n=actors.get(id);if(!n)return null;n.facing=facing(state.x-n.x,state.y-n.y);n.moving=false;n.wait=Math.max(n.wait,1400);return n;
}
export function drawNPC(ctx,n){
 const img=images.get(n.id);if(!ready(n.id))return;
 const row=({down:0,left:1,right:2,up:3})[n.facing]??0;
 const frame=n.moving?Math.floor(n.phase/150)%4:0;
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(img,frame*32,row*32,32,32,Math.round(n.x)-16,Math.round(n.y)-32,32,32);
}
