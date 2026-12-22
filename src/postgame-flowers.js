// Aquarelas fornecidas pela autora. Recortes independentes do catálogo.
import sheetA from "../assets/postgame/flowers-0.js";
import sheetB from "../assets/postgame/flowers-1.js";
// [esquerda, topo, direita, base]. Ramos com diversas flores são uma só peça.
const a=[
[38,21,101,203],[110,20,177,188],[179,22,259,251],[266,22,418,245],
[428,20,556,349],[524,15,628,331],[615,10,718,361],[718,60,821,186],
[807,16,891,229],[908,16,1011,213],[160,140,204,226],[228,126,294,223],
[27,183,159,542],[147,270,200,404],[198,249,380,493],[373,192,503,389],
[569,250,643,317],[697,191,807,332],[818,244,990,453],[917,171,1007,247],
[416,325,544,444],[532,329,643,534],[747,309,848,578],[945,343,1036,528],
[169,405,308,674],[314,421,413,594],[494,439,574,535],[614,384,687,608],
[685,390,737,508],[820,418,939,641],[929,521,1017,668],[997,488,1044,647],
[25,534,190,662],[239,567,360,900],[360,437,532,736],[540,534,618,669],
[614,587,690,659],[701,550,815,839],[826,544,869,636],[874,626,999,928],
[773,655,866,871],[526,669,639,827],[656,664,691,798],[14,701,106,899],
[107,672,172,780],[128,749,238,945],[361,738,449,952],[461,744,542,958],
[510,844,599,985],[581,793,696,977],[75,873,151,1066],[14,932,122,1116],
[145,942,258,1152],[255,914,370,1097],[391,928,480,1114],[321,1072,412,1164],
[482,991,552,1070],[550,974,671,1056],[670,866,755,1115],[738,831,779,978],
[782,864,921,1095],[755,978,820,1104],[891,929,978,1041],[576,1039,685,1150],
[830,1042,965,1178],[972,1059,1031,1184],[7,1122,94,1333],[89,1068,185,1251],
[192,1111,307,1314],[269,1213,347,1430],[345,1159,416,1263],[410,1119,502,1326],
[504,1191,545,1304],[544,1158,611,1301],[625,1172,672,1288],[682,1144,747,1334],
[751,1151,856,1288],[880,1176,1018,1420],[109,1258,248,1515],[350,1257,444,1465],
[447,1309,546,1472],[542,1280,627,1488],[626,1294,707,1452],[707,1249,847,1477],
[927,1345,1034,1475],[485,1072,558,1174]];
const b=[
[0,0,160,399],[161,0,299,404],[300,0,476,399],[480,30,625,395],
[626,0,705,403],[706,0,863,399],[865,0,976,398],[977,8,1115,404],
[1117,0,1281,399],[1282,0,1409,399],[1410,0,1536,399],
[0,424,250,814],[251,433,369,814],[370,421,548,814],[549,420,691,814],
[690,434,841,814],[842,434,985,814],[986,434,1119,814],[1120,430,1262,814],
[1263,432,1373,814],[1374,430,1536,814]];
export const FLOWERS=[...a.map((box,i)=>({id:"pga_"+i,label:"Flor ou ramo "+String(i+1).padStart(2,"0"),sheet:0,box})),...b.map((box,i)=>({id:"pgb_"+i,label:"Flor ou ramo "+String(a.length+i+1).padStart(2,"0"),sheet:1,box}))];
let pending;
export function loadFlowers(){
 return pending??=Promise.all([sheetA,sheetB].map(src=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src}))).then(images=>FLOWERS.map(f=>{
  const [x,y,r,b]=f.box,w=r-x,h=b-y,scale=Math.min(1,220/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));
  const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(images[f.sheet],x,y,w,h,0,0,c.width,c.height);const im=ctx.getImageData(0,0,c.width,c.height),d=im.data;
  // Unmatte the white paper, retaining translucent watercolor edges.
  for(let k=0;k<d.length;k+=4){const min=Math.min(d[k],d[k+1],d[k+2]),alpha=min>=248?0:Math.min(1,(255-min)/155);if(!alpha){d[k+3]=0;continue}for(let j=0;j<3;j++)d[k+j]=Math.max(0,Math.min(255,(d[k+j]-255*(1-alpha))/alpha));d[k+3]=Math.round(255*alpha)}
  // Keep the central botanical specimen; discard detached edges of surrounding specimens.
  const W=c.width,H=c.height,mask=new Uint8Array(W*H),seen=new Uint8Array(W*H);
  for(let i=0;i<W*H;i++)if(d[i*4+3]>35){const x=i%W,y=Math.floor(i/W);for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<W&&yy>=0&&yy<H)mask[yy*W+xx]=1}}
  let best=null,bestScore=0;
  for(let i=0;i<mask.length;i++)if(mask[i]&&!seen[i]){const group=[i];seen[i]=1;let mass=0,cx=0,cy=0;for(let n=0;n<group.length;n++){const j=group[n],x=j%W,y=Math.floor(j/W),a=d[j*4+3]/255;mass+=a;cx+=x*a;cy+=y*a;for(const [nx,ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(nx>=0&&nx<W&&ny>=0&&ny<H){const k=ny*W+nx;if(mask[k]&&!seen[k]){seen[k]=1;group.push(k)}}}
   const center=Math.hypot((cx/(mass||1)-W/2)/W,(cy/(mass||1)-H/2)/H);const score=mass*(1-Math.min(.75,center));if(score>bestScore){bestScore=score;best=group}}
  if(best){const keep=new Uint8Array(W*H);let minX=W,maxX=0,minY=H,maxY=0;for(const j of best){const x=j%W,y=Math.floor(j/W);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<W&&yy>=0&&yy<H){keep[yy*W+xx]=1;minX=Math.min(minX,xx);maxX=Math.max(maxX,xx);minY=Math.min(minY,yy);maxY=Math.max(maxY,yy)}}}
   for(let j=0;j<W*H;j++)if(!keep[j])d[j*4+3]=0;
   ctx.putImageData(im,0,0);const cut=document.createElement("canvas");cut.width=maxX-minX+1;cut.height=maxY-minY+1;cut.getContext("2d").drawImage(c,minX,minY,cut.width,cut.height,0,0,cut.width,cut.height);return {...f,src:cut.toDataURL("image/png")}
  }ctx.putImageData(im,0,0);return {...f,src:c.toDataURL("image/png")}
 }));
}
