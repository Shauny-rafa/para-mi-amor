# Culinária interativa de Mimi

A culinária do pós-jogo usa gestos por toque ou mouse e compõe exclusivamente sprites rasterizados (os assets fornecidos pela autora em comidas.zip e complementos originais) com animação por gestos, sem ilustrações vetoriais de alimentos ou utensílios. A campanha anterior não muda. Veja o [catálogo de todos os assets](ASSETS-CULINARIA.md).

## Mecânicas
- Cortar: deslizar nos guias sobre tomate/frutas.
- Misturar: fazer círculos dentro da tigela.
- Ovo: arrastar até a borda e puxar a casca.
- Peneirar: sacudir lateralmente.
- Despejar: arrastar os recipientes na ordem indicada e manter sobre a tigela até esvaziá-los.
- Amassar: pressionar e arrastar; abrir: rolar lateralmente.
- Moldes: escolher e marcar três biscoitos.
- Panqueca: deslizar para cima duas vezes.
- Forno: ajustar temperatura simulada e iniciar o preparo.
- Chocolate: ajustar aquecimento e mexer em círculos.
- Recheio: espalhar com movimentos de espátula.
- Sanduíche: arrastar as camadas destacadas ao pão.
- Confeitar e enfeitar: desenhar e posicionar itens livremente; são etapas opcionais sem avaliação.
- Utensílios seguem os gestos e o preparo tem animações.

## Compatibilidade
O livro contém 10 receitas; a receita de chá foi removida a pedido da autora, sem apagar itens preparados ou o encontro de tomar chá. Os demais identificadores de receitas e seus desbloqueios permanecem. Os pratos novos guardam a composição, formato, cobertura e enfeites no mesmo inventário. Pratos antigos continuam visíveis, usando seu formato anterior. Ingredientes continuam gratuitos; erros não retiram itens nem impõem nota/punição.

## Verificação
Testar Biscoitos para peneira, despejo, mistura, massa, molde, forno e decoração. Testar Panquecas para ovos e frigideira; Sanduíches para corte, recheio e montagem; Chocolate quente para derretimento. Guardar e revisitar pratos no inventário, entregar a Ravi, cozinhar durante encontro e conferir os controles em PC e Android.

A lógica de todas as 15 etapas e a renderização dos estados foram exercitadas localmente por testes automatizados; o teste de toque físico e a publicação pelo Pages ainda exigem verificação.

## Revisão visual — sprites rasterizados
Os desenhos de alimentos e utensílios anteriores foram removidos. Os três atlas complementares originais têm 52 sprites (pratos, ingredientes, utensílios, massas cruas, moldes metálicos e confeitos; 20 + 16 + 16). Os assets enviados pela autora continuam sendo usados nas tigelas, pratos, utensílios e ingredientes compatíveis. A cobertura é composta com uma textura rasterizada colorida e recortada pela silhueta da comida. A interface e as guias de gesto permanecem funcionais. Os pratos guardados antes da revisão também são renderizados com sprites novos. Os sprites complementares são originais, não reproduções de assets de um jogo existente.

Na etapa de assar, o aparelho roxo enviado pela autora substitui o forno complementar. Permanece fechado e não há ilustração de comida no interior ou ao lado durante a etapa. A temperatura e o progresso continuam simulados pelo minigame.
