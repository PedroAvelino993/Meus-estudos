// Teste de ponta a ponta (smoke test) do AEROVIA num navegador de verdade.
// Uso: npm run build && npx vite preview --port 4317  (em outro terminal)
//      node scripts/e2e.cjs [http://localhost:4317/]
// Requer o pacote "playwright" com o Chromium instalado.
const { chromium, devices } = require("playwright");

const URL = process.argv[2] || "http://localhost:4317/";
const NAV = ["Visão geral", "Mapa", "Frota", "Comprar aeronaves", "Rotas", "Aeroportos", "Finanças", "Melhorias", "Concorrentes", "Estatísticas"];
let failures = 0;
function check(ok, msg) {
  console.log(`${ok ? "✔" : "✘"} ${msg}`);
  if (!ok) failures++;
}
const state = (p) =>
  p.evaluate(() => {
    const s = window.aerovia.s;
    return { t: s.time, cash: s.cash, routes: s.routes.length, fleet: s.fleet.length, pax: s.stats.pax, speed: s.speed, over: !!s.gameOver };
  });

async function foundAndInaugurate(p) {
  await p.goto(URL);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.getByRole("button", { name: /Fundar a companhia/ }).click();
  const sug = p.locator("section:has(h3:has-text('3 · Destino')) button").filter({ hasText: /por dia/ }).first();
  await sug.waitFor({ timeout: 5000 });
  await sug.click();
  await p.getByRole("button", { name: /Inaugurar rota/ }).click();
  await p.waitForTimeout(800);
}

(async () => {
  const browser = await chromium.launch();
  const errors = [];

  // ---------- desktop ----------
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  // As fotos vêm do Wikimedia Commons; o teste não depende da rede externa.
  await ctx.route(/wikimedia\.org/, (r) => r.abort());
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push("desktop: " + e.message));

  await foundAndInaugurate(p);
  let s = await state(p);
  check(s.routes === 1 && s.fleet === 1, `companhia fundada e primeira rota inaugurada (rotas=${s.routes}, frota=${s.fleet})`);

  const t0 = s.t;
  await p.getByRole("button", { name: /Velocidade 10x/ }).click();
  await p.waitForTimeout(3000);
  s = await state(p);
  check(s.t - t0 >= 150, `10x avança o tempo do jogo (${Math.round(s.t - t0)} min de jogo em 3 s)`);

  await p.evaluate(() => { const e = window.aerovia; e.advance(1440 * 6); e.emit(); });
  s = await state(p);
  check(s.pax > 0 && s.cash > 0 && !s.over, `6 dias simulados: ${s.pax} passageiros, caixa US$ ${Math.round(s.cash).toLocaleString("pt-BR")}`);

  await p.locator("nav[aria-label='Menu principal'] button[title='Comprar aeronaves']").click();
  const card = p.locator(".card", { has: p.locator("h3", { hasText: /^ATR 72-600$/ }) }).first();
  await card.getByRole("button", { name: "Leasing" }).click();
  await p.getByRole("button", { name: "Confirmar" }).click();
  await p.waitForTimeout(500);
  s = await state(p);
  check(s.fleet === 2, `leasing de um ATR 72-600 entrou na frota (frota=${s.fleet})`);

  for (const title of NAV) {
    await p.locator(`nav[aria-label='Menu principal'] button[title='${title}']`).click();
    await p.waitForTimeout(250);
  }
  check(!errors.length, `as ${NAV.length} telas abriram sem erro`);

  await p.locator("nav[aria-label='Menu principal'] button[title='Comprar aeronaves']").click();
  await p.locator("h3", { hasText: /^Boeing 787-9$/ }).click();
  const sheet = await p.locator("body").innerText();
  check(/kN/.test(sheet) && /estimativa/i.test(sheet), "ficha do 787-9 mostra empuxo em kN e preços marcados como estimativa");

  await p.reload();
  await p.waitForTimeout(800);
  const after = await state(p);
  check(after.routes === 1 && after.fleet === 2 && after.speed === 0, `jogo salvo e recarregado em pausa (rotas=${after.routes}, frota=${after.fleet}, velocidade=${after.speed})`);
  await ctx.close();

  // ---------- celular ----------
  const m = await browser.newContext({ ...devices["iPhone 13"] });
  await m.route(/wikimedia\.org/, (r) => r.abort());
  const q = await m.newPage();
  q.on("pageerror", (e) => errors.push("celular: " + e.message));
  await foundAndInaugurate(q);
  s = await state(q);
  check(s.routes === 1, "celular: primeira rota inaugurada");
  check(await q.getByRole("button", { name: "Mais" }).isVisible(), "celular: abas inferiores visíveis");
  await m.close();

  await browser.close();
  check(!errors.length, `nenhum erro de página${errors.length ? ": " + errors.join(" | ") : ""}`);
  console.log(failures ? `\n${failures} verificação(ões) falharam.` : "\nTudo certo.");
  process.exit(failures ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
