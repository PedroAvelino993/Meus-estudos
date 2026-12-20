// Textos automáticos: manchetes, posts da rede social e falas de entrevistas.
import type { Rng } from "./gen";
import { pick } from "./gen";

export const FAN_HANDLES = ["@fã_do_octógono", "@mma_raiz", "@cageside_br", "@socopesado", "@guarda_fechada", "@resenha_mma", "@nocauteiro", "@jiujitsuclube", "@ringside_news", "@luta_total", "@grade_fechada", "@arena_mma"];
export const MEDIA = [
  { name: "Combate Total", handle: "@combatetotal" },
  { name: "MMA Agora", handle: "@mmaagora" },
  { name: "Octógono News", handle: "@octogononews" },
  { name: "Ringside BR", handle: "@ringsidebr" },
];

export function winPost(r: Rng, name: string, method: string, opp: string) {
  const ko = method === "KO" || method === "TKO";
  const sub = method === "Finalização";
  const lines = ko
    ? [`QUE NOCAUTE de ${name}! ${opp} não viu de onde veio 💥`, `${name} apagou ${opp}. Alguém segura esse cara!`, `Mão pesada demais. ${name} é diferenciado.`, `Assisti 10 vezes o nocaute do ${name}. Brutal.`]
    : sub
      ? [`${name} pegou o pescoço e não soltou. Aula de jiu-jitsu!`, `Finalização linda de ${name} em cima de ${opp} 🐍`, `${opp} bateu rapidinho. ${name} no chão é perigo puro.`]
      : [`Vitória sólida de ${name}. Inteligente do começo ao fim.`, `${name} venceu nos pontos, mas mostrou muito cardio.`, `Não foi bonito, mas foi vitória. ${name} segue subindo.`];
  return pick(r, lines);
}
export function lossPost(r: Rng, name: string, opp: string) {
  return pick(r, [
    `Noite difícil para ${name}. ${opp} foi melhor hoje.`,
    `${name} vai voltar mais forte, tenho certeza 🙏`,
    `Acabou a invencibilidade? ${name} precisa repensar a estratégia.`,
    `Cabeça erguida, ${name}. Faz parte.`,
  ]);
}
export function hater(r: Rng, name: string) {
  return pick(r, [`${name} é superestimado. Quero ver contra alguém de verdade.`, `Hype demais pro ${name}.`, `${name} só ganhou de lutador fraco até agora.`, `Ainda não acredito no ${name}.`]);
}
export function selfPost(r: Rng, kind: "vitoria" | "derrota" | "treino" | "patrocinio" | "campeao", extra = "") {
  const t = {
    vitoria: ["Mais uma! Obrigado a todos que torcem 🙌", "Trabalho duro paga. Bora para a próxima!", "Deus, família e equipe. VITÓRIA!"],
    derrota: ["Hoje não deu. Volto mais forte.", "Aprendizado. Já estou pensando na revanche.", "Obrigado pelo carinho. Cabeça erguida."],
    treino: ["Camp pesado hoje 🥵", "Ninguém vê o treino, só a luta.", "Mais um dia, mais um degrau."],
    patrocinio: [`Bem-vindo ao time, ${extra}! 🤝`, `Nova parceria com ${extra}. Vamos juntos!`],
    campeao: ["O CINTURÃO É NOSSO! 🏆", "Sonho realizado. CAMPEÃO!", "Sempre acreditei. Agora é real: campeão!"],
  }[kind];
  return pick(r, t);
}
export function rivalTaunt(r: Rng, name: string) {
  return pick(r, [
    `${name} fala muito e luta pouco. Quando quiser, é só marcar.`,
    `Eu nocauteio o ${name} em um round. Anota aí.`,
    `${name} está fugindo de mim. Todo mundo vê.`,
    `Respeito ninguém nessa divisão. Principalmente ${name}.`,
  ]);
}

export const INTERVIEW_Q = [
  "Como está a preparação para a próxima luta?",
  "O que você acha do seu adversário?",
  "Você se vê campeão em quanto tempo?",
  "Muita gente diz que você ainda não está pronto. O que responde?",
];
