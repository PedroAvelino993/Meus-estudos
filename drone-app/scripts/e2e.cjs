/* Teste ponta a ponta (Playwright) com sensores emulados.
 * Uso: npm run build && npx vite preview --port 4173 & ; npm run e2e
 * Usa um tileset 3D público de amostra (CesiumGS) no lugar do Google, então não precisa de chave. */
const { chromium, devices } = require("playwright");
const path = require("path");

const BASE = process.env.BASE_URL || "http://127.0.0.1:4173/";
const OUT = process.env.SHOTS || path.join(__dirname, "..", "e2e-shots");
const TILESET = "https://raw.githubusercontent.com/CesiumGS/3d-tiles-samples/main/1.0/TilesetWithDiscreteLOD/tileset.json";
const DEV_URL = `${BASE}?tileset=${encodeURIComponent(TILESET)}&lat=40.04253&lon=-75.61209`;
require("fs").mkdirSync(OUT, { recursive: true });

// Script injetado na página: imita o iPhone (requestPermission) e um giroscópio controlável.
const SENSOR_INIT = () => {
  // pose = alpha/beta/gamma (W3C) + "roll" = giro do antebraço em torno do eixo horizontal à frente
  const s = { alpha: 30, beta: 60, gamma: 0, roll: 0, on: false, permission: "granted", calls: 0, liftZ: 0, maxRate: 80 };
  s.target = { alpha: 30, beta: 60, gamma: 0, roll: 0 };
  window.__sensor = s;
  const ask = () => {
    s.calls++;
    return Promise.resolve(s.permission);
  };
  if (window.DeviceOrientationEvent) DeviceOrientationEvent.requestPermission = ask;
  if (window.DeviceMotionEvent) DeviceMotionEvent.requestPermission = ask;
  const D = Math.PI / 180;
  const euler = (a, b, g) => {
    const ca = Math.cos(a * D), sa = Math.sin(a * D), cb = Math.cos(b * D), sb = Math.sin(b * D), cg = Math.cos(g * D), sg = Math.sin(g * D);
    return [
      [ca * cg - sa * sb * sg, -sa * cb, ca * sg + sa * sb * cg],
      [sa * cg + ca * sb * sg, ca * cb, sa * sg - ca * sb * cg],
      [-cb * sg, sb, cb * cg],
    ];
  };
  const axisRot = (k, ang) => {
    const c = Math.cos(ang * D), si = Math.sin(ang * D), t = 1 - c, [x, y, z] = k;
    return [
      [t * x * x + c, t * x * y - si * z, t * x * z + si * y],
      [t * x * y + si * z, t * y * y + c, t * y * z - si * x],
      [t * x * z - si * y, t * y * z + si * x, t * z * z + c],
    ];
  };
  const mm = (A, B) => A.map((r, i) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  setInterval(() => {
    if (!s.on || !s.started) return;
    const rates = {};
    for (const k of ["alpha", "beta", "gamma", "roll"]) {
      const d = s.target[k] - s[k];
      const step = Math.sign(d) * Math.min(Math.abs(d), s.maxRate * 0.016);
      s[k] += step;
      rates[k] = step / 0.016;
    }
    let R = euler(s.alpha, s.beta, s.gamma);
    if (s.roll) {
      // eixo do antebraço: direção "para dentro da tela" projetada no plano horizontal
      const fx = -R[0][2], fy = -R[1][2], h = Math.hypot(fx, fy) || 1;
      R = mm(axisRot([fx / h, fy / h, 0], s.roll), R); // roll > 0: borda direita desce
    }
    const beta = Math.asin(Math.max(-1, Math.min(1, R[2][1]))) / D;
    const gamma = Math.atan2(-R[2][0], R[2][2]) / D;
    let alpha = Math.atan2(-R[0][1], R[1][1]) / D;
    if (alpha < 0) alpha += 360;
    window.dispatchEvent(new DeviceOrientationEvent("deviceorientation", { alpha, beta, gamma, absolute: false }));
    const up = R[2]; // vetor "para cima" no referencial do aparelho
    const G = 9.81 + s.liftZ;
    window.dispatchEvent(
      new DeviceMotionEvent("devicemotion", {
        acceleration: { x: -up[0] * s.liftZ, y: -up[1] * s.liftZ, z: -up[2] * s.liftZ },
        // convenção iOS: aceleração com gravidade aponta para baixo
        accelerationIncludingGravity: { x: -up[0] * G, y: -up[1] * G, z: -up[2] * G },
        rotationRate: { alpha: rates.beta, beta: rates.gamma, gamma: rates.alpha + rates.roll },
        interval: 16,
      }),
    );
  }, 16);
  const origAdd = window.addEventListener.bind(window);
  window.addEventListener = (type, fn, opt) => {
    if (type === "deviceorientation") s.started = true;
    return origAdd(type, fn, opt);
  };
};

const results = [];
function check(name, ok, info = "") {
  results.push({ name, ok, info });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${info ? "  — " + info : ""}`);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function newPage(browser, device, opts = {}) {
  const ctx = await browser.newContext({ ...device, ...opts });
  await ctx.route(/wikimedia\.org/, (r) => r.abort());
  await ctx.addInitScript(SENSOR_INIT);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push("console: " + m.text());
  });
  return { ctx, page, errors };
}

const tel = (page) => page.evaluate(() => {
  const e = window.__engine;
  const s = e.state;
  return {
    phase: e.phase,
    ground: e.telemetry.groundFound,
    landed: s ? s.landed : null,
    x: s ? s.pos.x : 0, y: s ? s.pos.y : 0, z: s ? s.pos.z : 0,
    vx: s ? s.vel.x : 0, vy: s ? s.vel.y : 0, vz: s ? s.vel.z : 0,
    yaw: s ? s.yaw : 0, pitch: s ? s.pitch : 0, roll: s ? s.roll : 0,
    paused: e.telemetry.paused,
    maneuver: e.telemetry.maneuver,
  };
});

/** espera passar `sec` segundos de VOO simulado (independe do FPS do navegador de teste) */
async function simWait(page, sec) {
  const t0 = await page.evaluate(() => window.__engine.state.flightTime);
  await page.waitForFunction((t) => window.__engine.state.flightTime >= t, t0 + sec, { timeout: 60000 + sec * 8000, polling: 100 });
}
const setPhone = (page, v) => page.evaluate((v) => Object.assign(window.__sensor.target, v), v);

async function waitFor(page, fn, arg, timeout = 30000) {
  return page.waitForFunction(fn, arg, { timeout, polling: 200 });
}

async function overlaps(page) {
  // retângulos de elementos interativos visíveis que se sobrepõem (ignora contêineres)
  return page.evaluate(() => {
    const els = [...document.querySelectorAll("button, [data-testid=attribution] a, [data-testid=attribution] img")].filter((el) => {
      const r = el.getBoundingClientRect();
      const st = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && !el.closest("[role=dialog],[role=alertdialog]");
    });
    const out = [];
    const W = innerWidth, H = innerHeight;
    for (let i = 0; i < els.length; i++) {
      const a = els[i].getBoundingClientRect();
      if (a.left < -1 || a.top < -1 || a.right > W + 1 || a.bottom > H + 1) out.push(`fora da tela: ${els[i].getAttribute("aria-label") || els[i].textContent.trim().slice(0, 24)}`);
      for (let j = i + 1; j < els.length; j++) {
        if (els[i].contains(els[j]) || els[j].contains(els[i])) continue;
        const b = els[j].getBoundingClientRect();
        const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ix > 2 && iy > 2) out.push(`${els[i].getAttribute("aria-label") || els[i].textContent.trim().slice(0, 20)} × ${els[j].getAttribute("aria-label") || els[j].textContent.trim().slice(0, 20)}`);
      }
    }
    return out;
  });
}

async function motionFlight(browser) {
  console.log("\n== iPhone (retrato): sensores + calibração + voo por movimento ==");
  const { ctx, page, errors } = await newPage(browser, devices["iPhone 13"]);
  await page.goto(DEV_URL);
  await waitFor(page, () => window.__engine && window.__engine.phase === "placing");
  check("abre direto no modo de posicionamento (tileset de teste)", true);
  await waitFor(page, () => window.__engine.telemetry.groundFound, null, 45000);
  check("encontra o chão 3D (raycast no modelo)", true);
  await sleep(800);
  await page.screenshot({ path: path.join(OUT, "01-placing-portrait.png") });

  await page.evaluate(() => (window.__sensor.on = true));
  const btn = page.getByRole("button", { name: /Ativar sensores e decolar|Decolar daqui/ });
  const label = (await btn.textContent()).trim();
  check("botão de decolar pede sensores no iPhone", /Ativar sensores/.test(label), label);
  await btn.click();
  await waitFor(page, () => window.__engine.phase === "flying");
  const calls = await page.evaluate(() => window.__sensor.calls);
  check("pediu permissão do iOS (DeviceOrientation + DeviceMotion) no toque", calls >= 2, `chamadas=${calls}`);
  await page.getByRole("dialog", { name: "Calibração dos sensores" }).waitFor({ timeout: 8000 });
  check("abre a calibração ao decolar no modo Movimento", true);
  await page.screenshot({ path: path.join(OUT, "02-calibration.png") });
  const pausedDuringCalib = (await tel(page)).paused;
  check("simulação pausada durante a calibração", pausedDuringCalib === true);

  await page.getByRole("button", { name: "Calibrar", exact: true }).click();
  await page.getByRole("button", { name: "Voar" }).waitFor({ timeout: 8000 });
  check("calibração concluída com o celular parado", true);
  await page.getByRole("button", { name: "Voar" }).click();
  await simWait(page, 1.5);
  let t0 = await tel(page);
  const fps = await page.evaluate(() => window.__engine.telemetry.fps);
  console.log(`      (FPS no navegador de teste: ${fps})`);
  check("drone decolou e está pairando", !t0.landed && t0.y > 0, `y=${t0.y.toFixed(1)}`);
  const drift = Math.hypot(t0.vx, t0.vz);
  check("parado na posição neutra (sem deriva)", drift < 0.3, `v=${drift.toFixed(2)} m/s`);

  // inclinar para frente (topo do celular desce: beta diminui)
  const p0 = await tel(page);
  await setPhone(page, { beta: 60 - 18 });
  await simWait(page, 2.5);
  let t1 = await tel(page);
  const fwd = { x: Math.sin(p0.yaw), z: -Math.cos(p0.yaw) };
  const dFwd = (t1.x - p0.x) * fwd.x + (t1.z - p0.z) * fwd.z;
  check("inclinar para frente → avança", dFwd > 5, `${dFwd.toFixed(1)} m`);
  await page.screenshot({ path: path.join(OUT, "03-flying-forward.png") });

  // voltar ao neutro → freia
  await setPhone(page, { beta: 60 });
  await simWait(page, 3);
  t1 = await tel(page);
  check("voltar ao neutro → freia e para", Math.hypot(t1.vx, t1.vz) < 1.0, `v=${Math.hypot(t1.vx, t1.vz).toFixed(2)} m/s`);

  // inclinar para a direita (gamma +)
  const p1 = await tel(page);
  await setPhone(page, { roll: 18 });
  await simWait(page, 2.5);
  t1 = await tel(page);
  const right = { x: Math.cos(p1.yaw), z: Math.sin(p1.yaw) };
  const dRight = (t1.x - p1.x) * right.x + (t1.z - p1.z) * right.z;
  check("inclinar para a direita → vai para a direita", dRight > 5, `${dRight.toFixed(1)} m`);
  await setPhone(page, { roll: 0 });
  await simWait(page, 2.5);

  // girar o celular na horizontal (alpha diminui = gira para a direita) → muda a direção
  const y0 = (await tel(page)).yaw;
  await setPhone(page, { alpha: 30 - 25 });
  await simWait(page, 1.5);
  const y1 = (await tel(page)).yaw;
  await setPhone(page, { alpha: 30 });
  let dy = ((y1 - y0) * 180) / Math.PI;
  dy = ((dy + 540) % 360) - 180;
  check("girar o celular → gira o drone (direção)", Math.abs(dy) > 15, `${dy.toFixed(0)}°`);
  await simWait(page, 1.2);
  const y2 = (await tel(page)).yaw;
  await simWait(page, 1.0);
  const y3 = (await tel(page)).yaw;
  let dy2 = (((y3 - y2) * 180) / Math.PI + 540) % 360 - 180;
  check("celular de volta ao centro → para de girar", Math.abs(dy2) < 3, `${dy2.toFixed(1)}° em 1 s`);
  const man0 = (await tel(page)).maneuver;
  check("movimentos normais não disparam manobras sem querer", !man0, String(man0));

  // levantar o celular (aceleração vertical curta) → sobe
  const h0 = (await tel(page)).y;
  await page.evaluate(async () => {
    const s = window.__sensor;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    s.liftZ = 3; await wait(250);
    s.liftZ = -3; await wait(250);
    s.liftZ = 0;
  });
  await simWait(page, 3);
  const h1 = (await tel(page)).y;
  check("levantar o celular → drone sobe", h1 - h0 > 3, `+${(h1 - h0).toFixed(1)} m`);

  // HUD e sobreposição
  await page.screenshot({ path: path.join(OUT, "04-hud-portrait.png") });
  const ov = await overlaps(page);
  check("HUD retrato sem sobreposição/fora da tela", ov.length === 0, ov.join(" | "));

  // manobra por botão
  await page.evaluate(() => window.__engine.maneuverRequest("flipF"));
  await sleep(300);
  const man = (await tel(page)).maneuver;
  check("manobra (flip) inicia", !!man, String(man));
  await sleep(2000);

  // paisagem
  await page.setViewportSize({ width: 844, height: 390 });
  await sleep(1200);
  await page.screenshot({ path: path.join(OUT, "05-hud-landscape.png") });
  const ov2 = await overlaps(page);
  check("HUD paisagem sem sobreposição/fora da tela", ov2.length === 0, ov2.join(" | "));

  // pausa
  await page.getByRole("button", { name: "Pausar" }).click();
  await page.getByRole("dialog", { name: "Pausado" }).waitFor();
  await sleep(300);
  const ft1 = await page.evaluate(() => window.__engine.state.flightTime);
  await sleep(800);
  const ft2 = await page.evaluate(() => window.__engine.state.flightTime);
  check("pausa congela a simulação", ft2 === ft1, `t=${ft1.toFixed(2)}→${ft2.toFixed(2)}`);
  await page.screenshot({ path: path.join(OUT, "06-pause.png") });

  const real = errors.filter((e) => !/wikimedia|favicon|ERR_FAILED/.test(e));
  check("sem erros de JavaScript", real.length === 0, real.slice(0, 4).join(" | "));
  await ctx.close();
}

async function touchAndKeyboard(browser) {
  console.log("\n== Desktop: teclado (WASD) ==");
  const { ctx, page, errors } = await newPage(browser, { viewport: { width: 1280, height: 760 } });
  await page.goto(DEV_URL);
  await waitFor(page, () => window.__engine && window.__engine.telemetry.groundFound, null, 45000);
  const btn = page.getByRole("button", { name: /Decolar daqui/ });
  check("desktop decola sem pedir sensores", await btn.isVisible());
  await btn.click();
  await waitFor(page, () => window.__engine.phase === "flying" && window.__engine.state && !window.__engine.state.landed);
  await sleep(1200);
  const calib = await page.getByRole("dialog", { name: "Calibração dos sensores" }).isVisible().catch(() => false);
  check("desktop não abre calibração", !calib);
  const p0 = await tel(page);
  await page.keyboard.down("KeyW");
  await sleep(2000);
  await page.keyboard.up("KeyW");
  const t1 = await tel(page);
  const fwd = { x: Math.sin(p0.yaw), z: -Math.cos(p0.yaw) };
  const d = (t1.x - p0.x) * fwd.x + (t1.z - p0.z) * fwd.z;
  check("W → avança", d > 5, `${d.toFixed(1)} m`);
  const y0 = t1.y;
  await page.keyboard.down("Space");
  await sleep(1500);
  await page.keyboard.up("Space");
  const t2 = await tel(page);
  check("Espaço → sobe", t2.y - y0 > 3, `${(t2.y - y0).toFixed(1)} m`);
  await page.keyboard.press("KeyC");
  await sleep(500);
  const cam = await page.evaluate(() => window.__engine.settings.camera);
  check("C → troca de câmera", cam !== "chase", cam);
  await page.screenshot({ path: path.join(OUT, "07-desktop.png") });
  const real = errors.filter((e) => !/wikimedia|favicon|ERR_FAILED/.test(e));
  check("sem erros de JavaScript (desktop)", real.length === 0, real.slice(0, 4).join(" | "));
  await ctx.close();
}

async function touchSticks(browser) {
  console.log("\n== iPhone sem sensores: joysticks ==");
  const { ctx, page } = await newPage(browser, devices["iPhone 13"]);
  await page.goto(DEV_URL);
  await waitFor(page, () => window.__engine && window.__engine.telemetry.groundFound, null, 45000);
  await page.evaluate(() => (window.__sensor.permission = "denied"));
  await page.getByRole("button", { name: /Ativar sensores e decolar|Decolar daqui/ }).click();
  await waitFor(page, () => window.__engine.phase === "flying" && window.__engine.state && !window.__engine.state.landed);
  await sleep(1500);
  const dlg = page.getByRole("dialog", { name: "Calibração dos sensores" });
  if (await dlg.isVisible().catch(() => false)) {
    const useTouch = page.getByRole("button", { name: /joystick|toque/i }).first();
    if (await useTouch.isVisible().catch(() => false)) await useTouch.click();
    else await page.getByRole("button", { name: "Fechar" }).first().click();
  }
  await sleep(600);
  await page.screenshot({ path: path.join(OUT, "08-touch-fallback.png") });
  const hasStick = await page.locator("[data-stick]").count();
  check("permissão negada → mostra joysticks", hasStick >= 1, `sticks=${hasStick}`);
  if (hasStick) {
    const right = page.locator("[data-stick=right]");
    const box = await right.boundingBox();
    const p0 = await tel(page);
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    const cdp = await ctx.newCDPSession(page);
    const tp = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x: cx, y, id: 1 }] });
    await tp("touchStart", cy);
    for (let i = 1; i <= 8; i++) await tp("touchMove", cy - i * 6);
    await sleep(2000);
    await tp("touchEnd", cy);
    const t1 = await tel(page);
    const fwd = { x: Math.sin(p0.yaw), z: -Math.cos(p0.yaw) };
    const d = (t1.x - p0.x) * fwd.x + (t1.z - p0.z) * fwd.z;
    check("joystick direito para cima → avança", d > 3, `${d.toFixed(1)} m`);
  }
  await ctx.close();
}

/** Imita a API Map Tiles do Google servindo o tileset de amostra: testa chave → raiz → sessão → blocos. */
async function fakeGoogleTiles(ctx, seen) {
  const RAW = TILESET.replace(/tileset\.json$/, "");
  let rootJson = null;
  await ctx.route(/tile\.googleapis\.com/, async (route) => {
    const url = new URL(route.request().url());
    seen.push(url.pathname + url.search);
    if (url.pathname === "/v1/3dtiles/root.json") {
      if (!rootJson) {
        const r = await route.fetch({ url: TILESET });
        rootJson = await r.json();
        const fix = (t) => {
          if (t.content) t.content.uri = `/v1/3dtiles/datasets/demo/files/${t.content.uri}?session=SESSAO123`;
          (t.children || []).forEach(fix);
        };
        fix(rootJson.root);
      }
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(rootJson) });
    }
    const m = url.pathname.match(/\/files\/(.+)$/);
    if (m) {
      const r = await route.fetch({ url: RAW + m[1] });
      return route.fulfill({ response: r });
    }
    return route.fulfill({ status: 404, body: "" });
  });
}

async function googleFlow(browser) {
  console.log("\n== Fluxo com chave do Google (API simulada) ==");
  const { ctx, page, errors } = await newPage(browser, devices["iPhone 13"]);
  const seen = [];
  await fakeGoogleTiles(ctx, seen);
  await ctx.route(/places\.googleapis\.com/, (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ suggestions: [] }) }));
  await page.goto(BASE);
  await page.getByText("Chave de API do Google Maps Platform").waitFor();
  await page.screenshot({ path: path.join(OUT, "09-setup.png") });
  check("primeira abertura mostra a configuração da chave", true);
  await page.locator("#gkey").fill("AIza" + "A".repeat(35));
  await page.getByRole("button", { name: /Salvar e abrir o mapa/ }).click();
  const box = page.getByRole("textbox", { name: "Buscar lugar" });
  await box.waitFor({ timeout: 8000 });
  check("salvar a chave leva à busca", true);
  await page.screenshot({ path: path.join(OUT, "10-search.png") });
  await box.fill("40.04253, -75.61209");
  await box.press("Enter");
  await waitFor(page, () => window.__engine && window.__engine.telemetry.groundFound, null, 45000);
  check("coordenadas digitadas levam ao local e carregam o 3D", true);
  const root = seen.find((u) => u.startsWith("/v1/3dtiles/root.json"));
  check("raiz pedida com a chave", !!root && /key=AIza/.test(root), root || "");
  const tile = seen.find((u) => u.includes("/files/"));
  check("blocos pedidos com chave + sessão", !!tile && /session=SESSAO123/.test(tile) && /key=AIza/.test(tile), tile || "");
  const logo = page.locator("[data-testid=attribution] img[alt*=Google]");
  check("logo do Google visível (exigência dos termos)", await logo.isVisible().catch(() => false));
  const stored = await page.evaluate(() => JSON.stringify(localStorage));
  check("chave fica só no aparelho (localStorage)", stored.includes("AIza"));
  await page.screenshot({ path: path.join(OUT, "11-google-placing.png") });
  const real = errors.filter((e) => !/wikimedia|favicon|ERR_FAILED|open-meteo/.test(e));
  check("sem erros de JavaScript (Google)", real.length === 0, real.slice(0, 4).join(" | "));
  await ctx.close();
}

async function googleErrors(browser) {
  console.log("\n== Chave do Google inválida ==");
  const { ctx, page } = await newPage(browser, devices["iPhone 13"]);
  const invalid = { error: { code: 400, message: "API key not valid. Please pass a valid API key.", status: "INVALID_ARGUMENT", details: [{ reason: "API_KEY_INVALID" }] } };
  await ctx.route(/tile\.googleapis\.com/, (r) => r.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify(invalid) }));
  await ctx.route(/places\.googleapis\.com/, (r) => r.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify(invalid) }));
  await ctx.route(/nominatim\.openstreetmap\.org/, (r) => r.fulfill({ status: 200, contentType: "application/json", body: "[]" }));
  await page.goto(BASE);
  await page.locator("#gkey").fill("AIza" + "x".repeat(35));
  await page.getByRole("button", { name: /Salvar e abrir o mapa/ }).click();
  // o app testa a chave assim que ela é salva (pede a raiz do 3D Tiles)
  await page.getByRole("alertdialog", { name: "Erro do mapa 3D" }).waitFor({ timeout: 20000 });
  const txt = await page.getByRole("alertdialog").textContent();
  check("mostra erro claro de chave inválida", /inválida/i.test(txt), txt.slice(0, 90));
  await page.screenshot({ path: path.join(OUT, "12-key-error.png") });
  await page.getByRole("button", { name: /Corrigir|chave/i }).first().click();
  await page.locator("#gkey").waitFor({ timeout: 5000 });
  check("botão do erro abre o campo da chave", true);
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const only = process.argv[2];
  try {
    if (!only || only === "motion") await motionFlight(browser);
    if (!only || only === "desktop") await touchAndKeyboard(browser);
    if (!only || only === "touch") await touchSticks(browser);
    if (!only || only === "google") await googleFlow(browser);
    if (!only || only === "google-error") await googleErrors(browser);
  } catch (e) {
    check("execução sem exceções", false, e.message.split("\n")[0]);
  }
  await browser.close();
  const fails = results.filter((r) => !r.ok);
  console.log(`\n${results.length - fails.length}/${results.length} verificações OK`);
  process.exit(fails.length ? 1 : 0);
})();
