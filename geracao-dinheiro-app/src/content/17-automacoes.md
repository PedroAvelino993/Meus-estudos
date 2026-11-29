:::hook
Em muitas empresas, alguém passa horas por semana copiando dados de um formulário para uma planilha, mandando a mesma mensagem de confirmação e lembrando clientes de pagamentos. Cada uma dessas tarefas pode virar uma automação — e cada hora devolvida ao dono tem valor real.
:::

## A oportunidade

Automação é fazer sistemas conversarem sozinhos: quando algo acontece em um lugar (um formulário é enviado, um pagamento é aprovado, uma mensagem chega), uma ação acontece em outro (uma linha é criada na planilha, um e-mail é enviado, uma tarefa é aberta). Ferramentas visuais permitem montar esses fluxos **sem escrever código**, ligando blocos.

Exemplos de automações vendáveis para pequenas empresas:

- **Captação de contatos:** formulário do site → planilha → aviso no e-mail ou WhatsApp do vendedor.
- **Confirmações e lembretes** de agendamento por e-mail.
- **Organização de pedidos:** pedidos de formulário → planilha com status → resumo diário.
- **Respostas iniciais com IA:** classificar mensagens e sugerir respostas para revisão humana.
- **Relatórios automáticos:** resumo semanal de vendas ou atendimentos.
- **Onboarding de clientes:** quando um contrato é fechado, cria pastas, envia boas-vindas e abre tarefas.

Por que alguém paga: porque automação **economiza horas todo mês e reduz erros**. O potencial de lucro está em projetos de implementação e, principalmente, em planos de manutenção — automações precisam ser monitoradas e ajustadas.

:::warn É o capítulo mais técnico
Automação exige lógica, paciência para testar e responsabilidade com dados de clientes. Comece com fluxos simples para você mesmo antes de vender. É também um dos caminhos com maior potencial de crescimento justamente por isso.
:::

## O que você precisa

### Habilidades
- **Pensamento em processos:** desenhar o passo a passo atual e o ideal.
- **Lógica básica:** gatilhos, ações, condições ("se… então…"), filtros e laços.
- **Planilhas:** organizar dados em colunas, fórmulas simples, validação.
- **Noções de APIs e webhooks:** como sistemas enviam dados uns para os outros.
- **Testes e documentação:** prever o que pode dar errado e registrar como tudo funciona.
- **Proteção de dados:** entender e aplicar a LGPD no básico.

### Equipamentos
Computador obrigatório. As ferramentas têm planos gratuitos com limite de execuções por mês, suficientes para aprender e para projetos pequenos.

## Ferramentas

