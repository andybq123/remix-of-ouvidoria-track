import { beforeEach, describe, expect, it, vi } from "vitest";
import { chaveNumeroEsic } from "./esic";

const mock = vi.hoisted(() => ({
  tables: {
    protocolos: [] as any[],
    email_inbox_log: [] as any[],
    protocolo_historico: [] as any[],
    secretarias: [] as any[],
    locais: [] as any[],
    assuntos: [] as any[],
  },
  ai: vi.fn(),
  rpc: vi.fn(),
}));

class Query {
  private filters: ((row: any) => boolean)[] = [];
  private operation = "select";
  private payload: any;
  constructor(private table: keyof typeof mock.tables) {}
  select() {
    return this;
  }
  eq(key: string, value: unknown) {
    this.filters.push((row) => row[key] === value);
    return this;
  }
  neq(key: string, value: unknown) {
    this.filters.push((row) => row[key] !== value);
    return this;
  }
  in(key: string, values: unknown[]) {
    this.filters.push((row) => values.includes(row[key]));
    return this;
  }
  is(key: string, value: unknown) {
    this.filters.push((row) => (row[key] ?? null) === value);
    return this;
  }
  update(payload: any) {
    this.operation = "update";
    this.payload = payload;
    return this;
  }
  insert(payload: any) {
    this.operation = "insert";
    this.payload = payload;
    return this;
  }
  private result(single = false) {
    let rows = mock.tables[this.table].filter((row) => this.filters.every((filter) => filter(row)));
    if (this.operation === "insert") {
      const row = { id: `${this.table}-${mock.tables[this.table].length + 1}`, ...this.payload };
      mock.tables[this.table].push(row);
      rows = [row];
    } else if (this.operation === "update") {
      rows.forEach((row) => Object.assign(row, this.payload));
    }
    return { data: single ? (rows[0] ?? null) : rows, error: null };
  }
  single() {
    return Promise.resolve(this.result(true));
  }
  maybeSingle() {
    return Promise.resolve(this.result(true));
  }
  then(resolve: any, reject: any) {
    return Promise.resolve(this.result()).then(resolve, reject);
  }
}

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { from: (table: keyof typeof mock.tables) => new Query(table), rpc: mock.rpc },
}));
vi.mock("./ai-chat.server", () => ({ aiChatDetailed: mock.ai }));

import { ingerirEmail } from "./protocolo-ingest.server";

const conta = { id: "conta-teste", secretaria_id: "secretaria-vinculada", created_by: null };
const entrada = {
  account: conta,
  remetente: "Prefeitura <notificacao@1doc.com.br>",
  destinatario: "ouvidoria@exemplo.local",
  assunto: "Pedido de e-SIC 026/2026 recebido",
  corpo:
    "Novo Protocolo recebido.\nNº: 026/2026\nAssunto: Pedido\nDe: Sandi E Oliveira Advogados\nPara: SETA - OUV - Ouvidoria Geral",
  externalId: "mensagem-1",
};

beforeEach(() => {
  Object.values(mock.tables).forEach((rows) => rows.splice(0));
  mock.ai.mockReset();
  mock.rpc.mockReset().mockImplementation((name, args) => ({
    maybeSingle: async () => {
      if (name !== "protocolo_esic_por_numero") throw new Error("RPC inesperada");
      const rows = mock.tables.protocolos.filter(
        (p) =>
          p.tipo === "esic" && chaveNumeroEsic(p.numero_esic) === chaveNumeroEsic(args.p_numero),
      );
      return {
        data: rows[0] ?? null,
        error: rows.length > 1 ? { message: "mais de um pedido e-SIC" } : null,
      };
    },
  }));
});

