import {drawCharacter} from "./sprites.js?v=3";
const W=320,H=180,T=16;
export const bounds={width:W,height:H,tile:T};
const maps={
  "mimi_bedroom": {
    "name": "Quarto da Mimi",
    "w": 384,
    "h": 256,
    "limits": [
      20,
      65,
      364,
      239
    ],
    "spawn": [
      190,
      157
    ],
    "solid": [
      [
        29,
        34,
        42,
        62
      ],
      [
        81,
        29,
        42,
        65
      ],
      [
        124,
        35,
        33,
        37
      ],
      [
        158,
        55,
        50,
        40
      ],
      [
        173,
        97,
        14,
        16
      ],
      [
        226,
        63,
        17,
        26
      ],
      [
        257,
        56,
        58,
        57
      ],
      [
        326,
        57,
        15,
        44
      ],
      [
        27,
        113,
        15,
        24
      ],
      [
        33,
        143,
        16,
        37
      ],
      [
        58,
        132,
        49,
        24
      ],
      [
        58,
        167,
        49,
        31
      ],
      [
        30,
        206,
        49,
        36
      ],
      [
        111,
        198,
        22,
        38
      ],
      [
        333,
        120,
        28,
        38
      ],
      [
        346,
        213,
        16,
        26
      ],
      [
        306,
        218,
        11,
        12
      ],
      [
        320,
        219,
        12,
        11
      ]
    ],
    "objects": [
      {
        "x": 50,
        "y": 99,
        "r": 30,
        "name": "Estante",
        "lines": [
          "Tantos livros. Acho que ja li todos de Guapoduo.",
          "Até agora."
        ]
      },
      {
        "x": 286,
        "y": 114,
        "r": 32,
        "name": "Cama",
        "lines": [
          "Se eu voltar a dormir agora, ainda conta como ter vivido o dia?",
          "Não me responde. Prefiro não saber."
        ]
      },
      {
        "x": 240,
        "y": 65,
        "r": 22,
        "name": "Janela",
        "lines": [
          "Vespera está tranquila hoje.",
          "É exatamente quando uma coisa absurda resolve acontecer."
        ]
      },
      {
        "x": 183,
        "y": 96,
        "r": 33,
        "name": "Escrivaninha",
        "lines": [
          "Pera. Aquilo estava na mesa?",
          "Uma carta."
        ]
      },
      {
        "x": 101,
        "y": 96,
        "r": 24,
        "name": "Guarda-roupa",
        "lines": [
          "Minhas roupas estão aqui."
        ]
      },
      {
        "x": 82,
        "y": 157,
        "r": 20,
        "name": "Sofá",
        "lines": [
          "Meu cantinho de leitura."
        ]
      },
      {
        "x": 192,
        "y": 237,
        "r": 19,
        "name": "Porta",
        "to": "mimi_home_main",
        "arrival": [
          256,
          80
        ],
        "face": "down"
      }
    ]
  },
  "mimi_home_main": {
    "name": "Sala e cozinha",
    "w": 512,
    "h": 336,
    "limits": [
      19,
      65,
      493,
      320
    ],
    "spawn": [
      256,
      80
    ],
    "solid": [
      [
        23,
        85,
        26,
        34
      ],
      [
        48,
        64,
        60,
        56
      ],
      [
        112,
        87,
        12,
        22
      ],
      [
        151,
        51,
        27,
        39
      ],
      [
        184,
        32,
        43,
        63
      ],
      [
        318,
        54,
        171,
        45
      ],
      [
        33,
        132,
        15,
        39
      ],
      [
        55,
        130,
        63,
        32
      ],
      [
        73,
        164,
        51,
        36
      ],
      [
        150,
        135,
        20,
        30
      ],
      [
        169,
        157,
        15,
        23
      ],
      [
        356,
        119,
        42,
        43
      ],
      [
        442,
        109,
        47,
        51
      ],
      [
        20,
        206,
        44,
        60
      ],
      [
        66,
        235,
        16,
        39
      ],
      [
        88,
        240,
        18,
        54
      ],
      [
        118,
        256,
        50,
        36
      ],
      [
        42,
        279,
        15,
        21
      ],
      [
        24,
        299,
        15,
        18
      ],
      [
        347,
        205,
        78,
        47
      ],
      [
        474,
        235,
        17,
        25
      ],
      [
        450,
        269,
        32,
        37
      ],
      [
        401,
        286,
        14,
        15
      ]
    ],
    "objects": [
      {
        "x": 256,
        "y": 69,
        "r": 22,
        "name": "Quarto",
        "to": "mimi_bedroom",
        "arrival": [
          192,
          211
        ],
        "face": "up"
      },
      {
        "x": 256,
        "y": 317,
        "r": 20,
        "name": "Jardim",
        "to": "mimi_garden",
        "arrival": [
          320,
          226
        ],
        "face": "down"
      }
    ]
  },
  "mimi_garden": {
    "name": "Jardim da Mimi",
    "w": 640,
    "h": 448,
    "limits": [
      5,
      6,
      635,
      443
    ],
    "spawn": [
      320,
      226
    ],
    "solid": [
      [
        249,
        24,
        145,
        181
      ],
      [
        301,
        198,
        40,
        15
      ],
      [
        7,
        5,
        64,
        60
      ],
      [
        75,
        0,
        65,
        49
      ],
      [
        155,
        9,
        64,
        60
      ],
      [
        406,
        0,
        59,
        45
      ],
      [
        484,
        3,
        65,
        60
      ],
      [
        565,
        17,
        65,
        60
      ],
      [
        0,
        103,
        63,
        60
      ],
      [
        575,
        103,
        64,
        61
      ],
      [
        64,
        76,
        160,
        37
      ],
      [
        408,
        74,
        160,
        37
      ],
      [
        182,
        117,
        30,
        44
      ],
      [
        63,
        173,
        27,
        41
      ],
      [
        98,
        190,
        25,
        29
      ],
      [
        71,
        252,
        49,
        49
      ],
      [
        144,
        252,
        49,
        49
      ],
      [
        71,
        324,
        49,
        49
      ],
      [
        144,
        324,
        49,
        49
      ],
      [
        18,
        256,
        25,
        104
      ],
      [
        67,
        400,
        152,
        26
      ],
      [
        465,
        410,
        110,
        24
      ],
      [
        604,
        174,
        23,
        72
      ],
      [
        0,
        372,
        63,
        67
      ],
      [
        223,
        380,
        65,
        65
      ],
      [
        409,
        368,
        65,
        62
      ],
      [
        576,
        301,
        64,
        62
      ],
      [
        478,
        123,
        17,
        70
      ],
      [
        529,
        123,
        17,
        70
      ],
      [
        434,
        119,
        30,
        24
      ],
      [
        413,
        153,
        20,
        25
      ],
      [
        408,
        188,
        22,
        33
      ],
      [
        440,
        207,
        18,
        27
      ],
      [
        458,
        211,
        34,
        28
      ],
      [
        379,
        214,
        20,
        31
      ],
      [
        358,
        217,
        15,
        23
      ],
      [
        488,
        373,
        43,
        23
      ],
      [
        384,
        409,
        20,
        29
      ],
      [
        70,
        147,
        28,
        22
      ],
      [
        580,
        286,
        28,
        22
      ],
      [
        400,
        337,
        26,
        26
      ],
      [
        202,
        369,
        23,
        24
      ],
      [
        549,
        120,
        23,
        24
      ],
      [
        139,
        55,
        22,
        22
      ],
      [
        40,
        73,
        21,
        23
      ]
    ],
    "objects": [
      {
        "x": 320,
        "y": 214,
        "r": 24,
        "name": "Casa",
        "to": "mimi_home_main",
        "arrival": [
          256,
          294
        ],
        "face": "up"
      },
      {
        "x": 336,
        "y": 433,
        "r": 24,
        "name": "Caminho para Vespera",
        "lines": [
          "A passagem para o distrito ainda está em preparação."
        ]
      }
    ]
  }
};
const images={};
function load(name){const img=new Image();img.src=new URL("../assets/"+name,import.meta.url).href;return img}
for(const id of Object.keys(maps))images[id]=load("maps/"+id+".png");
const rabbit=load("cuppy_cream.png");
const mapOf=id=>maps[id]||maps.mimi_bedroom;
export function mapName(id){return mapOf(id).name}
export function mapObjects(id){return mapOf(id).objects}
export function blocked(x,y,r=3,id="mimi_bedroom"){
 const m=mapOf(id),[a,b,c,d]=m.limits;
 return x-r<a||x+r>c||y-4<b||y>d||m.solid.some(([l,t,w,h])=>x+r>l&&x-r<l+w&&y>t&&y-4<t+h);
}
export function safePosition(state){
 if(!maps[state.map])state.map="mimi_bedroom";
 if(state.mapLayout!==2||!Number.isFinite(state.x)||!Number.isFinite(state.y)||blocked(state.x,state.y,3,state.map)){[state.x,state.y]=mapOf(state.map).spawn}
 state.mapLayout=2;state.moving=false;return state;
}
export function changeMap(state,door){
 const m=maps[door.to],img=images[door.to];if(!m||!img||!img.complete||img.naturalWidth!==m.w||img.naturalHeight!==m.h)return false;
 state.map=door.to;[state.x,state.y]=door.arrival||m.spawn;state.facing=door.face||"down";state.moving=false;safePosition(state);return true;
}
let pet={x:293,y:207,dir:"down",moving:false,clock:0,hop:0,wait:1800,heart:0,target:null};
export function resetPet(){pet={x:293,y:207,dir:"down",moving:false,clock:0,hop:0,wait:1800,heart:0,target:null}}
export function petPosition(){return {x:pet.x,y:pet.y}}
export function petAction(){pet.heart=1600;pet.wait=1800;pet.target=null;pet.moving=false}
const spots=[[293,207],[274,192],[239,204],[208,190],[168,183],[211,148],[234,168]];
export function updatePet(dt,state){
 if(state.map!=="mimi_bedroom")return;
 pet.clock+=dt;pet.heart=Math.max(0,pet.heart-dt);if(pet.wait>0){pet.wait-=dt;pet.moving=false;return}
 if(!pet.target)pet.target=spots[Math.floor(Math.random()*spots.length)];
 let dx=pet.target[0]-pet.x,dy=pet.target[1]-pet.y;
 if(Math.hypot(dx,dy)<2){pet.target=null;pet.wait=2000+Math.random()*4000;pet.moving=false;return}
 const step=dt*.018;let axes=(pet.moving?(pet.dir==="left"||pet.dir==="right"):Math.abs(dx)>Math.abs(dy))?[[Math.sign(dx)*Math.min(step,Math.abs(dx)),0],[0,Math.sign(dy)*Math.min(step,Math.abs(dy))]]:[[0,Math.sign(dy)*Math.min(step,Math.abs(dy))],[Math.sign(dx)*Math.min(step,Math.abs(dx)),0]];
 for(const [a,b] of axes){if((a||b)&&!blocked(pet.x+a,pet.y+b,3,"mimi_bedroom")&&Math.hypot(pet.x+a-state.x,pet.y+b-state.y)>9){const dir=a>0?"right":a<0?"left":b>0?"down":"up";if(!pet.moving||dir!==pet.dir)pet.hop=0;else pet.hop+=dt;pet.x+=a;pet.y+=b;pet.dir=dir;pet.moving=true;return}}pet.target=null;pet.wait=900;pet.moving=false;
}
function drawPet(ctx){
 if(!rabbit.complete||rabbit.naturalWidth!==352||rabbit.naturalHeight!==1088)return;
 const row=pet.moving?({right:4,left:5,down:2,up:3}[pet.dir]):0;
 const frame=pet.moving?Math.floor(pet.hop/110)%6:({down:0,up:1,left:2,right:3}[pet.dir]);
 ctx.drawImage(rabbit,frame*32,row*32,32,32,Math.round(pet.x)-12,Math.round(pet.y)-20,24,24);
 if(pet.heart>0){ctx.fillStyle="#d87899";const x=Math.round(pet.x)-3,y=Math.round(pet.y)-25;ctx.fillRect(x,y,2,2);ctx.fillRect(x+4,y,2,2);ctx.fillRect(x,y+2,6,2);ctx.fillRect(x+1,y+4,4,1);ctx.fillRect(x+2,y+5,2,1)}
}
function drawMimi(ctx,state){if(!drawCharacter(ctx,"mimi",state)){ctx.fillStyle="#5c485f";ctx.fillRect(state.x-4,state.y-12,8,12)}}
export function drawWorld(ctx,state){
 const m=mapOf(state.map),img=images[state.map]||images.mimi_bedroom;
 const cx=Math.round(Math.max(0,Math.min(m.w-W,state.x-W/2))),cy=Math.round(Math.max(0,Math.min(m.h-H,state.y-H/2)));
 ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,W,H);ctx.fillStyle="#392e30";ctx.fillRect(0,0,W,H);
 if(!img.complete||img.naturalWidth!==m.w||img.naturalHeight!==m.h){ctx.fillStyle="#eee0ed";ctx.font="10px monospace";ctx.fillText(img.complete?"Não foi possível carregar o mapa.":"Carregando mapa...",12,90);return}
 ctx.save();ctx.translate(-cx,-cy);ctx.drawImage(img,0,0);
 if(state.map==="mimi_bedroom"){if(state.y<pet.y){drawMimi(ctx,state);drawPet(ctx)}else{drawPet(ctx);drawMimi(ctx,state)}}else drawMimi(ctx,state);
 ctx.restore();
}
