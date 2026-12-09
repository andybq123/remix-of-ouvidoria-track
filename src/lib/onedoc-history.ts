export type OnedocResultado = {
  id: string; numero?: string; assunto?: string | null; secretaria_id?: string | null; secretaria_nome?: string;
  verificado_em?: string; erro?: string; concluido?: boolean; data_conclusao?: string | null;
  endereco_atualizado?: boolean; endereco_anterior?: string | null; endereco_novo?: string | null;
  localizacao_atualizada?: boolean;
  situacao?: string;
  assunto_atualizado?: boolean; assunto_anterior?: string | null; assunto_novo?: string | null;
  categoria_atualizada?: boolean; categoria_anterior?: string | null; categoria_nova?: string | null;
  /** Setor atual por despacho do 1Doc (2026-12-07). */
  setor_atualizado?: boolean; setor_atual_anterior?: string | null; setor_atual_novo?: string | null;
  setor_atual_nome?: string | null;
  /** Dúvida de despacho: destino ambíguo ou sem match — setor não alterado, usuário decide. */
  despacho_duvida?: string | null;
  /** Observação da conferência (ex.: protocolo resolvido e encaminhado ao cidadão, aguardando encerramento). */
  observacao?: string | null;
};
export type OnedocContexto = {
  escopo?: string; secretarias?: { id: string | null; nome: string }[];
  /** Origem do pedido: "muse" quando enfileirado pela integração Muse. */
  origem?: string;
};
export function resumoResultados(resultados: OnedocResultado[]) {
  const salvos = resultados.filter((r) => !r.erro);
  return {
    enderecos: salvos.filter((r) => r.endereco_atualizado === true).length,
    concluidos: salvos.filter((r) => r.concluido === true).length,
    erros: resultados.filter((r) => !!r.erro).length,
  };
}