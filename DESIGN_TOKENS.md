# Tokens de design — Code Red

Contrato visual do ciclo de auditoria Gauntlet, extraído de `tailwind.config.ts`, `src/index.css`, `src/App.css` e `src/components/`.

## Paleta semântica

`src/index.css` aplica `color-scheme: dark` e os aliases escuros em `:root` e `.dark`. O Tailwind expõe as cores claras com prefixo `light-` e as escuras com `dark-`. Os valores HSL abaixo são os usados pelo CSS.

| Token (sem prefixo) | Claro (HEX) | Escuro (HEX) | Escuro (HSL) |
| --- | --- | --- | --- |
| `primary` | `#00668A` | `#2CCBFF` | `194.79 100.00% 58.63%` |
| `on-primary` | `#FFFFFF` | `#002B3D` | `197.70 100.00% 11.96%` |
| `primary-container` | `#2CCBFF` | `#0E3A4F` | `199.38 69.89% 18.24%` |
| `on-primary-container` | `#00354A` | `#D8F4FF` | `196.92 100.00% 92.35%` |
| `secondary` | `#855300` | `#FFB341` | `36.00 100.00% 62.75%` |
| `on-secondary` | `#FFFFFF` | `#2E1A00` | `33.91 100.00% 9.02%` |
| `secondary-container` | `#FFB341` | `#3D2A0D` | `36.25 64.86% 14.51%` |
| `on-secondary-container` | `#472A00` | `#FFE6BF` | `36.56 100.00% 87.45%` |
| `tertiary` | `#006C49` | `#22D36E` | `145.76 72.24% 48.04%` |
| `on-tertiary` | `#FFFFFF` | `#00291B` | `159.51 100.00% 8.04%` |
| `tertiary-container` | `#22D36E` | `#0E3B26` | `152.00 61.64% 14.31%` |
| `on-tertiary-container` | `#003824` | `#C8FCE0` | `147.69 89.66% 88.63%` |
| `error` | `#BA1A1A` | `#FF5B6E` | `353.05 100.00% 67.84%` |
| `on-error` | `#FFFFFF` | `#3B0008` | `351.86 100.00% 11.57%` |
| `error-container` | `#FFDAD6` | `#4A1520` | `347.55 55.79% 18.63%` |
| `on-error-container` | `#93000A` | `#FFE0E4` | `352.26 100.00% 93.92%` |
| `background` | `#F9F9FF` | `#0A0D12` | `217.50 28.57% 5.49%` |
| `on-background` | `#191C21` | `#F5F7FB` | `220.00 42.86% 97.25%` |
| `surface` | `#F9F9FF` | `#0A0D12` | `217.50 28.57% 5.49%` |
| `surface-container-lowest` | `#FFFFFF` | `#0A0D12` | `217.50 28.57% 5.49%` |
| `surface-container-low` | `#F2F3FB` | `#101722` | `216.67 36.00% 9.80%` |
| `surface-container` | `#ECEDF5` | `#141E2B` | `213.91 36.51% 12.35%` |
| `surface-container-high` | `#E6E8EF` | `#1A2636` | `214.29 35.00% 15.69%` |
| `surface-container-highest` | `#E1E2EA` | `#233246` | `214.29 33.33% 20.59%` |
| `on-surface` | `#191C21` | `#F5F7FB` | `220.00 42.86% 97.25%` |
| `on-surface-variant` | `#3E484F` | `#AAB4C3` | `216.00 17.24% 71.57%` |
| `outline` | `#6E7980` | `#64748B` | `215.38 16.32% 46.86%` |
| `outline-variant` | `#BDC8D1` | `#344253` | `212.90 22.96% 26.47%` |

### Aliases globais

