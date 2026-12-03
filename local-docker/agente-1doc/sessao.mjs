// Sessão do 1Doc (login, re-login e leitura da página da ouvidoria).
// Separado de agente.mjs para poder ser testado sem rodar o loop do worker.
// A lógica de conclusão NÃO vive aqui: só a linha "deu baixa" lida pela
// regra em parse.mjs fecha um protocolo (ver atualizacaoProtocolo).
import { paginaDaOuvidoria } from "./parse.mjs";

export const ERRO_SESSAO = "sessão do 1Doc expirada e re-login falhou; nada foi alterado";
export const ERRO_LINK = "link do 1Doc quebrado ou de outra ouvidoria; nada foi alterado";

// Espera de cada passo do login (formulário e confirmação pós-submit).
// O 1Doc carrega o conteúdo via JS e a página de login pode vir vazia no
// domcontentloaded (innerText len=0 no probe); o primeiro login a frio
// medido ao vivo levou 31,7s — acima dos 15s anteriores, o que estourou
// o re-login 6 vezes no job das 14:21–14:24 de 2026-12-03. 45s cobre um
// login a frio lento com folga, sem travar o job: senha errada continua
// falhando rápido (o texto "Senha, e-mail inválido" encerra a espera) e
// só a página em branco custa os 45s por tentativa.
export const ESPERA_LOGIN_MS = 45000;

const log = (...a) => console.log(`[agente-1doc ${new Date().toLocaleTimeString("pt-BR")}]`, ...a);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SEL_USUARIO = ['input[name="usuario"]', 'input[name="login"]', 'input[name="email"]', 'input[type="email"]', 'input[type="text"]'];
const SEL_SENHA = ['input[name="senha"]', 'input[name="password"]', 'input[type="password"]'];
const SEL_SUBMIT = ['button[type="submit"]', 'input[type="submit"]', 'button:has-text("Entrar")', 'button:has-text("Acessar")'];
const RE_LOGIN_URL = /pg=o(%2F|\/)login/i;

async function visivel(page, sels) {
  for (const s of sels) { const l = page.locator(s).first(); try { if (await l.count() && await l.isVisible()) return s; } catch {} }
  return null;
}

/** Detecta captcha/reCAPTCHA na página atual (URL ou conteúdo). */
async function temCaptcha(page) {
  try { if (/recaptcha|captcha/i.test(page.url())) return true; } catch {}
  try {
    return await page.evaluate(() => {
      const t = (document.body?.innerText || "").toLowerCase();
      if (t.includes("captcha")) return true;
      return Boolean(document.querySelector('iframe[src*="recaptcha"], iframe[src*="captcha"], .g-recaptcha, [class*="captcha"]'));
    });
  } catch { return false; }
}

/**
 * Diagnóstico curto do estado da página de login para o log do agente:
 * qual passo falhou, URL, formulário visível, Inbox, erro de senha,
 * captcha e tamanho do texto (0 = página em branco/lenta). Nunca inclui
 * valores de campos nem credenciais — só presença/visibilidade.
 */
async function diagnosticoLogin(page, passo) {
  let url = "", formUsuario = false, formSenha = false, inbox = false, erroSenha = false, captcha = false, textoLen = 0;
  try { url = page.url(); } catch {}
  try { formUsuario = Boolean(await visivel(page, SEL_USUARIO)); } catch {}
  try { formSenha = Boolean(await visivel(page, SEL_SENHA)); } catch {}
  try { captcha = await temCaptcha(page); } catch {}
  try {
    const t = await page.evaluate(() => document.body?.innerText || "");
    textoLen = t.length;
    inbox = t.includes("Inbox");
    erroSenha = t.includes("Senha, e-mail inválido");
  } catch {}
  return `passo=${passo} url=${url} formUsuario=${formUsuario} formSenha=${formSenha} inbox=${inbox} erroSenha=${erroSenha} captcha=${captcha} textoLen=${textoLen}`;
}

/**
 * Confirmação POSITIVA de sessão ativa: a URL saiu da tela de login, não há
 * campo de senha visível e o menu "Inbox" da área logada está no texto.
 * A ausência do campo de senha sozinha NÃO basta: na página de erro do
 * login (erro=t) o campo pode não estar visível no instante da checagem —
 * foi assim que um login recusado passou por "OK" e o agente leu a tela de
 * login como se fosse a ouvidoria ("link quebrado").
 */
export async function sessaoAtiva(page) {
  if (RE_LOGIN_URL.test(page.url())) return false;
  if (await visivel(page, ['input[type="password"]'])) return false;
  const texto = await page.evaluate(() => document.body.innerText || "");
  return texto.includes("Inbox");
}

