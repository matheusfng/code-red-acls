<div align="center">
  <img src="docs/assets/code-red-logo.png" alt="Logo do Code Red: coração com traçado de pulso" width="132" height="132" />
</div>

# Code Red

Timer e registro de apoio ao atendimento de parada cardiorrespiratória (ACLS). Funciona no navegador e pode ser instalado no celular.

**[Abrir o Code Red](https://code-red-acls.vercel.app/)** · [Instalação](#instalar-no-celular) · [Uso offline](#uso-offline)

> Ferramenta educativa de apoio e documentação. Não substitui julgamento clínico, protocolo institucional ou treinamento formal.

## As quatro abas

Capturas da versão publicada, com dados simulados. Clique em uma imagem para ampliá-la.

### Comando e Linha do Tempo

<p align="center">
  <a href="docs/screenshots/r7/comando.png"><img src="docs/screenshots/r7/comando.png" alt="Comando: cronômetro do ciclo, lembrete de adrenalina e botões de registro" width="245" /></a>
  <a href="docs/screenshots/r7/linha-do-tempo.png"><img src="docs/screenshots/r7/linha-do-tempo.png" alt="Linha do Tempo: eventos com horários e ciclos, seguida do checklist dos 5 Hs e 5 Ts" width="245" /></a>
</p>

- **Comando:** concentra o cronômetro, a checagem de pulso, o metrônomo, os lembretes e os botões de registro do atendimento.
- **Linha do Tempo:** reúne os eventos registrados, com horários e ciclos quando disponíveis, e o checklist dos 5 Hs e 5 Ts.

### Materiais e Relatórios

<p align="center">
  <a href="docs/screenshots/r7/materiais.png"><img src="docs/screenshots/r7/materiais.png" alt="Materiais: contagem de bolsas de soro por apresentação, com controles de mais e menos" width="245" /></a>
  <a href="docs/screenshots/r7/relatorios.png"><img src="docs/screenshots/r7/relatorios.png" alt="Relatórios: revisão do atendimento, histórico da PCR e botão de gerar evolução médica" width="245" /></a>
</p>

- **Materiais:** após encerrar o atendimento, registre manualmente as bolsas por apresentação, as ampolas avulsas, os kits e os outros itens usados. A capacidade da bolsa identifica a apresentação; o app não calcula volume administrado.
- **Relatórios:** reúne histórico, revisão educativa e rascunho de evolução para revisar, copiar ou baixar em texto. Os registros de medicação aparecem separados da contagem manual de materiais. O app não deduz ampolas ou kits a partir dos toques ou dos ciclos.

## Instalar no celular

1. Abra [code-red-acls.vercel.app](https://code-red-acls.vercel.app/).
2. **Android (Chrome):** abra o menu e escolha **Instalar app** ou **Adicionar à tela inicial**. **iPhone (Safari):** toque em **Compartilhar** e escolha **Adicionar à Tela de Início**.

## Uso offline

Abra o app com internet primeiro, para carregar e guardar os arquivos da versão. O cronômetro, os registros da sessão, a contagem e a geração do rascunho funcionam offline depois dessa carga. Atualize ou reabra o app fora de um atendimento ativo.

Não é necessário criar conta. Os dados da sessão ficam no aparelho enquanto a sessão está aberta; o app não envia o relatório automaticamente. Revise o rascunho antes de usar ou compartilhar.

## Feedback

Use o botão no topo do app ou [abra uma issue no GitHub](https://github.com/matheusfng/code-red-acls/issues/new/choose). Issues são públicas: não inclua dados de pacientes.

## Stack

React · TypeScript · Vite · Tailwind CSS · shadcn/ui · Capacitor · PWA com service worker próprio.

## Referências

- Diretrizes da **American Heart Association (AHA) 2025** para RCP e ACE (Suporte Avançado de Vida no Adulto)
- Doses de cálcio e bicarbonato em circunstâncias especiais: **Resuscitation Council UK (RCUK) 2025**
- Intervalos, doses e energia devem ser conferidos com a fonte oficial e o protocolo institucional antes do uso

## Autor

**Dr. Matheus Fachini Nascimento** · CRM-SP 195960

<details>
<summary>Estudos sobre auxílios cognitivos em reanimação (não avaliaram o Code Red)</summary>

Auxílios cognitivos digitais vêm sendo estudados em reanimação. O que os estudos encontraram até agora (todos em **simulação**, salvo indicação; **nenhum avaliou este app**):

- **App como auxílio cognitivo em PCR simulada:** estudo randomizado com 53 residentes encontrou mais intervenções corretas com o app (6,2 vs 5,1 de 7; P<0,001). Hejjaji et al., JMIR mHealth uHealth, 2020. [PubMed](https://pubmed.ncbi.nlm.nih.gov/32427115/)
- **Menos desvios das diretrizes:** ensaio randomizado com 100 equipes em simulação encontrou menos desvios do algoritmo com o auxílio digital (-2,6 a -3,0 pontos; P<0,001). Corazza et al., JAMA Network Open, 2023. [PubMed](https://pubmed.ncbi.nlm.nih.gov/37535352/)
- **Metanálise de apps em RCP:** 16 estudos; em adultos, efeito padronizado de 1,16 (IC95% 0,64-1,69), com heterogeneidade alta entre os estudos. Corazza et al., Internal and Emergency Medicine, 2022. [PubMed](https://pubmed.ncbi.nlm.nih.gov/36031672/)
- **Revisão da ILCOR:** 29 estudos, todos em simulação e nenhum com pacientes reais; a ILCOR sugere o uso de auxílios cognitivos no treinamento e na reanimação (recomendação fraca, certeza muito baixa). Nabecker et al., Resuscitation Plus, 2024. [PubMed](https://pubmed.ncbi.nlm.nih.gov/38873274/)
- **Diretriz AHA 2025, Parte 12 (Educação em Ressuscitação):** o uso de auxílios cognitivos no atendimento "pode ser razoável" (COR 2a, LOE C-LD). [AHA/CPR Guidelines](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/resuscitation-education-science/)
- **Registro eletrônico vs papel:** em simulação, o registro em tablet teve discrepância mediana de tempo de 3 s, contra 77 s no registro em papel. Peace et al., Resuscitation, 2014. [PubMed](https://pubmed.ncbi.nlm.nih.gov/24157630/)
- **Debriefing pós-PCR:** metanálise encontrou aumento de 6,8 pontos percentuais na fração de compressão (IC95% 4,19-9,40) quando há revisão estruturada do atendimento. Edelson et al., Intensive Care Medicine, 2013. [PubMed](https://pubmed.ncbi.nlm.nih.gov/23754132/)

</details>
