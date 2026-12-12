# Conselho Gauntlet — histórico persistente

## Rodada 1 — proposta e arbitragem
Base: 08e493d9845f4fa907c8b706d55f215fa53bbbb2; CI 48917083722; evidência real: axe-session-1440.json, regra scrollable-region-focusable (serious), componente ActionLog.tsx:167.

Seis perspectivas do coordenador (não agentes independentes):
- Design: região rolável sem foco por teclado. Proposta: tabindex, nome acessível e foco visível.
- Anti-slop: cronômetro e ritmo repetidos na tela; não remover métricas nesta rodada.
- AppSec: feedback público e backup clínico merecem revisão adicional; não adicionar armazenamento nesta rodada.
- Engenharia: manter lógica de histórico, paginação e ordenação; não reescrever o componente. Perda de sessão por crash permanece em aberto.
- Velocidade: foco nativo, sem animação, sem novos listeners ou dependências. INP/LCP não medidos.
- Assistencial: leitura de eventos anteriores por teclado sem alterar o registro clínico. RCE/desfecho precisa de revisão separada; nenhuma alteração de doses.

Arbitragem: corrigir o bloqueio empírico do CI visual (escopo de regressão existente), sem misturar outras melhorias. A solução não altera os fluxos de medicação, timers ou exportação. O conselho independente e a aprovação global não foram realizados.

Tentativa 1: ActionLog recebe foco e nome de região; CSS com contorno de foco; Playwright confirma foco e rolagem Home/End quando aplicável, mantém axe e regressão. Viewports obrigatórios 390x844, 1024x768, 1440x900, e 768 adicional. Veredito pendente do CI.

### Resultado da tentativa 1
CI [48918097085](https://github.com/matheusfng/code-red-acls/actions/runs/48918097085) integralmente aprovado: testes, TypeScript, lint (0 erros, 8 avisos), build, browser em 390/768/1024/1440 px, axe sem violações detectadas, npm audit zero e Capacitor Android scaffold/sync. Commit testado: a6c53e7523dee741d3ea0b6b29badf021792d4da. Preview Vercel READY: https://code-red-acls-jj3n7bdis-fng3.vercel.app. A correção atômica está tecnicamente validada; o conselho independente de seis agentes não foi executado, portanto o contador de rodadas formalmente aprovadas permanece 0. Não há liberação clínica. A main não foi alterada.

## Lote visual 20X
Comparação com screenshots 390/1024/1440: eliminar duplicação de ritmo e adrenalina, organizar teclado/ações e aproximação do tablet à referência, conservar dados reais e sem inventar ECG/doses. Vinte ajustes de CSS enumerados, cada um reaplicado e medido em browser, além da preparação semântica dos componentes. Não equivale a vinte aprovações de conselho independente. Aceite pendente do CI.

Lote visual 20X — tentativa 1 (48919484941): 60 verificações de refinamento aprovadas em 390/768/1440; iPad bloqueado por sobreposição da navegação. Tentativa 2 (48919751590): z-index resolveu prioridade, mas revelou que a regra de padding da folha legada se sobrepunha à nova, bloqueando procedimentos. Tentativa 3: seletor de shell mais específico e teste geométrico de separação de navegação e workspace. Aceite pendente do novo CI.

## Revisão tipográfica e geométrica 10X
Base 202b73e, CI anterior 48920054908 verde. Capturas reais inspecionadas: cronômetro sujeito às regras conflitantes de tamanho da folha legada, metadado percentual absoluto, relatório com rolagem aninhada, navegação tablet capturada com scroll deslocado, medicações e controles com hierarquia desigual. Alterações: geometria proporcional do mostrador, tipografia vinculada ao diâmetro, metadados fora do anel, layout responsivo, controles de 48px, cards e relatório, remoção de emoji em alerta. Dez critérios mensuráveis em cinco viewports, incluindo textos de stress e bordas do anel. Sem novos protocolos ou doses. Não é simulação de dez agentes ou dez aprovações independentes.

Tentativa 1 — CI 48949835927: 40/50 critérios passaram; 10 falhas nos checks de geometria/tipografia, porque as caixas de glifos excediam as entrelinhas. Screenshots confirmaram coração separado do anel, mas ainda havia botão de encerramento abaixo da barra mobile e linha de desfecho na borda do tablet. Tentativa 2: entrelinhas proporcionais, texto e caixas completos dentro do raio útil, controle negativo com fonte 35cqw, stress síncrono sem substituir nós do React, desfecho lado a lado mobile e dial ajustado ao tablet baixo. CI a revalidar.
