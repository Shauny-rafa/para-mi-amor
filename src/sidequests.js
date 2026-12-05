// Histórias opcionais N01–N10. Não alteram a progressão da campanha.
export const QUESTS=[
  {
    "id": "dona_celeste",
    "flag": "celeste",
    "name": "Dona Celeste",
    "title": "Uma receita que vale a pena lembrar",
    "intro": [
      [
        "CELESTE",
        "Deixei a receita aberta ao lado do forno e agora tem uma mancha bem em cima da ordem."
      ],
      [
        "MIMI",
        "Receitas também podem ser vítimas de acidentes."
      ],
      [
        "CELESTE",
        "O maior acidente é cozinhar sem ler."
      ],
      [
        "RAVI",
        "Eu me sinto pessoalmente atacada."
      ],
      [
        "CELESTE",
        "Você já queimou alguma coisa?"
      ],
      [
        "RAVI",
        "Ainda não provei que fui eu."
      ],
      [
        "CELESTE",
        "Se reconstruir a ordem, a receita volta para o meu caderno."
      ]
    ],
    "puzzle": {
      "title": "A Receita Esquecida",
      "steps": [
        [
          "Farinha",
          "Mel",
          "Frutas",
          "Misturar",
          "Assar"
        ]
      ],
      "answers": [
        [
          0,
          1,
          2,
          3,
          4
        ]
      ],
      "clue": "A base vem primeiro, a doçura em seguida, a fruta antes da colher, o forno por último.",
      "hints": [
        "Leia a pista do caderno.",
        "Base, doçura e fruta antes da colher.",
        "Farinha → Mel → Frutas → Misturar → Assar."
      ]
    },
    "after": [
      [
        "MIMI",
        "Eu nunca pensei tanto sobre uma colher."
      ],
      [
        "CELESTE",
        "A colher não liga. O bolo sim."
      ]
    ],
    "end": [
      [
        "CELESTE",
        "Funcionou. O cheiro está igual ao que eu lembrava."
      ],
      [
        "MIMI",
        "Aparentemente eu tenho talento para decifrar comida."
      ],
      [
        "CELESTE",
        "Então comece por aí antes de tentar decifrar o mundo."
      ]
    ],
    "reward": "Receita do bolo de memória e flor especial",
    "pickup": [
      [
        "lantern_square",
        192,
        256,
        "Flor especial de Celeste",
        "celeste_flower",
        1
      ]
    ]
  },
  {
    "id": "theo",
    "name": "Theo",
    "title": "Endereço que já não existe",
    "intro": [
      [
        "THEO",
        "Fiz uma coisa muito inteligente: coloquei três cartas na bolsa e esqueci qual vai em qual rua."
      ],
      [
        "MIMI",
        "Muito inteligente mesmo."
      ],
      [
        "THEO",
        "Obrigado. Eu mereço."
      ],
      [
        "THEO",
        "Uma delas tem um endereço antigo que ninguém usa mais. Quero arquivar certo, não sair batendo em porta errada."
      ]
    ],
    "puzzle": {
      "title": "Entregas embaralhadas",
      "steps": [
        [
          "Lua",
          "Estrela",
          "Sol"
        ]
      ],
      "answers": [
        [
          2,
          0,
          1
        ]
      ],
      "clue": "Manhã, noite, céu depois de escurecer.",
      "hints": [
        "Comece pela manhã.",
        "Sol antes da Lua.",
        "Sol → Lua → Estrela."
      ]
    },
    "after": [
      [
        "THEO",
        "Então era isso. O endereço ‘Rua do Pátio’ virou ‘Rua das Lanternas’."
      ],
      [
        "MIMI",
        "Um mistério resolvido pela prefeitura."
      ],
      [
        "THEO",
        "O pior tipo."
      ]
    ],
    "end": [
      [
        "THEO",
        "Terminei as entregas sem acordar uma família aleatória."
      ],
      [
        "MIMI",
        "Vitória coletiva."
      ]
    ],
    "coins": 25
  },
  {
    "id": "iris",
    "name": "Íris",
    "title": "Flores que teimam em crescer fora de ordem",
    "intro": [
      [
        "ÍRIS",
        "Quando ponho quatro cores juntas, sempre tem uma que rouba a cena."
      ],
      [
        "MIMI",
        "Isso parece um problema muito específico."
      ],
      [
        "ÍRIS",
        "O jardim é feito de problemas específicos."
      ],
      [
        "RAVI",
        "Eu apoio a flor dramática."
      ],
      [
        "ÍRIS",
        "Você tem cara de quem apoiaria."
      ]
    ],
    "puzzle": {
      "title": "Borda floral",
      "steps": [
        [
          "Roxa",
          "Azul",
          "Branca",
          "Rosa"
        ]
      ],
      "answers": [
        [
          1,
          3,
          0,
          2
        ]
      ],
      "clue": "O arco de Íris começa em azul, alterna para rosa, depois roxo e termina em branco.",
      "hints": [
        "Comece pelo azul.",
        "A rosa vem antes da roxa.",
        "Azul → Rosa → Roxa → Branca."
      ]
    },
    "station": [
      "garden_of_hours",
      504,
      568,
      "Canteiro de Íris"
    ],
    "end": [
      [
        "ÍRIS",
        "Olha como ficou!"
      ],
      [
        "MIMI",
        "Eu admito. Ficou bom."
      ],
      [
        "ÍRIS",
        "Pode colher as duas sementes extras do saquinho que ficou ao lado do canteiro."
      ]
    ],
    "reward": "2 sementes de flor-da-lua",
    "pickup": [
      [
        "garden_of_hours",
        560,
        568,
        "Saquinho de sementes",
        "moonflower_seed",
        2
      ]
    ]
  },
  {
    "id": "noa",
    "name": "Noa",
    "title": "A página que queria ser encontrada",
    "intro": [
      [
        "NOA",
        "Um livro foi guardado sem etiqueta e uma página de índice saiu do lugar."
      ],
      [
        "MIMI",
        "Isso é quase um crime aqui, né?"
      ],
      [
        "NOA",
        "Gravíssimo."
      ],
      [
        "RAVI",
        "Eu nunca me senti tão intimidada numa biblioteca."
      ]
    ],
    "puzzle": {
      "title": "Catálogo sem número",
      "steps": [
        [
          "Lua + Sol",
          "Estrela + Chave",
          "Lua + Chave",
          "Sol + Flor"
        ]
      ],
      "answers": [
        [
          2
        ]
      ],
      "clue": "Os dois símbolos, Lua e Chave, devem aparecer juntos no mesmo dorso.",
      "hints": [
        "Procure a Lua.",
        "Procure também a Chave.",
        "Escolha Lua + Chave."
      ]
    },
    "end": [
      [
        "NOA",
        "Pronto. O catálogo voltou a fazer sentido."
      ],
      [
        "MIMI",
        "Não achei que sentiria orgulho por uma etiqueta."
      ],
      [
        "NOA",
        "A biblioteca tem esse efeito."
      ]
    ],
    "reward": "Marcador literário",
    "pickup": [
      [
        "whisper_library",
        352,
        344,
        "Marcador literário",
        "literary_bookmark",
        1
      ]
    ]
  },
  {
    "id": "lumi",
    "name": "Lumi",
    "title": "Pequenos brilhos perdidos",
    "intro": [
      [
        "LUMI",
        "Eu escondi três brilhinhos para um jogo. Só esqueci onde terminei escondendo."
      ],
      [
        "MIMI",
        "Você perdeu seus próprios esconderijos."
      ],
      [
        "LUMI",
        "É uma habilidade avançada."
      ],
      [
        "RAVI",
        "Eu conheço um pouco desse estilo de organização."
      ]
    ],
    "targets": [
      [
        "glowwood_forest",
        296,
        416,
        "Brilhinho 1"
      ],
      [
        "glowwood_forest",
        472,
        424,
        "Brilhinho 2"
      ],
      [
        "glowwood_forest",
        592,
        408,
        "Brilhinho 3"
      ]
    ],
    "progress": [
      "Um.",
      "Dois.",
      "Três. Os brilhinhos são mais responsáveis do que a dona."
    ],
    "end": [
      [
        "LUMI",
        "Agora posso acender a clareira no festival."
      ],
      [
        "MIMI",
        "E você vai lembrar onde?"
      ],
      [
        "LUMI",
        "Se eu esquecer, você já sabe encontrar."
      ]
    ],
    "reward": "Registro da clareira iluminada"
  },
  {
    "id": "elio",
    "name": "Élio",
    "title": "Quatro lanternas, nenhuma paciência",
    "intro": [
      [
        "ÉLIO",
        "Preciso alinhar quatro lanternas antes da próxima festa. Mas toda vez que recuo para olhar, acho que uma está torta."
      ],
      [
        "MIMI",
        "Talvez esteja."
      ],
      [
        "ÉLIO",
        "Obrigado pela ajuda emocional."
      ],
      [
        "RAVI",
        "Eu acho todas lindas, inclusive a torta."
      ]
    ],
    "targets": [
      [
        "lantern_square",
        288,
        304,
        "Lanterna 1"
      ],
      [
        "lantern_square",
        360,
        304,
        "Lanterna 2"
      ],
      [
        "lantern_square",
        472,
        304,
        "Lanterna 3"
      ],
      [
        "lantern_square",
        560,
        304,
        "Lanterna 4"
      ]
    ],
    "confirm": "Endireitar",
    "progress": [
      "Uma.",
      "Duas.",
      "Três.",
      "Quatro. Eu virei funcionária pública de lanternas?"
    ],
    "end": [
      [
        "ÉLIO",
        "Agora sim. Parece que a praça está esperando alguém."
      ],
      [
        "MIMI",
        "Espero que essa pessoa aproveite."
      ]
    ],
    "reward": "Registro das lanternas alinhadas"
  },
  {
    "id": "marina",
    "name": "Marina",
    "title": "O caminho perto da água",
    "intro": [
      [
        "MARINA",
        "O caminho da margem ficou difícil de seguir depois que a vegetação cresceu."
      ],
      [
        "MIMI",
        "Tem alguma coisa perigosa?"
      ],
      [
        "MARINA",
        "Não, mas quem vier olhar o lago pode acabar circulando em volta do mesmo arbusto."
      ],
      [
        "RAVI",
        "Eu ia fazer isso. Provavelmente duas vezes."
      ]
    ],
    "targets": [
      [
        "reflection_lake",
        112,
        552,
        "Marco da margem A"
      ],
      [
        "reflection_lake",
        312,
        552,
        "Marco da margem B"
      ],
      [
        "reflection_lake",
        672,
        552,
        "Marco da margem C"
      ]
    ],
    "confirm": "Limpar marco",
    "progress": [
      "Um marco limpo.",
      "Mais um.",
      "Pronto. Um caminho de verdade."
    ],
    "end": [
      [
        "MARINA",
        "Obrigada. Agora o lago ficou mais fácil de visitar."
      ],
      [
        "MIMI",
        "Já era bonito. Só estava difícil de entender por onde ir."
      ]
    ],
    "coins": 20
  },
  {
    "id": "asteria",
    "name": "Astéria",
    "title": "A estrela que caiu duas vezes",
    "intro": [
      [
        "ASTÉRIA",
        "Anotei duas observações da mesma estrela. Agora as fichas parecem contraditórias."
      ],
      [
        "MIMI",
        "Isso soa familiar."
      ],
      [
        "ASTÉRIA",
        "No céu é normal que o ponto de vista mude. Precisamos ver os horários."
      ]
    ],
    "puzzle": {
      "title": "Dois registros",
      "steps": [
        [
          "Estrela 1",
          "Estrela 2",
          "Estrela 3",
          "Estrela 4"
        ],
        [
          "Estrela 1",
          "Estrela 2",
          "Estrela 3",
          "Estrela 4"
        ],
        [
          "22:30",
          "20:15"
        ]
      ],
      "answers": [
        [
          2
        ],
        [
          2
        ],
        [
          1
        ]
      ],
      "prompts": [
        "Carta estelar A — estrela registrada nº 3",
        "Carta estelar B — estrela registrada nº 3",
        "Qual observação ocorreu primeiro?"
      ],
      "clue": "A mesma estrela foi vista duas vezes. Compare as fichas e os horários.",
      "hints": [
        "É uma única estrela.",
        "A estrela é a número 3 nas duas cartas.",
        "Estrela 3, estrela 3, 20:15."
      ]
    },
    "end": [
      [
        "ASTÉRIA",
        "Era a mesma estrela vista em dois momentos. Eu tinha trocado as datas."
      ],
      [
        "RAVI",
        "Mistério resolvido sem relógio mágico. Um feito raro."
      ],
      [
        "MIMI",
        "Temos que comemorar."
      ]
    ],
    "coins": 30
  },
  {
    "id": "silas",
    "name": "Silas",
    "title": "Os registros da estação",
    "intro": [
      [
        "SILAS",
        "Esses registros são de quando a estação recebia visitantes comuns."
      ],
      [
        "MIMI",
        "E não apenas relógios que fazem perguntas?"
      ],
      [
        "SILAS",
        "Exatamente."
      ]
    ],
    "targets": [
      [
        "instant_station",
        152,
        336,
        "Ficha histórica — página 1"
      ],
      [
        "instant_station",
        304,
        352,
        "Ficha histórica — página 2"
      ],
      [
        "instant_station",
        472,
        344,
        "Ficha histórica — página 3"
      ]
    ],
    "ordered": true,
    "confirm": "Organizar ficha",
    "progress": [
      "Página 1.",
      "Página 2.",
      "Página 3."
    ],
    "end": [
      [
        "SILAS",
        "Houve uma época em que a parte mais estranha daqui era perder a chave."
      ],
      [
        "MIMI",
        "Honestamente, eu preferia."
      ]
    ],
    "reward": "Registro histórico da estação"
  },
  {
    "id": "pipo",
    "name": "Pipo",
    "title": "Três desenhos escondidos",
    "intro": [
      [
        "PIPO",
        "Escondi três desenhos. Ninguém achou."
      ],
      [
        "MIMI",
        "Você contou para alguém?"
      ],
      [
        "PIPO",
        "Ainda não."
      ],
      [
        "MIMI",
        "O mistério se aprofunda."
      ],
      [
        "PIPO",
        "Você quer procurar?"
      ]
    ],
    "targets": [
      [
        "hydrangea_district",
        496,
        568,
        "Desenho de Pipo — bairro"
      ],
      [
        "lantern_square",
        448,
        352,
        "Desenho de Pipo — praça"
      ],
      [
        "garden_of_hours",
        424,
        584,
        "Desenho de Pipo — jardim"
      ]
    ],
    "progress": [
      "Esse aqui é um gato?",
      "Mais um desenho.",
      "Achei os três."
    ],
    "after": [
      [
        "PIPO",
        "É uma nuvem."
      ],
      [
        "MIMI",
        "Muito boa nuvem."
      ],
      [
        "RAVI",
        "Parece um gato que virou nuvem. Eu compraria."
      ]
    ],
    "end": [
      [
        "PIPO",
        "Você encontrou todos!"
      ],
      [
        "MIMI",
        "Três obras-primas muito difíceis de classificar."
      ],
      [
        "PIPO",
        "Ganhei do meu próprio jogo."
      ]
    ],
    "coins": 15
  }
];
export function questStatus(state,q){return state.sidequests?.[q.id]||{stage:"new",found:[],picked:[]}}
export function questObjects(state){
 const result=[];
 for(const q of QUESTS){
  const s=questStatus(state,q);
  const add=(p,i,kind)=>{if(p[0]===state.map)result.push({x:p[1],y:p[2],r:18,name:p[3],sidequest:q.id,index:i,kind})};
  if(s.stage==="active"){
   if(q.station)add(q.station,0,"puzzle");
   (q.targets||[]).forEach((p,i)=>{if(!s.found.includes(i))add(p,i,"target")});
  }
  if(s.stage==="done")(q.pickup||[]).forEach((p,i)=>{if(!s.picked.includes(i))add(p,i,"reward")});
 }
 return result;
}
export function createSidequests({getState,save,beats,choose,say,clearInputs,raviPresent,mapName}){
 const dialog=document.createElement("dialog");dialog.id="sidequest-puzzle";dialog.setAttribute("aria-label","Enigma opcional");
 dialog.innerHTML='<h2></h2><p class="quest-clue"></p><p class="quest-prompt"></p><div class="quest-answers"></div><p class="quest-feedback" aria-live="polite"></p><div class="quest-actions"><button data-act="hint">Dica</button><button data-act="reset">Reiniciar</button><button data-act="solve">Mostrar solução</button><button data-act="exit">Sair</button></div>';
 document.body.append(dialog);
 const board=dialog.querySelector(".quest-answers"),feedback=dialog.querySelector(".quest-feedback"),prompt=dialog.querySelector(".quest-prompt");
 let current=null,step=0,seq=[],hints=0,done=null;
 const get=q=>{const state=getState();state.sidequests??={};return state.sidequests[q.id]??={stage:"new",found:[],picked:[]}};
 const lines=arr=>(arr||[]).filter(([who])=>who!=="RAVI"||raviPresent());
 const play=(arr,cb)=>beats(lines(arr),cb);
 const finishPuzzle=()=>{if(!dialog.open)return;const cb=done;done=null;dialog.close();current=null;clearInputs();cb?.()};
 const render=()=>{
  board.replaceChildren();const p=current.puzzle;prompt.textContent=p.prompts?.[step]||"Selecione na ordem correta.";
  p.steps[step].forEach((label,i)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.disabled=seq.includes(i);b.onclick=()=>{
   const ans=p.answers[step];if(ans[seq.length]!==i){seq=[];step=0;feedback.textContent="Tente novamente. Nenhum progresso foi perdido fora do enigma.";render();return}
   seq.push(i);if(seq.length===ans.length){step++;seq=[];if(step===p.steps.length){finishPuzzle();return}}
   feedback.textContent="Certo!";render()
  };board.append(b)})
 };
 function openPuzzle(q,cb){current=q;step=0;seq=[];hints=0;done=cb;dialog.querySelector("h2").textContent=q.puzzle.title;dialog.querySelector(".quest-clue").textContent=q.puzzle.clue;feedback.textContent="";render();dialog.showModal()}
 const closePuzzle=()=>{done=null;current=null;dialog.close();clearInputs()};
 dialog.querySelector('[data-act="hint"]').onclick=()=>{if(current)feedback.textContent=current.puzzle.hints[Math.min(hints++,2)]};
 dialog.querySelector('[data-act="reset"]').onclick=()=>{if(current){step=0;seq=[];feedback.textContent="";render()}};
 dialog.querySelector('[data-act="solve"]').onclick=()=>{if(current){feedback.textContent=current.puzzle.hints[2];if(window.confirm("Concluir este enigma com a solução?"))finishPuzzle()}};
 dialog.querySelector('[data-act="exit"]').onclick=closePuzzle;dialog.addEventListener("cancel",e=>{e.preventDefault();closePuzzle()});
 function ready(q){const s=get(q);s.stage="ready";save();play(q.after,()=>say("MISSÃO","Volte a falar com "+q.name+".",clearInputs))}
 function complete(q){play(q.end,()=>{
  const s=get(q);if(s.stage==="done")return;s.stage="done";const st=getState();st.flags??={};st.flags["npc_"+(q.flag||q.id)+"_done"]=true;
  if(q.id==="dona_celeste")st.flags.recipe_memory_cake_unlocked=true;
  if(q.coins)st.coins=(Number.isFinite(st.coins)?st.coins:200)+q.coins;
  st.journal??={};const discoveries=st.journal.discoveries??=[];const label="História do morador: "+q.title;if(!discoveries.includes(label))discoveries.push(label);
  save();say("MISSÃO CONCLUÍDA",q.title+(q.coins?" · +"+q.coins+" ✧":q.reward?" · "+q.reward:""),clearInputs)
 })}
 function start(q){play(q.intro,()=>choose("MIMI","",[ "Ajudar "+q.name,"Agora não"],i=>{if(i!==0){clearInputs();return}get(q).stage="active";save();if(q.puzzle&&!q.station)openPuzzle(q,()=>ready(q));else say("MISSÃO","Acompanhe o objetivo no menu de missões.",clearInputs)}))}
 function talk(id){const q=QUESTS.find(q=>q.id===id);if(!q)return false;const s=questStatus(getState(),q);if(s.stage==="done")return false;
  if(s.stage==="new"){start(q);return true}
  if(s.stage==="ready"){complete(q);return true}
  if(q.puzzle&&!q.station){choose("MIMI","",["Continuar missão","Agora não"],i=>{if(i===0)openPuzzle(q,()=>ready(q));else clearInputs()});return true}
  say(q.name.toUpperCase(),objective(q),clearInputs);return true
 }
 function objective(q){const s=questStatus(getState(),q);if(s.stage==="done"){const pending=(q.pickup||[]).filter((p,i)=>!s.picked.includes(i));return pending.length?"Recolha "+pending.map(p=>p[3]+" em "+mapName(p[0])).join(", "):"Concluída"}
  if(s.stage==="ready")return "Volte a falar com "+q.name+".";
  if(s.stage==="new")return "Converse com "+q.name+".";
  if(q.puzzle)return q.station?"Vá até "+q.station[3]+" em "+mapName(q.station[0])+".":"Converse com "+q.name+" para resolver o enigma.";
  const remaining=q.targets.filter((p,i)=>!s.found.includes(i));return s.found.length+"/"+q.targets.length+" · "+[...new Set(remaining.map(p=>mapName(p[0])))].join(", ")+(q.ordered?" · ordem das páginas 1 → 2 → 3":"");
 }
 function interact(o){const q=QUESTS.find(q=>q.id===o.sidequest);if(!q)return;const s=get(q);
  if(o.kind==="puzzle"&&s.stage==="active"){openPuzzle(q,()=>ready(q));return}
  if(o.kind==="target"&&s.stage==="active"&&!s.found.includes(o.index)){
   if(q.ordered&&o.index!==s.found.length){say("MIMI","Melhor organizar as páginas na ordem dos números.",clearInputs);return}
   const collect=()=>{s.found.push(o.index);const n=s.found.length;const last=n===q.targets.length;if(last)s.stage="ready";save();say("MIMI",q.progress?.[n-1]||"Pronto.",()=>{if(last){play(q.after,()=>say("MISSÃO","Volte a falar com "+q.name+".",clearInputs))}else clearInputs()})};
   if(q.confirm)choose("MIMI","",[q.confirm,"Agora não"],i=>{if(i===0)collect();else clearInputs()});else collect();return
  }
  if(o.kind==="reward"&&s.stage==="done"&&!s.picked.includes(o.index)){
   const p=q.pickup[o.index],st=getState();s.picked.push(o.index);st.inventory??={};const inv=st.inventory.common??=[];for(let i=0;i<p[5];i++)inv.push(p[4]);save();say("DESCOBERTA",p[3]+(p[5]>1?" × "+p[5]:"")+" obtido.",clearInputs)
  }
 }
 function renderJournal(container){
  container.replaceChildren();const st=getState();const summary=document.createElement("p");summary.textContent=QUESTS.filter(q=>questStatus(st,q).stage==="done").length+"/10 histórias concluídas · "+(Number.isFinite(st.coins)?st.coins:200)+" ✧";container.append(summary);
  for(const q of QUESTS){const s=questStatus(st,q),item=document.createElement("section"),heading=document.createElement("h3"),detail=document.createElement("p");heading.textContent=q.name+" — "+q.title;detail.textContent=({new:"Disponível ao encontrar o morador",active:"Em andamento",ready:"Pronta para concluir",done:"Concluída"})[s.stage]+" · "+objective(q);item.append(heading,detail);container.append(item)}
 }
 return {talk,interact,renderJournal,get open(){return dialog.open}};
}
// Fichas do Silas: ícone em pixel art de alto contraste, numerado de 1 a 3.
function drawSilasSheet(ctx,o){
 const x=Math.round(o.x),y=Math.round(o.y)-29;
 // Sombra e contorno escuro para leitura sobre qualquer piso.
 ctx.fillStyle="rgba(25,18,37,.6)";ctx.fillRect(x-12,y+2,26,28);
 ctx.fillStyle="#f4cfff";ctx.fillRect(x-11,y-1,22,28);
 ctx.fillStyle="#352640";ctx.fillRect(x-10,y,20,26);
 ctx.fillStyle="#fff6df";ctx.fillRect(x-8,y+2,16,22);
 // Dobra e linhas do documento.
 ctx.fillStyle="#c4afce";ctx.fillRect(x+3,y+2,5,5);
 ctx.fillStyle="#785c86";ctx.fillRect(x-5,y+5,6,2);ctx.fillRect(x-5,y+9,10,2);
 ctx.fillStyle="#352640";ctx.fillRect(x-6,y+13,12,10);
 const digits=["010/110/010/010/111","110/001/010/100/111","110/001/010/001/110"];
 ctx.fillStyle="#ffffff";
 (digits[o.index]||digits[0]).split("/").forEach((line,j)=>[...line].forEach((bit,i)=>{if(bit==="1")ctx.fillRect(x-3+i*2,y+13+j*2,2,2)}));
 // Pequeno ponto no chão indica a posição real de interação.
 ctx.fillStyle="#fff1b4";ctx.fillRect(x-2,o.y-2,4,3);
}
export function drawQuestMarkers(ctx,state,camera){
 ctx.save();ctx.translate(-camera.cx,-camera.cy);
 for(const o of questObjects(state)){
  if(o.sidequest==="silas"&&o.kind==="target"){drawSilasSheet(ctx,o);continue}
  ctx.fillStyle=o.kind==="reward"?"#f9e0a0":"#d6b7f4";ctx.fillRect(o.x-2,o.y-10,4,4);ctx.fillStyle="#fff";ctx.fillRect(o.x-1,o.y-11,2,2)
 }
 ctx.restore();
}