- `background`/`foreground` → `dark-background`/`dark-on-background`. `card` → `dark-surface-container`, `popover` e `accent` → `dark-surface-container-high`, todos com `dark-on-surface` no texto. `muted`/`muted-foreground` → `dark-surface-container-low`/`dark-on-surface-variant`.
- `primary` e `info` → `dark-primary`, `secondary` e `warning` → `dark-secondary`, `success` → `dark-tertiary`, `destructive` e `emergency` → `dark-error`. Cada `*-foreground` usa o `dark-on-*` correspondente.
- `border` e `input` → `dark-outline-variant`. `ring` → `dark-primary`. Na `sidebar`, fundo, texto, primária, destaque, borda e anel reutilizam `muted`, `card-foreground`, `primary`, `accent`, `border` e `ring`, respectivamente. Texto da primária e do destaque segue `primary-foreground` e `accent-foreground`.
- `--cycle-warning` → `dark-secondary`, `--epinephrine-urgent` → `dark-error`, `--pulse-check` = `271 81% 56%` (HSL). `--shadow-glow` = `none`. A sobreposição de diálogos usa preto a 80%.

### Cores locais dos componentes

| Componente | Superfícies, bordas e estados |
| --- | --- |
| Cronômetro | Fundo `#141A22`, borda e divisor `#36404C`, trilho `#303945`, progresso `#2CCBFF`, texto `#F5F7FB` e auxiliar `#B9C2CF`. Aviso usa `warning` e estado crítico usa `#FF5B6E` no progresso, borda e contagem. Coração inativo `#677382`, metrônomo `#FF5B6E` a 70% e guia visual `#FF5B6E` sólido. |
| Indicador de contagem | Normal com etiqueta `#39341C` e texto `#FDE047`. Urgente com fundo `#311D25`, borda e etiqueta `#FF5B6E` e texto da etiqueta `#210B10`. |
| Alertas e estado da sessão | Alerta de pulso com fundo `#191C22`, borda e destaque `#FF5B6E`, texto `#F5F7FB` e auxiliar `#C3C7D0`. Selo da sessão com fundo `#381B23`, borda `#FF5B6E` e texto `#FFD9DF`. Aviso âmbar com fundo `#2B2210`, borda `#6B5320` e texto `#F2D9A4`. |
| Painéis de registro e revisão | Fundo `#101419`, itens `#181D24`, borda `slate-700` (`#334155`). Revisão sem achados com ícone `#7FD08A`. Selos da revisão em `#381B23`/`#FF8B98` ou `#3A2C14`/`#F2D9A4` (fundo/texto), com ícones `#FF5B6E` ou `#F2B23E`. |
| Checklist | Fundo `#191E26`, itens `#12171E`, borda `slate-700`. Caixa com fundo `slate-800` (`#1E293B`) e borda `slate-500` (`#64748B`). Marcada, usa `cyan-900` (`#164E63`), borda `cyan-400` (`#22D3EE`) e ícone `cyan-100` (`#CFFAFE`). Contador com marcações em `cyan-950`/`cyan-200` (`#083344`/`#A5F3FC`) e zerado em `slate-700`/`slate-200` (`#334155`/`#E2E8F0`). |
| Linha do tempo | Fundo `#101318`, itens `#191D23`, borda dos itens `#373E48`, texto auxiliar `#BAC2CE`. Marcadores em `#80D6EE` (medicação), `#FF5B6E` (choque), `#F2B23E` (pausa/retomada), `#B48CFF` (ritmo), `#5EC9A7` (vias aéreas/procedimentos), `#8FA3B8` (equipe) e `#7FD08A` (desfecho). |
| Diálogo de relatório | Fundo `#10141B`, cartões e ações secundárias `#191F28`, bordas `slate-700` e `slate-600` (`#475569`). Ação de cópia com fundo `#2CCBFF` e texto `slate-950` (`#020617`). |

Textos locais dos painéis usam `slate-100/200/300/400/500` (`#F1F5F9`/`#E2E8F0`/`#CBD5E1`/`#94A3B8`/`#64748B`). Botões de registro usam `slate-800` e texto branco no hover. A cópia do diálogo usa `sky-300` (`#7DD3FC`) no hover.

