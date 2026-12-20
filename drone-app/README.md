# World Drone Simulator

Simulador de drone **virtual** sobre cidades reais em 3D (Google Photorealistic 3D Tiles), feito para iPhone: o
próprio celular é o controle. Você inclina, gira e levanta o aparelho, e o drone obedece, sem precisar ficar apertando
botões. No computador, usa-se teclado, mouse ou controle (gamepad).

Endereço depois de publicado: `https://pedroavelino993.github.io/Meus-estudos/drone/`

> É só um simulador. Não controla nenhum drone de verdade.

---

## 1. Como configurar a chave do Google (passo a passo)

As cidades 3D vêm da **Map Tiles API** do Google, que exige uma chave sua. O app pede a chave na primeira vez que
abre e a guarda **só no navegador do aparelho** (localStorage). Ela não fica no código do site nem vai para nenhum
servidor além do Google.

1. Abra o **Google Cloud Console** (console.cloud.google.com), entre com sua conta Google e crie um projeto.
2. Em **Faturamento**, vincule uma conta de faturamento ao projeto. O Google exige isso mesmo para usar só a cota
   gratuita.
3. Em **APIs e serviços › Biblioteca**, ative:
   - **Map Tiles API**, para o mapa 3D;
   - **Places API (New)**, para a busca de endereços com autocompletar.
4. Em **APIs e serviços › Credenciais**, clique em **Criar credenciais › Chave de API**.
5. **Restrinja a chave.** Isso é importante, porque chaves usadas no navegador ficam visíveis para quem abre o site:
   - *Restrições de aplicativo* → **Sites (referenciadores HTTP)** → adicione
     `https://pedroavelino993.github.io/*` (e `http://localhost:5173/*` se for testar no computador);
   - *Restrições de API* → marque só **Map Tiles API** e **Places API (New)**.
6. (Recomendado) Em **Cotas**, limite as requisições por dia. Em **Faturamento › Orçamentos e alertas**, crie um
   alerta de gasto.
7. Abra o simulador, cole a chave (começa com `AIza…`) e toque em **Salvar e abrir o mapa**.

Para trocar ou remover a chave: **Configurações › Mapa**.

Se algo estiver errado, o app mostra a causa em português e um botão que abre direto o campo da chave. Ele reconhece
estes casos:

- chave inválida;
- site não autorizado (referenciador);
- API desativada;
- faturamento desligado;
- cota esgotada;
- sem internet.

Para desenvolvimento local, também dá para usar a variável `VITE_GOOGLE_MAPS_KEY` num arquivo `.env.local`, que não
vai para o repositório.

### Por que não existe uma chave "secreta" no servidor

O site é estático (GitHub Pages), então não há servidor para guardar segredos. Por isso a chave é do próprio usuário,
fica só no aparelho e é protegida pelas restrições de referenciador e de API do passo 5. Nunca coloque uma chave sem
restrição no código.

## 2. Custos e limites (leia antes de usar muito)

O Google não oferece um teto automático de gastos. Os preços mudam, então confira a tabela oficial do
Google Maps Platform (seção *Map Tiles API* e *Places API*).

- **Mapa 3D (Photorealistic 3D Tiles)**
  - Cada vez que o simulador abre o mapa conta como uma sessão.
  - Há uma cota gratuita mensal (da ordem de mil sessões). Acima dela, a cobrança é por mil sessões.
- **Busca (Places API New)**
  - Autocompletar mais os detalhes do lugar contam como uma sessão de busca.
  - O app pede só os campos básicos (`location`, `formattedAddress`) para ficar na faixa mais barata.
- **Gratuito, sem chave**
  - Altitude do terreno, pela Open-Meteo, usada só para posicionar a câmera inicial.
  - Busca reserva, pelo OpenStreetMap/Nominatim, usada quando a busca do Google falha. Ela respeita o limite de 1
    pedido por segundo.

Dicas para gastar menos:

- Use a qualidade gráfica **Baixa** ou **Média**.
- Evite recarregar a página toda hora.
- Configure cotas diárias.

## 3. Cobertura 3D

