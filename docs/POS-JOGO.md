# Pós-jogo — Só mais uma noite

O campo de nome personalizado do buquê foi retirado. O cartão, o laço e a posição das flores são guardados junto com o buquê.

## Integração
- Ativo exclusivamente quando a campanha marca `flags.postgame_active`, em ambos os finais. Dados adicionais permanecem em `state.postgame` no mesmo slot. Não modifica o identificador do final.
- Ciclo de 900 segundos de jogo ativo, sem relógio visível; diálogos e interfaces pausam o tempo. NPCs normais continuam acessíveis. Quando não acompanha Mimi, Ravi fica em um ponto fixo à direita da escada da casa roxa (mapa Distrito das Hortênsias, coordenadas 215,580), independentemente do horário. A espera de cenas da campanha permanece inalterada.
- Encontros escolhidos pelo diálogo com Ravi. Cozinhar fica restrito à casa da Mimi; a astronomia interativa só abre à noite na Colina. Outras atividades são diálogos e interações contextuais; observar as estrelas em um encontro de dia não abre o minigame.
- Receita, presentes, descobertas, escolhas e composições gravados no save; sem afinidade, ranking ou penalidades culinárias.
- Preço inicial de flores: 4 Lúmen; receitas compráveis: 12 Lúmen. Preços de doces/presentes são iniciais e ajustáveis. Alguns itens são encontrados pelo mapa ou aprendidos com NPCs.
- 107 recortes do material fornecido, com remoção do fundo branco por alpha e máscara de componentes. A folha densa pode exigir retoques manuais em recortes específicos.
- Constelações são representações estilizadas; fase lunar é uma estimativa pela data real, usando mês sinódico médio.
- Recompensas de encontros são diálogos. A recompensa pelas dez constelações é uma carta, guardada como item especial.

## Validação
Testar em uma partida nova (sem opções de pós-jogo), em saves antigos concluídos pelos dois finais, e em PC/Android. Verificar navegação pelos oito mapas, convite/dispensa de Ravi, passagem dia/noite, dormir, pausas, receitas, floricultura, arraste por mouse e toque, inventário, entrega e persistência, todas as constelações, carta e repetição de diálogos.
