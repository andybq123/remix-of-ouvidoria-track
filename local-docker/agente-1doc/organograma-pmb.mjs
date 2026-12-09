// Organograma da Prefeitura Municipal de Brusque (PMB), enviado pelo
// usuário em 2026-12-08 (~/workspace/organograma-pmb.md). Base de
// reconhecimento do setor de destino nos despachos do 1Doc: cada entrada
// tem o caminho completo como aparece no 1Doc
// ("SMS - DVS - VGS - Vigilância Sanitária"). "nomeAlt" é o
// penúltimo segmento quando não é sigla (ex.: "Tecnologia da
// Informação" em "SEDU - PDG - TI - Tecnologia da Informação -
// Secretaria de Educação").
// Para regenerar: python3 ~/workspace/gerar-organograma-pmb.py
// (não editar à mão: o arquivo é gerado a partir do markdown).
// Entradas: 453; topos: 65.
export const ORGANOGRAMA_PMB = [
  {
    "caminho": "BPM - Batalhão de Polícia Militar",
    "topo": "BPM",
    "siglas": [
      "BPM"
    ],
    "nome": "Batalhão de Polícia Militar"
  },
  {
    "caminho": "BPM - OUV - SubOuvidoria - Polícia Militar",
    "topo": "BPM",
    "siglas": [
      "BPM",
      "OUV"
    ],
    "nome": "Polícia Militar",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "CAED - Comissão de Avaliação Especial de Estágio Probatório",
    "topo": "CAED",
    "siglas": [
      "CAED"
    ],
    "nome": "Comissão de Avaliação Especial de Estágio Probatório"
  },
  {
    "caminho": "CAPI - Comissão de Análise de Projetos Incentivados",
    "topo": "CAPI",
    "siglas": [
      "CAPI"
    ],
    "nome": "Comissão de Análise de Projetos Incentivados"
  },
  {
    "caminho": "CBM - Corpo de Bombeiros Militar",
    "topo": "CBM",
    "siglas": [
      "CBM"
    ],
    "nome": "Corpo de Bombeiros Militar"
  },
  {
    "caminho": "CBM - OUV - SubOuvidoria - Corpo de Bombeiros Militar",
    "topo": "CBM",
    "siglas": [
      "CBM",
      "OUV"
    ],
    "nome": "Corpo de Bombeiros Militar",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "CBPF - Comissão bens permuta Fundema",
    "topo": "CBPF",
    "siglas": [
      "CBPF"
    ],
    "nome": "Comissão bens permuta Fundema"
  },
  {
    "caminho": "CEABI - Comissão Especial de Avaliação de Bens Imóveis",
    "topo": "CEABI",
    "siglas": [
      "CEABI"
    ],
    "nome": "Comissão Especial de Avaliação de Bens Imóveis"
  },
  {
    "caminho": "CEEATC - Comissão Especial de Estudo e Avaliação do Transporte Coletivo",
    "topo": "CEEATC",
    "siglas": [
      "CEEATC"
    ],
    "nome": "Comissão Especial de Estudo e Avaliação do Transporte Coletivo"
  },
  {
    "caminho": "CEEDMAP - Comissão Especial de Estudos de Drenagem e Manejo das Águas Pluviais",
    "topo": "CEEDMAP",
    "siglas": [
      "CEEDMAP"
    ],
    "nome": "Comissão Especial de Estudos de Drenagem e Manejo das Águas Pluviais"
  },
  {
    "caminho": "CEGAD - Comissão Especial de Gestão e Avaliação Documental",
    "topo": "CEGAD",
    "siglas": [
      "CEGAD"
    ],
    "nome": "Comissão Especial de Gestão e Avaliação Documental"
  },
  {
    "caminho": "CEGCES - Comissão Especial de Gestão da Concessão do Esgotamento Sanitário",
    "topo": "CEGCES",
    "siglas": [
      "CEGCES"
    ],
    "nome": "Comissão Especial de Gestão da Concessão do Esgotamento Sanitário"
  },
  {
    "caminho": "CERES - Comissão Especial de Resíduos Sólidos",
    "topo": "CERES",
    "siglas": [
      "CERES"
    ],
    "nome": "Comissão Especial de Resíduos Sólidos"
  },
  {
    "caminho": "CINIM - Comissão Processante de Incidente de Inidoneidade Moral",
    "topo": "CINIM",
    "siglas": [
      "CINIM"
    ],
    "nome": "Comissão Processante de Incidente de Inidoneidade Moral"
  },
  {
    "caminho": "CINTS - Comissão Municipal de Inovação e Novas Tecnologias em Saúde",
    "topo": "CINTS",
    "siglas": [
      "CINTS"
    ],
    "nome": "Comissão Municipal de Inovação e Novas Tecnologias em Saúde"
  },
  {
    "caminho": "CLAP - Comissão de Levantamento e Avaliação de Patrimônio",
    "topo": "CLAP",
    "siglas": [
      "CLAP"
    ],
    "nome": "Comissão de Levantamento e Avaliação de Patrimônio"
  },
  {
    "caminho": "CM - Controladoria Municipal",
    "topo": "CM",
    "siglas": [
      "CM"
    ],
    "nome": "Controladoria Municipal"
  },
  {
    "caminho": "CM - CCE - Comissão de Conduta Ética",
    "topo": "CM",
    "siglas": [
      "CM",
      "CCE"
    ],
    "nome": "Comissão de Conduta Ética"
  },
  {
    "caminho": "CM - OUV - CCE - SubOuvidoria - Comissão de Conduta Ética",
    "topo": "CM",
    "siglas": [
      "CM",
      "OUV",
      "CCE"
    ],
    "nome": "Comissão de Conduta Ética",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "CM - CI - Controle Interno",
    "topo": "CM",
    "siglas": [
      "CM",
      "CI"
    ],
    "nome": "Controle Interno"
  },
  {
    "caminho": "CM - COMARD - Comissão de Análise e Reconhecimento de Dívidas",
    "topo": "CM",
    "siglas": [
      "CM",
      "COMARD"
    ],
    "nome": "Comissão de Análise e Reconhecimento de Dívidas"
  },
  {
    "caminho": "CM - DOM - Diário Oficial do Município",
    "topo": "CM",
    "siglas": [
      "CM",
      "DOM"
    ],
    "nome": "Diário Oficial do Município"
  },
  {
    "caminho": "CM - GAB - Gabinete do Controlador-Geral do Município",
    "topo": "CM",
    "siglas": [
      "CM",
      "GAB"
    ],
    "nome": "Gabinete do Controlador-Geral do Município"
  },
  {
    "caminho": "CM - OUV - CM - SubOuvidoria - Controladoria do Município",
    "topo": "CM",
    "siglas": [
      "CM",
      "OUV",
      "CM"
    ],
    "nome": "Controladoria do Município",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "PAC - CM - Comissões Processantes",
    "topo": "PAC",
    "siglas": [
      "PAC",
      "CM"
    ],
    "nome": "Comissões Processantes"
  },
  {
    "caminho": "PAC - CM - 001/2020 - Comissão Processante 001/2020",
    "topo": "PAC",
    "siglas": [
      "PAC",
      "CM",
      "001/2020"
    ],
    "nome": "Comissão Processante 001/2020"
  },
  {
    "caminho": "PAC - CM - 003/2020 - Comissão Processante 003/2020",
    "topo": "PAC",
    "siglas": [
      "PAC",
      "CM",
      "003/2020"
    ],
    "nome": "Comissão Processante 003/2020"
  },
  {
    "caminho": "PAC - CM - 006 - Comissão Processante 006",
    "topo": "PAC",
    "siglas": [
      "PAC",
      "CM",
      "006"
    ],
    "nome": "Comissão Processante 006"
  },
  {
    "caminho": "PAC - CM - ASF - Comissão Processante 014/21",
    "topo": "PAC",
    "siglas": [
      "PAC",
      "CM",
      "ASF"
    ],
    "nome": "Comissão Processante 014/21"
  },
  {
    "caminho": "PAC - CM - CIPBR - Comissão Investigativa Preliminar - Beira Rio",
    "topo": "PAC",
    "siglas": [
      "PAC",
      "CM",
      "CIPBR"
    ],
    "nome": "Beira Rio",
    "nomeAlt": "Comissão Investigativa Preliminar"
  },
  {
    "caminho": "PAC - CM - CM - Comissão de Monitoramento 13019",
    "topo": "PAC",
    "siglas": [
      "PAC",
      "CM",
      "CM"
    ],
    "nome": "Comissão de Monitoramento 13019"
  },
  {
    "caminho": "PAC - CM - FC - Comissão Permanente de fiscalização de contratos",
    "topo": "PAC",
    "siglas": [
      "PAC",
      "CM",
      "FC"
    ],
    "nome": "Comissão Permanente de fiscalização de contratos"
  },
  {
    "caminho": "PAC - CM - FLC - Comissão Permanente de fraudes em licitação e contratos",
    "topo": "PAC",
    "siglas": [
      "PAC",
      "CM",
      "FLC"
    ],
    "nome": "Comissão Permanente de fraudes em licitação e contratos"
  },
  {
    "caminho": "PAC - CM - TCECODEB - Tomada de Contas Especial CODEB 007/2023",
    "topo": "PAC",
    "siglas": [
      "PAC",
      "CM",
      "TCECODEB"
    ],
    "nome": "Tomada de Contas Especial CODEB 007/2023"
  },
  {
    "caminho": "PAC - CM - TCFME - Tomada de Contas FME 001/2022/CM",
    "topo": "PAC",
    "siglas": [
      "PAC",
      "CM",
      "TCFME"
    ],
    "nome": "Tomada de Contas FME 001/2022/CM"
  },
  {
    "caminho": "CMADS - Comissão de Meio Ambiente, Desenvolvimento Sustentável e Assuntos Municipais",
    "topo": "CMADS",
    "siglas": [
      "CMADS"
    ],
    "nome": "Comissão de Meio Ambiente, Desenvolvimento Sustentável e Assuntos Municipais"
  },
  {
    "caminho": "CMB - Câmara Municipal de Brusque",
    "topo": "CMB",
    "siglas": [
      "CMB"
    ],
    "nome": "Câmara Municipal de Brusque"
  },
  {
    "caminho": "COFEN - COMISSÃO ORGANIZADORA DA FESTA NACIONAL DO MARRECO (FENARRECO)",
    "topo": "COFEN",
    "siglas": [
      "COFEN"
    ],
    "nome": "COMISSÃO ORGANIZADORA DA FESTA NACIONAL DO MARRECO (FENARRECO)"
  },
  {
    "caminho": "COPPEASM - Comissão Permanente de Prevenção e Enfrentamento ao Assédio Sexual e Moral",
    "topo": "COPPEASM",
    "siglas": [
      "COPPEASM"
    ],
    "nome": "Comissão Permanente de Prevenção e Enfrentamento ao Assédio Sexual e Moral"
  },
  {
    "caminho": "COPPEASM - OUV - SubOuvidoria - COPPEASM - Comissão Permanente de Prevenção e Enfrentamento ao Assédio Sexual e Moral",
    "topo": "COPPEASM",
    "siglas": [
      "COPPEASM",
      "OUV",
      "COPPEASM"
    ],
    "nome": "Comissão Permanente de Prevenção e Enfrentamento ao Assédio Sexual e Moral"
  },
  {
    "caminho": "DRPC - Delegacia Regional de Polícia Civil",
    "topo": "DRPC",
    "siglas": [
      "DRPC"
    ],
    "nome": "Delegacia Regional de Polícia Civil"
  },
  {
    "caminho": "DRPC - 1ª DP - 1ª Delegacia de Polícia",
    "topo": "DRPC",
    "siglas": [
      "DRPC",
      "1ª DP"
    ],
    "nome": "1ª Delegacia de Polícia"
  },
  {
    "caminho": "DRPC - 2ª DP - 2ª Delegacia de Polícia",
    "topo": "DRPC",
    "siglas": [
      "DRPC",
      "2ª DP"
    ],
    "nome": "2ª Delegacia de Polícia"
  },
  {
    "caminho": "DRPC - DIC - Delegacia de Investigação Criminal",
    "topo": "DRPC",
    "siglas": [
      "DRPC",
      "DIC"
    ],
    "nome": "Delegacia de Investigação Criminal"
  },
  {
    "caminho": "DRPC - DPCAMI - Delegacia de Proteção à Criança, ao Adolescente, à Mulher e ao Idoso",
    "topo": "DRPC",
    "siglas": [
      "DRPC",
      "DPCAMI"
    ],
    "nome": "Delegacia de Proteção à Criança, ao Adolescente, à Mulher e ao Idoso"
  },
  {
    "caminho": "DRPC - DPCO - Delegacia de Polícia da Comarca",
    "topo": "DRPC",
    "siglas": [
      "DRPC",
      "DPCO"
    ],
    "nome": "Delegacia de Polícia da Comarca"
  },
  {
    "caminho": "DRPC - OUV - SubOuvidoria - Delegacia Regional de Polícia",
    "topo": "DRPC",
    "siglas": [
      "DRPC",
      "OUV"
    ],
    "nome": "Delegacia Regional de Polícia",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "DSP - Desapropriações",
    "topo": "DSP",
    "siglas": [
      "DSP"
    ],
    "nome": "Desapropriações"
  },
  {
    "caminho": "FCB - Fundação Cultural de Brusque",
    "topo": "FCB",
    "siglas": [
      "FCB"
    ],
    "nome": "Fundação Cultural de Brusque"
  },
  {
    "caminho": "FCB - ADM - Administrativo - Fundação Cultural",
    "topo": "FCB",
    "siglas": [
      "FCB",
      "ADM"
    ],
    "nome": "Fundação Cultural",
    "nomeAlt": "Administrativo"
  },
  {
    "caminho": "FCB - GAB - Gabinete do Diretor-Geral da Fundação Cultura de Brusque",
    "topo": "FCB",
    "siglas": [
      "FCB",
      "GAB"
    ],
    "nome": "Gabinete do Diretor-Geral da Fundação Cultura de Brusque"
  },
  {
    "caminho": "FCB - OUV - FCB - SubOuvidoria - Fundação Cultural",
    "topo": "FCB",
    "siglas": [
      "FCB",
      "OUV",
      "FCB"
    ],
    "nome": "Fundação Cultural",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "FCB - PQESC - Parque das Esculturas",
    "topo": "FCB",
    "siglas": [
      "FCB",
      "PQESC"
    ],
    "nome": "Parque das Esculturas"
  },
  {
    "caminho": "FME - Fundação Municipal de Esportes",
    "topo": "FME",
    "siglas": [
      "FME"
    ],
    "nome": "Fundação Municipal de Esportes"
  },
  {
    "caminho": "FME - ADM - Administrativo - Fundação Municipal de Esportes",
    "topo": "FME",
    "siglas": [
      "FME",
      "ADM"
    ],
    "nome": "Fundação Municipal de Esportes",
    "nomeAlt": "Administrativo"
  },
  {
    "caminho": "FME - EDITAIS - Programa Arthur Schlösser de Incentivo ao Esporte",
    "topo": "FME",
    "siglas": [
      "FME",
      "EDITAIS"
    ],
    "nome": "Programa Arthur Schlösser de Incentivo ao Esporte"
  },
  {
    "caminho": "FME - GAB - Gabinete do Superintendente de Esportes",
    "topo": "FME",
    "siglas": [
      "FME",
      "GAB"
    ],
    "nome": "Gabinete do Superintendente de Esportes"
  },
  {
    "caminho": "FME - OUV - FME - SubOuvidoria - Fundação de Esportes",
    "topo": "FME",
    "siglas": [
      "FME",
      "OUV",
      "FME"
    ],
    "nome": "Fundação de Esportes",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "FUMTUR - Fundação Municipal de Turismo",
    "topo": "FUMTUR",
    "siglas": [
      "FUMTUR"
    ],
    "nome": "Fundação Municipal de Turismo"
  },
  {
    "caminho": "FUMTUR - OUV - FUMTUR - SubOuvidoria - Fundação Municipal de Turismo",
    "topo": "FUMTUR",
    "siglas": [
      "FUMTUR",
      "OUV",
      "FUMTUR"
    ],
    "nome": "Fundação Municipal de Turismo",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "FUMTUR- ADM - Administrativo - Turismo",
    "topo": "FUMTUR- ADM",
    "siglas": [
      "FUMTUR- ADM"
    ],
    "nome": "Turismo",
    "nomeAlt": "Administrativo"
  },
  {
    "caminho": "FUNDEMA - Fundação Municipal de Meio Ambiente",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA"
    ],
    "nome": "Fundação Municipal de Meio Ambiente"
  },
  {
    "caminho": "FUNDEMA - ADM - Administrativo - Fundação Municipal de Meio Ambiente",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "ADM"
    ],
    "nome": "Fundação Municipal de Meio Ambiente",
    "nomeAlt": "Administrativo"
  },
  {
    "caminho": "FUNDEMA - BEA - Bem Estar Animal",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "BEA"
    ],
    "nome": "Bem Estar Animal"
  },
  {
    "caminho": "FUNDEMA - EDAMB - Educação Ambiental",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "EDAMB"
    ],
    "nome": "Educação Ambiental"
  },
  {
    "caminho": "FUNDEMA - FIN - Financeiro - Fundação Municipal de Meio Ambiente",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "FIN"
    ],
    "nome": "Fundação Municipal de Meio Ambiente",
    "nomeAlt": "Financeiro"
  },
  {
    "caminho": "FUNDEMA - FISC - Fiscalização - Fundação Municipal de Meio Ambiente",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "FISC"
    ],
    "nome": "Fundação Municipal de Meio Ambiente",
    "nomeAlt": "Fiscalização"
  },
  {
    "caminho": "FUNDEMA - GAB - Gabinete do Superintendente da FUNDEMA",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "GAB"
    ],
    "nome": "Gabinete do Superintendente da FUNDEMA"
  },
  {
    "caminho": "FUNDEMA - JUR - Jurídico - Fundação Municipal de Meio Ambiente",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "JUR"
    ],
    "nome": "Fundação Municipal de Meio Ambiente",
    "nomeAlt": "Jurídico"
  },
  {
    "caminho": "FUNDEMA - LCTO - Licenciamento - Fundação Municipal de Meio Ambiente",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "LCTO"
    ],
    "nome": "Fundação Municipal de Meio Ambiente",
    "nomeAlt": "Licenciamento"
  },
  {
    "caminho": "FUNDEMA - LCTO - CF - Licenciamento Civil e Florestal",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "LCTO",
      "CF"
    ],
    "nome": "Licenciamento Civil e Florestal"
  },
  {
    "caminho": "FUNDEMA - LCTO - EMP - Licenciamento de Empresas",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "LCTO",
      "EMP"
    ],
    "nome": "Licenciamento de Empresas"
  },
  {
    "caminho": "FUNDEMA - LEE - Ligação de Energia Elétrica",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "LEE"
    ],
    "nome": "Ligação de Energia Elétrica"
  },
  {
    "caminho": "FUNDEMA - OUV - BEA - SubOuvidoria - Bem Estar Animal",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "OUV",
      "BEA"
    ],
    "nome": "Bem Estar Animal",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "FUNDEMA - OUV - MA - SubOuvidoria - Meio Ambiente",
    "topo": "FUNDEMA",
    "siglas": [
      "FUNDEMA",
      "OUV",
      "MA"
    ],
    "nome": "Meio Ambiente",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "FUNDEMA-ARQ - Arquivo",
    "topo": "FUNDEMA-ARQ",
    "siglas": [
      "FUNDEMA-ARQ"
    ],
    "nome": "Arquivo"
  },
  {
    "caminho": "GAB - Prefeito - Prefeito",
    "topo": "GAB",
    "siglas": [
      "GAB"
    ],
    "nome": "Prefeito"
  },
  {
    "caminho": "GAB - Gabinete do Prefeito",
    "topo": "GAB",
    "siglas": [
      "GAB"
    ],
    "nome": "Gabinete do Prefeito"
  },
  {
    "caminho": "CMPMOSC - Comissão de Monitoramento e Avaliação Relativas às Parcerias entre o Município de Brusque e as Organizações da Sociedade Civil",
    "topo": "CMPMOSC",
    "siglas": [
      "CMPMOSC"
    ],
    "nome": "Comissão de Monitoramento e Avaliação Relativas às Parcerias entre o Município de Brusque e as Organizações da Sociedade Civil"
  },
  {
    "caminho": "GAB - CGAB - Chefia de Gabinete",
    "topo": "GAB",
    "siglas": [
      "GAB",
      "CGAB"
    ],
    "nome": "Chefia de Gabinete"
  },
  {
    "caminho": "GAB - CMDCA - Conselho Municipal dos Direitos da Criança e do Adolescente",
    "topo": "GAB",
    "siglas": [
      "GAB",
      "CMDCA"
    ],
    "nome": "Conselho Municipal dos Direitos da Criança e do Adolescente"
  },
  {
    "caminho": "GAB - CMUN - Conselhos Municipais",
    "topo": "GAB",
    "siglas": [
      "GAB",
      "CMUN"
    ],
    "nome": "Conselhos Municipais"
  },
  {
    "caminho": "GAB - DC - Defesa Civil",
    "topo": "GAB",
    "siglas": [
      "GAB",
      "DC"
    ],
    "nome": "Defesa Civil"
  },
  {
    "caminho": "GAB - JM - Junta Militar",
    "topo": "GAB",
    "siglas": [
      "GAB",
      "JM"
    ],
    "nome": "Junta Militar"
  },
  {
    "caminho": "GAB - LP - Legislação Previdenciária",
    "topo": "GAB",
    "siglas": [
      "GAB",
      "LP"
    ],
    "nome": "Legislação Previdenciária"
  },
  {
    "caminho": "GAB - OUV - SubOuvidoria - Gabinete do Prefeito",
    "topo": "GAB",
    "siglas": [
      "GAB",
      "OUV"
    ],
    "nome": "Gabinete do Prefeito",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "GAB-VP - Gabinete do Vice-Prefeito",
    "topo": "GAB-VP",
    "siglas": [
      "GAB-VP"
    ],
    "nome": "Gabinete do Vice-Prefeito"
  },
  {
    "caminho": "IBPREV - Instituto Brusquense de Previdência",
    "topo": "IBPREV",
    "siglas": [
      "IBPREV"
    ],
    "nome": "Instituto Brusquense de Previdência"
  },
  {
    "caminho": "IBPREV - GAB - Gabinete do Diretor-Presidente do IBPREV",
    "topo": "IBPREV",
    "siglas": [
      "IBPREV",
      "GAB"
    ],
    "nome": "Gabinete do Diretor-Presidente do IBPREV"
  },
  {
    "caminho": "IBPREV - OUV - IBPREV - SubOuvidoria - Instituto de Previdência de Brusque",
    "topo": "IBPREV",
    "siglas": [
      "IBPREV",
      "OUV",
      "IBPREV"
    ],
    "nome": "Instituto de Previdência de Brusque",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "JARI - Junta de Recursos de Infração Municipal ( JARI )",
    "topo": "JARI",
    "siglas": [
      "JARI"
    ],
    "nome": "Junta de Recursos de Infração Municipal ( JARI )"
  },
  {
    "caminho": "LGPD - LGPD ( Lei Geral de Proteção de Dados)",
    "topo": "LGPD",
    "siglas": [
      "LGPD"
    ],
    "nome": "LGPD ( Lei Geral de Proteção de Dados)"
  },
  {
    "caminho": "LGPD - CAJ - Comissão de Avaliação e Julgamento",
    "topo": "LGPD",
    "siglas": [
      "LGPD",
      "CAJ"
    ],
    "nome": "Comissão de Avaliação e Julgamento"
  },
  {
    "caminho": "LGPD - CPD - Comitê de Proteção de Dados (LGPD)",
    "topo": "LGPD",
    "siglas": [
      "LGPD",
      "CPD"
    ],
    "nome": "Comitê de Proteção de Dados (LGPD)"
  },
  {
    "caminho": "PGM - Procuradoria Geral do Município",
    "topo": "PGM",
    "siglas": [
      "PGM"
    ],
    "nome": "Procuradoria Geral do Município"
  },
  {
    "caminho": "COREURB - Comissão Avaliadora de Projetos REURB",
    "topo": "COREURB",
    "siglas": [
      "COREURB"
    ],
    "nome": "Comissão Avaliadora de Projetos REURB"
  },
  {
    "caminho": "CT - Comissão Técnica",
    "topo": "CT",
    "siglas": [
      "CT"
    ],
    "nome": "Comissão Técnica"
  },
  {
    "caminho": "PGM - COM - Comissão Administrativa",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "COM"
    ],
    "nome": "Comissão Administrativa"
  },
  {
    "caminho": "PGM - DGLC - Diretoria-Geral de Licitações e Contratos",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "DGLC"
    ],
    "nome": "Diretoria-Geral de Licitações e Contratos"
  },
  {
    "caminho": "PGM - DGLC - AP - Apostilamentos",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "DGLC",
      "AP"
    ],
    "nome": "Apostilamentos"
  },
  {
    "caminho": "PGM - DGLC - CAC - Contratos e Aditivos Contratuais",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "DGLC",
      "CAC"
    ],
    "nome": "Contratos e Aditivos Contratuais"
  },
  {
    "caminho": "PGM - DGLC - CD - Contratação Direta",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "DGLC",
      "CD"
    ],
    "nome": "Contratação Direta"
  },
  {
    "caminho": "PGM - DGLC - PL - Processos Licitatórios",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "DGLC",
      "PL"
    ],
    "nome": "Processos Licitatórios"
  },
  {
    "caminho": "PGM - DGPGM - Diretoria-Geral da Procuradoria Geral do Município",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "DGPGM"
    ],
    "nome": "Diretoria-Geral da Procuradoria Geral do Município"
  },
  {
    "caminho": "PGM-PROCLEG - Processos Legislativos",
    "topo": "PGM-PROCLEG",
    "siglas": [
      "PGM-PROCLEG"
    ],
    "nome": "Processos Legislativos"
  },
  {
    "caminho": "PGM - EXFISC - Execução Fiscal",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "EXFISC"
    ],
    "nome": "Execução Fiscal"
  },
  {
    "caminho": "PGM - GAB - Gabinete do Procurador-Geral",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "GAB"
    ],
    "nome": "Gabinete do Procurador-Geral"
  },
  {
    "caminho": "PGM - LCP - Licitação e Compras",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "LCP"
    ],
    "nome": "Licitação e Compras"
  },
  {
    "caminho": "PGM - OUV - LIC - SubOuvidoria - Licitações",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "OUV",
      "LIC"
    ],
    "nome": "Licitações",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "PGM - OUV - PROC - SubOuvidoria - Procon",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "OUV",
      "PROC"
    ],
    "nome": "Procon",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "PGM - OUV - PROC - SubOuvidoria - Procuradoria",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "OUV",
      "PROC"
    ],
    "nome": "Procuradoria",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "PGM - PROCON - PROCON",
    "topo": "PGM",
    "siglas": [
      "PGM",
      "PROCON",
      "PROCON"
    ],
    "nome": "PROCON"
  },
  {
    "caminho": "SAGE - Secretaria de Administração e Gestão Estratégica",
    "topo": "SAGE",
    "siglas": [
      "SAGE"
    ],
    "nome": "Secretaria de Administração e Gestão Estratégica"
  },
  {
    "caminho": "SAGE - GAB - Gabinete do Secretário de Administração e Gestão Estratégica",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "GAB"
    ],
    "nome": "Gabinete do Secretário de Administração e Gestão Estratégica"
  },
  {
    "caminho": "SAGE - DGGE/DGA - Diretoria-Geral de Gestão Estratégica/Diretoria-Geral de Administração",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGGE/DGA"
    ],
    "nome": "Diretoria-Geral de Gestão Estratégica/Diretoria-Geral de Administração"
  },
  {
    "caminho": "SAGE - DGA - PATRI - Patrimônio",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "PATRI"
    ],
    "nome": "Patrimônio"
  },
  {
    "caminho": "SAGE - DGA - PATRI - GFROTA - Gestão da Frota",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "PATRI",
      "GFROTA"
    ],
    "nome": "Gestão da Frota"
  },
  {
    "caminho": "SAGE - DGA - PATRI - MANSERV - Manutenção e Serviços",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "PATRI",
      "MANSERV"
    ],
    "nome": "Manutenção e Serviços"
  },
  {
    "caminho": "SAGE - DGA - PATRI - RCBENS - Registro e Controle dos Bens",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "PATRI",
      "RCBENS"
    ],
    "nome": "Registro e Controle dos Bens"
  },
  {
    "caminho": "SAGE - DGA - RH - Setor Recursos Humanos - Secretaria de Administração e Gestão Estratégica",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH"
    ],
    "nome": "Secretaria de Administração e Gestão Estratégica",
    "nomeAlt": "Setor Recursos Humanos"
  },
  {
    "caminho": "SAGE - DGA - RH - AFEP - Avaliação Funcional/Estágio Probatório",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "AFEP"
    ],
    "nome": "Avaliação Funcional/Estágio Probatório"
  },
  {
    "caminho": "SAGE - DGA - RH - ATOS - Atos Normativos",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "ATOS"
    ],
    "nome": "Atos Normativos"
  },
  {
    "caminho": "SAGE - DGA - RH - BE - Bolsas e Estágio",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "BE"
    ],
    "nome": "Bolsas e Estágio"
  },
  {
    "caminho": "SAGE - DGA - RH - CT - Contratos de Trabalho",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "CT"
    ],
    "nome": "Contratos de Trabalho"
  },
  {
    "caminho": "SAGE - DGA - RH - DMR - Auxílio Doença/Auxílio Maternidade/Junta Médica",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "DMR"
    ],
    "nome": "Auxílio Doença/Auxílio Maternidade/Junta Médica"
  },
  {
    "caminho": "SAGE - DGA - RH - EIG - eSocial / Informativos do Governo",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "EIG"
    ],
    "nome": "eSocial / Informativos do Governo"
  },
  {
    "caminho": "SAGE - DGA - RH - FDCI - Fluxo de Documentos ao Controle Interno",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "FDCI"
    ],
    "nome": "Fluxo de Documentos ao Controle Interno"
  },
  {
    "caminho": "SAGE - DGA - RH - FLP - Férias e Licença Prêmio",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "FLP"
    ],
    "nome": "Férias e Licença Prêmio"
  },
  {
    "caminho": "SAGE - DGA - RH - FOL - Folha de Pagamento",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "FOL"
    ],
    "nome": "Folha de Pagamento"
  },
  {
    "caminho": "SAGE - DGA - RH - GABDIR - Gabinete da Diretoria",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "GABDIR"
    ],
    "nome": "Gabinete da Diretoria"
  },
  {
    "caminho": "SAGE - DGA - RH - GCPR - Gestão de Contratos (prorrogações e rescisões)",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "GCPR"
    ],
    "nome": "Gestão de Contratos (prorrogações e rescisões)"
  },
  {
    "caminho": "SAGE - DGA - RH - HVFI - Histórico de Vida Funcional IBPREV",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "HVFI"
    ],
    "nome": "Histórico de Vida Funcional IBPREV"
  },
  {
    "caminho": "SAGE - DGA - RH - PR - Pontos e Relógios",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "PR"
    ],
    "nome": "Pontos e Relógios"
  },
  {
    "caminho": "SAGE - DGA - RH - PSCP - Processo Seletivo/Concurso Público",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "PSCP"
    ],
    "nome": "Processo Seletivo/Concurso Público"
  },
  {
    "caminho": "SAGE - DGA - RH - SEN - Senha Autoatendimento",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "SEN"
    ],
    "nome": "Senha Autoatendimento"
  },
  {
    "caminho": "SAGE - DGA - RH - SESMT - Serviço Especializado em Segurança e Medicina do Trabalho",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "SESMT"
    ],
    "nome": "Serviço Especializado em Segurança e Medicina do Trabalho"
  },
  {
    "caminho": "SAGE - DGA - RH - SST - Segurança do Trabalho",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "SST"
    ],
    "nome": "Segurança do Trabalho"
  },
  {
    "caminho": "SAGE - DGA - RH - VT - Vale Transporte",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGA",
      "RH",
      "VT"
    ],
    "nome": "Vale Transporte"
  },
  {
    "caminho": "SAGE - DGGE - DTI - Diretoria de Tecnologia da Informação",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGGE",
      "DTI"
    ],
    "nome": "Diretoria de Tecnologia da Informação"
  },
  {
    "caminho": "SAGE - DGGE - ESAP - Escola de Administração Pública",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGGE",
      "ESAP"
    ],
    "nome": "Escola de Administração Pública"
  },
  {
    "caminho": "SAGE - DGGE/DGA - SEPAD - Setor de Processos Administrativos e Disciplinares",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "DGGE/DGA",
      "SEPAD"
    ],
    "nome": "Setor de Processos Administrativos e Disciplinares"
  },
  {
    "caminho": "SAGE - OUV - GEST - SubOuvidoria - Gestão Estratégica",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "OUV",
      "GEST"
    ],
    "nome": "Gestão Estratégica",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SAGE - OUV - PAT - SubOuvidoria - Patrimônio",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "OUV",
      "PAT"
    ],
    "nome": "Patrimônio",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SAGE - OUV - RH - SubOuvidoria - Recursos Humanos",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "OUV",
      "RH"
    ],
    "nome": "Recursos Humanos",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SAGE - OUV - TI - SubOuvidoria - Tecnologia da Informação",
    "topo": "SAGE",
    "siglas": [
      "SAGE",
      "OUV",
      "TI"
    ],
    "nome": "Tecnologia da Informação",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SAMAE - Serviço Autônomo Municipal de Água e Esgoto",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE"
    ],
    "nome": "Serviço Autônomo Municipal de Água e Esgoto"
  },
  {
    "caminho": "SAMAE - AASB - Associação Atlética Samae Brusque",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "AASB"
    ],
    "nome": "Associação Atlética Samae Brusque"
  },
  {
    "caminho": "SAMAE - DGE - Diretoria Geral de Esgotamento",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "DGE"
    ],
    "nome": "Diretoria Geral de Esgotamento"
  },
  {
    "caminho": "SAMAE - DGE - AEGEA - Ambiental Brusque",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "DGE",
      "AEGEA"
    ],
    "nome": "Ambiental Brusque"
  },
  {
    "caminho": "SAMAE - DGO - DES - Diretoria de Esgotamento Sanitário",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "DGO",
      "DES"
    ],
    "nome": "Diretoria de Esgotamento Sanitário"
  },
  {
    "caminho": "SAMAE - DGO - DES - CES - Chefia de Esgotamento Sanitário",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "DGO",
      "DES",
      "CES"
    ],
    "nome": "Chefia de Esgotamento Sanitário"
  },
  {
    "caminho": "SAMAE - DGG - Diretoria Geral de Gestão",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "DGG"
    ],
    "nome": "Diretoria Geral de Gestão"
  },
  {
    "caminho": "SAMAE - ADM - Diretoria Administrativa",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "ADM"
    ],
    "nome": "Diretoria Administrativa"
  },
  {
    "caminho": "SAMAE - ATEC - Atendimento Área Técnica",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "ATEC"
    ],
    "nome": "Atendimento Área Técnica"
  },
  {
    "caminho": "SAMAE - CEA - Central de Atendimento",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CEA"
    ],
    "nome": "Central de Atendimento"
  },
  {
    "caminho": "SAMAE - CAD - Central de Atendimento (DIGITAL)",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CAD"
    ],
    "nome": "Central de Atendimento (DIGITAL)"
  },
  {
    "caminho": "SAMAE - COMP - Compras",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "COMP"
    ],
    "nome": "Compras"
  },
  {
    "caminho": "SAMAE - DGSA - CONT - Contabilidade",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "DGSA",
      "CONT"
    ],
    "nome": "Contabilidade"
  },
  {
    "caminho": "SAMAE - ECON - Emissão de contas",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "ECON"
    ],
    "nome": "Emissão de contas"
  },
  {
    "caminho": "SAMAE - FIN - Financeiro",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "FIN"
    ],
    "nome": "Financeiro"
  },
  {
    "caminho": "SAMAE - LICIT - Licitação",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "LICIT"
    ],
    "nome": "Licitação"
  },
  {
    "caminho": "SAMAE - OUV - SubOuvidoria - SAMAE",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "OUV",
      "SAMAE"
    ],
    "nome": "SAMAE",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SAMAE - RH - Recursos Humanos",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "RH"
    ],
    "nome": "Recursos Humanos"
  },
  {
    "caminho": "SAMAE - RH - TEC - Recursos Humanos Técnica",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "RH",
      "TEC"
    ],
    "nome": "Recursos Humanos Técnica"
  },
  {
    "caminho": "SAMAE - CRD - Comissão de Ressarcimento de Danos",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CRD"
    ],
    "nome": "Comissão de Ressarcimento de Danos"
  },
  {
    "caminho": "SAMAE - JUR - Jurídico",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "JUR"
    ],
    "nome": "Jurídico"
  },
  {
    "caminho": "SAMAE - DGO - Diretoria Geral de Operações de Agua",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "DGO"
    ],
    "nome": "Diretoria Geral de Operações de Agua"
  },
  {
    "caminho": "SAMAE - DGO - DTO - Diretoria Técnico Operacional",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "DGO",
      "DTO"
    ],
    "nome": "Diretoria Técnico Operacional"
  },
  {
    "caminho": "SAMAE - ALMOX - Almoxarifado",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "ALMOX"
    ],
    "nome": "Almoxarifado"
  },
  {
    "caminho": "SAMAE - CCO - CCO",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CCO",
      "CCO"
    ],
    "nome": "CCO"
  },
  {
    "caminho": "SAMAE - CT - Cadastro Técnico",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CT"
    ],
    "nome": "Cadastro Técnico"
  },
  {
    "caminho": "SAMAE - ST - Segurança do Trabalho",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "ST"
    ],
    "nome": "Segurança do Trabalho"
  },
  {
    "caminho": "SAMAE - ASF - Asfalto",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "ASF"
    ],
    "nome": "Asfalto"
  },
  {
    "caminho": "SAMAE - CONPE - Controle de Perdas",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CONPE"
    ],
    "nome": "Controle de Perdas"
  },
  {
    "caminho": "SAMAE - COORD - Coordenação Área Técnica",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "COORD"
    ],
    "nome": "Coordenação Área Técnica"
  },
  {
    "caminho": "SAMAE - DTO - MANU - Manutenção",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "DTO",
      "MANU"
    ],
    "nome": "Manutenção"
  },
  {
    "caminho": "SAMAE - EM - Eletromecânica",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "EM"
    ],
    "nome": "Eletromecânica"
  },
  {
    "caminho": "SAMAE - ENG - Engenharia",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "ENG"
    ],
    "nome": "Engenharia"
  },
  {
    "caminho": "SAMAE - ETA - Estação de Tratamento de Água",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "ETA"
    ],
    "nome": "Estação de Tratamento de Água"
  },
  {
    "caminho": "SAMAE - ETA - ALMOX - Almoxarifado ETA",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "ETA",
      "ALMOX"
    ],
    "nome": "Almoxarifado ETA"
  },
  {
    "caminho": "SAMAE - ETA - LAB - Laboratório",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "ETA",
      "LAB"
    ],
    "nome": "Laboratório"
  },
  {
    "caminho": "SAMAE - FRO - Frotas",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "FRO"
    ],
    "nome": "Frotas"
  },
  {
    "caminho": "SAMAE - LGPD - Lei Geral de Proteção de Dados",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "LGPD"
    ],
    "nome": "Lei Geral de Proteção de Dados"
  },
  {
    "caminho": "SAMAE - PRE - Presidência",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "PRE"
    ],
    "nome": "Presidência"
  },
  {
    "caminho": "SAMAE - ASS - PRE - Assessoria de Gabinete",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "ASS",
      "PRE"
    ],
    "nome": "Assessoria de Gabinete"
  },
  {
    "caminho": "SAMAE - CE - Comissão de Empreendimentos",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CE"
    ],
    "nome": "Comissão de Empreendimentos"
  },
  {
    "caminho": "SAMAE - CGF - Comissão Gratificação de Função",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CGF"
    ],
    "nome": "Comissão Gratificação de Função"
  },
  {
    "caminho": "SAMAE - CJDI - Comissão Julgadora de Primeira Instância de Defesas e Impugnações Administrativas",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CJDI"
    ],
    "nome": "Comissão Julgadora de Primeira Instância de Defesas e Impugnações Administrativas"
  },
  {
    "caminho": "SAMAE - COGEMAS - Comissão Permanente de Gestão e Educação Ambiental",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "COGEMAS"
    ],
    "nome": "Comissão Permanente de Gestão e Educação Ambiental"
  },
  {
    "caminho": "SAMAE - COM - Comunicação",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "COM"
    ],
    "nome": "Comunicação"
  },
  {
    "caminho": "SAMAE - CPA - Comissão de Processo Administrativo",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CPA"
    ],
    "nome": "Comissão de Processo Administrativo"
  },
  {
    "caminho": "SAMAE - CPACP - Comissão Permanente de Avaliação e Controle de Patrimônio",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CPACP"
    ],
    "nome": "Comissão Permanente de Avaliação e Controle de Patrimônio"
  },
  {
    "caminho": "SAMAE - CPAFS - Comissão Permanente de Avaliação Funcional dos Servidores",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CPAFS"
    ],
    "nome": "Comissão Permanente de Avaliação Funcional dos Servidores"
  },
  {
    "caminho": "SAMAE - CPRDOC - Comissão Permanente de Recebimento Definitivo do Objeto Contratual",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "CPRDOC"
    ],
    "nome": "Comissão Permanente de Recebimento Definitivo do Objeto Contratual"
  },
  {
    "caminho": "SAMAE - UFCE - Unidade de Fiscalização Contrato de Esgotamento",
    "topo": "SAMAE",
    "siglas": [
      "SAMAE",
      "UFCE"
    ],
    "nome": "Unidade de Fiscalização Contrato de Esgotamento"
  },
  {
    "caminho": "SDEI - Secretaria de Desenvolvimento Econômico e Inovação",
    "topo": "SDEI",
    "siglas": [
      "SDEI"
    ],
    "nome": "Secretaria de Desenvolvimento Econômico e Inovação"
  },
  {
    "caminho": "SDEI - AGRI - Agricultura",
    "topo": "SDEI",
    "siglas": [
      "SDEI",
      "AGRI"
    ],
    "nome": "Agricultura"
  },
  {
    "caminho": "SDEI - AM - Acolhimento do Migrante",
    "topo": "SDEI",
    "siglas": [
      "SDEI",
      "AM"
    ],
    "nome": "Acolhimento do Migrante"
  },
  {
    "caminho": "SDEI - GAB - Gabinete do Secretário de Desenvolvimento Econômico e Inovação",
    "topo": "SDEI",
    "siglas": [
      "SDEI",
      "GAB"
    ],
    "nome": "Gabinete do Secretário de Desenvolvimento Econômico e Inovação"
  },
  {
    "caminho": "SDEI - INOV - Inovação",
    "topo": "SDEI",
    "siglas": [
      "SDEI",
      "INOV"
    ],
    "nome": "Inovação"
  },
  {
    "caminho": "SDEI - MEI - Micro Empreendedor Individual MEI",
    "topo": "SDEI",
    "siglas": [
      "SDEI",
      "MEI"
    ],
    "nome": "Micro Empreendedor Individual MEI"
  },
  {
    "caminho": "SDEI - OUV - SDEI - SubOuvidoria - Desenvolvimento Econômico e Inovação",
    "topo": "SDEI",
    "siglas": [
      "SDEI",
      "OUV",
      "SDEI"
    ],
    "nome": "Desenvolvimento Econômico e Inovação",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SDEI - SINE - Sistema Nacional de Emprego",
    "topo": "SDEI",
    "siglas": [
      "SDEI",
      "SINE"
    ],
    "nome": "Sistema Nacional de Emprego"
  },
  {
    "caminho": "SDS - Secretaria de Desenvolvimento Social",
    "topo": "SDS",
    "siglas": [
      "SDS"
    ],
    "nome": "Secretaria de Desenvolvimento Social"
  },
  {
    "caminho": "SDS - ADM - Administrativo - Secretaria de Desenvolvimento Social",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "ADM"
    ],
    "nome": "Secretaria de Desenvolvimento Social",
    "nomeAlt": "Administrativo"
  },
  {
    "caminho": "SDS - BE - Benefícios Eventuais",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "BE"
    ],
    "nome": "Benefícios Eventuais"
  },
  {
    "caminho": "SDS - CAD - Cadastro Único",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "CAD"
    ],
    "nome": "Cadastro Único"
  },
  {
    "caminho": "SDS - CEPED - Central de Atendimento a Pessoa com Deficiência",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "CEPED"
    ],
    "nome": "Central de Atendimento a Pessoa com Deficiência"
  },
  {
    "caminho": "SDS - CT - Conselho Tutelar",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "CT"
    ],
    "nome": "Conselho Tutelar"
  },
  {
    "caminho": "SDS - DGBA - Departamento de Gestão de Benefícios Assistenciais",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "DGBA"
    ],
    "nome": "Departamento de Gestão de Benefícios Assistenciais"
  },
  {
    "caminho": "SDS - GAB - Gabinete do Secretário de Desenvolvimento Social",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "GAB"
    ],
    "nome": "Gabinete do Secretário de Desenvolvimento Social"
  },
  {
    "caminho": "SDS - GD - Gabinete Diretor",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "GD"
    ],
    "nome": "Gabinete Diretor"
  },
  {
    "caminho": "SDS - GD - AS - Diretoria de Assistência Social",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "GD",
      "AS"
    ],
    "nome": "Diretoria de Assistência Social"
  },
  {
    "caminho": "SDS - GD - AS - CPAS - Chefia de Políticas de Assistência Social",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "GD",
      "AS",
      "CPAS"
    ],
    "nome": "Chefia de Políticas de Assistência Social"
  },
  {
    "caminho": "SDS - GD - DS - Diretoria de Desenvolvimento Social",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "GD",
      "DS"
    ],
    "nome": "Diretoria de Desenvolvimento Social"
  },
  {
    "caminho": "SDS - GS - Gestão SUAS",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "GS"
    ],
    "nome": "Gestão SUAS"
  },
  {
    "caminho": "SDS - HAB - Habitação",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "HAB"
    ],
    "nome": "Habitação"
  },
  {
    "caminho": "SDS - OUV - SDS - SubOuvidoria - Desenvolvimento Social",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "OUV",
      "SDS"
    ],
    "nome": "Desenvolvimento Social",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SDS - PB - Proteção Básica",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "PB"
    ],
    "nome": "Proteção Básica"
  },
  {
    "caminho": "SDS - PB - AZ - CRAS - Azambuja",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "PB",
      "AZ",
      "CRAS"
    ],
    "nome": "Azambuja"
  },
  {
    "caminho": "SDS - PB - CC - CRAS - Central",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "PB",
      "CC",
      "CRAS"
    ],
    "nome": "Central"
  },
  {
    "caminho": "SDS - PB - LM - CRAS - Limeira",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "PB",
      "LM",
      "CRAS"
    ],
    "nome": "Limeira"
  },
  {
    "caminho": "SDS - PSEMC - Proteção Social Especial de Média Complexidade",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "PSEMC"
    ],
    "nome": "Proteção Social Especial de Média Complexidade"
  },
  {
    "caminho": "SDS - PSEMC - CP - SEAS - Serviço Especializado em Abordagem Social",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "PSEMC",
      "CP",
      "SEAS"
    ],
    "nome": "Serviço Especializado em Abordagem Social"
  },
  {
    "caminho": "SDS - PSEMC - CREAS - CREAS",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "PSEMC",
      "CREAS",
      "CREAS"
    ],
    "nome": "CREAS"
  },
  {
    "caminho": "SDS - PSEMC - EE - Escuta Especializada",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "PSEMC",
      "EE"
    ],
    "nome": "Escuta Especializada"
  },
  {
    "caminho": "SDS - PSEMC - EE - CEE - Comitê da Escuta Especializada",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "PSEMC",
      "EE",
      "CEE"
    ],
    "nome": "Comitê da Escuta Especializada"
  },
  {
    "caminho": "SDS - PSEMC - PETI - Programa de Erradicação do Trabalho Infantil",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "PSEMC",
      "PETI"
    ],
    "nome": "Programa de Erradicação do Trabalho Infantil"
  },
  {
    "caminho": "SDS - SAC - Setor de Alta Complexidade",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "SAC"
    ],
    "nome": "Setor de Alta Complexidade"
  },
  {
    "caminho": "SDS - SAC - ALB - Albergue",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "SAC",
      "ALB"
    ],
    "nome": "Albergue"
  },
  {
    "caminho": "SDS - SAC - CSLAR - Casa Lar",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "SAC",
      "CSLAR"
    ],
    "nome": "Casa Lar"
  },
  {
    "caminho": "SDS - SAC - FA - Família Acolhedora",
    "topo": "SDS",
    "siglas": [
      "SDS",
      "SAC",
      "FA"
    ],
    "nome": "Família Acolhedora"
  },
  {
    "caminho": "SEDU - Secretaria de Educação",
    "topo": "SEDU",
    "siglas": [
      "SEDU"
    ],
    "nome": "Secretaria de Educação"
  },
  {
    "caminho": "SEDU - ADM - Administrativo",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "ADM"
    ],
    "nome": "Administrativo"
  },
  {
    "caminho": "SEDU - ADM - ALIM - Alimentação Escolar",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "ADM",
      "ALIM"
    ],
    "nome": "Alimentação Escolar"
  },
  {
    "caminho": "SEDU - ADM - LIC - Licitações",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "ADM",
      "LIC"
    ],
    "nome": "Licitações"
  },
  {
    "caminho": "SEDU - ADM - MANU - Manutenção",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "ADM",
      "MANU"
    ],
    "nome": "Manutenção"
  },
  {
    "caminho": "SEDU - ADM - PMUTE - Programa Municipal de Transporte Escolar",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "ADM",
      "PMUTE"
    ],
    "nome": "Programa Municipal de Transporte Escolar"
  },
  {
    "caminho": "SEDU - ADM - RH - Recursos Humanos - Secretaria de Educação",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "ADM",
      "RH"
    ],
    "nome": "Secretaria de Educação",
    "nomeAlt": "Recursos Humanos"
  },
  {
    "caminho": "SEDU - FIN - Financeiro",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "FIN"
    ],
    "nome": "Financeiro"
  },
  {
    "caminho": "SEDU - FIN - CR - Compras e Requisições",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "FIN",
      "CR"
    ],
    "nome": "Compras e Requisições"
  },
  {
    "caminho": "SEDU - FIN - CTR - Contratos",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "FIN",
      "CTR"
    ],
    "nome": "Contratos"
  },
  {
    "caminho": "SEDU - FIN - PC - Prestação de Contas",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "FIN",
      "PC"
    ],
    "nome": "Prestação de Contas"
  },
  {
    "caminho": "SEDU - GAB - Gabinete do Secretário de Educação",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "GAB"
    ],
    "nome": "Gabinete do Secretário de Educação"
  },
  {
    "caminho": "SEDU - OUV - SubOuvidoria - Educação",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "OUV"
    ],
    "nome": "Educação",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SEDU - PC - Participantes de Comissões",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "PC"
    ],
    "nome": "Participantes de Comissões"
  },
  {
    "caminho": "SEDU - PDG - Pedagógico",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "PDG"
    ],
    "nome": "Pedagógico"
  },
  {
    "caminho": "SEDU - PDG - EF - Ensino Fundamental",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "PDG",
      "EF"
    ],
    "nome": "Ensino Fundamental"
  },
  {
    "caminho": "SEDU - PDG - EI - Educação Infantil",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "PDG",
      "EI"
    ],
    "nome": "Educação Infantil"
  },
  {
    "caminho": "SEDU - PDG - NAMEI - Núcleo de Apoio Multiprofissional à Educação Inclusiva",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "PDG",
      "NAMEI"
    ],
    "nome": "Núcleo de Apoio Multiprofissional à Educação Inclusiva"
  },
  {
    "caminho": "SEDU - PDG - NAPE - Núcleo de Apoio Psicossocial Educacional",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "PDG",
      "NAPE"
    ],
    "nome": "Núcleo de Apoio Psicossocial Educacional"
  },
  {
    "caminho": "SEDU - PDG - PME - Plano Municipal de Educação",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "PDG",
      "PME"
    ],
    "nome": "Plano Municipal de Educação"
  },
  {
    "caminho": "SEDU - PDG - ROBOTICA - Robótica Educacional",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "PDG",
      "ROBOTICA"
    ],
    "nome": "Robótica Educacional"
  },
  {
    "caminho": "SEDU - PDG - TI - Tecnologia da Informação - Secretaria de Educação",
    "topo": "SEDU",
    "siglas": [
      "SEDU",
      "PDG",
      "TI"
    ],
    "nome": "Secretaria de Educação",
    "nomeAlt": "Tecnologia da Informação"
  },
  {
    "caminho": "SEFAZ - Secretaria de Fazenda",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ"
    ],
    "nome": "Secretaria de Fazenda"
  },
  {
    "caminho": "CAI - Comissão Permanente de Avaliação de Imóveis - Indenização, Aluguel e Alienação",
    "topo": "CAI",
    "siglas": [
      "CAI"
    ],
    "nome": "Indenização, Aluguel e Alienação",
    "nomeAlt": "Comissão Permanente de Avaliação de Imóveis"
  },
  {
    "caminho": "Comissão de Análise de Produtividade - Comissão de Análise de Produtividade",
    "topo": "Comissão de Análise de Produtividade",
    "siglas": [],
    "nome": "Comissão de Análise de Produtividade"
  },
  {
    "caminho": "SEFAZ - DGF - Diretoria-Geral de Fazenda",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ",
      "DGF"
    ],
    "nome": "Diretoria-Geral de Fazenda"
  },
  {
    "caminho": "SEFAZ - DAP - ANÁLISETRIBUT - SEFAZ - DAP - Análise Tributária",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ",
      "DAP",
      "ANÁLISETRIBUT",
      "SEFAZ",
      "DAP"
    ],
    "nome": "Análise Tributária"
  },
  {
    "caminho": "SEFAZ - DGF - DADAC - Diretoria de Arrecadação, Dívida Ativa e Corregedoria",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ",
      "DGF",
      "DADAC"
    ],
    "nome": "Diretoria de Arrecadação, Dívida Ativa e Corregedoria"
  },
  {
    "caminho": "SEFAZ - DGF - DIFCC - Diretoria de Inteligência Fiscal, Cadastro e Convênios",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ",
      "DGF",
      "DIFCC"
    ],
    "nome": "Diretoria de Inteligência Fiscal, Cadastro e Convênios"
  },
  {
    "caminho": "SEFAZ - DGF - DMEIT - Diretoria de Movimento Econômico, Incra e Transferência",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ",
      "DGF",
      "DMEIT"
    ],
    "nome": "Diretoria de Movimento Econômico, Incra e Transferência"
  },
  {
    "caminho": "SEFAZ - DGF - DTI-IPTU - Diretoria de Tributos Imobiliários – IPTU",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ",
      "DGF",
      "DTI-IPTU"
    ],
    "nome": "Diretoria de Tributos Imobiliários – IPTU"
  },
  {
    "caminho": "SEFAZ - DGF - DTI-IPTU - GEO - Geoprocessamento",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ",
      "DGF",
      "DTI-IPTU",
      "GEO"
    ],
    "nome": "Geoprocessamento"
  },
  {
    "caminho": "SEFAZ - DGF - DTI-ITBI - Diretoria de Tributos Imobiliários – ITBI",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ",
      "DGF",
      "DTI-ITBI"
    ],
    "nome": "Diretoria de Tributos Imobiliários – ITBI"
  },
  {
    "caminho": "SEFAZ - DGF - DTMT - Diretoria de Tributos Mobiliários e Taxas",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ",
      "DGF",
      "DTMT"
    ],
    "nome": "Diretoria de Tributos Mobiliários e Taxas"
  },
  {
    "caminho": "SEFAZ - DGF - DTMT - CE - Cadastro Econômico",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ",
      "DGF",
      "DTMT",
      "CE"
    ],
    "nome": "Cadastro Econômico"
  },
  {
    "caminho": "SEFAZ - OUV - SubOuvidoria - Fazenda",
    "topo": "SEFAZ",
    "siglas": [
      "SEFAZ",
      "OUV"
    ],
    "nome": "Fazenda",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SEPLAN - Secretaria de Planejamento Urbano",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN"
    ],
    "nome": "Secretaria de Planejamento Urbano"
  },
  {
    "caminho": "SEPLAN - ADM - SEPLAN Administrativo",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "ADM"
    ],
    "nome": "SEPLAN Administrativo"
  },
  {
    "caminho": "CPAEIV - Comissão Permanente de Análise de Estudos de Impacto de Vizinhança",
    "topo": "CPAEIV",
    "siglas": [
      "CPAEIV"
    ],
    "nome": "Comissão Permanente de Análise de Estudos de Impacto de Vizinhança"
  },
  {
    "caminho": "CTEP - Comissão Técnica Especial Permanente de Acompanhamento e Implementação do Plano Diretor",
    "topo": "CTEP",
    "siglas": [
      "CTEP"
    ],
    "nome": "Comissão Técnica Especial Permanente de Acompanhamento e Implementação do Plano Diretor"
  },
  {
    "caminho": "SEPLAN - ADM - CPFISC - Comissão Permanente de Fiscalização de Obras e Posturas",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "ADM",
      "CPFISC"
    ],
    "nome": "Comissão Permanente de Fiscalização de Obras e Posturas"
  },
  {
    "caminho": "SEPLAN - CVLCFL - Comitê de Viabilidade de Loteamentos e Condomínios Fechados de Lotes em Área Urbana do Município de Brusque",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "CVLCFL"
    ],
    "nome": "Comitê de Viabilidade de Loteamentos e Condomínios Fechados de Lotes em Área Urbana do Município de Brusque"
  },
  {
    "caminho": "SEPLAN - DAF - DCU - Diretoria de Controle Urbanístico",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "DCU"
    ],
    "nome": "Diretoria de Controle Urbanístico"
  },
  {
    "caminho": "SEPLAN - DAF - Departamento de Administração - Secretaria de Planejamento Urbano",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF"
    ],
    "nome": "Secretaria de Planejamento Urbano",
    "nomeAlt": "Departamento de Administração"
  },
  {
    "caminho": "SEPLAN - DAF - FISC -ADM - SEPLAN Fiscalização/Administrativo",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "FISC -ADM"
    ],
    "nome": "SEPLAN Fiscalização/Administrativo"
  },
  {
    "caminho": "SEPLAN - DAF - FISC - Fiscalização - Secretaria de Planejamento Urbano",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "FISC"
    ],
    "nome": "Secretaria de Planejamento Urbano",
    "nomeAlt": "Fiscalização"
  },
  {
    "caminho": "SEPLAN - DAF - FISC - Alcides - Fiscalização Alcides",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "FISC"
    ],
    "nome": "Fiscalização Alcides",
    "nomeAlt": "Alcides"
  },
  {
    "caminho": "SEPLAN - DAF - FISC - Cleber - Fiscalização Cleber",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "FISC"
    ],
    "nome": "Fiscalização Cleber",
    "nomeAlt": "Cleber"
  },
  {
    "caminho": "SEPLAN - DAF - FISC - Fiscalização Rafel - Rafael",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "FISC"
    ],
    "nome": "Rafael",
    "nomeAlt": "Fiscalização Rafel"
  },
  {
    "caminho": "SEPLAN - DAF - FISC - Gilmar - Fiscalização Gilmar",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "FISC"
    ],
    "nome": "Fiscalização Gilmar",
    "nomeAlt": "Gilmar"
  },
  {
    "caminho": "SEPLAN - DAF - FISC - Marcelo Vargas - Marcelo Vargas",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "FISC"
    ],
    "nome": "Marcelo Vargas"
  },
  {
    "caminho": "SEPLAN - DAF - FISC - Sandro - Fiscalização Sandro",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "FISC"
    ],
    "nome": "Fiscalização Sandro",
    "nomeAlt": "Sandro"
  },
  {
    "caminho": "SEPLAN - DAF - FISC - Thiago - Fiscalização Thiago",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "FISC"
    ],
    "nome": "Fiscalização Thiago",
    "nomeAlt": "Thiago"
  },
  {
    "caminho": "SEPLAN - DAF - FISC -ADM - NTF - Notificações Código de Sanções",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "FISC -ADM",
      "NTF"
    ],
    "nome": "Notificações Código de Sanções"
  },
  {
    "caminho": "SEPLAN - DAF - DCU - QAC - Quem Ama Cuida",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "DCU",
      "QAC"
    ],
    "nome": "Quem Ama Cuida"
  },
  {
    "caminho": "SEPLAN - DAF - DCU - QAC - AT - Autos de Infração",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "DCU",
      "QAC",
      "AT"
    ],
    "nome": "Autos de Infração"
  },
  {
    "caminho": "SEPLAN - DAF - DCU - QAC - CP - Comunicação Prévia",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "DCU",
      "QAC",
      "CP"
    ],
    "nome": "Comunicação Prévia"
  },
  {
    "caminho": "SEPLAN - DAF - DCU - QAC - LD - Laudos Quem Ama Cuida",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "DCU",
      "QAC",
      "LD"
    ],
    "nome": "Laudos Quem Ama Cuida"
  },
  {
    "caminho": "SEPLAN - DAF - DCU - QAC - NTF - Notificações Quem Ama Cuida",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAF",
      "DCU",
      "QAC",
      "NTF"
    ],
    "nome": "Notificações Quem Ama Cuida"
  },
  {
    "caminho": "SEPLAN - DAP - Departamento de Análise de Projetos",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAP"
    ],
    "nome": "Departamento de Análise de Projetos"
  },
  {
    "caminho": "SEPLAN - DAP - ALVARÁ - Setor de Emissão de Documentos",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAP",
      "ALVARÁ"
    ],
    "nome": "Setor de Emissão de Documentos"
  },
  {
    "caminho": "SEPLAN - DAP - Elisangela - Análise de Projeto Elisangela",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAP"
    ],
    "nome": "Análise de Projeto Elisangela",
    "nomeAlt": "Elisangela"
  },
  {
    "caminho": "SEPLAN - DAP - João - Departamento de Análise de Projetos João",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAP"
    ],
    "nome": "Departamento de Análise de Projetos João",
    "nomeAlt": "João"
  },
  {
    "caminho": "SEPLAN - DAP - Jorge - Departamento de Análise de Projetos Jorge",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAP"
    ],
    "nome": "Departamento de Análise de Projetos Jorge",
    "nomeAlt": "Jorge"
  },
  {
    "caminho": "SEPLAN - DAP - Jiane - Departamento de Análise de Projetos Jiane",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAP"
    ],
    "nome": "Departamento de Análise de Projetos Jiane",
    "nomeAlt": "Jiane"
  },
  {
    "caminho": "SEPLAN - DAP - Letícia - Análise de Projeto Letícia",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAP"
    ],
    "nome": "Análise de Projeto Letícia",
    "nomeAlt": "Letícia"
  },
  {
    "caminho": "SEPLAN - DAP - VIABILID - Análise Consulta de Viabilidade",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DAP",
      "VIABILID"
    ],
    "nome": "Análise Consulta de Viabilidade"
  },
  {
    "caminho": "SEPLAN - DPS - Departamento de Parcelamento do Solo",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DPS"
    ],
    "nome": "Departamento de Parcelamento do Solo"
  },
  {
    "caminho": "SEPLAN - DPS - AN - DPS Análise",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DPS",
      "AN"
    ],
    "nome": "DPS Análise"
  },
  {
    "caminho": "SEPLAN - DPS - LC - Loteamentos e Condomínios",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DPS",
      "LC"
    ],
    "nome": "Loteamentos e Condomínios"
  },
  {
    "caminho": "SEPLAN - DPS - SOSU - Apoio Parcelamento do Solo",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DPS",
      "SOSU"
    ],
    "nome": "Apoio Parcelamento do Solo"
  },
  {
    "caminho": "SEPLAN - DPU - Departamento de Planejamento Urbano",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DPU"
    ],
    "nome": "Departamento de Planejamento Urbano"
  },
  {
    "caminho": "SEPLAN - DD - Drenagem Diversos",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "DD"
    ],
    "nome": "Drenagem Diversos"
  },
  {
    "caminho": "SEPLAN - GAB - Gabinete do Secretário da SEPLAN",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "GAB"
    ],
    "nome": "Gabinete do Secretário da SEPLAN"
  },
  {
    "caminho": "SEPLAN - OUV - SEPLAN - SubOuvidoria - Planejamento Urbano",
    "topo": "SEPLAN",
    "siglas": [
      "SEPLAN",
      "OUV",
      "SEPLAN"
    ],
    "nome": "Planejamento Urbano",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SETA - Secretaria de Transparência e Accountability",
    "topo": "SETA",
    "siglas": [
      "SETA"
    ],
    "nome": "Secretaria de Transparência e Accountability"
  },
  {
    "caminho": "SETA - GAB - Gabinete do Secretário de Transparência e Accountability",
    "topo": "SETA",
    "siglas": [
      "SETA",
      "GAB"
    ],
    "nome": "Gabinete do Secretário de Transparência e Accountability"
  },
  {
    "caminho": "SETA - GAB - EMC - Encaminhamento COPPEASM e Conselho de Ética",
    "topo": "SETA",
    "siglas": [
      "SETA",
      "GAB",
      "EMC"
    ],
    "nome": "Encaminhamento COPPEASM e Conselho de Ética"
  },
  {
    "caminho": "SETA - OUV - Ouvidoria Geral",
    "topo": "SETA",
    "siglas": [
      "SETA",
      "OUV"
    ],
    "nome": "Ouvidoria Geral"
  },
  {
    "caminho": "SETRAM - Secretaria de Trânsito e Mobilidade",
    "topo": "SETRAM",
    "siglas": [
      "SETRAM"
    ],
    "nome": "Secretaria de Trânsito e Mobilidade"
  },
  {
    "caminho": "SETRAM - CORTU - Chefia de Operações da Rodoviária e Terminal Urbano",
    "topo": "SETRAM",
    "siglas": [
      "SETRAM",
      "CORTU"
    ],
    "nome": "Chefia de Operações da Rodoviária e Terminal Urbano"
  },
  {
    "caminho": "SETRAM - GAB - Gabinete do Secretário de Trânsito e Mobilidade",
    "topo": "SETRAM",
    "siglas": [
      "SETRAM",
      "GAB"
    ],
    "nome": "Gabinete do Secretário de Trânsito e Mobilidade"
  },
  {
    "caminho": "SETRAM - GTB - Guarda Municipal de Trânsito",
    "topo": "SETRAM",
    "siglas": [
      "SETRAM",
      "GTB"
    ],
    "nome": "Guarda Municipal de Trânsito"
  },
  {
    "caminho": "SETRAM - OUV - SubOuvidoria - SETRAM",
    "topo": "SETRAM",
    "siglas": [
      "SETRAM",
      "OUV",
      "SETRAM"
    ],
    "nome": "SETRAM",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SETRAM - RIT - Analise de RIT (Relatório de Impacto de Trânsito)",
    "topo": "SETRAM",
    "siglas": [
      "SETRAM",
      "RIT"
    ],
    "nome": "Analise de RIT (Relatório de Impacto de Trânsito)"
  },
  {
    "caminho": "SETRAM - TRUN - Setor de Transporte Universitário",
    "topo": "SETRAM",
    "siglas": [
      "SETRAM",
      "TRUN"
    ],
    "nome": "Setor de Transporte Universitário"
  },
  {
    "caminho": "SIE - Secretaria de Infraestrutura Estratégica",
    "topo": "SIE",
    "siglas": [
      "SIE"
    ],
    "nome": "Secretaria de Infraestrutura Estratégica"
  },
  {
    "caminho": "SIE - FISC - Setor de Fiscalização (Encaminhar para Secretaria de Infraestrutura Estratégica)",
    "topo": "SIE",
    "siglas": [
      "SIE",
      "FISC"
    ],
    "nome": "Setor de Fiscalização (Encaminhar para Secretaria de Infraestrutura Estratégica)"
  },
  {
    "caminho": "SIE - GAB - Gabinete do Secretário de Infraestrutura Estratégica",
    "topo": "SIE",
    "siglas": [
      "SIE",
      "GAB"
    ],
    "nome": "Gabinete do Secretário de Infraestrutura Estratégica"
  },
  {
    "caminho": "SIE - MP - Manutenção Predial",
    "topo": "SIE",
    "siglas": [
      "SIE",
      "MP"
    ],
    "nome": "Manutenção Predial"
  },
  {
    "caminho": "SIE - OUV - SubOuvidoria - Infraestrutura Estratégica",
    "topo": "SIE",
    "siglas": [
      "SIE",
      "OUV"
    ],
    "nome": "Infraestrutura Estratégica",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SIE - PROJ - Setor de Projetos",
    "topo": "SIE",
    "siglas": [
      "SIE",
      "PROJ"
    ],
    "nome": "Setor de Projetos"
  },
  {
    "caminho": "SIE - UEP - FONP - Unidade Executora do Programa - FONPLATA",
    "topo": "SIE",
    "siglas": [
      "SIE",
      "UEP",
      "FONP",
      "FONPLATA"
    ],
    "nome": "FONPLATA",
    "nomeAlt": "Unidade Executora do Programa"
  },
  {
    "caminho": "SMS - Secretaria de Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS"
    ],
    "nome": "Secretaria de Saúde"
  },
  {
    "caminho": "SMS - ABS - Atenção Básica à Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "ABS"
    ],
    "nome": "Atenção Básica à Saúde"
  },
  {
    "caminho": "SMS - ABS - AS - Academia de Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "ABS",
      "AS"
    ],
    "nome": "Academia de Saúde"
  },
  {
    "caminho": "SMS - ABS - DAB - Direção de Atenção Básica",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "ABS",
      "DAB"
    ],
    "nome": "Direção de Atenção Básica"
  },
  {
    "caminho": "SMS - ABS - DAPS - Distrito APS",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "ABS",
      "DAPS"
    ],
    "nome": "Distrito APS"
  },
  {
    "caminho": "SMS - ABS - PF - Programa de Feridas",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "ABS",
      "PF"
    ],
    "nome": "Programa de Feridas"
  },
  {
    "caminho": "SMS - ABS - SAD - Serviço de Atenção Domiciliar",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "ABS",
      "SAD"
    ],
    "nome": "Serviço de Atenção Domiciliar"
  },
  {
    "caminho": "SMS - ABS - SE - Saúde na Escola",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "ABS",
      "SE"
    ],
    "nome": "Saúde na Escola"
  },
  {
    "caminho": "SMS - AES - Atenção Especializada à Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES"
    ],
    "nome": "Atenção Especializada à Saúde"
  },
  {
    "caminho": "SMS - AES - AM - Amamenta",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "AM"
    ],
    "nome": "Amamenta"
  },
  {
    "caminho": "SMS - AES - CAPSAD - Centro de Atenção Psicossocial AD",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "CAPSAD"
    ],
    "nome": "Centro de Atenção Psicossocial AD"
  },
  {
    "caminho": "SMS - AES - CAPSI - Caps Infantil",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "CAPSI"
    ],
    "nome": "Caps Infantil"
  },
  {
    "caminho": "SMS - AES - CAPSII - Centro de Atenção Psicossocial II",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "CAPSII"
    ],
    "nome": "Centro de Atenção Psicossocial II"
  },
  {
    "caminho": "SMS - AES - CFISIO - Clinica Fisioterapia",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "CFISIO"
    ],
    "nome": "Clinica Fisioterapia"
  },
  {
    "caminho": "SMS - AES - CMU - Clinica da Mulher",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "CMU"
    ],
    "nome": "Clinica da Mulher"
  },
  {
    "caminho": "SMS - AES - CT - Centro de Triagem",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "CT"
    ],
    "nome": "Centro de Triagem"
  },
  {
    "caminho": "SMS - AES - EMU - Equipe Multi",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "EMU"
    ],
    "nome": "Equipe Multi"
  },
  {
    "caminho": "SMS - AES - MEC - Melhor em Casa",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "MEC"
    ],
    "nome": "Melhor em Casa"
  },
  {
    "caminho": "SMS - AES - PA - Pronto Atendimento",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "PA"
    ],
    "nome": "Pronto Atendimento"
  },
  {
    "caminho": "SMS - AES - PCLH - Posto de Coleta de Leite Humano",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "PCLH"
    ],
    "nome": "Posto de Coleta de Leite Humano"
  },
  {
    "caminho": "SMS - AES - POLI - Policlínica",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "POLI"
    ],
    "nome": "Policlínica"
  },
  {
    "caminho": "SMS - AES - SAMU - SAMU",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "SAMU",
      "SAMU"
    ],
    "nome": "SAMU"
  },
  {
    "caminho": "SMS - AES - SAVS - Serviço de Atendimento para Vítimas de Violência Sexual",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AES",
      "SAVS"
    ],
    "nome": "Serviço de Atendimento para Vítimas de Violência Sexual"
  },
  {
    "caminho": "SMS - AMENT - Equipe AMENT/CRESI",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AMENT"
    ],
    "nome": "Equipe AMENT/CRESI"
  },
  {
    "caminho": "SMS - AJ - Assessoria Jurídica",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "AJ"
    ],
    "nome": "Assessoria Jurídica"
  },
  {
    "caminho": "SMS - CC - Contratos e Convênios",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "CC"
    ],
    "nome": "Contratos e Convênios"
  },
  {
    "caminho": "SMS - COPLAN - Comissão de Planejamento",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "COPLAN"
    ],
    "nome": "Comissão de Planejamento"
  },
  {
    "caminho": "SMS - DAF - Diretoria de Assistência Farmacêutica",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DAF"
    ],
    "nome": "Diretoria de Assistência Farmacêutica"
  },
  {
    "caminho": "SMS - DAF - Estágio",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DAF"
    ],
    "nome": "Estágio"
  },
  {
    "caminho": "SMS - DAF - ALM - Almoxarifado",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DAF",
      "ALM"
    ],
    "nome": "Almoxarifado"
  },
  {
    "caminho": "SMS - DAF - ALM - LOG - Logística",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DAF",
      "ALM",
      "LOG"
    ],
    "nome": "Logística"
  },
  {
    "caminho": "SMS - DAF - FAB - Farmácia Básica",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DAF",
      "FAB"
    ],
    "nome": "Farmácia Básica"
  },
  {
    "caminho": "SMS - DAF - FAB - LB - Farmácia Unidade Limeira Baixa",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DAF",
      "FAB",
      "LB"
    ],
    "nome": "Farmácia Unidade Limeira Baixa"
  },
  {
    "caminho": "SMS - DAF - FAE - Farmácia Excepcional",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DAF",
      "FAE"
    ],
    "nome": "Farmácia Excepcional"
  },
  {
    "caminho": "SMS - DCAR - Diretoria de Controle, Avaliação e Regulação",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DCAR"
    ],
    "nome": "Diretoria de Controle, Avaliação e Regulação"
  },
  {
    "caminho": "SMS - DCAR - CA - Controle e Avaliação",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DCAR",
      "CA"
    ],
    "nome": "Controle e Avaliação"
  },
  {
    "caminho": "SMS - DCAR - CE - Cirurgia Eletivas",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DCAR",
      "CE"
    ],
    "nome": "Cirurgia Eletivas"
  },
  {
    "caminho": "SMS - DCAR - REG - Regulação",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DCAR",
      "REG"
    ],
    "nome": "Regulação"
  },
  {
    "caminho": "SMS - DCAR - TFD - Tratamento Fora de Domicílio",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DCAR",
      "TFD"
    ],
    "nome": "Tratamento Fora de Domicílio"
  },
  {
    "caminho": "SMS - DGCA - Diretoria Geral de Controle e Auditoria",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DGCA"
    ],
    "nome": "Diretoria Geral de Controle e Auditoria"
  },
  {
    "caminho": "SMS - DGCA - AUD - Auditoria",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DGCA",
      "AUD"
    ],
    "nome": "Auditoria"
  },
  {
    "caminho": "SMS - DVS - Diretoria de Vigilância em Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DVS"
    ],
    "nome": "Diretoria de Vigilância em Saúde"
  },
  {
    "caminho": "SMS - DVS - ADE - Agentes de Endemias",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DVS",
      "ADE"
    ],
    "nome": "Agentes de Endemias"
  },
  {
    "caminho": "SMS - DVS - LAB - Laboratório Municipal",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DVS",
      "LAB"
    ],
    "nome": "Laboratório Municipal"
  },
  {
    "caminho": "SMS - DVS - SVO - Serviço de Verificação de Óbito",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DVS",
      "SVO"
    ],
    "nome": "Serviço de Verificação de Óbito"
  },
  {
    "caminho": "SMS - DVS - VEPI - Vigilância Epidemiológica",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DVS",
      "VEPI"
    ],
    "nome": "Vigilância Epidemiológica"
  },
  {
    "caminho": "SMS - DVS - VGS - Vigilância Sanitária",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "DVS",
      "VGS"
    ],
    "nome": "Vigilância Sanitária"
  },
  {
    "caminho": "SMS - GAB - Gabinete do Secretário de Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GAB"
    ],
    "nome": "Gabinete do Secretário de Saúde"
  },
  {
    "caminho": "SMS - GAB - COMUSA - Conselho Municipal de Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GAB",
      "COMUSA"
    ],
    "nome": "Conselho Municipal de Saúde"
  },
  {
    "caminho": "SMS - GSAU - Gestão da Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GSAU"
    ],
    "nome": "Gestão da Saúde"
  },
  {
    "caminho": "SMS - GSAU - ADM - Administrativo - Secretaria de Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GSAU",
      "ADM"
    ],
    "nome": "Secretaria de Saúde",
    "nomeAlt": "Administrativo"
  },
  {
    "caminho": "SMS - GSAU - ALMOX - Almoxarifado - Secretaria de Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GSAU",
      "ALMOX"
    ],
    "nome": "Secretaria de Saúde",
    "nomeAlt": "Almoxarifado"
  },
  {
    "caminho": "SMS - GSAU - COMP - Compras",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GSAU",
      "COMP"
    ],
    "nome": "Compras"
  },
  {
    "caminho": "SMS-GSAU-COMP-SRC - Solicitações e Requisições de Compras",
    "topo": "SMS-GSAU-COMP-SRC",
    "siglas": [],
    "nome": "Solicitações e Requisições de Compras"
  },
  {
    "caminho": "SMS - GSAU - CONT - Contabilidade",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GSAU",
      "CONT"
    ],
    "nome": "Contabilidade"
  },
  {
    "caminho": "SMS-GSAU-CONT-DRS - Dotação Requisição e Solicitação",
    "topo": "SMS-GSAU-CONT-DRS",
    "siglas": [],
    "nome": "Dotação Requisição e Solicitação"
  },
  {
    "caminho": "SMS-GSAU-CONT-LNF - Liquidação e Notas Fiscais",
    "topo": "SMS-GSAU-CONT-LNF",
    "siglas": [],
    "nome": "Liquidação e Notas Fiscais"
  },
  {
    "caminho": "SMS - GSAU - COPLAN - Comissão de Planejamento",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GSAU",
      "COPLAN"
    ],
    "nome": "Comissão de Planejamento"
  },
  {
    "caminho": "SMS - GSAU - GF - Gestão de Frota - Secretaria de Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GSAU",
      "GF"
    ],
    "nome": "Secretaria de Saúde",
    "nomeAlt": "Gestão de Frota"
  },
  {
    "caminho": "SMS - GSAU - MANU - Manutenção",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GSAU",
      "MANU"
    ],
    "nome": "Manutenção"
  },
  {
    "caminho": "SMS - GSAU - PATR - Patrimônio - Secretaria de Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GSAU",
      "PATR"
    ],
    "nome": "Secretaria de Saúde",
    "nomeAlt": "Patrimônio"
  },
  {
    "caminho": "SMS - GSAU - RH - Recursos Humanos - Secretaria de Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GSAU",
      "RH"
    ],
    "nome": "Secretaria de Saúde",
    "nomeAlt": "Recursos Humanos"
  },
  {
    "caminho": "SMS - GSAU - TI - Tecnologia da Informação - Secretaria de Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "GSAU",
      "TI"
    ],
    "nome": "Secretaria de Saúde",
    "nomeAlt": "Tecnologia da Informação"
  },
  {
    "caminho": "SMS - RT-ENF - RT. Enfermagem",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "RT-ENF"
    ],
    "nome": "RT. Enfermagem"
  },
  {
    "caminho": "SMS-GSAU-DRA - Departamento de Relações Acadêmicas",
    "topo": "SMS-GSAU-DRA",
    "siglas": [
      "SMS-GSAU-DRA"
    ],
    "nome": "Departamento de Relações Acadêmicas"
  },
  {
    "caminho": "SMS - NEPSHU - NEPSHU",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "NEPSHU",
      "NEPSHU"
    ],
    "nome": "NEPSHU"
  },
  {
    "caminho": "SMS - OUV - AA - SubOuvidoria - Área Administrativa",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "OUV",
      "AA"
    ],
    "nome": "Área Administrativa",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SMS - OUV - AB - SubOuvidoria - Atenção Básica",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "OUV",
      "AB"
    ],
    "nome": "Atenção Básica",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SMS - OUV - FMC - SubOuvidoria - Farmácia",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "OUV",
      "FMC"
    ],
    "nome": "Farmácia",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SMS - OUV - REGTFD - SubOuvidoria - Regulação e TFD",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "OUV",
      "REGTFD"
    ],
    "nome": "Regulação e TFD",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SMS - OUV - SE - SubOuvidoria - Serviços Especializados",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "OUV",
      "SE"
    ],
    "nome": "Serviços Especializados",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SMS - OUV - ST - SubOuvidoria - Serviços Transporte",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "OUV",
      "ST"
    ],
    "nome": "Serviços Transporte",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SMS - OUV - VGS - SubOuvidoria - Vigilância em Saúde",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "OUV",
      "VGS"
    ],
    "nome": "Vigilância em Saúde",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SMS - SAE - Serviço de Atendimento Especializado",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "SAE"
    ],
    "nome": "Serviço de Atendimento Especializado"
  },
  {
    "caminho": "SMS - SB - Saúde Bucal",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "SB"
    ],
    "nome": "Saúde Bucal"
  },
  {
    "caminho": "SMS - SB - ESOD - Especialidade Odontológica",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "SB",
      "ESOD"
    ],
    "nome": "Especialidade Odontológica"
  },
  {
    "caminho": "SMS - SE - Secretaria Executiva",
    "topo": "SMS",
    "siglas": [
      "SMS",
      "SE"
    ],
    "nome": "Secretaria Executiva"
  },
  {
    "caminho": "SOFI - Secretaria de Orçamento e Finanças",
    "topo": "SOFI",
    "siglas": [
      "SOFI"
    ],
    "nome": "Secretaria de Orçamento e Finanças"
  },
  {
    "caminho": "SOFI - COMP - Diretoria de Compras",
    "topo": "SOFI",
    "siglas": [
      "SOFI",
      "COMP"
    ],
    "nome": "Diretoria de Compras"
  },
  {
    "caminho": "SOFI - CONT - Contabilidade",
    "topo": "SOFI",
    "siglas": [
      "SOFI",
      "CONT"
    ],
    "nome": "Contabilidade"
  },
  {
    "caminho": "SOFI - GAB - Gabinete do Secretário de Orçamento e Finanças",
    "topo": "SOFI",
    "siglas": [
      "SOFI",
      "GAB"
    ],
    "nome": "Gabinete do Secretário de Orçamento e Finanças"
  },
  {
    "caminho": "SOFI - OUV - OC - SubOuvidoria - Orçamento e Contabilidade",
    "topo": "SOFI",
    "siglas": [
      "SOFI",
      "OUV",
      "OC"
    ],
    "nome": "Orçamento e Contabilidade",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SOFI - OUV - TES - SubOuvidoria - Tesouraria",
    "topo": "SOFI",
    "siglas": [
      "SOFI",
      "OUV",
      "TES"
    ],
    "nome": "Tesouraria",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SOFI - TES - Tesouraria",
    "topo": "SOFI",
    "siglas": [
      "SOFI",
      "TES"
    ],
    "nome": "Tesouraria"
  },
  {
    "caminho": "SOSU - GAB - Gabinete do Secretário de Obras e Serviços Urbanos",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "GAB"
    ],
    "nome": "Gabinete do Secretário de Obras e Serviços Urbanos"
  },
  {
    "caminho": "SOSU - Secretaria de Obras e Serviços Urbanos",
    "topo": "SOSU",
    "siglas": [
      "SOSU"
    ],
    "nome": "Secretaria de Obras e Serviços Urbanos"
  },
  {
    "caminho": "SOSU - PATROLA - Patrolamento",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "PATROLA"
    ],
    "nome": "Patrolamento"
  },
  {
    "caminho": "SOSU - ADM - Administrativo - Secretaria de Obras e Serviços Urbanos",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "ADM"
    ],
    "nome": "Secretaria de Obras e Serviços Urbanos",
    "nomeAlt": "Administrativo"
  },
  {
    "caminho": "SOSU - ALMOX - Almoxarifado",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "ALMOX"
    ],
    "nome": "Almoxarifado"
  },
  {
    "caminho": "SOSU - CEM - Cemitério",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "CEM"
    ],
    "nome": "Cemitério"
  },
  {
    "caminho": "SOSU - CMCC - Calçadas - Meio Fio - Calçamento - Concreto",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "CMCC"
    ],
    "nome": "Concreto",
    "nomeAlt": "Calçamento"
  },
  {
    "caminho": "SOSU - CONURB - Conservação Urbana",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "CONURB"
    ],
    "nome": "Conservação Urbana"
  },
  {
    "caminho": "SOSU - ENG - Engenharia",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "ENG"
    ],
    "nome": "Engenharia"
  },
  {
    "caminho": "SOSU - FINAN - Financeiro",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "FINAN"
    ],
    "nome": "Financeiro"
  },
  {
    "caminho": "SOSU - FISCOP - Fiscalização de Operações",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "FISCOP"
    ],
    "nome": "Fiscalização de Operações"
  },
  {
    "caminho": "SOSU - HORTO - Horto Florestal",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "HORTO"
    ],
    "nome": "Horto Florestal"
  },
  {
    "caminho": "SOSU - IP - Iluminação Pública",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "IP"
    ],
    "nome": "Iluminação Pública"
  },
  {
    "caminho": "SOSU - LCT - Consertos de Tubulações e Boca de Lobo",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "LCT"
    ],
    "nome": "Consertos de Tubulações e Boca de Lobo"
  },
  {
    "caminho": "SOSU - MARC - Marcenaria",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "MARC"
    ],
    "nome": "Marcenaria"
  },
  {
    "caminho": "SOSU - OMCF - Oficina Mecânica e Controle de Frota",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "OMCF"
    ],
    "nome": "Oficina Mecânica e Controle de Frota"
  },
  {
    "caminho": "SOSU - OUV - ADM - SubOuvidoria - Administrativa",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "OUV",
      "ADM"
    ],
    "nome": "Administrativa",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SOSU - OUV - CU - SubOuvidoria - Conservação Urbana",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "OUV",
      "CU"
    ],
    "nome": "Conservação Urbana",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SOSU - OUV - PC - SubOuvidoria - Parcerias Comunitárias",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "OUV",
      "PC"
    ],
    "nome": "Parcerias Comunitárias",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SOSU - PAA - Pavimentação Asfáltica",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "PAA"
    ],
    "nome": "Pavimentação Asfáltica"
  },
  {
    "caminho": "SOSU - PAI - Paisagismo",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "PAI"
    ],
    "nome": "Paisagismo"
  },
  {
    "caminho": "SOSU - PAV - Pavimentação",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "PAV"
    ],
    "nome": "Pavimentação"
  },
  {
    "caminho": "SOSU - PC - Parcerias Comunitárias",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "PC"
    ],
    "nome": "Parcerias Comunitárias"
  },
  {
    "caminho": "SOSU - PONTES - Pontes",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "PONTES"
    ],
    "nome": "Pontes"
  },
  {
    "caminho": "SOSU - PROT - Protocolo",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "PROT"
    ],
    "nome": "Protocolo"
  },
  {
    "caminho": "SOSU - LEAP - Ligações de Esgoto e Água Pluvial",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "LEAP"
    ],
    "nome": "Ligações de Esgoto e Água Pluvial"
  },
  {
    "caminho": "SOSU - RH - Recursos Humanos - Secretaria de Obras e Serviços Urbanos",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "RH"
    ],
    "nome": "Secretaria de Obras e Serviços Urbanos",
    "nomeAlt": "Recursos Humanos"
  },
  {
    "caminho": "SOSU - TECSEG - Segurança no Trabalho",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "TECSEG"
    ],
    "nome": "Segurança no Trabalho"
  },
  {
    "caminho": "SOSU - TP - Topografia",
    "topo": "SOSU",
    "siglas": [
      "SOSU",
      "TP"
    ],
    "nome": "Topografia"
  },
  {
    "caminho": "SOSU-GAB-DG - Gabinete do Diretor-Geral de Gestão do Obras",
    "topo": "SOSU-GAB-DG",
    "siglas": [
      "SOSU-GAB-DG"
    ],
    "nome": "Gabinete do Diretor-Geral de Gestão do Obras"
  },
  {
    "caminho": "SPCC - Secretaria de Parcerias, Concessões e Convênios",
    "topo": "SPCC",
    "siglas": [
      "SPCC"
    ],
    "nome": "Secretaria de Parcerias, Concessões e Convênios"
  },
  {
    "caminho": "SPCC - DGPC - Diretoria-Geral de Parcerias e Concessões",
    "topo": "SPCC",
    "siglas": [
      "SPCC",
      "DGPC"
    ],
    "nome": "Diretoria-Geral de Parcerias e Concessões"
  },
  {
    "caminho": "SPCC - DGPC - DC - Diretoria de Contratos",
    "topo": "SPCC",
    "siglas": [
      "SPCC",
      "DGPC",
      "DC"
    ],
    "nome": "Diretoria de Contratos"
  },
  {
    "caminho": "SPCC - DGPC - DCCR - Diretoria de Convênios de Captação de Recursos",
    "topo": "SPCC",
    "siglas": [
      "SPCC",
      "DGPC",
      "DCCR"
    ],
    "nome": "Diretoria de Convênios de Captação de Recursos"
  },
  {
    "caminho": "SPCC - DGPC - DP - Diretoria de Projetos",
    "topo": "SPCC",
    "siglas": [
      "SPCC",
      "DGPC",
      "DP"
    ],
    "nome": "Diretoria de Projetos"
  },
  {
    "caminho": "SPCC - OUV - SPCC - SubOuvidoria - Parcerias, Concessões e Convênios",
    "topo": "SPCC",
    "siglas": [
      "SPCC",
      "OUV",
      "SPCC"
    ],
    "nome": "Parcerias, Concessões e Convênios",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "SRI - Secretaria de Relações Institucionais",
    "topo": "SRI",
    "siglas": [
      "SRI"
    ],
    "nome": "Secretaria de Relações Institucionais"
  },
  {
    "caminho": "SRI - GAB - Gabinete do Secretário de Relações Institucionais",
    "topo": "SRI",
    "siglas": [
      "SRI",
      "GAB"
    ],
    "nome": "Gabinete do Secretário de Relações Institucionais"
  },
  {
    "caminho": "SRI - OUV - SubOuvidoria - Secretaria de Relações Governamentais",
    "topo": "SRI",
    "siglas": [
      "SRI",
      "OUV"
    ],
    "nome": "Secretaria de Relações Governamentais",
    "nomeAlt": "SubOuvidoria"
  },
  {
    "caminho": "TESTE - Testes de Integrações",
    "topo": "TESTE",
    "siglas": [
      "TESTE"
    ],
    "nome": "Testes de Integrações"
  },
  {
    "caminho": "TG - Tiro de Guerra",
    "topo": "TG",
    "siglas": [
      "TG"
    ],
    "nome": "Tiro de Guerra"
  },
  {
    "caminho": "ZOO - Fundação Ecológica e Zoobotânica de Brusque",
    "topo": "ZOO",
    "siglas": [
      "ZOO"
    ],
    "nome": "Fundação Ecológica e Zoobotânica de Brusque"
  },
  {
    "caminho": "ZOO - GAB - Gabinete do Diretor-Geral da Fundação Ecológica e Zoobotânica de Brusque",
    "topo": "ZOO",
    "siglas": [
      "ZOO",
      "GAB"
    ],
    "nome": "Gabinete do Diretor-Geral da Fundação Ecológica e Zoobotânica de Brusque"
  },
  {
    "caminho": "ZOO - OUV - SubOuvidoria - Fundação Zoobotânica",
    "topo": "ZOO",
    "siglas": [
      "ZOO",
      "OUV"
    ],
    "nome": "Fundação Zoobotânica",
    "nomeAlt": "SubOuvidoria"
  }
];
