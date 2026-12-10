import { describe, it, expect, vi } from "vitest";
// @ts-expect-error módulo JS compartilhado com o agente da VPS
import { login, sessaoAtiva, garantirSessao, lerPaginaOuvidoria, jaLogado, ERRO_SESSAO, ERRO_LINK, ESPERA_LOGIN_MS, ESPERA_PAGINA_MS } from "../../local-docker/agente-1doc/sessao.mjs";

/** Captura as linhas de console.log do agente durante o teste. */
function capturarLog() {
  const linhas: string[] = [];
  const spy = vi.spyOn(console, "log").mockImplementation((...a: any[]) => {
    linhas.push(a.map((x) => String(x)).join(" "));
  });
  return { linhas, restaurar: () => spy.mockRestore() };
}

const URL_LOGIN = "https://brusque.1doc.com.br/b.php?s=brusque&pg=o%2Flogin&erro=t";
const URL_CENTRAL = "https://brusque.1doc.com.br/?pg=central/acoes";
const URL_DOC = "https://brusque.1doc.com.br/?pg=doc/ver&hash=3D4F7EB0019EFF22F7F26970&itd=15&s=brusque";
const LOGIN_TEXT = "Boas-vindas à Prefeitura Municipal de Brusque\nE-mail*\nSenha*\nLogin";
const CENTRAL_TEXT = "Início\nInbox\nNovo\nCentral de Ações\nOlá, Anderson";
const DOC_TEXT = " Inbox \n Novo \n Listar \n Ouvidoria 3.969/2026 Recebida Arquivado Alta\nFinalidade*: Reclamação";
const DOC_OUTRA = " Inbox \n Novo \n Listar \n Ouvidoria 3.880/2026 Recebida Alta\nFinalidade*: Solicitação";
const TEXTO_JA_LOGADO = "Login realizado! Você já esta logado como Anderson";

/** Página falsa do Playwright: modela login, sessão e redirecionamentos do 1Doc. */
function paginaFalsa(cfg: { senha: string }) {
  let logado = false;
  let preenchido: Record<string, string> = {};
  let url = URL_LOGIN;
  let texto = LOGIN_TEXT;
  let formVisivel = true;
  let senhaVisivel = true;
  let submits = 0;
  let gotos = 0;
  let branco = false; // simula o 1Doc devolvendo página em branco no login
  let telaJaLogado = false; // goto do login devolve "Login realizado" (sessão ativa)
  let lento = false; // página da ouvidoria renderiza em branco e depois o conteúdo
  let renderPronto = false;

  const doc = () => ({
    body: { innerText: lento && !renderPronto ? "" : texto },
    querySelector: (sel: string) => {
      if (/input/.test(sel) && formVisivel) return {};
      return null;
    },
  });
  const visivelSel = (sel: string) => {
    if (sel.includes('input[type="password"]') || sel.includes('input[name="senha"]')) return senhaVisivel;
    if (sel.includes("input")) return formVisivel;
    if (sel.includes("button") || sel.includes("submit")) return formVisivel;
    return false;
  };
  const submeter = () => {
    submits++;
    if (preenchido.senha === cfg.senha) {
      logado = true;
      url = URL_CENTRAL;
      texto = CENTRAL_TEXT;
      formVisivel = false;
      senhaVisivel = false;
    } else {
      // Página de erro (erro=t): URL não sai do login e não há "Inbox".
      // O campo de senha pode não estar visível no instante (caso real
      // observado) — é isso que fazia o login antigo retornar true.
      url = URL_LOGIN;
      texto = "Boas-vindas à Prefeitura Municipal de Brusque\nE-mail*\nSenha*\nLogin\nSenha, e-mail inválido";
      senhaVisivel = false;
    }
  };

  const page: any = {
    _estado: () => ({ url, logado, submits, gotos }),
    _logar: () => { logado = true; },
    _deslogar: () => { logado = false; },
    _modoBranco: () => { branco = true; },
    _modoJaLogado: () => { telaJaLogado = true; logado = true; },
    _docLento: () => { lento = true; renderPronto = false; },
    _avancarRender: () => { renderPronto = true; },
    _textoDoc: (t: string) => { /* texto da próxima página de ouvidoria */ (page as any)._docTexto = t; },
    url: () => url,
    goto: async (destino: string) => {
      gotos++;
      if (destino === URL_LOGIN) {
        if (branco) { url = "https://brusque.1doc.com.br/erro"; texto = ""; formVisivel = false; senhaVisivel = false; return; }
        if (telaJaLogado && logado) { url = URL_LOGIN; texto = TEXTO_JA_LOGADO; formVisivel = false; senhaVisivel = false; return; }
        if (logado) { url = URL_CENTRAL; texto = CENTRAL_TEXT; formVisivel = false; senhaVisivel = false; }
        else { url = URL_LOGIN; texto = LOGIN_TEXT; formVisivel = true; senhaVisivel = true; }
        return;
      }
      if (destino === URL_CENTRAL) {
        if (logado) { url = URL_CENTRAL; texto = CENTRAL_TEXT; formVisivel = false; senhaVisivel = false; }
        else { url = `${URL_LOGIN}&redirecionar=xxx`; texto = LOGIN_TEXT; formVisivel = true; senhaVisivel = true; }
        return;
      }
      if (destino.startsWith("https://brusque.1doc.com.br/?pg=doc/ver")) {
        if (logado) { url = destino; texto = (page as any)._docTexto ?? DOC_TEXT; formVisivel = false; senhaVisivel = false; }
        else { url = `${URL_LOGIN}&redirecionar=xxx`; texto = LOGIN_TEXT; formVisivel = true; senhaVisivel = true; }
        return;
      }
      // Página qualquer (ex.: erro genérico): sem formulário, sem Inbox.
      url = destino; texto = ""; formVisivel = false; senhaVisivel = false;
    },
    waitForTimeout: async () => {},
    waitForFunction: async (fn: Function, arg?: any) => {
      const g = globalThis as any;
      const docAntigo = g.document;
      const locAntigo = g.location;
      try {
        // O Playwright real faz polling; a falsa avalia até 4 vezes e
        // avança a renderização entre as tentativas (modo _docLento).
        for (let tent = 0; tent < 4; tent++) {
          g.document = doc();
          g.location = { href: url };
          if (fn(arg)) return true;
          (page as any)._avancarRender();
        }
      } finally { g.document = docAntigo; g.location = locAntigo; }
      throw new Error("timeout");
    },
    waitForLoadState: async () => {},
    evaluate: async (fn: Function) => {
      const g = globalThis as any;
      const docAntigo = g.document;
      g.document = doc();
      try { return fn(); } finally { g.document = docAntigo; }
    },
    locator: (sel: string) => ({
      first: () => ({
        count: async () => (visivelSel(sel) ? 1 : 0),
        isVisible: async () => visivelSel(sel),
      }),
    }),
    fill: async (sel: string, valor: string) => {
      if (sel.includes("password") || sel.includes("senha")) preenchido.senha = valor;
      else preenchido.usuario = valor;
    },
    click: async () => submeter(),
    keyboard: { press: async () => submeter() },
  };
  return page;
}