O Google tem 3D fotorrealista em milhares de cidades, mas não em todo lugar. Fora dessas áreas, o mapa aparece com
relevo e imagem de satélite mais simples ou com pouca definição. Se a região escolhida não tiver boa cobertura:

- escolha um ponto próximo no centro da cidade (a cobertura costuma ser melhor nas áreas centrais);
- use um dos **lugares rápidos** da busca, que têm boa cobertura (Ponta Negra, Cristo Redentor, Paulista,
  Times Square, Torre Eiffel e outros);
- digite coordenadas direto na busca (`-5.8806, -35.1747`).

O app nunca usa imagens falsas no lugar de uma cidade real: o que aparece é sempre o dado geográfico do Google.

## 4. Como pilotar

### No iPhone (controle por movimento)

1. Abra o link no **Safari**. É preciso HTTPS, e o GitHub Pages já usa.
2. Busque um lugar e toque no mapa para escolher o ponto de decolagem.
3. Toque em **Ativar sensores e decolar**. O iPhone pede permissão para "Movimento e orientação": toque em
   **Permitir**.
4. **Calibre**: segure o celular na posição em que vai pilotar, toque em **Calibrar** e fique parado por 3 segundos.
5. Pilote:

| Movimento do celular | O que o drone faz |
|---|---|
| Inclinar para frente / para trás | Avança / recua |
| Inclinar para a esquerda / direita (girar o antebraço) | Vai para a esquerda / direita |
| Girar o celular na horizontal (como uma bússola) | Gira o drone (muda a direção) |
| Levantar / abaixar o celular | Sobe / desce (ou inclina a câmera, nas configurações) |
| Movimento rápido e curto (gesto) | Manobra: flip, roll ou giro de 360° |
| Voltar à posição neutra | O drone freia e fica parado no ar |

Também é possível:

- Recalibrar a qualquer momento pelo chip **Motion**, pelo menu de pausa ou pela tecla **K**.
- Ajustar em **Configurações › Controle**:
  - sensibilidade, zona morta, suavização e curva de resposta;
  - inverter eixos;
  - giro por velocidade ou absoluto;
  - gestos de manobra (liga/desliga e força);
  - função do movimento vertical.
- Trocar o modo de pilotagem:
  - **Movimento**;
  - **Toque**, com joysticks virtuais;
  - **Ambos**, que soma os dois.

Se o iPhone negar a permissão, o app passa automaticamente para os joysticks. Para liberar depois: feche a aba,
abra de novo e permita quando o Safari perguntar. Se não perguntar, vá em Ajustes › Apps › Safari › Avançado ›
Dados de Sites e apague os dados do site.

Instale como app: no Safari, toque em **Compartilhar › Adicionar à Tela de Início**. Abre em tela cheia.

### Botões na tela

- **Câmera**: alterna entre FPV, 3ª pessoa, cinemática e livre.
- **Manobra**: flip para frente e para trás, roll para a esquerda e a direita, loop, giro de 360°, órbita circular e
  meia-volta.
- **Casa**: volta para o ponto de decolagem e pousa sozinho.
- **Pousar / Decolar**.
- **Velocidade**: Cine, Normal, Sport ou Turbo.
- **Acelerar** e **Frear**, com botões para subir, descer e girar.
- **Pausar** e **Configurações**.

### No computador

| Tecla | Ação |
|---|---|
| W / S ou ↑ / ↓ | Frente / trás |
| A / D | Esquerda / direita |
| Q / E ou ← / → | Girar |
| Espaço / Shift | Subir / descer |
| X / Z | Acelerar / frear |
| R / F | Inclinar a câmera (gimbal) |
| 1 – 8 | Manobras |
| C | Trocar câmera |
| V | Trocar velocidade |
| H | Voltar para casa |
| T | Decolar / pousar |
| P ou Esc | Pausar |

Mouse:

- **Arrastar**: gira a câmera.
- **Roda do mouse**: aproxima e afasta.

Controle (gamepad padrão):

- Analógicos para pilotar.
- RT acelera e LT freia.
- Os botões disparam as ações.

