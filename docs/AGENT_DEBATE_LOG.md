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