describe("ingerirEmail: pedidos e-SIC", () => {
  it("identifica a criação automática como recebida por e-mail", async () => {
    expect((await ingerirEmail(entrada)).ok).toBe(true);
    expect(mock.tables.protocolos[0].origem).toBe("email");
  });
  it("insere e-SIC com número próprio, sem IA e sempre em triagem, mesmo com conta vinculada", async () => {
    const res = await ingerirEmail(entrada);
    expect(res.ok).toBe(true);
    expect(mock.ai).not.toHaveBeenCalled();
    expect(mock.tables.protocolos[0]).toMatchObject({
      numero_esic: "0.026/2026",
      tipo: "esic",
      categoria: "pedido_informacao",
      triagem_pendente: true,
      secretaria_id: null,
      local_id: null,
      solicitante: "Sandi E Oliveira Advogados",
    });
    expect(mock.tables.protocolos[0].numero).toBe("0.026/2026");
    expect(mock.tables.email_inbox_log[0]).toMatchObject({ status: "processado", erro: null });
  });
  it("não duplica uma mensagem já processada", async () => {
    await ingerirEmail(entrada);
    expect((await ingerirEmail(entrada)).ok).toBe(true);
    expect(mock.tables.protocolos).toHaveLength(1);
    expect(mock.tables.email_inbox_log).toHaveLength(1);
  });
  it("recupera e-SIC antigo processado sem protocolo e conserva a data original", async () => {
    mock.tables.email_inbox_log.push({ id: "log-antigo", account_id: conta.id, external_id: entrada.externalId, status: "processado", protocolo_id: null });
    const resultado = await ingerirEmail({ ...entrada, recheckEsic: true, receivedAt: "2026-01-15T12:00:00.000Z" });
    expect(resultado.ok).toBe(true);
    expect(mock.tables.protocolos[0].data_abertura).toBe("2026-01-15");
    expect(mock.tables.protocolos[0].triagem_pendente).toBe(true);
    expect(mock.tables.email_inbox_log).toHaveLength(1);
    expect(mock.tables.email_inbox_log[0].protocolo_id).toBe(mock.tables.protocolos[0].id);
  });
  it("rechecagem completa não reprocessa e-SIC já vinculado", async () => {
    await ingerirEmail(entrada);
    expect((await ingerirEmail({ ...entrada, recheckEsic: true })).ok).toBe(true);
    expect(mock.tables.protocolos).toHaveLength(1);
    expect(mock.tables.protocolo_historico).toHaveLength(0);
  });
  it("rechecagem e-SIC não reprocessa Ouvidoria antiga marcada como processada", async () => {
    mock.tables.email_inbox_log.push({ id: "log-antigo", account_id: conta.id, external_id: entrada.externalId, status: "processado", protocolo_id: null });
    await ingerirEmail({ ...entrada, assunto: "Ouvidoria 026/2026 recebida", corpo: "Nova Ouvidoria recebida. Iluminação", recheckEsic: true });
    expect(mock.tables.protocolos).toHaveLength(0);
    expect(mock.ai).not.toHaveBeenCalled();
  });
  it("reconhece atualização com zeros diferentes sem reabrir triagem nem concluir por palavras do relato", async () => {
    await ingerirEmail(entrada);
    mock.tables.protocolos[0].triagem_pendente = false;
    const res = await ingerirEmail({
      ...entrada,
      externalId: "mensagem-2",
      assunto: "Pedido de e-SIC 26/2026 atualizado",
      corpo: "Favor concluir a análise para atendimento do pedido.",
    });
    expect(res.ok).toBe(true);
    expect(mock.tables.protocolos).toHaveLength(1);
    expect(mock.tables.protocolos[0].triagem_pendente).toBe(false);
    expect(mock.tables.protocolos[0].status).not.toBe("concluido");
    expect(mock.tables.protocolo_historico[0].acao).toBe("atualizacao");
  });
  it("registra e-SIC mesmo quando uma Ouvidoria tem o mesmo número", async () => {
    mock.tables.protocolos.push({
      id: "ouvidoria",
      numero: "0.026/2026",
      tipo: "ouvidoria",
      status: "aberto",
    });
    const resultado = await ingerirEmail(entrada);
    expect(resultado.ok).toBe(true);
    expect(mock.tables.protocolos).toHaveLength(2);
    expect(mock.tables.protocolos.find((p: any) => p.id === "ouvidoria").status).toBe("aberto");
    expect(mock.tables.protocolos.find((p: any) => p.tipo === "esic")).toBeTruthy();
  });
  it("registra erro recuperável, sem criar pedido com número inventado", async () => {
    const res = await ingerirEmail({
      ...entrada,
      assunto: "Pedido de e-SIC recebido",
      corpo: "Novo Protocolo recebido.\nAssunto: Pedido",
    });
    expect(res.ok).toBe(false);
    expect(res.error).toContain("Número do pedido e-SIC não identificado");
    expect(mock.tables.protocolos).toHaveLength(0);
    expect(mock.tables.email_inbox_log[0].status).toBe("erro");
    expect(mock.ai).not.toHaveBeenCalled();
  });
  it("não insere silenciosamente outra cópia se existirem duplicatas legadas", async () => {
    mock.tables.protocolos.push(
      { id: "legado-1", tipo: "esic", numero: "1001/2026", numero_esic: "026/2026" },
      { id: "legado-2", tipo: "esic", numero: "1002/2026", numero_esic: "26/2026" },
    );
    expect((await ingerirEmail(entrada)).ok).toBe(false);
    expect(mock.tables.protocolos).toHaveLength(2);
    expect(mock.tables.email_inbox_log[0].status).toBe("erro");
  });
});