## Tipografia

Instrument Sans em `sans`, `title`, `body` e `label`, Wix Madefor Display em `headline`, Source Code Pro em `display` e `mono`. Fallback `sans-serif`, com `monospace` em `mono`.

| Token `text-*` | Tamanho | Entrelinha | Peso | Espaçamento entre letras |
| --- | ---: | ---: | ---: | ---: |
| `display-lg` | 56 px | 60 px | 700 | −1,5 px |
| `display-lg-mobile` | 32 px | 36 px | 700 | −0,75 px |
| `headline-lg` | 28 px | 34 px | 700 | −0,4 px |
| `headline-md` | 20 px | 26 px | 600 | −0,2 px |
| `title-md` | 16 px | 22 px | 600 | 0 px |
| `body-md` | 14 px | 20 px | 500 | 0 px |
| `label-lg` | 15 px | 20 px | 700 | 0,2 px |
| `label-sm` | 11 px | 14 px | 700 | 0,6 px |
| `mono-md` | 18 px | 22 px | 700 | 0 px |

- `ControlButtons` aplica `!text-label-lg`. O botão base usa `text-sm` (14 px) e peso 500. O título do cabeçalho usa 18/20/24 px (base/`md`/`lg`), peso 700 e `tracking-tight`.
- No cronômetro, tempo total em 30 px e restante em 48 px, ambos peso 600 e algarismos tabulares. Tempo total, indicador de contagem e registros de hora usam `font-mono`.

## Espaçamento, raios e áreas de toque

- `gutter-xs/sm/md/lg/xl` = 4/8/12/16/24 px. `section` = 32 px e `page-margin` = 16 px. O `container` do Tailwind é centralizado, com padding de `2rem`.
- `rounded-sm`, `rounded`, `rounded-md`, `rounded-lg`, `rounded-xl` e `rounded-full` = 6/10/12/16/24/9999 px. `--radius` = 16 px. `Button` e controles principais usam 12 px, e `Card` usa 24 px por padrão.
- Botões base `sm`/padrão/`lg` com 36/40/44 px de altura. Variante `icon` com 40 × 40 px e feedback no cabeçalho com 36 × 36 px. Campo `Input` com 40 px e `Textarea` com mínimo de 80 px.
- Controles principais com 56 px de altura, padding lateral de 8 px e espaço de 8 px entre ícone e rótulo. Medicações com mínimo de 56 px, ações rápidas e exportação do relatório com mínimo de 48 px, procedimentos com 40 px. A linha inteira do checklist é clicável, com padding de 8 px na vertical e 16 px na horizontal e caixa visual de 24 × 24 px.
- `touch-manipulation` aplica `touch-action: manipulation` e realce de toque transparente. `safe-area-pb` usa `env(safe-area-inset-bottom)`. A barra de rolagem WebKit mede 8 px, com trilho `background`, indicador `border` e `muted` no hover.

## Movimento

| Token | Duração | Curva | Atraso |
| --- | ---: | --- | ---: |
| `state-change` | 80 ms | `ease-out` | 0 ms |
| `surface-enter` | 220 ms | `cubic-bezier(0.2, 0, 0, 1)` | 0 ms |
| `surface-exit` | 140 ms | `cubic-bezier(0.3, 0, 1, 1)` | 0 ms |