const CFG = { url_login: URL_LOGIN, usuario: "anderson@brusque.sc.gov.br", senha: "senha-certa" };

describe("sessão do 1Doc (login frágil)", () => {
  it("login com a senha certa retorna true e sai da tela de login", async () => {
    const page = paginaFalsa(CFG);
    expect(await login(page, CFG)).toBe(true);
    expect(page.url()).toBe(URL_CENTRAL);
  });

  it("login com senha errada retorna false mesmo com o campo de senha invisível (caso erro=t)", async () => {
    const page = paginaFalsa(CFG);
    const cfgErrada = { ...CFG, senha: "senha-errada" };
    // login() preenche com a senha errada e o submit falha.
    expect(await login(page, cfgErrada)).toBe(false);
    expect(page.url()).toContain("o%2Flogin");
  });

  it("login já logado retorna true sem submeter o formulário", async () => {
    const page = paginaFalsa(CFG);
    page._logar();
    expect(await login(page, CFG)).toBe(true);
    expect(page._estado().submits).toBe(0);
  });

  it("jaLogado detecta a página 'Login realizado' (job e436c9ac, 2026-12-10)", () => {
    expect(jaLogado("Login realizado! Você já esta logado como Anderson")).toBe(true);
    expect(jaLogado("Login realizado! Você já está logado como Anderson")).toBe(true);
    // Página de erro e página em branco NÃO são "já logado".
    expect(jaLogado("Boas-vindas à Prefeitura Municipal de Brusque\nE-mail*\nSenha*\nLogin\nSenha, e-mail inválido")).toBe(false);
    expect(jaLogado("")).toBe(false);
    expect(jaLogado(null)).toBe(false);
  });

  it("login() retorna true na página 'Login realizado' sem submeter o formulário", async () => {
    // Regressão do job e436c9ac (2026-12-10): a sessão estava ativa, o
    // 1Doc devolveu "Login realizado! Você já esta logado..." no endereço
    // de login (243 chars, sem formulário e sem Inbox) e o agente falhou
    // o re-login 3 vezes com "sem formulário visível".
    const page = paginaFalsa(CFG);
    page._modoJaLogado();
    expect(await login(page, CFG)).toBe(true);
    expect(page._estado().submits).toBe(0);
  });

  it("sessaoAtiva() retorna true na página 'Login realizado' mesmo na URL de login", async () => {
    const page = paginaFalsa(CFG);
    page._modoJaLogado();
    await page.goto(URL_LOGIN);
    expect(page.url()).toContain("o%2Flogin");
    expect(await sessaoAtiva(page)).toBe(true);
  });

  it("ESPERA_PAGINA_MS cobre a renderização lenta do 1Doc (2-5s em branco no probe)", () => {
    expect(ESPERA_PAGINA_MS).toBe(15000);
  });

  it("lerPaginaOuvidoria aguarda o conteúdo renderizar em vez de falhar na página em branco", async () => {
    // Regressão do job e436c9ac: o waitForTimeout fixo de 1800ms decidia
    // sobre a página vazia e paginaDaOuvidoria falhava antes do JS
    // renderizar (2-5s de tela em branco no probe de 2026-12-10).
    const page = paginaFalsa(CFG);
    page._logar();
    page._docLento();
    expect(await lerPaginaOuvidoria(page, CFG, URL_DOC, "3.969/2026")).toContain("3.969/2026");
  });

  it("login sem formulário e sem sessão retorna false (nunca assume 'já logado')", async () => {
    const page = paginaFalsa(CFG);
    // Simula o 1Doc devolvendo página em branco no endereço de login:
    // nem formulário, nem Inbox — login() não pode retornar true.
    page._modoBranco();
    expect(await login(page, CFG)).toBe(false);
  });

  it("login com senha errada registra o motivo exato no log (erroSenha, sem captcha)", async () => {
    const page = paginaFalsa(CFG);
    const cfgErrada = { ...CFG, senha: "senha-errada" };
    const { linhas, restaurar } = capturarLog();
    try {
      expect(await login(page, cfgErrada)).toBe(false);
    } finally { restaurar(); }
    const falha = linhas.find((l) => l.includes("login falhou"));
    expect(falha).toBeDefined();
    expect(falha).toContain("passo=confirmacao");
    expect(falha).toContain("erroSenha=true");
    expect(falha).toContain("captcha=false");
    // O log nunca leva credencial nem valor de campo.
    expect(falha).not.toContain("senha-errada");
    expect(falha).not.toContain("anderson@brusque.sc.gov.br");
  });

  it("login sem formulário registra página em branco no log (textoLen=0)", async () => {
    const page = paginaFalsa(CFG);
    page._modoBranco();
    const { linhas, restaurar } = capturarLog();
    try {
      expect(await login(page, CFG)).toBe(false);
    } finally { restaurar(); }
    const falha = linhas.find((l) => l.includes("login falhou"));
    expect(falha).toBeDefined();
    expect(falha).toContain("passo=form");
    expect(falha).toContain("formUsuario=false");
    expect(falha).toContain("formSenha=false");
    expect(falha).toContain("textoLen=0");
  });

  it("ESPERA_LOGIN_MS comporta um login a frio lento (31,7s medidos ao vivo)", () => {
    // Job das 14:21–14:24 de 2026-12-03: o 1º login a frio levou 31,7s e
    // estourou os 15s antigos 6 vezes. 45s cobre com folga sem travar o job.
    expect(ESPERA_LOGIN_MS).toBe(45000);
  });

  it("sessaoAtiva exige URL fora do login e o menu Inbox", async () => {
    const page = paginaFalsa(CFG);
    expect(await sessaoAtiva(page)).toBe(false); // tela de login
    page._logar();
    await page.goto(URL_CENTRAL);
    expect(await sessaoAtiva(page)).toBe(true);
  });

  it("garantirSessao tenta 3 vezes e retorna false quando o login sempre falha", async () => {
    const page = paginaFalsa(CFG);
    const cfgErrada = { ...CFG, senha: "senha-errada" };
    expect(await garantirSessao(page, cfgErrada, 3)).toBe(false);
    expect(page._estado().submits).toBe(3);
  }, 15000);

  it("lerPaginaOuvidoria devolve o texto com sessão válida", async () => {
    const page = paginaFalsa(CFG);
    page._logar();
    expect(await lerPaginaOuvidoria(page, CFG, URL_DOC, "3.969/2026")).toContain("3.969/2026");
  });

  it("lerPaginaOuvidoria se recupera quando a sessão cai no meio (re-login + repetição)", async () => {
    const page = paginaFalsa(CFG);
    page._logar();
    // A sessão cai antes da primeira leitura: o goto cai no login.
    page._deslogar();
    const texto = await lerPaginaOuvidoria(page, CFG, URL_DOC, "3.969/2026");
    expect(texto).toContain("3.969/2026");
    expect(page._estado().submits).toBeGreaterThanOrEqual(1);
  });

  it("lerPaginaOuvidoria lança erro de SESSÃO (não de link) quando o re-login falha", async () => {
    const page = paginaFalsa(CFG);
    const cfgErrada = { ...CFG, senha: "senha-errada" };
    await expect(lerPaginaOuvidoria(page, cfgErrada, URL_DOC, "3.969/2026")).rejects.toThrow(ERRO_SESSAO);
  }, 15000);

  it("lerPaginaOuvidoria lança erro de LINK quando a sessão está ativa e a página é de outra ouvidoria", async () => {
    const page = paginaFalsa(CFG);
    page._logar();
    page._textoDoc(DOC_OUTRA);
    await expect(lerPaginaOuvidoria(page, CFG, URL_DOC, "3.969/2026")).rejects.toThrow(ERRO_LINK);
    // Sessão ativa: sem repetição inútil — um único goto basta.
    expect(page._estado().gotos).toBe(1);
  });
});
