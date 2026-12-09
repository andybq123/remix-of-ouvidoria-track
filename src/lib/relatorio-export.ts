/** Helpers compartilhados de exportação dos relatórios (Excel e PDF).
 *
 * Centraliza o que antes estava duplicado nas páginas de relatório: o Excel
 * multi-aba e o cabeçalho/rodapé padrão dos PDFs (título, período, filtros,
 * data de geração e assinatura eletrônica com id do documento).
 */
import * as XLSX from "xlsx";
import type jsPDF from "jspdf";

export interface AbaExcel {
  nome: string;
  linhas: Record<string, unknown>[];
}

const LARGURA_COLUNA_MIN = 10;
const LARGURA_COLUNA_MAX = 40;

/** Monta o workbook em memória (sem baixar) — o que os testes verificam.
 * Cada aba ganha cabeçalho em negrito, linha de cabeçalho congelada e
 * largura de coluna automática pelo maior conteúdo (limitada a 40).
 * Nomes de aba são limitados a 31 caracteres (limite do Excel). */
export function montarWorkbookExcel(abas: AbaExcel[]): XLSX.WorkBook {
  const wb = XLSX.utils.book_new();
  for (const aba of abas) {
    const ws = XLSX.utils.json_to_sheet(aba.linhas);
    if (aba.linhas.length > 0) {
      const range = XLSX.utils.decode_range(ws["!ref"] ?? "A1");
      // Cabeçalho em negrito.
      for (let c = range.s.c; c <= range.e.c; c++) {
        const cell = ws[XLSX.utils.encode_cell({ r: 0, c })];
        if (cell) cell.s = { font: { bold: true } };
      }
      // Congela a linha de cabeçalho.
      ws["!freeze"] = { xSplit: 0, ySplit: 1, topLeftCell: "A2", activePane: "bottomLeft", state: "frozen" };
      // Largura automática pelo maior conteúdo da coluna.
      const headers = Object.keys(aba.linhas[0]);
      ws["!cols"] = headers.map((h, colIdx) => {
        let max = h.length;
        for (const linha of aba.linhas) {
          const v = linha[h];
          const len = v === null || v === undefined ? 0 : String(v).length;
          if (len > max) max = len;
        }
        void colIdx;
        return { wch: Math.min(LARGURA_COLUNA_MAX, Math.max(LARGURA_COLUNA_MIN, max + 2)) };
      });
    }
    XLSX.utils.book_append_sheet(wb, ws, aba.nome.slice(0, 31));
  }
  return wb;
}

/** Baixa o workbook multi-aba como arquivo .xlsx. */
export function exportarExcel(nomeArquivo: string, abas: AbaExcel[]): void {
  XLSX.writeFile(montarWorkbookExcel(abas), nomeArquivo);
}

export interface CabecalhoPDFOpcoes {
  titulo: string;
  periodo?: string;
  /** Filtros ativos já formatados, ex.: ["categoria:Reclamação", "secretaria:SOSU"]. */
  filtros?: string[];
}

/** Cabeçalho padrão dos PDFs de relatório. Devolve a coordenada Y onde o
 * conteúdo pode começar (primeira tabela ou seção). */
export function cabecalhoPDF(doc: jsPDF, opts: CabecalhoPDFOpcoes): number {
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(opts.titulo, 40, 40);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  let y = 56;
  if (opts.periodo) {
    doc.text(`Período: ${opts.periodo}`, 40, y);
    y += 12;
  }
  doc.text(`Gerado em ${new Date().toLocaleString("pt-BR")}`, 40, y);
  y += 12;
  if (opts.filtros && opts.filtros.length > 0) {
    doc.text(`Filtros: ${opts.filtros.join(" · ")}`, 40, y);
    y += 12;
  }
  return y + 4;
}

/** Id do documento no formato DOC-AAAA-XXXXXXXX (hash simples, não é assinatura criptográfica). */
export function gerarIdDocumento(userId?: string | null): string {
  const seed = `${userId ?? "anon"}|${Date.now()}|${Math.random()}`;
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
  const hash = Math.abs(h).toString(36).toUpperCase().padStart(8, "0");
  return `DOC-${new Date().getFullYear()}-${hash}`;
}

export interface UsuarioAssinatura {
  id?: string;
  nome?: string | null;
  email?: string | null;
}

/** Rodapé de assinatura em todas as páginas: linha, quem assinou, id do
 * documento, data de emissão e número da página. Devolve o id do documento. */
export function rodapeAssinaturaPDF(doc: jsPDF, userInfo?: UsuarioAssinatura | null): string {
  const docId = gerarIdDocumento(userInfo?.id);
  const pageCount = doc.getNumberOfPages();
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(200);
    doc.line(40, pageHeight - 60, pageWidth - 40, pageHeight - 60);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text(
      `Assinado eletronicamente por: ${userInfo?.nome ?? "—"}${userInfo?.email ? ` <${userInfo.email}>` : ""}`,
      40,
      pageHeight - 46,
    );
    doc.text(`Documento: ${docId}  ·  Emitido em ${new Date().toLocaleString("pt-BR")}`, 40, pageHeight - 34);
    doc.text(`Página ${i} de ${pageCount}`, pageWidth - 40, pageHeight - 34, { align: "right" });
  }
  return docId;
}