- `state-change` é aplicado nos controles principais a cor, fundo, borda, sombra e escala. `surface-enter` e `surface-exit` estão definidos na configuração. `Dialog` e `AlertDialog` usam fade, zoom e deslocamento no conteúdo (200 ms, `ease`) e fade na sobreposição (150 ms, `ease`).
- A base de elementos interativos define 150 ms para cor, fundo, borda, sombra e opacidade. `transition-colors` do Tailwind usa 150 ms e `cubic-bezier(0.4, 0, 0.2, 1)`. Cronômetro e contador do checklist usam 300 ms nessa curva. O progresso do anel usa 1.000 ms `linear` para `stroke-dashoffset` sob `motion-safe`.
- `accordion-up/down` = 200 ms `ease-out`. `fade-in` = 300 ms `ease-out`. `heartbeat` = 545 ms `ease-in-out`. `pulse-emergency` = 1.000 ms `ease-in-out` em loop. `alert-blink` = 800 ms `ease-in-out` em loop, com opacidade mínima de 45%. `animate-pulse` = 2 s `cubic-bezier(0.4, 0, 0.6, 1)` em loop. `animate-spin` = 1 s `linear` em loop.
- `index.css` também declara `bounce-subtle` (600 ms `ease-out`), fade com escala (300 ms `ease-out`), pulso com escala (1 s `ease` em loop), `hover-scale` (200 ms `ease-out`, escala 1,05) e `btn-enhanced` (300 ms `cubic-bezier(0.4, 0, 0.2, 1)`, deslocamento de −2 px no hover e 0 no active).
- `prefers-reduced-motion: reduce` desliga animações, transições e rolagem suave globalmente, incluindo pseudoelementos. Também neutraliza os transforms de `.hover-scale:hover`, `.btn-enhanced:hover` e `:active.active\:scale-95`. As variantes `motion-safe` restringem os efeitos que as usam à preferência por movimento normal.
- O coração do guia visual usa `cprBeat` a 545,4545 ms, `ease-out`, em loop. Com movimento reduzido, `cprBeatSoft` mantém duração e curva e varia apenas a opacidade (70% a 100%).

## Estados de interação e de conteúdo

- **Foco.** `:focus-visible` global com contorno de 2 px em `ring` e afastamento de 3 px. `Button`, `Input` e `Textarea` usam anel de 2 px com afastamento de 2 px na cor `background`. Campos próprios de equipe e relatório usam anel de 1 px em `#2CCBFF`. Checklist usa anel `cyan-300` (`#67E8F9`) de 2 px, com afastamento `slate-900` de 2 px na caixa.
- **Hover do botão base.** `default` e `destructive` reduzem o alfa do fundo a 90%, `secondary` a 80%. `outline` e `ghost` usam `secondary`/`secondary-foreground`. `link` ganha sublinhado com afastamento de 4 px.
- **Desabilitado.** `Button` usa opacidade 50% e `pointer-events: none`. Campos `Input`/`Textarea` usam opacidade 50% e cursor `not-allowed`. A geração do relatório desabilita sua ação enquanto estiver sem dados ou em andamento.
- **Pressão e seleção.** Controles principais habilitados usam escala 0,97 no `:active` sob `motion-safe`. Botões de medicação e procedimentos usam 0,95. A pausa de compressões sinaliza seleção com `aria-pressed` e cor âmbar. O accordion gira a seta em 180° ao abrir. Sob `motion-safe`, a opção de desfecho amplia o botão a 1,02 e seu ícone a 1,10 no hover.

| Controle | Fundo / texto / borda | Hover |
| --- | --- | --- |
| Iniciar | `#2CCBFF` / `#071820` / sem borda | `#63D9FF` |
| Pausar e controles alternáveis inativos | `#202933` / `#F5F7FB` / `#394451` | `#2A3541`, com texto branco nos alternáveis |
| Parar | `#311D24` / `#FFABB5` / `#703843` | `#48252E` |
| Reset e pulso | `#171D25` / `#C2CAD4` ou `#F5F7FB`, respectivamente / `#394451` | `#222B35`, texto branco |
| BPM ligado | `#123441` / `#2CCBFF` / `#2CCBFF` | `#194554` |
| Compressões pausadas | `#3A2C14` / `#F2B23E` / `#F2B23E` | `#443518` |
| Ação de emergência | `emergency` / `emergency-foreground` / sem borda. Contraste de 5,86:1 (AA). | `emergency/90` sobre `card`, com contraste de 4,97:1 (AA). O contorno urgente tem sombra vermelha de 20 px a 60% e o crítico, sombra de 24 px a 80%, ambas em `rgb(239 68 68)`. Pulso e pisca no contorno usam `motion-safe`. |
| Ações de choque | `warning`/`warning-foreground` ou `accent`/`accent-foreground`, com borda `input` | Fundo com alfa de 90% e sombra `shadow-md` |