:::tools
- [Make](https://www.make.com) | Plataforma visual para criar automações ligando aplicativos em "cenários". | Comece com cenários de 2 a 3 módulos (formulário → planilha → e-mail) e use a função de execução de teste para ver os dados passando.
- [n8n](https://n8n.io) | Ferramenta de automação com editor visual, que pode ser usada na nuvem ou instalada no próprio servidor. | Boa para fluxos mais complexos e com IA; explore os modelos prontos da comunidade antes de montar do zero.
- [Zapier](https://zapier.com) | Plataforma de automação com milhares de integrações prontas. | Útil quando o cliente já usa aplicativos populares; monte "Zaps" simples e verifique o limite de tarefas do plano.
- [Google Sheets](https://www.google.com/sheets/about/) | Planilhas on-line que servem como base de dados simples para muitas automações. | Defina colunas fixas, uma linha por registro e uma coluna de status (novo, em andamento, concluído).
- [Google Forms](https://www.google.com/forms/about/) | Formulários gratuitos que alimentam planilhas automaticamente. | Use como entrada de dados nos primeiros projetos; inclua aviso sobre o uso dos dados.
- [ChatGPT](https://chatgpt.com) | Assistente de IA que ajuda a planejar fluxos, escrever fórmulas e explicar mensagens de erro. | Cole a mensagem de erro e o desenho do fluxo e peça uma explicação passo a passo; confira sempre a solução em teste.
- [Claude](https://claude.ai) | Assistente de IA útil para revisar a lógica de processos, documentar automações e criar rascunhos de texto. | Peça para transformar o fluxo em documentação clara para o cliente; para usar IA dentro das automações, comece por classificação ou rascunhos sempre revisados por uma pessoa.
:::

## Como conseguir clientes

- **Comece por quem você já atende** (sites, marketing local, vídeos): você conhece o processo e vê as tarefas repetitivas.
- **Pergunte "o que você faz toda semana que é sempre igual?"** — a resposta é a sua proposta.
- **Mostre um vídeo curto de uma automação funcionando** (com dados fictícios). Ver o fluxo acontecendo convence mais do que explicar.
- **Foque em segmentos com muitos agendamentos e contatos:** clínicas, escolas de idiomas, academias, prestadores de serviço.

:::msg E-mail Proposta de diagnóstico de processos
Assunto: Uma ideia para economizar horas no atendimento da [empresa]

Olá, [nome]! Sou [seu nome] e crio automações simples para pequenas empresas — por exemplo, fazer os contatos do formulário do site irem direto para uma planilha organizada, com aviso automático para a equipe.

Gravei um vídeo de 1 minuto mostrando um exemplo com dados fictícios: [link].

Se fizer sentido, posso fazer um diagnóstico gratuito de 20 minutos para listar as tarefas repetitivas que poderiam ser automatizadas. Que tal?

[seu nome] · [contato do responsável, se aplicável]
:::

## Execução passo a passo

:::steps
- Aprenda o básico em uma ferramenta | Escolha Make ou n8n e faça os tutoriais oficiais; automatize algo da sua rotina (ex.: tarefas da escola).
- Monte 3 automações de portfólio | Captação de contatos, lembrete de agendamento e relatório semanal, com dados fictícios. Grave vídeos curtos de cada uma.
- Faça o diagnóstico do cliente | Desenhe o processo atual: quem faz o quê, quanto tempo leva, onde há erros.
- Proponha o fluxo ideal | Desenhe o novo processo com gatilhos e ações; estime as horas economizadas.
- Defina escopo e acessos | Quais sistemas serão conectados; as contas devem ser do cliente, com você como convidado.
- Construa em ambiente de teste | Use dados fictícios; nunca teste com dados reais de clientes do seu cliente.
- Teste cenários de erro | Campo vazio, dado duplicado, sistema fora do ar, formato errado. O que acontece?
- Documente | Um documento com o desenho do fluxo, o que cada etapa faz, onde estão as contas e o que fazer se parar.
- Coloque em produção acompanhado | Primeira semana com monitoramento diário.
- Treine e ofereça manutenção | Mostre ao cliente como verificar se está funcionando e proponha o plano mensal.
:::

:::flow
- Formulário enviado
- Linha criada na planilha
- Filtro: contato válido?
- Aviso para a equipe
- E-mail de confirmação ao interessado
- Resumo semanal automático
:::

:::legal Proteção de dados (LGPD)
A **Lei Geral de Proteção de Dados** (Lei 13.709/2018) se aplica a quem trata dados pessoais — nome, telefone, e-mail, CPF. Em automações: colete só o necessário, informe para que os dados serão usados, guarde-os em contas do cliente (não nas suas), limite quem tem acesso e apague dados de teste. **Nunca** envie dados sensíveis (saúde, por exemplo) para ferramentas de IA sem autorização expressa e avaliação do cliente.
:::

## Como cobrar

Cobre pelo **valor do tempo economizado**, não pelo número de blocos do fluxo.

:::price
- Automação simples | Um fluxo com 2 a 4 etapas (ex.: formulário → planilha → aviso), testes e documentação. | R$ 400 – 900
- Pacote de processos | 3 a 5 automações integradas para um setor (atendimento, agendamento, relatórios). | R$ 1.500 – 4.000 | Mais vendido
- Manutenção | Monitoramento, ajustes, correções e uma melhoria por mês. | R$ 200 – 600/mês
:::

:::chart h Exemplo hipotético de horas economizadas por mês em uma clínica
- Copiar contatos para a planilha | 8 | 8 h
- Confirmar agendamentos | 10 | 10 h
- Montar relatório semanal | 4 | 4 h
> Estimativa ilustrativa para mostrar como apresentar valor ao cliente. Meça o tempo real com o próprio cliente no diagnóstico.
:::

## Como se destacar

- **Documentação impecável:** o cliente não pode ficar refém de você.
- **Testes de erro** e alertas quando algo falha.
- **Linguagem de negócio:** fale em horas economizadas e erros evitados, não em "webhooks".
- **Segurança:** acessos de convidado, senhas fora de mensagens, dados mínimos.
- **Painel simples** para o cliente acompanhar o que a automação fez.

## Como escalar

1. **Modelos por segmento** (clínicas, escolas, lojas) que você adapta rapidamente.
2. **Parcerias com quem faz sites e marketing**, que recebem pedidos de automação.
3. **Planos de manutenção** em todos os projetos.
4. **Automações com IA** (classificação de mensagens, rascunhos de respostas), sempre com revisão humana.
5. **Evolua para programação** (JavaScript ou Python) para projetos maiores.

## Primeiros sete dias

:::days
- Dia 1 | Crie conta gratuita no Make ou no n8n e conclua o tutorial inicial.
- Dia 2 | Automatize algo seu: formulário → planilha → e-mail para você.
- Dia 3 | Monte a automação de captação de contatos com dados fictícios.
- Dia 4 | Monte a de lembrete de agendamento e teste 5 cenários de erro.
- Dia 5 | Escreva a documentação de uma automação e grave um vídeo de 1 minuto.
- Dia 6 | Liste 10 empresas (ou seus clientes atuais) com tarefas repetitivas.
- Dia 7 | Envie 5 propostas de diagnóstico gratuito.
:::

## Erros que devem ser evitados

- **Testar com dados reais** de pessoas.
- **Criar contas no seu nome** para a empresa do cliente.
- **Não prever erros:** uma automação que falha em silêncio é pior do que nenhuma.
- **Automatizar um processo ruim:** primeiro organize o processo, depois automatize.
- **Deixar a IA responder clientes sozinha** sem revisão, especialmente em saúde, finanças ou temas sensíveis.
- **Entregar sem documentação.**

## Exemplo prático

:::case Lucas, 17 anos, e a escola de idiomas
Lucas já fazia o site de uma escola de idiomas. Percebeu que a secretária copiava à mão os contatos do formulário para uma planilha e esquecia de responder alguns.

Ele propôs uma automação: formulário do site → planilha com status → aviso para a secretária → e-mail automático de boas-vindas com os horários das turmas. Construiu tudo com dados fictícios, testou campos vazios e contatos duplicados e documentou o fluxo em duas páginas.

Com a mãe acompanhando o contrato, cobrou um valor ilustrativo de R$ 700 pela implementação e R$ 250 por mês de manutenção. Todas as contas ficaram no e-mail da escola. A secretária deixou de perder contatos e passou a usar o tempo para ligar para os interessados.

**Por que funcionou:** ele enxergou a tarefa repetitiva dentro de um cliente que já confiava nele, mostrou o valor em horas economizadas e entregou com documentação e segurança.
:::

> Automatizar não é substituir pessoas. É devolver a elas o tempo que estava preso em tarefas que uma máquina faz melhor.
