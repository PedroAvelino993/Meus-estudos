# MMA Legacy

Jogo de carreira de MMA em 2D para navegador (celular e computador). Publicado em `/mma/`.

## Como jogar

- **Nova carreira:** escolha nome, apelido, país, idade, categoria e estilo; depois rosto, cabelo, barba, tatuagens e o
  uniforme (short, estampa, luvas e roupa de entrada). A prévia mostra o lutador ao vivo.
- **Central da carreira:** três ações principais.
  - **Próxima luta:** propostas com o adversário, a bolsa e o prazo; contratos de organizações maiores e disputas de cinturão.
  - **Treinar:** quatro opções por semana com ilustração. Treinar custa dinheiro e cansa; recuperação, estudo do adversário
    e "dar aulas" (quando falta dinheiro) também contam como a semana.
  - **Avançar tempo:** descansar, avançar um mês ou ir direto até a luta. O tempo para quando surge algo importante.
- **Lutas:** escolha o plano de jogo (o treinador indica um), veja a entrada e a encarada, e decida nas pausas: defender
  queda, aproveitar abertura, sobreviver a um apuro, atacar finalização, conselho do córner. O botão Simular termina a luta.
- **Fora do octógono:** entrevistas, provocações, rivais, patrocínios (com exclusividade e campanhas), convites, treinadores
  e academias aparecem como cartões de evento. Os logos dos patrocinadores vão para o short (posição e tamanho editáveis)
  e para o painel das entrevistas.
- **Carreira:** Circuito Regional → Iron Cage FC → Global Combat → Zenith FC. Ranking por organização, campeões e lendas
  com carreiras próprias, idade a partir dos 30, lesões, dispensa após sequência de derrotas. A aposentadoria (a qualquer
  momento, ou obrigatória aos 42) mostra o resumo e o legado: Lutador comum, Campeão, Lenda ou Um dos maiores de todos os tempos.

Todos os nomes são fictícios. Em Configurações › Editar nomes dá para trocar o nome de qualquer lenda, campeão, rival ou
organização.

## Desenvolvimento

```bash
npm install
npm run dev        # servidor local
npm test           # motor de luta e simulação de carreiras longas
npm run build      # gera ../mma
npm run e2e        # testa a versão gerada no celular, celular deitado e computador
```

- `src/art/` — desenho dos lutadores: esqueleto com IK, corpo, cabeça, short, bandeiras, logos, poses e posições de solo.
- `src/fight/` — motor da luta (simulação por atributos e estilos), animação, octógono, câmera, árbitro e sons (Web Audio).
- `src/game/` — carreira: mundo de lutadores, ranking, ofertas, treino, patrocínio, eventos, rede social e salvamento.
- `src/ui/` — telas (menu, criação, central, luta, pós-luta, aposentadoria) e janelas.

Rotas de teste: `?gallery`, `?gallery=duo`, `?luta` e `?dir`.
