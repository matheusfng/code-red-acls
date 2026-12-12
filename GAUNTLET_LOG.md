# GAUNTLET_LOG.md

Ciclo de auditoria Gauntlet Loop do Code Red · ACLS. Vereditos binários por crítico (Design, Segurança, Engenharia). Prova de execução: build, testes e screenshots 1440px/390px por módulo. Orçamento: 4 ciclos por módulo.

| Módulo | Ciclo | Veredito Design | Veredito Segurança | Veredito Engenharia | Defeitos Encontrados / Ações Tomadas |
| :--- | :---: | :---: | :---: | :---: | :--- |
| Fase 0 (fundação) | - | - | - | - | SPEC_ARCHITECTURE.md, DESIGN_TOKENS.md e THREAT_MODEL.md criados pelo Codex a partir do código atual. |
| M1 Comando Ativo | 1 | REPROVADO | REPROVADO | REPROVADO | Design: 6 defeitos (contraste hover seletor 1,76:1; icones desalinhados no dialogo Parar; contraste texto auxiliar 3,75/3,23/4,01:1; piscar reduz contraste a ~2:1 e hover 4,18:1; Esc nao fecha dialogos Parar/Reset; evidencia incompleta). Seguranca: campos de identificacao nao limpos no reset; bipes pendentes apos Parar/Reset; wakeLock pode ficar presa. Engenharia: duplo clique grava desfechos contraditorios; reset confirmavel apos cancelar. Lista completa em .gauntlet/m1/ciclo1-defeitos.md. |
| M1 Comando Ativo | 2 | REPROVADO | REPROVADO | REPROVADO | Design: PARAR habilitado antes do inicio; pulso !important sob reduced-motion e hover com escala; divergencia token emergency-foreground vs contrato; evidencia do dialogo Reset ausente (corrigido no script de captura). Seguranca: bipes de atraso/fim de ciclo fora do cancelamento. Engenharia: PARAR permite encerrar sessao inexistente/ja encerrada. |
| M1 Comando Ativo | 3 | REPROVADO | APROVADO | APROVADO | Design: hover Obito 4,18:1; guia visual 2,10:1 sob reduced-motion (min 3:1 nao-texto); alinhamento esquerdo no dialogo Reset a 390px; tempo total em cor critica na tela inicial. Correcoes do construtor em andamento. |
| M1 Comando Ativo | 4 | REPROVADO | APROVADO (ciclo 3) | APROVADO (ciclo 3) | ORCAMENTO ESGOTADO. Design ciclo 4: alerta de pulso empurra botao para fora da area visivel a 390px e nao anuncia a leitores de tela; dialogo Reset desalinhado a 1440px (sm:pl-0); foco nao retorna a elemento habilitado apos confirmar Parar; botao BPM sem aria-pressed. Aguardando decisao humana: estender orcamento ou aceitar com ressalvas. |
| M1 Comando Ativo | 5 (extensao autorizada) | APROVADO | APROVADO (ciclo 3) | APROVADO (ciclo 3) | MODULO APROVADO. Ciclo 5: alerta de pulso visivel + aria-live, alinhamento Reset 390/1440, foco para INICIAR, BPM aria-pressed. Merge parcial na main (PR #11) e producao verificada. |
| M2 Medicacoes | 1 | APROVADO | APROVADO | REPROVADO | Eng: cliques rapidos duplicam registro de dose; promise de AudioContext.close() sem catch. Correcao em andamento. |
| M2 Medicacoes | 2 | APROVADO (ciclo 1) | APROVADO (ciclo 1) | REPROVADO | Eng: getMedicationCounts vulneravel a chaves do prototipo (toString). Correcao em andamento. |
| M2 Medicacoes | 3 | APROVADO (ciclo 1) | APROVADO (ciclo 1) | APROVADO | MODULO APROVADO. Correcoes: guarda 800ms anti-duplicacao, catch AudioContext.close, contagem sem prototipo. |
| M3 Registros/Checklist/Via Aerea | 1 | REPROVADO | APROVADO | REPROVADO | Design: via aerea sem confirmacao visual no painel; ActionLog nao mostra o registro mais recente. Eng: cliques rapidos duplicam acao de via aerea; ActionLog reordena/renderiza tudo sem limite. Correcao em andamento. |
| M3 Registros/Checklist/Via Aerea | 2 | REPROVADO | APROVADO (ciclo 1) | REPROVADO | Design: placeholder Lider da equipe 3,56:1. Eng: checklist desmarca com duplo clique rapido; Registrar lider sem guarda. Correcao em andamento. |
| M3 Registros/Checklist/Via Aerea | 3 | APROVADO | APROVADO (ciclo 1) | APROVADO | MODULO APROVADO. Correcoes: confirmacao Registrado, auto-scroll inteligente, paginacao 50/pagina, guardas 800ms (via aerea, checklist, lider), placeholder AA. |
| M4 Debrief e Relatorios | 1 | REPROVADO | REPROVADO | REPROVADO | Design: placeholders 3,88/3,48:1; exportacao PDF sem feedback. Seg: relatorio integral na URL do WhatsApp. Eng: multiplos PDFs por cliques rapidos. Correcao em andamento. |
| M4 Debrief e Relatorios | 2 | REPROVADO | APROVADO | (re-auditoria em andamento) | Design: botao "WhatsApp" abre seletor generico — rotulo enganoso; correcao: "Compartilhar" + feedback de copia explicito. |
| M4 Debrief e Relatorios | 3 | APROVADO | APROVADO (ciclo 2) | APROVADO | MODULO APROVADO. Correcoes: contraste AA, feedback/estado na exportacao PDF, compartilhamento via Web Share/clipboard com rotulo "Compartilhar" (relatorio fora de URL). |
| M5 Shell/PWA | 1 | REPROVADO | REPROVADO | REPROVADO | Design: 404 generica em ingles/baixo contraste; zoom bloqueado no viewport; dialogo feedback sem altura max. Seg: headers de seguranca ausentes (CSP, nosniff, referrer, permissions). Eng: sem ErrorBoundary; chunk 801 kB; sw.js skipWaiting sem waitUntil; fallback offline indevido. Correcao em andamento. |
| M5 Shell/PWA | 2 | REPROVADO | (pendente comprovacao em prod) | APROVADO | Design: html sem lang="pt-BR"; rotulo "Tipo de Feedback" nao associado ao seletor. Corrigidos (60fc544). Engenharia aprovou no ciclo 2. |
| M5 Shell/PWA | 3 | APROVADO | APROVADO | APROVADO (ciclo 2) | MODULO APROVADO. Deploy prod da raiz aplicou vercel.json: CSP, nosniff, Referrer-Policy, Permissions-Policy verificados em producao (.gauntlet/m5/headers-prod.txt). Correcao extra: rewrite SPA para a 404 pt-BR renderizar em prod (PR #13). Console em prod: apenas os 404 intencionais da rota inexistente. Obs nao bloqueantes: manifest theme-color difere do token; feedback limpa campos ao enviar; sw.js nao registrado pelo codigo (pendente verificar workers de instalacoes antigas); ativacao do worker remove caches de outros nomes na origem; headers de /sw.js e estaticos fora do resumo auditado. |

## Rodada 2 (re-auditoria completa, branch gauntlet-rodada-2)

| Módulo | Ciclo | Veredito Design | Veredito Segurança | Veredito Engenharia | Defeitos Encontrados / Ações Tomadas |
| :--- | :---: | :---: | :---: | :---: | :--- |
| M1 Comando Ativo (R2) | 1 | REPROVADO | APROVADO | REPROVADO | Design: anel do timer fixo 200/192px em todas as larguras (tokens pedem 216/204 md, 240/228 lg). Eng: duplo clique em DESFIB/CARDIO registrava choque duplicado. Corrigidos. |
| M1 Comando Ativo (R2) | 2 | REPROVADO | APROVADO (ciclo 1) | REPROVADO | Design: dialogos Reset/Parar sem limite de altura/rolagem em janela baixa. Eng: segundos pendentes perdidos ao iniciar checagem manual; duplo clique no controle de compressoes registrava pausa dupla; AudioContext inicial sem try/catch. Corrigidos (exceto transicao de ciclo pos-checagem manual, item separado para decisao humana). |
| M1 Comando Ativo (R2) | 3 | APROVADO | APROVADO (ciclo 1) | REPROVADO | Eng: pausar/parar nao incorporava tempo pendente a cycleSeconds/ciclos. Corrigido reutilizando o calculo de avanco de fase. |
| M1 Comando Ativo (R2) | 4 | APROVADO (ciclo 3) | APROVADO (ciclo 1) | APROVADO | MODULO APROVADO (R2). Obs nao bloqueante: prop heartBeat nao utilizada em TimerDisplay. Pendente de decisao humana: transicao de ciclo ao retomar de checagem manual (hoje preserva cycleSeconds; se a checagem comeca no fim do ciclo, outra checagem vem em segundos). |
| M2 Medicacoes (R2) | 1 | REPROVADO | APROVADO | APROVADO | Design: mensagem de espera (aguarde X min) transbordava o botao a 390px apos registrar dose. Corrigido: quebra de linha dentro do botao. |
| M2 Medicacoes (R2) | 2 | APROVADO | APROVADO (ciclo 1) | APROVADO (ciclo 1) | MODULO APROVADO (R2). Obs nao bloqueante: contador de administracoes so como numero entre parenteses. |
| M3 Registros/Checklist/Via Aerea (R2) | 1 | REPROVADO | APROVADO | REPROVADO | Design: confirmacao "Registrado" deslocava botoes a 390px; re-registro do mesmo lider sem confirmacao visual. Eng: ActionLog reordenava todo o historico a cada evento. Corrigidos. |
| M3 Registros/Checklist/Via Aerea (R2) | 2 | REPROVADO | APROVADO (ciclo 1) | REPROVADO | Design: confirmacao nao renovava no 2o registro do mesmo procedimento. Eng: ordenacao da linha do tempo dependia do relogio do dispositivo. Corrigidos (contador na confirmacao; sequencia monotonica compartilhada). |
| M3 Registros/Checklist/Via Aerea (R2) | 3 | REPROVADO | APROVADO (ciclo 1) | APROVADO | Design: nome do lider sem quebra de palavras longas podia transbordar a 390px. Corrigido (overflow-wrap + limite 100 chars). |
| M3 Registros/Checklist/Via Aerea (R2) | 4 | APROVADO | APROVADO (ciclo 1) | APROVADO (ciclo 3) | MODULO APROVADO (R2). Obs: confirmacao cobre temporariamente o nome da acao; custo de insercao da timeline cresce com o atendimento (nao bloqueante). |
| M4 Debrief e Relatórios (R2) | 1 | REPROVADO | REPROVADO | REPROVADO | Datas padronizadas em pt-BR, cópia explícita para e-mail e fonte incorporada para preservar nomes no PDF. |
| M4 Debrief e Relatórios (R2) | 2 | REPROVADO | APROVADO | REPROVADO | Confirmação de cópia depende do resultado real; PDF ordena os eventos pela sequência dos registros. |
| M4 Debrief e Relatórios (R2) | 3 | REPROVADO | APROVADO (ciclo 2) | REPROVADO | Rótulos persistentes no formulário e bloqueio temporário contra exportações duplicadas. |
| M4 Debrief e Relatórios (R2) | 4 | APROVADO | APROVADO (ciclo 2) | REPROVADO | Prévia e PDF podiam usar versões diferentes dos registros. |
| M4 Debrief e Relatórios (R2) | 5 (revisão focada) | APROVADO (ciclo 4) | APROVADO (ciclo 2) | APROVADO | Prévia e PDF usam a mesma cópia dos registros. Chromium em 390 e 1440 px: alterar o checklist não muda o rascunho nem o PDF existentes; regenerar aplica a revisão aos dois. Exportação real e extração de caracteres verificadas com dados sintéticos. |
| M5 Shell/PWA (R2) | 1 | REPROVADO | REPROVADO | REPROVADO | Removida a recarga automática de páginas no worker de limpeza para preservar sessões abertas. |
| M5 Shell/PWA (R2) | 2 | REPROVADO | APROVADO | REPROVADO | Removida a trava de orientação do manifesto; reduzido o conjunto de caracteres da fonte de PDF para diminuir o download. |
| M5 Shell/PWA (R2) | 3 | APROVADO | APROVADO (ciclo 2) | APROVADO | Layout em paisagem verificado no Chromium. PDF sob demanda: 692 kB minificados, 264 kB gzip; ainda gera aviso de tamanho no build. Worker de limpeza coberto por teste automatizado; migração em instalação antiga ainda precisa de teste em aparelho real. |

Verificação adicional de M1: a mudança de retomada após checagem manual (6783900) passou pela revisão de Engenharia e pelo teste de retomada normal e atrasada. Ela inicia um ciclo com a contagem completa sem alterar o número de ciclos concluídos.

Verificações da branch: build, TypeScript e testes passaram; lint sem erros (oito avisos). As atualizações de dependências reduziram o resultado de npm audit de 36 para 7 apontamentos, sem críticos; os restantes são de ferramentas de build e da CLI nativa. A fonte reduzida mantém o conjunto latino usado no app, além de grego e cirílico, mas não cobre todos os caracteres Unicode.

**Revisão de escopo pós-R2:** removidos a exportação PDF do atendimento e os campos editáveis de paciente, médico e CRM. O rascunho em texto continua disponível para copiar, baixar, compartilhar e copiar para e-mail. Segurança e Engenharia aprovaram a remoção em revisão focada. Em Chromium (390 e 1440 px), o TXT baixado corresponde à prévia e as APIs simuladas de compartilhamento e cópia recebem o texto esperado. Nenhuma coleta foi adicionada. jsPDF e fontes Noto foram mantidos no repositório, sem uso no bundle web, para possível uso posterior.

**Atalho do WhatsApp:** a ação copia o rascunho e, após confirmação, apresenta um link fixo para o WhatsApp Web. O texto não entra na URL; não há navegação ou envio automático. Segurança e Engenharia aprovaram após corrigir a exibição de confirmação antiga durante nova tentativa. O teste no Chromium (390 e 1440 px) verificou o texto copiado, a espera e os caminhos de sucesso e falha do fallback.


## Hardening 10X — retomada 11/12/2026

| Módulo | Ciclo | Design | AppSec | Engenharia | Assistencial | Evidência |
|---|---:|---|---|---|---|---|
| Timer e relatórios | 1 | REPROVADO | REPROVADO | REPROVADO | REPROVADO | Commit a951101: teste temporal isolado aprovado (1251 cenários); aceite integral ainda não obtido. |
| CI e regressão | 2 | REPROVADO | REPROVADO | REPROVADO | REPROVADO | Run 48914318580: npm ci, cinco suítes, TypeScript app/node, lint (0 erros, 8 avisos), build passaram. Browser não rodou: Ubuntu 26.04 incompatível com Playwright 1.55. npm audit: 6 moderadas e 1 alta, incluindo dependências de build/CLI. |

Ciclo 3: fixar Ubuntu 24.04 e gerar candidato de lockfile sem --force. Não confundir um candidato com correção integrada. Main preservada, PR 18 em rascunho. Aceite clínico exige simulação e revisão humana; aviso de navegação não recupera dados de sessão.

Ciclo 3 — run 48914501632: instalação, cinco suítes, TypeScript, lint (avisos existentes), build e browser passaram em 390/768/1440px; axe sem violações na tela inicial. Audit ainda reprovado (7 achados). Candidato não forçado do mesmo run: 3 achados restantes (2 moderados/1 alto). Ciclo 4: incorporar os 47 deltas do lockfile gerado, reexecutar todos os testes, avaliar overrides de parser/tar em ambiente descartável antes de adotar. Sem aceite global ou clínico.

Ciclo 4 — run 48914728870: lockfile reparado confirmado por npm ci; suites, typecheck, lint, build e browser (390/768/1440 px) aprovados nos cenários executados; npm audit reduziu de 7 para 3 achados. Candidato isolado com overrides de parser 6.1.6 e tar 8.1.7: audit zero. Ainda não é aprovação da versão integrada. Rodada seguinte: aplicar deltas reais e validar CLI nativa, feedback sem sobreposição, agrupamento clínico e schema estrito do backup inativo.

Ciclo 5 — run 48915089673 (fa6d1c7): CI integral verde; npm audit zero; cap add/sync Android passou; browser passou nos três tamanhos e axe inicial sem violações. Inspeção visual real detectou nomes de medicação divididos a 768px, logo o crítico de design não aprova ainda. Ciclo focado seguinte: grid adaptativo, teste de nomes em uma linha, axe em sessão ativa, offline real, exportação TXT comparada à prévia e inclusão explícita dos eventos de via aérea/procedimentos já registrados. Não certificar segurança clínica por testes sintéticos.

Ciclo focado 6 — run 48915430279: testes e typecheck passaram, npm audit zero; lint bloqueou a expressão regular de caracteres de controle (no-control-regex). Correção: sanitização por código de caractere, sem suprimir a regra. Reexecutar CI integral.


## Gauntlet visual 100X — branch design/gauntlet-100x
Orçamento máximo 100 ciclos reais de correção e revalidação, sem contar repetições de teste como ciclos de melhoria. Referência: sete pranchas fornecidas (mobile comando, timeline, materiais, relatório, tablet, desktop e tokens). Critérios: paleta HEX, tipografia, composição, estados, contraste, viewport e regressão; screenshots comparados com referência; sem dados inventados. Ciclo 1: implementação visual inicial e ampliação E2E 390/768/1024/1440. Aceite pendente dos resultados.