/**
 * Entra no 1Doc. Retorna true só com confirmação positiva de sessão ativa;
 * retorna false quando não há formulário nem sessão (nunca assume "já
 * logado" sem checar). O formulário é aguardado por seletor, não por
 * tempo fixo — 1200 ms fixos eram pouco quando a página demorava e o
 * código retornava true sem submeter nada.
 */
export async function login(page, cfg) {
  await page.goto(cfg.url_login, { waitUntil: "domcontentloaded", timeout: 45000 });
  try {
    await page.waitForFunction(() => {
      const u = document.querySelector('input[name="usuario"], input[name="login"], input[name="email"], input[type="email"], input[type="text"]');
      const p = document.querySelector('input[name="senha"], input[name="password"], input[type="password"]');
      return Boolean((u && p) || document.body.innerText.includes("Inbox"));
    }, null, { timeout: ESPERA_LOGIN_MS });
  } catch { /* cai nas checagens abaixo */ }
  if (await sessaoAtiva(page)) return true; // já logado
  const u = await visivel(page, SEL_USUARIO);
  const p = await visivel(page, SEL_SENHA);
  if (!u || !p) {
    // Nem formulário nem sessão: não dá para logar. O log leva o motivo
    // exato (ex.: página em branco com textoLen=0) para o próximo
    // episódio ser diagnosticável sem probe manual.
    log(`login falhou: sem formulário visível — ${await diagnosticoLogin(page, "form")}`);
    return false;
  }
  await page.fill(u, cfg.usuario);
  await page.fill(p, cfg.senha);
  const b = await visivel(page, SEL_SUBMIT);
  if (b) await page.click(b); else await page.keyboard.press("Enter");
  // Confirmação positiva: aguarda sair da tela de login E o menu "Inbox"
  // aparecer (a URL muda antes do conteúdo renderizar — checar o texto
  // logo após a mudança de URL dá falso-negativo). Na página de erro
  // (erro=t) a URL não sai do login, então o retorno é false; o texto
  // "Senha, e-mail inválido" permite desistir sem esperar o timeout.
  try {
    await page.waitForFunction(() => {
      const t = document.body.innerText || "";
      if (t.includes("Senha, e-mail inválido")) return "erro";
      return !/pg=o(%2F|\/)login/i.test(location.href) && t.includes("Inbox") ? "ok" : "";
    }, null, { timeout: ESPERA_LOGIN_MS });
  } catch { /* cai na checagem abaixo */ }
  if (await sessaoAtiva(page)) return true;
  log(`login falhou: sem confirmação de sessão após submit — ${await diagnosticoLogin(page, "confirmacao")}`);
  return false;
}

/**
 * Garante sessão válida: se a sessão caiu, tenta o re-login até N vezes
 * com pausa curta. Retorna true com sessão ativa, false se o re-login
 * falhou em todas as tentativas.
 */
export async function garantirSessao(page, cfg, tentativas = 3) {
  for (let t = 1; t <= tentativas; t++) {
    if (await sessaoAtiva(page)) return true;
    log(`sessão do 1Doc expirada; re-login ${t}/${tentativas}…`);
    const ok = await login(page, cfg).catch(() => false);
    if (ok) return true;
    await sleep(1500);
  }
  return sessaoAtiva(page);
}

/**
 * Lê a página da ouvidoria e devolve o innerText. A sessão pode cair entre
 * o goto e a leitura: nesse caso faz re-login e tenta de novo UMA vez antes
 * de marcar erro. Se o re-login falhar, lança ERRO_SESSAO (erro distinto do
 * de link, para o histórico mostrar a causa real); só lança ERRO_LINK
 * quando a sessão está ativa e a página mesmo assim não é a da ouvidoria.
 */
export async function lerPaginaOuvidoria(page, cfg, url, numero) {
  for (let tentativa = 1; tentativa <= 2; tentativa++) {
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(1800);
    // Sessão caída? O campo de senha só existe na tela de login.
    if (await visivel(page, ['input[type="password"]'])) {
      if (!(await garantirSessao(page, cfg))) throw new Error(ERRO_SESSAO);
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForTimeout(1800);
    }
    const texto = await page.evaluate(() => document.body.innerText || "");
    if (paginaDaOuvidoria(texto, numero)) return texto;
    // A checagem falhou: pode ser sessão caída entre o goto e a leitura
    // (a tela de login nem sempre mostra o campo de senha no instante).
    if (tentativa === 1 && !(await sessaoAtiva(page))) {
      log(`cheque da página falhou para ${numero}; sessão inativa, repetindo após re-login…`);
      if (!(await garantirSessao(page, cfg))) throw new Error(ERRO_SESSAO);
      continue;
    }
    throw new Error(ERRO_LINK);
  }
  throw new Error(ERRO_LINK);
}
