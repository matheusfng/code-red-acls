# Especificação de arquitetura

Contrato de fundação do ciclo de auditoria Gauntlet, baseado no código atual.

## Rotas e telas

`src/main.tsx` monta a aplicação React. `src/App.tsx` define as rotas com `BrowserRouter`.

| Rota | Tela | Implementação |
| --- | --- | --- |
| `/` | Atendimento Code Red | `src/pages/Index.tsx` renderiza `src/components/ACLSTimer/index.tsx`. |
| `*` | Página 404 para rotas desconhecidas | `src/pages/NotFound.tsx` oferece retorno a `/`. |

Os painéis e diálogos abaixo fazem parte de `/`. Os arquivos ficam em `src/components/ACLSTimer/`.

| Área | Arquivos |
| --- | --- |
| Seleção inicial, cronômetro e alerta de pulso | `ArrestTypeSelector.tsx`, `TimerDisplay.tsx`, `PulseCheckAlert.tsx` |
| Controles e confirmações de encerramento e reinício | `ControlButtons.tsx`, `StopConfirmDialog.tsx`, `ResetConfirmDialog.tsx` |
| Via aérea, procedimentos, medicações, registros e checklist | `AirwayProceduresPanel.tsx`, `MedicationPanel.tsx`, `ActionLog.tsx`, `ChecklistPanel.tsx` |
| Resumo, revisão e relatório | `SessionSummary.tsx`, `DebriefPanel.tsx`, `ReportActions.tsx`, `ReportPanel.tsx` |
| Feedback | `FeedbackDialog.tsx` |

## Modelo de dados e persistência

### Fluxo da tela principal

| Origem | Estrutura em memória |
| --- | --- |
| `src/hooks/useACLSTimer.ts` | `ACLSTimerState` e `PCROutcome` representam execução, tempos em segundos, ciclos, checagem de pulso, início, fim e desfecho. |
| `src/hooks/useMedications.ts` | Listas `Medication[]` e `Shock[]` com ID, data/hora e tempo decorrido. A medicação registra o nome. O choque registra o tipo e o ciclo. |
| `src/hooks/useTimeline.ts` | `TimelineEvent[]` com ID, categoria (`TimelineKind`), rótulo, detalhe opcional, data/hora, tempo decorrido e ciclo. |
| `src/components/ACLSTimer/index.tsx` | Tipo de parada como `string`, checklist como `Record<string, boolean>`, nome do líder e estados de metrônomo e pausa das compressões. |
| `src/utils/pcrReport.ts`, `src/utils/pdfReport.ts`, `src/utils/debrief.ts` | `ReportData` alimenta o rascunho textual, `PdfData` e `PdfEvent` alimentam o PDF, `DebriefInput` e `DebriefFinding` descrevem a revisão local. |
| `src/hooks/useFeedback.ts` | `FeedbackData` contém nome, e-mail, tipo e mensagem. O formulário mantém esses campos em estado React. |

A rota `/` mantém o atendimento e o rascunho do relatório em memória. Esses dados são descartados ao recarregar a página. Os campos opcionais de paciente, médico e CRM ficam em memória no `ReportPanel.tsx` e entram no PDF quando exportado. TXT e PDF são gerados no dispositivo e salvos por ação do usuário.

### Camada de armazenamento definida no código

`src/types/index.ts` define `AppSettings` (perfil sonoro, protocolo, perfil profissional, tempos e preferências de interface), `SessionData` (ID, datas, tipo de parada, desfecho, duração, ciclos, medicações, choques, checklist e configurações) e seus tipos auxiliares (`ArrestType`, `PCROutcome`, `Medication`, `Shock`, `ChecklistItem`, `SoundProfile`, `Protocol`, `UserRole`). O arquivo também declara `ACLSTimerState`, `NotificationConfig`, `ReportData`, `TimelineEvent`, `SessionStatistics`, `ExportFormat` e `ExportOptions`, sem chaves próprias de persistência.

`src/store/useAppStore.ts` define a store Zustand que usa `src/services/storage.ts`. Nenhuma rota atual importa ou inicializa essa store. O serviço define três chaves lógicas, gravadas em JSON quando acionado.

| Chave | Conteúdo |
| --- | --- |
| `acls_settings` | Configurações (`AppSettings`). |
| `acls_current_session` | Sessão atual (`SessionData`). |
| `acls_sessions` | Histórico (`SessionData[]`). A gravação individual mantém as 100 sessões mais recentes pela data de início. |

`src/services/capacitor.ts` usa Capacitor Preferences. No iOS, o plugin usa `UserDefaults`. No Android, usa `SharedPreferences`. Na web, o plugin usa `localStorage` com o prefixo `CapacitorStorage.`. Se a chamada ao plugin lançar erro, o serviço recorre diretamente ao `localStorage`, sem prefixo. Na leitura das sessões, o serviço reconstrói os campos de data como `Date`.

`src/components/ui/sidebar.tsx` grava o cookie `sidebar:state` para o estado visual da barra lateral quando usado. O componente está fora das rotas atuais.

## Fronteiras de permissão

- O app não tem login, autenticação, backend, controle de acesso por perfil nem sincronização remota de sessões. `UserRole` é um campo de configuração.
- A tela principal solicita Screen Wake Lock quando disponível e usa a área de transferência por ação do usuário. O código de permissões de notificações do navegador e do Capacitor fica em `src/services/notifications.ts` e `src/services/capacitor.ts`, fora do fluxo atual da tela.
- Por ação do usuário, `src/hooks/useAIReport.ts` abre WhatsApp ou e-mail (`mailto:`) com o texto do relatório. `src/hooks/useFeedback.ts` abre o formulário de issue pública do GitHub ou o cliente de e-mail com os campos de feedback. Esses destinos são serviços externos.
