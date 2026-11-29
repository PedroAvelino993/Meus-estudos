// Registro dos capítulos do e-book (ordem de leitura) e dados do quadro comparativo.
import { parse, wordCount, type Block } from "../lib/parse";

const files = import.meta.glob("./*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const md = (name: string) => files[`./${name}.md`] ?? `## Conteúdo não encontrado\n\nArquivo ${name}.md ausente.`;

export type Kind = "intro" | "map" | "idea" | "extra" | "special" | "plan" | "ref";
export interface Chapter {
  slug: string; kind: Kind; label: string; title: string; subtitle: string; icon: string; file: string;
  blocks: Block[]; minutes: number; ideaNo?: number;
}

const RAW: Omit<Chapter, "blocks" | "minutes">[] = [
  { slug: "introducao", kind: "intro", label: "Introdução", title: "A geração que transforma habilidade em renda", subtitle: "Por que 2026 é um ótimo momento para começar — e por que dinheiro rápido é a pergunta errada.", icon: "Sparkles", file: "00-introducao" },
  { slug: "mapa", kind: "map", label: "Mapa", title: "O mapa das 10 oportunidades", subtitle: "Compare custo, dificuldade, tempo de preparo e potencial de cada caminho antes de escolher o seu.", icon: "LayoutGrid", file: "01-mapa" },
  { slug: "design-premium", kind: "idea", ideaNo: 1, label: "Ideia 01", title: "Design premium para empresas com alto orçamento", subtitle: "Identidade visual, branding e materiais para quem investe pesado em imagem.", icon: "Palette", file: "10-design" },
  { slug: "sites", kind: "idea", ideaNo: 2, label: "Ideia 02", title: "Criação de sites para empresas", subtitle: "Presença digital profissional para negócios que ainda dependem só do Instagram.", icon: "MonitorSmartphone", file: "11-sites" },
  { slug: "videos-curtos", kind: "idea", ideaNo: 3, label: "Ideia 03", title: "Edição profissional de vídeos curtos", subtitle: "Reels, TikToks e Shorts com ritmo, legenda e retenção — vendidos em pacotes mensais.", icon: "Clapperboard", file: "12-videos" },
  { slug: "criativos-ia", kind: "idea", ideaNo: 4, label: "Ideia 04", title: "Agência de criativos publicitários com IA", subtitle: "Produção rápida de anúncios com inteligência artificial — e direção criativa de verdade.", icon: "Wand2", file: "13-criativos" },
  { slug: "marketing-local", kind: "idea", ideaNo: 5, label: "Ideia 05", title: "Marketing digital para negócios locais", subtitle: "Instagram, Google e conteúdo para a padaria, a clínica e a loja do seu bairro.", icon: "Store", file: "14-marketing" },
  { slug: "afiliados", kind: "idea", ideaNo: 6, label: "Ideia 06", title: "Marketing de afiliados e distribuição inteligente", subtitle: "Comissões por recomendação — construídas com tráfego, confiança e transparência.", icon: "Share2", file: "15-afiliados" },
  { slug: "produtos-digitais", kind: "idea", ideaNo: 7, label: "Ideia 07", title: "Venda de produtos digitais", subtitle: "Templates, planilhas e materiais que resolvem um problema específico — e vendem enquanto você dorme.", icon: "Package", file: "16-produtos" },
  { slug: "automacoes", kind: "idea", ideaNo: 8, label: "Ideia 08", title: "Automações e soluções com inteligência artificial", subtitle: "Horas devolvidas para pequenas empresas — com testes, documentação e cuidado com dados.", icon: "Workflow", file: "17-automacoes" },
  { slug: "conteudo", kind: "idea", ideaNo: 9, label: "Ideia 09", title: "Criação de conteúdo e construção de audiência", subtitle: "Um nicho, um posicionamento e um calendário — o ativo que fica com você.", icon: "Radio", file: "18-conteudo" },
  { slug: "apresentacoes", kind: "idea", ideaNo: 10, label: "Ideia 10", title: "Apresentações e comunicação visual para empresas", subtitle: "Pitch decks, propostas e relatórios que transformam informação confusa em decisão.", icon: "Presentation", file: "19-apresentacoes" },
  { slug: "primeiros-clientes", kind: "extra", label: "Extra 01", title: "Como conseguir os primeiros clientes", subtitle: "Prospecção profissional: lista, diagnóstico, abordagem, demonstração e fechamento.", icon: "Target", file: "20-clientes" },
  { slug: "habilidade-em-negocio", kind: "extra", label: "Extra 02", title: "Como transformar uma habilidade em um negócio", subtitle: "Rotina, portfólio, preço, dinheiro, entrega, reputação e contratos recorrentes.", icon: "Briefcase", file: "21-negocio" },
  { slug: "menor-de-idade", kind: "special", label: "Especial", title: "Empreender sendo menor de idade", subtitle: "O que a lei brasileira permite, o papel dos responsáveis e como receber com segurança.", icon: "ShieldCheck", file: "30-menor" },
  { slug: "plano-30-dias", kind: "plan", label: "Plano final", title: "Seu plano de 30 dias", subtitle: "Quatro semanas, uma tarefa por dia: da escolha da ideia à organização dos próximos passos.", icon: "CalendarCheck", file: "40-plano" },
  { slug: "glossario", kind: "ref", label: "Referência", title: "Glossário de negócios", subtitle: "Os termos que aparecem em propostas, reuniões e plataformas — explicados sem enrolação.", icon: "BookA", file: "50-glossario" },
  { slug: "ferramentas", kind: "ref", label: "Referência", title: "Guia de ferramentas", subtitle: "Todos os aplicativos e sites citados, com links oficiais e para que serve cada um.", icon: "Wrench", file: "51-ferramentas" },
];

export const CHAPTERS: Chapter[] = RAW.map((c) => {
  const src = md(c.file);
  return { ...c, blocks: parse(src), minutes: Math.max(2, Math.round(wordCount(src) / 210)) };
});

export const chapterBySlug = (s: string) => CHAPTERS.find((c) => c.slug === s);
export const IDEAS = CHAPTERS.filter((c) => c.kind === "idea");

/** Quadro comparativo — estimativas ilustrativas, nunca promessa de renda. Notas de 1 a 5. */
export interface Rating { slug: string; custo: string; custoNota: number; dificuldade: number; preparo: string; recorrencia: number; equipamento: string; crescimento: number }
export const COMPARE: Rating[] = [
  { slug: "design-premium", custo: "R$ 0 – 100", custoNota: 1, dificuldade: 3, preparo: "3 a 6 semanas", recorrencia: 3, equipamento: "Computador", crescimento: 5 },
  { slug: "sites", custo: "R$ 0 – 150", custoNota: 1, dificuldade: 4, preparo: "4 a 8 semanas", recorrencia: 4, equipamento: "Computador", crescimento: 5 },
  { slug: "videos-curtos", custo: "R$ 0", custoNota: 1, dificuldade: 2, preparo: "1 a 3 semanas", recorrencia: 5, equipamento: "Celular (computador ajuda)", crescimento: 4 },
  { slug: "criativos-ia", custo: "R$ 0 – 120/mês", custoNota: 2, dificuldade: 3, preparo: "2 a 4 semanas", recorrencia: 4, equipamento: "Computador", crescimento: 4 },
  { slug: "marketing-local", custo: "R$ 0", custoNota: 1, dificuldade: 2, preparo: "1 a 3 semanas", recorrencia: 5, equipamento: "Celular", crescimento: 4 },
  { slug: "afiliados", custo: "R$ 0", custoNota: 1, dificuldade: 3, preparo: "Contínuo (3+ meses)", recorrencia: 3, equipamento: "Celular", crescimento: 4 },
  { slug: "produtos-digitais", custo: "R$ 0 – 50", custoNota: 1, dificuldade: 3, preparo: "2 a 4 semanas", recorrencia: 3, equipamento: "Computador", crescimento: 5 },
  { slug: "automacoes", custo: "R$ 0", custoNota: 1, dificuldade: 5, preparo: "6 a 10 semanas", recorrencia: 5, equipamento: "Computador", crescimento: 5 },
  { slug: "conteudo", custo: "R$ 0", custoNota: 1, dificuldade: 3, preparo: "Contínuo (3–6 meses)", recorrencia: 4, equipamento: "Celular", crescimento: 5 },
  { slug: "apresentacoes", custo: "R$ 0", custoNota: 1, dificuldade: 2, preparo: "2 a 3 semanas", recorrencia: 2, equipamento: "Computador", crescimento: 3 },
];