## 5. O que o simulador faz

- **Física com inércia**
  - Acelera e freia aos poucos, inclina nas curvas e tem resistência do ar.
  - Modo estabilizado (para e paira ao soltar) ou manual (ATTI), além do modo cruzeiro.
  - Nunca teleporta.
- **Recursos de voo**
  - Bateria simulada de cerca de 22 minutos. Avisa em 20%, volta sozinho para casa em 10% e pousa em 0%.
  - Colisão com prédios e com o chão.
  - Limite de altitude.
  - Retorno automático para casa.
- **Painel na tela**
  - Velocidade, altitude, altura do solo e velocidade vertical.
  - Distância de casa, tempo de voo, bússola, coordenadas e minimapa com o rastro.
  - Bateria, sinal dos sensores e modo de pilotagem.
- **Som e imagem**
  - Som dos motores que muda com o empuxo e a velocidade.
  - Hélices animadas e tremor de câmera ajustável.
- **Gráficos**
  - Qualidade ajustável (Baixa, Média, Alta ou Automática).
  - Mostrador de FPS e memória usada.
- **Créditos**
  - Logo do Google e créditos dos dados do mapa sempre visíveis, como exigem os termos da Map Tiles API.

## 6. Arquitetura

```text
drone-app/                 código-fonte (React + TypeScript + Vite + Tailwind)
  src/sensors/             DeviceOrientation/DeviceMotion → comandos (calibração, filtros, gestos)
  src/sim/                 física do drone, manobras, mistura de entradas (testadas com Vitest)
  src/engine/              Three.js: mapa 3D (3d-tiles-renderer), câmeras, modelo do drone, geo (ENU/ECEF)
  src/audio/               som dos motores (Web Audio)
  src/ui/                  telas e HUD
  scripts/e2e.cjs          teste ponta a ponta com sensores emulados (Playwright)
drone/                     build publicado no GitHub Pages
```

Comandos (dentro de `drone-app/`):

```bash
npm install
npm run dev        # servidor local (abra no iPhone pela rede: precisa de HTTPS para os sensores)
npm test           # testes unitários (matemática dos sensores, física, geo)
npm run build      # gera ../drone
npx vite preview --port 4173 &  npm run e2e   # teste completo no navegador
```

O teste ponta a ponta não precisa de chave. Ele usa um tileset 3D público de amostra (CesiumGS) por meio de
`?tileset=URL&lat=..&lon=..` e imita a API do Google. Emula um iPhone com giroscópio e acelerômetro e confere estes
pontos:

- O pedido de permissão do iOS acontece no toque.
- A calibração funciona.
- O drone avança, vai para o lado, gira, sobe e freia conforme o celular se move.
- Movimentos normais não disparam manobras sem querer.
- A pausa congela a simulação.
- Os joysticks entram como reserva quando o sensor é negado.
- O teclado funciona no computador.
- A chave vai nas requisições, junto com a sessão.
- Os créditos do Google aparecem.
- O erro de chave inválida aparece claro.
- Não há sobreposição de botões em retrato nem em paisagem.

### Para testar os sensores no iPhone

O Safari só libera os sensores em HTTPS. Use o link publicado no GitHub Pages ou um túnel HTTPS para o servidor
local. O app tem a tela **Ver leitura dos sensores**, que mostra:

- os ângulos e a frequência de leitura (Hz);
- as barras de comando;
- o último gesto reconhecido.

## 7. Licenças e atribuições

- Mapa 3D © Google (Map Tiles API). O uso segue os termos do Google Maps Platform: logo e créditos visíveis, sem
  baixar nem guardar os blocos 3D fora do cache normal do navegador.
- Busca reserva © colaboradores do OpenStreetMap (Nominatim), com política de uso respeitada.
- Altitude do terreno: Open-Meteo (CC BY 4.0).
- Bibliotecas:
  - three.js (MIT) e 3d-tiles-renderer (Apache-2.0);
  - React (MIT);
  - lucide-react (ISC);
  - fontes Inter e JetBrains Mono (OFL).
