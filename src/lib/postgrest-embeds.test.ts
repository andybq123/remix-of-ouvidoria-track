import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { SELECT_PROTOCOLOS } from "./muse-protocolos.server";
import { COLUNAS_CARTAO_ESIC } from "./esic-lista";

const RAIZ = process.cwd();
const ler = (rel: string) => readFileSync(join(RAIZ, rel), "utf-8");
const SEM_HINT = /secretarias\(|locais\(/;

/**
 * Regressão 2026-12-07: a migração 0047 criou a 2ª FK protocolos→secretarias
 * (secretaria_atual_id) e a 2ª protocolos→locais (local_atual_id). Todo embed
 * sem hint virou ambíguo e o PostgREST passou a responder PGRST201 — a API
 * Muse inteira caiu (500) e o diálogo de detalhe mostrava
 * "Não foi possível carregar". Estes testes travam os hints.
 */
describe("embeds PostgREST de protocolos precisam do hint da FK", () => {
  it("SELECT_PROTOCOLOS (API Muse) usa o hint da secretaria de registro", () => {
    expect(SELECT_PROTOCOLOS).toContain(
      "secretarias!protocolos_secretaria_id_fkey(nome,sigla)",
    );
    expect(SELECT_PROTOCOLOS).not.toMatch(SEM_HINT);
  });

  it("COLUNAS_CARTAO_ESIC usa o hint da secretaria de registro", () => {
    expect(COLUNAS_CARTAO_ESIC).toContain(
      "secretarias!protocolos_secretaria_id_fkey(nome)",
    );
    expect(COLUNAS_CARTAO_ESIC).not.toMatch(SEM_HINT);
  });

  it("o select do diálogo de detalhe usa os hints de registro e atual", () => {
    const src = ler("src/components/protocolo-detail-dialog.tsx");
    expect(src).toContain(
      "secretarias!protocolos_secretaria_id_fkey(nome, sigla)",
    );
    expect(src).toContain("locais!protocolos_local_id_fkey(nome)");
    expect(src).toContain(
      "secretaria_atual:secretarias!protocolos_secretaria_atual_id_fkey(nome, sigla)",
    );
    expect(src).toContain(
      "local_atual:locais!protocolos_local_atual_id_fkey(nome)",
    );
  });

  it("nenhum arquivo de protocolos voltou a usar embed sem hint", () => {
    const arquivos = [
      "src/components/notification-bell.tsx",
      "src/lib/esic-lista.ts",
      "src/lib/geocode-bulk.functions.ts",
      "src/lib/protocol-map-import.functions.ts",
      "src/lib/relatorio-ia.functions.ts",
      "src/lib/onedoc.functions.ts",
      "src/lib/muse-chat.functions.ts",
      "src/lib/muse-atrasadas.server.ts",
      "src/routes/_authenticated/relatorios.index.tsx",
      "src/routes/_authenticated/sem-link-1doc.tsx",
      "src/routes/_authenticated/atrasados.tsx",
      "src/routes/_authenticated/saude.tsx",
      "src/routes/_authenticated/tarefas.tsx",
    ];
    for (const rel of arquivos) {
      expect(ler(rel), rel).not.toMatch(SEM_HINT);
    }
  });

  it("DASHBOARD_COLUNAS usa os hints e inclui url (botão do modal)", () => {
    const src = ler("src/routes/_authenticated/dashboard.tsx");
    expect(src).toContain(
      "secretarias!protocolos_secretaria_id_fkey(nome, sigla, icone)",
    );
    expect(src).toContain("locais!protocolos_local_id_fkey(nome)");
    expect(src).toContain("resolucao, url, origem");
  });

  it("o mapa usa o hint no select de protocolos", () => {
    const src = ler("src/routes/_authenticated/mapa.tsx");
    expect(src).toContain(
      "locais!protocolos_local_id_fkey(nome), secretarias!protocolos_secretaria_id_fkey(nome, sigla, icone)",
    );
  });

  it("a busca em lote do agente 1Doc usa o hint da secretaria de registro", () => {
    // Regressão 2026-12-07 (job 30c4a639): a PR #57 cobriu a API e a UI,
    // mas o agente ficou com `secretarias(nome)` sem hint — a conferência
    // inteira caía com PGRST201 (processados 0) antes de ler o 1Doc.
    const src = ler("local-docker/agente-1doc/agente.mjs");
    expect(src).toContain(
      "secretarias!protocolos_secretaria_id_fkey(nome)",
    );
    expect(src).not.toMatch(SEM_HINT);
  });

  it("nenhum arquivo do agente 1Doc usa embed sem hint", () => {
    const dir = join(RAIZ, "local-docker/agente-1doc");
    for (const nome of readdirSync(dir)) {
      if (!nome.endsWith(".mjs")) continue;
      expect(ler(`local-docker/agente-1doc/${nome}`), nome).not.toMatch(
        SEM_HINT,
      );
    }
  });
});
