# AEROVIA — simulador de companhia aérea

Jogo web (desktop e celular) de evolução e gerenciamento de uma companhia aérea. Você começa com um ATR 72-600 e US$ 6 milhões. O objetivo é virar uma rede global com centenas de rotas.

## Como rodar

```bash
npm install
npm run dev          # desenvolvimento em http://localhost:5173
npm run build        # gera a versão final em ../aerovia
npm test             # testes de unidade e de balanceamento (vitest)
npx vite preview --port 4317 &   # serve a build
npm run e2e          # teste de ponta a ponta no navegador (precisa do playwright)
```

Para testar uma partida longa: `DAYS=720 DIAG=1 npx vitest run src/test/balance.test.ts`.

## Pastas

| Pasta | O que tem |
|---|---|
| `src/data` | Dados: aeroportos (`airports.json`, 1.434 aeroportos reais), aeronaves (`aircraft.ts`), níveis, melhorias e concorrentes |
| `src/engine` | Motor: tempo, voos, demanda, economia, IA dos concorrentes, metas e save. Não depende de React |
| `src/map` | Mapa-múndi em canvas: países, rotas em arco de círculo máximo, aviões em movimento, zoom e arrastar |
| `src/screens` | As 10 telas do menu, mais a tela inicial, as configurações e o layout |
| `src/panels` | Painéis de detalhe: aeroporto, rota, avião, ficha do modelo, compra, planejador de rotas e concorrentes |
| `src/ui` | Componentes, gráficos, formatação e foto/silhueta das aeronaves |
| `src/test` | Testes de unidade e um robô que joga meses e confere se a progressão funciona |
| `scripts` | Scripts que montam os dados de aeroportos e o teste e2e |

## Como adicionar um avião

Acrescente um objeto em `AIRCRAFT` (`src/data/aircraft.ts`). Ele tem duas partes:

- `facts`: só dados publicados, com a fonte de cada um. Turboélices usam potência em **SHP**; jatos usam empuxo em **kN**.
- `game`: valores de simulação (preço no jogo, consumo, custos, nível de liberação). São estimativas e aparecem marcadas assim.

A foto precisa ser do modelo exato, tirada do Wikimedia Commons, com autor e licença. Sem foto, use `photo: null`: o jogo mostra uma silhueta com o aviso "ilustração substituta".

## Fontes de dados

- **Aeroportos:** OurAirports (domínio público) para coordenadas e códigos. Passageiros por ano vêm da Wikipédia. Quando não há número publicado, o jogo estima e marca com "≈".
- **Aeronaves:** fichas dos fabricantes e Wikipédia. As fontes aparecem na ficha de cada modelo.
- **Mapa:** Natural Earth via `world-atlas`.

## Limitações conhecidas

- As fotos são carregadas do Wikimedia Commons na hora. Sem internet, ou com o site bloqueado, aparece a silhueta substituta.
- Preços e custos operacionais são estimativas de jogo, não valores oficiais.
- As companhias concorrentes são fictícias.