- **Vazios.** A linha do tempo fica oculta sem registros. O resumo da sessão fica oculto sem início, término ou tempo decorrido. A revisão sem achados mostra um ícone verde e uma mensagem. Sem dados, o cartão de relatórios exibe texto auxiliar centralizado. O diálogo tem um estado vazio com ícone de arquivo e texto centralizado em `slate-400` (`#94A3B8`). A biblioteca de UI define `CommandEmpty` com padding vertical de 24 px e texto de 14 px centralizado.
- **Carregamento.** O relatório exibe `Loader2` e texto de progresso. A biblioteca de UI define `Skeleton` com `animate-pulse`, `rounded-md` e `bg-muted`. `SidebarMenuSkeleton` usa linha de 32 px, bloco de texto de 16 px com largura de 50% a 89% e ícone opcional de 16 px.

## Responsividade

| Largura | Comportamento |
| --- | --- |
| Base, incluindo 390 px | Layout mobile-first em fluxo vertical, largura de 100% limitada a 440 px, margens dos painéis de 16 px, controles em duas colunas com gap de 8 px e anel de 200 px (SVG de 192 px). |
| `md` (768 px) | Limite de 768 px, padding lateral de 24 px. Primeiro grupo em 12 colunas, com cronômetro em 5, controles em 7 e painéis seguintes em largura total. Segundo grupo em pilha. Gap dos controles de 12 px e anel de 216 px (SVG de 204 px). |
| `lg` (1024 px), incluindo 1440 px | Limite de 1280 px centralizado e padding lateral de 32 px. Grade de 12 colunas com grupos de 7/5, gap de 24 px e anel de 240 px (SVG de 228 px). |

- Breakpoints padrão adicionais do Tailwind em 640 px (`sm`), 1280 px (`xl`) e 1536 px (`2xl`). A classe `container` tem configuração própria de 1400 px em `2xl`. O formulário de feedback passa de 1 para 2 colunas em `sm`.
- Diálogo do relatório com altura de `94dvh`, largura de `calc(100% - 1rem)` e máximos de 440/768/1024 px (base/`md`/`lg`). De base para `md`, campos passam de 1 para 3 colunas e ações de 2 para 4.
- `src/App.css` fica fora do caminho de importação da aplicação. O arquivo declara `#root` centralizado com máximo de 1280 px e padding de `2rem`, além de estilos de logo com filtro de 300 ms e rotação de 20 s `linear` em loop sob `prefers-reduced-motion: no-preference`.


## Referência visual Gauntlet 100X (7 imagens, 11/12/2026)
Prioridade sobre tokens legados no escopo .code-red-neon. HEX como referência (RGB da prancha contém erros): fundo #05070B, superfície #111723, choque #FF2D55, adrenalina #FF9F0A, amiodarona #BF5AF2, relógio #00F0FF, RCE #00FF66. Texto claro com contraste AA; neon como acento, não como única identificação. Source Code Pro tabular 56px quando couber, Wix Madefor Display, Instrument Sans. Anel externo = tempo restante; interno = tempo decorrido do mesmo ciclo, sem simular sinal fisiológico. Mobile navegação inferior, desktop 3 colunas, tablet adaptativo. Não copiar doses, ECG decorativo, desfechos, tempos ou energia fictícios. Preservar ações de registro e confirmação de desfecho.
