<div align="center">

<img src="public/icon-192.png" alt="ACLS Timer Pro" width="96" height="96" />

# ACLS Timer Pro

**Timer de apoio ao atendimento de parada cardiorrespiratória, direto no celular.**

Ciclos de 2 minutos, adrenalina no ritmo certo, registro de tudo com um toque e relatório pronto para o prontuário.

[![App](https://img.shields.io/badge/Abrir%20o%20app-code--red--acls.vercel.app-2CCBFF)](https://code-red-acls.vercel.app)
[![PWA](https://img.shields.io/badge/PWA-instala%20no%20celular-ff5b6e)](#-instalar-no-celular-pwa)
[![Offline](https://img.shields.io/badge/funciona-offline-7fd08a)](#-funciona-offline)
[![Referência](https://img.shields.io/badge/referência-AHA%202025-b48cff)](#-referências)

</div>

---

## Para que serve

Na parada cardíaca, cada segundo conta e ninguém deveria contar minuto de cabeça. O ACLS Timer Pro é o co-piloto da equipe: ele cronometra os ciclos de RCP, lembra a próxima adrenalina, registra medicações, choques, via aérea e procedimentos com **um toque**, e no fim monta a linha do tempo completa do atendimento, pronta para documentar.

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

## Benefício para o paciente

Padronizar o tempo reduz improviso: compressões no ritmo, adrenalina no intervalo, menos pausa esquecida. O app é uma **ferramenta de apoio educativo e de documentação**, feita para diminuir erro de processo em um cenário de altíssima pressão.

> **Importante:** o ACLS Timer Pro não substitui o julgamento clínico, o protocolo da sua instituição nem o treinamento formal em suporte avançado de vida. Doses e energia do desfibrilador devem sempre ser conferidas antes do uso.

## Telas

<div align="center">
  <img src="docs/screenshots/02-timer.png" alt="Timer com ciclo, coração a 110 bpm e faixa da adrenalina" width="240" />
  <img src="docs/screenshots/03-timeline.png" alt="Linha do tempo com ciclos e carimbos" width="240" />
  <img src="docs/screenshots/04-medicacoes.png" alt="Medicações rápidas com dose usual" width="240" />
</div>
<div align="center">
  <img src="docs/screenshots/05-revisao.png" alt="Revisão do atendimento" width="240" />
</div>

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