describe("ingerirEmail: documentos que não são Ouvidoria nem e-SIC", () => {
  it("não registra Memorando: marca o log como processado e não cria protocolo", async () => {
    const res = await ingerirEmail({
      ...entrada,
      externalId: "mensagem-memorando",
      assunto: "Memorando 23.814/2026 recebido",
      corpo:
        "Assunto: Currículos dos cargos comissionados\nDe: SAGE - DGA - RH - CT - Contratos de Trabalho\nPara: SETA - Secretaria de Transparência e Accountability",
    });
    expect(res.ok).toBe(true);
    expect(res.protocoloId).toBeUndefined();
    expect(mock.tables.protocolos).toHaveLength(0);
    expect(mock.ai).not.toHaveBeenCalled();
    expect(mock.tables.email_inbox_log[0]).toMatchObject({ status: "processado", protocolo_id: null });
    expect(mock.tables.email_inbox_log[0].erro).toContain("ignorado: memorando");
  });

  it("não registra Circular nem Ofício", async () => {
    for (const assunto of ["Circular 12/2026 recebida", "Ofício 45/2026 recebido"]) {
      Object.values(mock.tables).forEach((rows) => rows.splice(0));
      const res = await ingerirEmail({ ...entrada, externalId: `msg-${assunto}`, assunto, corpo: "Assunto: teste" });
      expect(res.ok).toBe(true);
      expect(mock.tables.protocolos).toHaveLength(0);
    }
  });
});

describe("ingerirEmail: local da Vigilância Sanitária na ingestão", () => {
  const contaSms = { id: "conta-sms", secretaria_id: "sms-id", created_by: null };

  beforeEach(() => {
    mock.tables.secretarias.push({ id: "sms-id", nome: "SMS - SECRETARIA DE SAÚDE", sigla: "SMS" });
    mock.tables.locais.push(
      { id: "vig-id", nome: "Vigilancia Sanitária", secretaria_id: "sms-id" },
      { id: "ubs-id", nome: "UBS Santa Luzia", secretaria_id: "sms-id" },
    );
  });

  function entradaOuvidoria(numero: string, assuntoCategoria: string) {
    mock.ai.mockResolvedValue({
      content: JSON.stringify({
        numero,
        assunto: `Ouvidoria ${numero}: ${assuntoCategoria}`,
        assunto_categoria: assuntoCategoria,
        solicitante: "Cidadão Teste",
      }),
      provider: "teste",
    });
    return {
      account: contaSms,
      remetente: "Prefeitura <notificacao@1doc.com.br>",
      destinatario: "ouvidoria@exemplo.local",
      assunto: `Ouvidoria ${numero} recebida`,
      corpo: `Nova Ouvidoria recebida.\nNº: ${numero}\nAssunto: ${assuntoCategoria}\nDe: Cidadão Teste\nPara: SMS - SECRETARIA DE SAÚDE`,
      externalId: `msg-${numero}`,
    };
  }

  it("assunto Foco de dengue entra direto com o local Vigilância Sanitária, sem triagem", async () => {
    const res = await ingerirEmail(entradaOuvidoria("4.161/2026", "Foco de dengue"));
    expect(res.ok).toBe(true);
    expect(mock.tables.protocolos[0]).toMatchObject({
      numero: "4.161/2026",
      secretaria_id: "sms-id",
      local_id: "vig-id",
      triagem_pendente: false,
    });
  });

  it("assunto Condição sanitária irregular também ganha o local Vigilância Sanitária", async () => {
    const res = await ingerirEmail(entradaOuvidoria("4.164/2026", "Condição sanitária irregular"));
    expect(res.ok).toBe(true);
    expect(mock.tables.protocolos[0]).toMatchObject({
      secretaria_id: "sms-id",
      local_id: "vig-id",
      triagem_pendente: false,
    });
  });

  it("assunto de UBS (Postos de Saúde) NÃO ganha o local da Vigilância e vai para triagem", async () => {
    const res = await ingerirEmail(entradaOuvidoria("4.120/2026", "Postos de Saúde"));
    expect(res.ok).toBe(true);
    expect(mock.tables.protocolos[0]).toMatchObject({
      secretaria_id: "sms-id",
      local_id: null,
      triagem_pendente: true,
    });
  });
});
