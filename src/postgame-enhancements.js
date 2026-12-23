// Content and pure helpers for the free-exploration relationship systems.
// No relationship scores, hidden penalties, or campaign-choice dependencies.
export const LOCATION_MOMENTS={
 garden_of_hours:["As flores estão bonitas hoje. Aposto que elas já se acostumaram a nos ver juntas.","Vamos escolher uma flor para observar, sem arrancar?"],
 whisper_library:["Gosto do silêncio da biblioteca; aqui até meus pensamentos falam baixinho.","Se Noa pedir silêncio, vou culpar o meu coração."],
 reflection_lake:["O lago parece diferente quando não estamos correndo atrás de enigmas.","Olha o reflexo... nós duas, sem nenhuma missão urgente."],
 star_hill:["A vista daqui sempre me dá vontade de ficar mais um pouquinho.","Hoje não precisamos resolver nada nas estrelas."],
 instant_station:["Dessa vez, não estamos atrasadas para lugar nenhum.","Podemos deixar o relógio trabalhar sozinho."],
 true_ending_sanctuary:["Gosto de poder voltar aqui só porque quero estar com você.","Acho bonito que a gente ainda possa fazer novas lembranças."],
 mimi_home_main:["Tem alguma coisa muito boa em passar uma tarde comum na sua casa.","Eu voto por fazer desse lugar nosso cantinho de descanso."],
 lantern_square:["Adoro observar as pessoas passando enquanto a gente fica sem pressa.","Se eu me distrair com as lojinhas, me puxa pela mão."]
};
export const DATE_MOMENTS={
 0:{prompt:"Como vamos dividir o que trouxemos?",choices:[["Dividir igualmente","Então metade pra cada. Até os pedacinhos pequenos."],["Dar o maior pedaço à Ravi","Mimi! Vou retribuir, nem que seja roubando um abraço."],["Trocar os pedaços","A degustação oficial do piquenique acaba de começar!"]]},
 1:{prompt:"O chá está servido. O que faremos enquanto esfria?",choices:[["Conversar sobre o dia","Quero saber até os detalhes mais bobos."],["Ficar em silêncio","Esse silêncio é muito confortável."],["Brindar com as xícaras","Às tardes sem pressa e às nossas próximas aventuras."]]},
 2:{prompt:"O que mais chama sua atenção no céu?",choices:[["Procurar uma estrela juntas","Escolhe uma. Vou lembrar que a encontramos hoje."],["Fazer um pedido","Não conta o seu, tá? O meu é bem fácil de adivinhar."],["Falar sobre a Lua","Ela muda tanto e ainda continua sendo a mesma. Bonito, né?"]]},
 3:{prompt:"Como quer experimentar os doces?",choices:[["Experimentar uma de cada vez","Combinado. Vou fazer uma análise científica extremamente doce."],["Oferecer o primeiro pedaço à Ravi","Você não joga limpo com o meu coração."],["Escolher uma favorita juntas","Vamos votar. Prometo não subornar a jurada com chocolate."]]},
 4:{prompt:"O que quer fazer no banco?",choices:[["Apoiar a cabeça no ombro da Ravi","Pode ficar. Eu não estou com pressa."],["Conversar sobre o futuro","Gosto de imaginar os dias pequenos, não só as grandes aventuras."],["Provocar a Ravi","Pff! Eu sabia que essa paz não ia durar."],["Aproveitar o silêncio","Eu fico aqui com você. Sem precisar dizer nada."]]},
 5:{prompt:"Como começamos o passeio?",choices:[["Segurar a mão dela","Mão dada, então. Vou no seu ritmo."],["Entrelaçar os dedos","Agora estamos oficialmente proibidas de nos perder."],["Deixar Ravi escolher o ritmo","Pff, prometo não sair correndo. Vamos devagar."]]},
 6:{prompt:"O que foi melhor na cozinha?",choices:[["Cozinhar juntas","Também acho. Mesmo quando a farinha resolve fugir da tigela."],["Experimentar a comida","Essa é claramente a função mais importante."],["As brincadeiras da Ravi","Finalmente reconhecimento pelo meu talento culinário."]]},
 7:{prompt:"O que quer dizer ao entregar o presente?",choices:[["Escolhi pensando em você","E eu vou lembrar disso toda vez que olhar para ele."],["Não se acostuma","Tarde demais. Já estou muito mal acostumada."],["Espero que goste","Gosto do presente e de quem está me entregando."]]}
};
// Invented default tastes, based on Ravi's existing love of chocolate, stars and purple.
// Everything is appreciated, even repeated gifts; no numerical affection or penalty.
export const RAVI_FAVORITES={food:["brownie","chocolate","brigadeiro","biscoito"],gift:["chocolate","estrela","roxo","lavanda","flor-da-lua"]};
export const FOOD_LINES={
 biscoito:["Biscoitos! Vou guardar o que tiver a forma mais bonita... por uns cinco segundos.","Esse cheirinho me lembra uma tarde tranquila com você.","Quero experimentar um de cada formato!"],
 bolo:["Esse bolo merece uma fatia bem generosa.","Você escolheu a decoração? Ficou muito a nossa cara.","Eu vou tentar cortar duas fatias iguais. Tentar."],
 cupcake:["O cupcake ficou tão bonitinho que dá dó de comer. Bem, quase.","A cobertura é a minha parte favorita.","Pequeno o suficiente para caber na mão e desaparecer rapidinho."],
 brownie:["Brownie de chocolate?! Mimi, você sabe como me conquistar.","A parte de dentro é a melhor. Pode ficar com a primeira mordida.","Meu estoque de felicidade aumentou em um brownie."],
 chocolate:["Chocolate quente! Eu quero tomar bem devagar ao seu lado.","Essa caneca combina com uma noite fria e um abraço.","Você preparou a bebida que eu mais gosto de dividir."],
 panqueca:["Panquecas! Agora a nossa tarde virou café da manhã.","Vou tentar não derrubar as coberturas. Sem promessas.","Isso merece uma torre de panquecas na próxima vez."],
 sanduiche:["Finalmente uma desculpa para fazer um piquenique.","Gostei das camadas. Você até lembrou do recheio!","Vou comer pelo lado que tem mais queijo."],
 brigadeiro:["Brigadeiro é meu ponto fraco. Ainda bem que você não vai usar isso contra mim... né?","Uma caixinha dessas deveria ser tesouro nacional.","Vou dividir, prometo. Só preciso de autocontrole."],
 pao:["Pão caseiro quentinho é uma das melhores coisas do mundo.","Adoro o cheiro de pão saindo do forno.","Dá vontade de fazer um lanche juntas."],
 sorvete:["Sorvete! Antes que derreta, vamos dividir.","Escolhe a primeira colherada. Eu fico com a próxima.","A sobremesa perfeita para um passeio."]
};
const norm=s=>String(s??"").normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase();
export function giftKey(id,item,label){
 if(item?.bouquet)return "bouquet";
 if(item?.food&&item.recipe)return item.recipe;
 if(item?.kind)return item.kind;
 if(item?.keepsake)return "keepsake";
 // Shop copies and individually crafted objects have unique IDs; count by their kind/name.
 return item?"item:"+norm(label):id;
}
export function giftTaste(id,item,label){
 const key=giftKey(id,item,label),text=norm(label);
 return RAVI_FAVORITES.food.includes(key)||RAVI_FAVORITES.gift.some(t=>text.includes(norm(t)))||
  (item?.bouquet&&item.ribbon==="#a77acc")?"favorite":"liked";
}
export function foodReaction(recipeId,recipe={},n=1){
 const lines=FOOD_LINES[recipeId]||["Você fez isso pensando em mim? Quero experimentar."];
 const line=lines[(Math.max(1,n)-1)%lines.length];
 if(recipe.mistakes)return "Pff, essa receita tem uma história própria. "+line;
 if(recipe.toppings?.length){
  const type=recipe.toppings.at(-1)?.type;
  const note={morango:"Você colocou morango!",mirtilo:"Achei um mirtilo!",estrela:"Uma estrelinha só pra mim?",chocolate:"Você ainda colocou chocolate!",confeito:"Olha os confeitos!"}[type];
  if(note)return note+" "+line;
 }
 if(recipe.cookies?.some(x=>x.shape==="coração"))return "Você fez um coração! "+line;
 return line;
}
export function giftReaction(id,item,label,n){
 const fav=giftTaste(id,item,label)==="favorite",key=giftKey(id,item,label);
 if(item?.food)return foodReaction(item.recipe,item.decoration,n)+(n>1?" E eu ainda lembro das outras vezes.":"");
 if(item?.bouquet)return n===1?(fav?"Você escolheu meu laço roxo! Eu amei cada flor.":"Você escolheu e montou cada flor? Eu adorei!"):[
 "Mais um buquê seu! Vou lembrar de qual flor você escolheu desta vez.",
 "Minha coleção de flores está ficando linda. Obrigada, amor.",
 "Pff, vou ter que arranjar outro vaso só para os seus presentes."
 ][(n-2)%3];
 if(n===1){
  if(fav)return "Ah, "+label+"! Você acertou em cheio. Vou guardar com muito carinho.";
  return /flor|lavanda|rosa|margarida/i.test(label)?"Que flor bonita! Você escolheu pensando em mim?":"Obrigada, Mimi. Eu gosto muito de receber algo escolhido por você.";
 }
 const versions=fav?["De novo! Você lembrou que eu adoro. Que perigo ter uma namorada tão atenciosa.","Vou fingir surpresa. Pff, mas eu fiquei feliz de verdade.","Você tem um jeito muito eficiente de me fazer sorrir com isso!"]:["Já recebi algo assim de você e adorei de novo.","Eu lembro da última vez. Obrigada por lembrar de mim.","Mais uma lembrança nossa. Vai ficar guardada com carinho."];
 return versions[(Math.max(2,n)-2)%versions.length];
}
export const SURPRISES=[
 {key:"flower",label:"Flor escolhida por Ravi",description:"Uma flor que Ravi escolheu durante o passeio.",kind:"flower"},
 {key:"brownie",label:"Brownie surpresa da Ravi",description:"Ravi preparou este brownie de chocolate pensando em Mimi.",recipe:"brownie"},
 {key:"biscoito",label:"Biscoitos de coração da Ravi",description:"Biscoitos feitos por Ravi, com um coração de cobertura.",recipe:"biscoito"},
 {key:"brigadeiro",label:"Brigadeiros da Ravi",description:"Docinhos feitos por Ravi para compartilhar.",recipe:"brigadeiro"},
 {key:"cupcake",label:"Cupcake de Ravi",description:"Um cupcake preparado com carinho por Ravi.",recipe:"cupcake"},
 {key:"sweet",label:"Caixa de doces da Ravi",description:"Doces escolhidos por Ravi depois de passar na padaria."},
 {key:"plush",label:"Pelúcia de estrela",description:"Uma pequena estrela de pelúcia que Ravi escolheu para Mimi."},
 {key:"bracelet",label:"Pulseira roxa de Ravi",description:"Ravi comprou uma pulseira porque lembrou de Mimi."},
 {key:"bookmark",label:"Marcador de páginas da Ravi",description:"Ravi encontrou um marcador na biblioteca e decidiu dar a Mimi."},
 {key:"note",label:"Bilhetinho da Ravi",description:"Mimi, lembrei de você hoje. (Mentira, eu lembro de você quase o tempo todo.) — Ravi"}
];
export function chooseSurprise(z,map,random=Math.random){
 const history=z.surprises||[],last=history.at(-1)?.key;
 let list=SURPRISES.filter(x=>x.key!==last);
 const unseen=list.filter(x=>!history.some(h=>h.key===x.key));if(unseen.length)list=unseen;
 const likesChocolate=z.responses?.doce===0;
 const weighted=list.flatMap(x=>Array((likesChocolate&&["brownie","brigadeiro","sweet"].includes(x.key)||map==="whisper_library"&&x.key==="bookmark")?3:1).fill(x));
 return weighted[Math.min(weighted.length-1,Math.floor(random()*weighted.length))];
}
export function surpriseDecoration(recipe){
 return {version:2,id:recipe,shape:"redondo",marks:[],toppings:recipe==="cupcake"?[{x:200,y:102,type:"estrela",angle:0}]:[],cookies:recipe==="biscoito"?[{shape:"coração"},{shape:"estrela"},{shape:"coração"}]:undefined,mistakes:0};
}
export const EXTRA_CHAT=[
 ["choose_flower","Quando você escolhe flores, prefere as delicadas ou as bem chamativas?",["Delicadas.","Chamativas, igual a você."],["Vou lembrar na próxima vez que encontrar uma.","Pff! Vou procurar a flor mais dramática da cidade."]],
 ["rain","Se começasse a chover agora, dividiria um guarda-chuva comigo?",["Dividiria.","Só se você não pegar o maior lado."],["Eu gosto de caminhar juntinho de você.","Divisão milimetricamente justa, então."]],
 ["late","Acho que a melhor parte de hoje foi não precisar correr. O que você acha?",["Gosto de dias assim.","Você corre atrás de tudo."],["Vamos fazer mais dias assim.","Hoje eu prometo correr só atrás de doces."]],
 ["book","Se escrevêssemos um livro sobre nossas aventuras, qual seria o título?",["Só mais uma noite.","A menina que perdeu para uma árvore."],["Eu guardaria a primeira página.","Nossa. Um título muito injusto e muito engraçado."]],
 ["socks","A pergunta é séria: meias diferentes são moda ou um crime?",["Moda.","Crime inafiançável."],["Finalmente alguém me entende!","Vou contratar uma advogada para minhas meias."]],
 ["hug","Posso te pedir um abraçozinho só porque sim?",["Pode, vem aqui.","Está cobrando imposto de abraço?"],["Obrigada, mi amor.","Sim. A taxa é outro abraço."]],
 ["picnic_pref","O que não pode faltar num piquenique nosso?",["Uma toalha e comida.","Você."],["A cesta vai estar pronta.","Essa resposta foi covardia. Eu adorei."]],
 ["stargaze","Se uma estrela pudesse lembrar de um momento nosso, qual seria?",["O primeiro encontro.","Hoje."],["A nossa primeira aventura foi tão esquisita.","Então vou guardar um pedacinho de hoje."]],
 ["pasta","Eu deveria aprender uma sobremesa nova ou aperfeiçoar as que conheço?",["Uma nova.","Aperfeiçoa o brownie."],["Desafio aceito, chef Mimi.","Chocolate sempre vence."]],
 ["purple","Qual cor te lembra mais de mim?",["Roxo.","Todas, quando você fala sem parar."],["Vou levar isso como o melhor elogio.","Eu sou praticamente um arco-íris barulhento."]],
 ["pet","Se a Cuppy pudesse falar, qual seria a primeira reclamação?",["Mais carinho.","Menos Ravi."],["Podemos resolver a primeira.","A segunda vai precisar de uma reunião."]],
 ["sunset","Gosto de como a cidade fica quando a noite chega.",["É bonito.","Você tem saudade das estrelas."],["Obrigada por estar aqui.","Tenho. Mas a minha favorita está bem perto."]],
 ["gifts","Você prefere receber uma surpresa ou escolher o presente?",["Surpresa.","Eu gosto de escolher."],["Vou tentar não estragar a surpresa.","Então vou aprender a pedir sua opinião."]],
 ["hand","Sua mão é tão confortável. Posso segurar?",["Claro.","Por um preço módico."],["Vou caminhar no seu ritmo.","Aceita pagamento em carinho?"]],
 ["kitchen","Você acha que farinha na roupa conta como ingrediente?",["Não, Ravi.","Depende do tamanho da bagunça."],["Droga. Eu estava tentando economizar.","A cozinha terá uma explicação muito científica."]],
 ["tomorrow","O que você quer fazer amanhã?",["Explorar.","Nada, só ficar juntas."],["Já estou imaginando aonde vamos.","Esse plano também é maravilhoso."]],
 ["treasure","Se eu escondesse uma lembrança nossa na cidade, onde você procuraria?",["Na colina.","Na sua casa."],["Você me conhece muito bem.","Pff! É um esconderijo óbvio demais."]],
 ["sweet_taste","Eu gosto muito de chocolate e brigadeiro. E você, o que escolheria?",["Chocolate também.","Biscoitos."],["Vamos dividir um dia desses.","Vou guardar essa informação importantíssima."]],
 ["safety","É bom poder andar pela cidade sem nenhuma missão nos esperando.",["Agora podemos escolher.","Não acostuma demais."],["Quero escolher você muitas vezes.","Pff, tarde demais."]],
 ["little_moment","Aposto que vamos lembrar de alguma bobagem de hoje daqui a muito tempo.",["Talvez dessa conversa.","Vou lembrar quando você falar menos."],["Então ela já valeu a pena.","Estou sendo atacada pela minha namorada."]]
];
export const RAVI_STAR_LINES=[
 "Parece uma concha cheia de estrelas. Eu queria guardar esse desenho num cantinho nosso.",
 "Essa pequena formação me lembra que até uma luz distante pode ajudar a encontrar o caminho.",
 "Um W no céu! Vamos fingir que é uma assinatura secreta da noite.",
 "Olha as três juntinhas. Aposto que elas jamais se perderiam uma da outra.",
 "Quatro pontinhos que parecem conversar entre si. Gosto de encontrar formas pequenas assim.",
 "Tem uma pontinha tão bonita nesse desenho. Não encosta, Mimi, talvez ele faça cócegas.",
 "É como se o céu tivesse desenhado asas. Eu gosto dessa ideia.",
 "Uma constelação pequenininha, mas não precisa ser grande para ser especial.",
 "Até de longe parece ter uma personalidade forte. Acho que combina com você, pff.",
 "O desenho fica tão bonito quando ligamos as estrelas. Obrigada por olhar comigo."
];
export function constellationGraph(points){
 const unique=[],indices=[],edges=[];
 for(const p of points){let i=unique.findIndex(q=>q[0]===p[0]&&q[1]===p[1]);if(i<0){i=unique.length;unique.push(p)}indices.push(i)}
 const key=(a,b)=>a<b?a+":"+b:b+":"+a;
 for(let j=1;j<indices.length;j++){const a=indices[j-1],b=indices[j];if(a!==b&&!edges.some(e=>key(...e)===key(a,b)))edges.push([a,b])}
 return {points:unique,edges,key};
}
export function createStarPuzzle(points){
 const graph=constellationGraph(points),links=[];
 return {...graph,links,get done(){return links.length===graph.edges.length},connect(a,b){
  if(a===b)return "same";const k=graph.key(a,b);
  if(links.some(e=>graph.key(...e)===k))return "repeat";
  if(!graph.edges.some(e=>graph.key(...e)===k))return "wrong";
  links.push([a,b]);return "ok";
 },hint(){return graph.edges.find(e=>!links.some(v=>graph.key(...v)===graph.key(...e)))||null}};
}
export function moonDetails(now=new Date()){
 const age=((now.getTime()-Date.UTC(2000,0,6,18,14))/86400000%29.530588853+29.530588853)%29.530588853;
 return {age,illumination:Math.round((1-Math.cos(age/29.530588853*Math.PI*2))*50),waxing:age<29.530588853/2};
}
