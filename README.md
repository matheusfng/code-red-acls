<div align="center">

<img src="docs/assets/code-red-logo.png" alt="Code Red" width="180" height="180" />

# Code Red

**Timer de apoio ao atendimento de parada cardiorrespiratória (ACLS), direto no celular.**

Ciclos de 2 minutos, adrenalina no ritmo certo, registro de tudo com um toque e relatório pronto para o prontuário.

[![App](https://img.shields.io/badge/Abrir%20o%20app-code--red--acls.vercel.app-2CCBFF)](https://code-red-acls.vercel.app)
[![PWA](https://img.shields.io/badge/PWA-instala%20no%20celular-ff5b6e)](#-instalar-no-celular-pwa)
[![Offline](https://img.shields.io/badge/funciona-offline-7fd08a)](#-funciona-offline)
[![Referência](https://img.shields.io/badge/referência-AHA%202025-b48cff)](#-referências)

<img src="docs/assets/code-red-banner.png" alt="Code Red" width="600" />

</div>

---

## Para que serve

Na parada cardíaca, cada segundo conta e ninguém deveria contar minuto de cabeça. O Code Red é o co-piloto da equipe: ele cronometra os ciclos de RCP, lembra a próxima adrenalina, registra medicações, choques, via aérea e procedimentos com **um toque**, e no fim monta a linha do tempo completa do atendimento, pronta para documentar.

Feito por quem vive plantão, para quem vive plantão.

## O que ele faz por você

- ⏱️ **Ciclos de 2 minutos com anel visual** e checagem de pulso a cada ciclo
- ❤️ **Coração que pulsa a 110 bpm** no centro do timer, guia visual do ritmo das compressões (faixa de 100 a 120/min)
- 💉 **Adrenalina sempre à vista**: última dose há quanto tempo, padrão de 3 a 5 min, alerta sonoro e visual quando chega a hora
- 👆 **Um toque registra**: medicações (com dose usual na tela), desfibrilação, cardioversão, via aérea, acessos e procedimentos
- 🧾 **Linha do tempo automática** com carimbo de hora e número do ciclo, inclusive pausas e retomadas das compressões
- 🔍 **Revisão do atendimento** ao encerrar: pontos de atenção lidos dos próprios registros (intervalo entre doses, via aérea documentada, ritmo chocável sem choque registrado)
- 📄 **Evolução médica em texto e PDF** com identificação opcional, linha do tempo e campo de assinatura, gerados no próprio aparelho
- 📋 **Checklist das causas reversíveis** (5 Hs e 5 Ts) integrado
- 🔒 **Privacidade por desenho**: sem conta, sem servidor. Os registros ficam no seu aparelho e só saem dele se você compartilhar

## Telas

<div align="center">
  <img src="docs/screenshots/01-inicio.png" alt="Tela inicial: escolha do tipo de parada" width="240" /><br/>
  <em>Tela inicial: escolha do tipo de parada em um toque</em>
</div>
<br/>
<div align="center">
  <img src="docs/screenshots/02-timer.png" alt="Timer rodando: ciclo, coração e adrenalina à vista" width="240" />
  <img src="docs/screenshots/03-timeline.png" alt="Linha do tempo com carimbos de hora e ciclo" width="240" />
  <img src="docs/screenshots/04-medicacoes.png" alt="Medicações rápidas com dose usual" width="240" />
</div>
<div align="center">
  <em>Timer com ciclo e adrenalina à vista · Linha do tempo automática · Medicações com dose usual</em>
</div>
<br/>
<div align="center">
  <img src="docs/screenshots/05-revisao.png" alt="Revisão do atendimento ao encerrar" width="240" /><br/>
  <em>Revisão do atendimento ao encerrar, lida dos próprios registros</em>
</div>

## Benefício para o paciente

Padronizar o tempo reduz improviso: compressões no ritmo, adrenalina no intervalo, menos pausa esquecida. O app é uma **ferramenta educativa de apoio e documentação**, feita para diminuir erro de processo em um cenário de altíssima pressão.

> **Importante:** o Code Red não substitui o julgamento clínico, o protocolo da sua instituição nem o treinamento formal em suporte avançado de vida. Doses e energia do desfibrilador devem sempre ser conferidas antes do uso.

## O que a literatura mostra

Auxílios cognitivos digitais vêm sendo estudados em reanimação. O que os estudos encontraram até agora (todos em **simulação**, salvo indicação; **nenhum avaliou este app**):

- **App como auxílio cognitivo em PCR simulada:** estudo randomizado com 53 residentes encontrou mais intervenções corretas com o app (6,2 vs 5,1 de 7; P<0,001). Hejjaji et al., JMIR mHealth uHealth, 2020. [PubMed](https://pubmed.ncbi.nlm.nih.gov/32427115/)
- **Menos desvios das diretrizes:** ensaio randomizado com 100 equipes em simulação encontrou menos desvios do algoritmo com o auxílio digital (-2,6 a -3,0 pontos; P<0,001). Corazza et al., JAMA Network Open, 2023. [PubMed](https://pubmed.ncbi.nlm.nih.gov/37535352/)
- **Metanálise de apps em RCP:** 16 estudos; em adultos, efeito padronizado de 1,16 (IC95% 0,64-1,69), com heterogeneidade alta entre os estudos. Corazza et al., Internal and Emergency Medicine, 2022. [PubMed](https://pubmed.ncbi.nlm.nih.gov/36031672/)
- **Revisão da ILCOR:** 29 estudos, todos em simulação e nenhum com pacientes reais; a ILCOR sugere o uso de auxílios cognitivos no treinamento e na reanimação (recomendação fraca, certeza muito baixa). Nabecker et al., Resuscitation Plus, 2024. [PubMed](https://pubmed.ncbi.nlm.nih.gov/38873274/)
- **Diretriz AHA 2025, Parte 12 (Educação em Ressuscitação):** o uso de auxílios cognitivos no atendimento "pode ser razoável" (COR 2a, LOE C-LD). [AHA/CPR Guidelines](https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/resuscitation-education-science/)
- **Registro eletrônico vs papel:** em simulação, o registro em tablet teve discrepância mediana de tempo de 3 s, contra 77 s no registro em papel. Peace et al., Resuscitation, 2014. [PubMed](https://pubmed.ncbi.nlm.nih.gov/24157630/)
- **Debriefing pós-PCR:** metanálise encontrou aumento de 6,8 pontos percentuais na fração de compressão (IC95% 4,19-9,40) quando há revisão estruturada do atendimento. Edelson et al., Intensive Care Medicine, 2013. [PubMed](https://pubmed.ncbi.nlm.nih.gov/23754132/)

**Nota honesta:** não existe estudo mostrando que app de PCR reduz mortalidade, e **este app ainda não foi avaliado em estudo**. O que ele entrega hoje é organização do processo: feedback de treinamento para a equipe, relatório com tempos registrados no momento do evento e contagem objetiva de medicações e choques por atendimento.

## 📲 Instalar no celular (PWA)

Não precisa de loja de aplicativo. O app instala direto do navegador:

**Android (Chrome)**
1. Abra https://code-red-acls.vercel.app
2. Toque nos **três pontinhos** → **Instalar app** (ou "Adicionar à tela inicial")
3. Pronto: ícone na tela, abre em tela cheia

**iPhone (Safari)**
1. Abra https://code-red-acls.vercel.app no **Safari**
2. Toque em **Compartilhar** → **Adicionar à Tela de Início**
3. Pronto: ícone na tela, abre em tela cheia

## 📶 Funciona offline

Depois da primeira abertura, o app funciona **sem internet**, dentro do plantão, do elevador ou do porão do hospital. Todos os registros ficam no aparelho.

## 💬 Feedback

Achou um bug, tem uma sugestão ou quer uma função nova? Fale com a gente:

- **Pelo app:** botão de feedback (ícone de balão no topo) abre uma issue no GitHub já com o texto preenchido
- **Pelo GitHub:** [abra uma issue](https://github.com/matheusfng/code-red-acls/issues/new/choose)

As issues são públicas: não inclua dados de paciente.

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · shadcn/ui · Capacitor · PWA (service worker próprio) · jsPDF. Sem backend: tudo roda no aparelho.

## Referências

- Diretrizes da **American Heart Association (AHA) 2025** para RCP e ACE (Suporte Avançado de Vida no Adulto)
- Doses de cálcio e bicarbonato em circunstâncias especiais: **Resuscitation Council UK (RCUK) 2025**
- Intervalos, doses e energia devem ser conferidos com a fonte oficial e o protocolo institucional antes do uso

## Autor

**Dr. Matheus Fachini Nascimento** · CRM-SP 195960

---

<div align="center">

Se o app te ajudou no plantão, **deixe uma ⭐ no repositório** e compartilhe com a equipe.

</div>
