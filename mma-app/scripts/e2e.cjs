// Teste de ponta a ponta da versão final (../mma) servida no mesmo caminho do GitHub Pages.
// Uso: npm run build && npm run e2e
const http = require("http");
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "../../mma");
const BASE = "/Meus-estudos/mma/";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".webmanifest": "application/manifest+json" };

function serve() {
  return new Promise((ok) => {
    const srv = http.createServer((req, res) => {
      let u = decodeURIComponent(req.url.split("?")[0]);
      if (!u.startsWith(BASE)) return res.writeHead(404).end();
      u = u.slice(BASE.length) || "index.html";
      const f = path.join(ROOT, u);
      if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return res.writeHead(404).end();
      res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, "127.0.0.1", () => ok(srv));
  });
}

let pass = 0, fail = 0;
const check = (name, cond, extra = "") => {
  if (cond) pass++;
  else fail++;
  console.log(`${cond ? "✓" : "✗"} ${name}${extra ? " — " + extra : ""}`);
};

async function run(browser, url, label, viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.route(/wikimedia\.org/, (r) => r.abort());
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  const failed = [];
  page.on("requestfailed", (r) => failed.push(r.url()));
  await page.goto(url);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForTimeout(900);
  const L = (s) => `[${label}] ${s}`;

  check(L("menu com os três botões"), (await page.getByRole("button", { name: /Nova carreira/i }).count()) === 1 && (await page.getByRole("button", { name: /Continuar carreira/i }).count()) === 1 && (await page.getByRole("button", { name: /Configurações/i }).count()) === 1);
  const canvasOk = await page.evaluate(() => {
    const c = document.querySelector("canvas");
    if (!c) return false;
    const d = c.getContext("2d").getImageData(c.width / 2 - 20, c.height / 2 - 20, 40, 40).data;
    let s = 0;
    for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2];
    return s > 1000;
  });
  check(L("octógono desenhado no menu"), canvasOk);

  // criação
  await page.getByRole("button", { name: /Nova carreira/i }).click();
  await page.getByRole("button", { name: /Começar carreira/i }).click();
  check(L("exige nome e sobrenome"), (await page.getByText("Preencha nome e sobrenome.").count()) === 1);
  await page.getByPlaceholder("Ex.: Lucas").fill("Teste");
  await page.getByPlaceholder("Ex.: Ferreira").fill("Automático");
  await page.getByRole("button", { name: /Categoria seguinte/i }).click();
  await page.getByRole("button", { name: "Aparência" }).click();
  await page.getByRole("button", { name: /Cabelo seguinte/i }).click();
  await page.getByRole("button", { name: "Uniforme" }).click();
  await page.getByRole("button", { name: /Estampa seguinte/i }).click();
  await page.getByRole("button", { name: /Começar carreira/i }).click();
  await page.waitForTimeout(600);
  check(L("central da carreira abre"), (await page.getByText("TESTE AUTOMÁTICO", { exact: false }).count()) > 0 || (await page.getByText("Teste Automático").count()) > 0);
  let save = await page.evaluate(() => JSON.parse(localStorage.getItem("mma-legacy-save-v1") || "null"));
  check(L("salvamento automático"), !!save && save.fighters.player.div === 4, save ? `categoria ${save.fighters.player.div}` : "sem save");

  // janelas
  for (const [name, title] of [[/^Ranking$/, /Ranking/], [/^Rede$/, /Rede social/], [/^Marcas$/, /Patrocínios/], [/^Lutador$/, /Seu lutador/]]) {
    await page.getByRole("button", { name }).first().click();
    await page.waitForTimeout(250);
    check(L(`janela ${title.source}`), (await page.locator("[role=dialog]").getByText(title).count()) > 0);
    await page.getByRole("button", { name: "Fechar" }).first().click();
    await page.waitForTimeout(150);
  }

  // treino
  await page.getByRole("button", { name: /^Treinar$/ }).first().click();
  await page.waitForTimeout(300);
  const cards = page.locator("[role=dialog] button.card");
  check(L("4 opções de treino"), (await cards.count()) === 4);
  await cards.nth(0).click();
  await page.waitForTimeout(250);
  save = await page.evaluate(() => JSON.parse(localStorage.getItem("mma-legacy-save-v1")));
  check(L("treino passa uma semana e custa dinheiro"), save.week === 1 && save.player.money < 1500, `semana ${save.week}, $${save.player.money}`);
  await page.getByRole("button", { name: "Fechar" }).first().click();

  // proposta e luta
  await page.getByRole("button", { name: /Próxima luta/i }).first().click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: "Aceitar" }).first().click();
  await page.waitForTimeout(300);
  check(L("luta marcada"), (await page.evaluate(() => !!JSON.parse(localStorage.getItem("mma-legacy-save-v1")).player.booking)));
  await page.getByRole("button", { name: "Fechar" }).first().click();
  for (let i = 0; i < 12; i++) {
    const dlg = page.locator("[role=dialog]");
    if (await dlg.count()) await page.getByRole("button", { name: "Fechar" }).first().click();
    if (await page.getByText("Dia de luta!").count()) break;
    await page.getByRole("button", { name: /Avançar tempo/i }).click();
    await page.waitForTimeout(200);
    const until = page.getByRole("button", { name: /Até a luta/i });
    if (await until.count()) await until.click();
    else await page.getByRole("button", { name: "Fechar" }).first().click();
    await page.waitForTimeout(250);
  }
  check(L("dia de luta chega"), (await page.getByText("Dia de luta!").count()) > 0);
  await page.getByRole("button", { name: /Próxima luta/i }).first().click();
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /Ir para a luta/i }).click();
  await page.waitForTimeout(1200);
  check(L("escolha do plano de jogo"), (await page.getByText("Treinador indica").count()) > 0);
  await page.getByRole("button", { name: /Pressão/ }).first().click();
  await page.waitForTimeout(2500);
  await page.getByRole("button", { name: /Pular/i }).click().catch(() => {});
  await page.waitForTimeout(4000);
  let decided = false;
  for (let i = 0; i < 25 && !decided; i++) {
    const d = page.locator("[data-decision] button");
    if (await d.count()) {
      await d.first().click();
      decided = true;
    }
    await page.waitForTimeout(600);
  }
  check(L("luta pausa para decisão do jogador"), decided);
  await page.getByRole("button", { name: /Simular/i }).click();
  await page.waitForTimeout(4500);
  check(L("resultado da luta"), (await page.getByRole("button", { name: /Continuar/i }).count()) > 0);
  await page.getByRole("button", { name: /Continuar/i }).click();
  await page.waitForTimeout(900);
  check(L("tela pós-luta"), (await page.getByText("Repercussão").count()) > 0 && (await page.getByText("Dinheiro").count()) > 0);
  await page.getByRole("button", { name: /Continuar/i }).click();
  await page.waitForTimeout(500);
  save = await page.evaluate(() => JSON.parse(localStorage.getItem("mma-legacy-save-v1")));
  const r = save.fighters.player.rec;
  check(L("cartel atualizado"), r.w + r.l + r.d === 1, `${r.w}-${r.l}-${r.d}`);

  // configurações e aposentadoria
  await page.getByRole("button", { name: "Configurações" }).click();
  await page.getByRole("button", { name: /^Aposentar$/ }).click();
  await page.locator("[role=dialog] button", { hasText: "Aposentar" }).last().click();
  await page.waitForTimeout(5200);
  check(L("resumo da aposentadoria"), (await page.getByText("Legado").count()) > 0);
  await page.getByRole("button", { name: /^Menu$/ }).click();
  await page.waitForTimeout(400);
  check(L("continuar após aposentar mostra o legado"), await page.getByRole("button", { name: /Continuar carreira/i }).isEnabled());

  check(L("sem erros na página"), errors.length === 0, errors.slice(0, 3).join(" | "));
  check(L("sem requisições externas com falha"), failed.length === 0, failed.slice(0, 3).join(" | "));
  await ctx.close();
}

(async () => {
  if (!fs.existsSync(path.join(ROOT, "index.html"))) {
    console.error("Rode npm run build primeiro.");
    process.exit(1);
  }
  const srv = await serve();
  const url = `http://127.0.0.1:${srv.address().port}${BASE}`;
  const browser = await chromium.launch();
  try {
    await run(browser, url, "celular", { width: 390, height: 844 });
    await run(browser, url, "deitado", { width: 844, height: 390 });
    await run(browser, url, "computador", { width: 1366, height: 768 });
  } finally {
    await browser.close();
    srv.close();
  }
  console.log(`\n${pass} ok, ${fail} falharam`);
  process.exit(fail ? 1 : 0);
})();
