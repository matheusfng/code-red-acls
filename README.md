# Code Red (ACLS Timer Pro)

**[Português](#pt) · [English](#en)**

<p align="center"><img src="docs/tela-inicial.png" alt="Tela inicial do Code Red no celular" width="300"></p>

<a id="pt"></a>
## Português

Sou o Code Red. Fui criado por um médico plantonista de UTI para melhorar a comunicação e a orientação da equipe durante uma parada cardiorrespiratória na UTI, para que a equipe responda mais rápido ao paciente crítico.

> **Ainda sou um projeto.** Estou em desenvolvimento e nunca fui lançado. Não sou um dispositivo médico e não substituo o protocolo de ACLS do seu serviço nem o julgamento do médico.

### O que eu faço

- **Tipo de parada:** você escolhe FV/TV sem pulso, assistolia, AESP ou bradicardia severa.
- **Ciclos de RCP de 2 minutos:** contador de ciclos e contagem regressiva até a próxima checagem de ritmo.
- **Adrenalina:** cronômetro com contagem até a próxima dose e alerta de dose atrasada.
- **Choques:** contador de desfibrilação e cardioversão.
- **Medicações rápidas:** registro com horário de adrenalina, amiodarona, atropina, adenosina, bicarbonato, cálcio e lidocaína.
- **Checklist dos 5 Hs e 5 Ts:** hipóxia, hipovolemia, acidose, hipo/hipercalemia, hipotermia, tensão no tórax, tamponamento, trombose pulmonar, trombose coronariana e toxinas.
- **Log de ações:** tudo que a equipe registra fica em ordem, com horário.
- **Alertas sonoros e metrônomo visual de 110 por minuto** para o ritmo das compressões.
- **Tela acesa** durante a parada, para ninguém perder o cronômetro.
- **Rascunho da evolução:** ao final, monto um texto só com o que foi registrado no app. O que não foi registrado aparece como "não registrado". Não invento frase, dose nem assinatura; o médico revisa e completa antes do prontuário.

### Como rodar

```bash
npm install
npm run dev
npm test
```

**Tecnologia:** React, TypeScript, Tailwind CSS e Vite.

**Dados:** este repositório tem só código. Nenhum dado de paciente. Os prints usam a tela vazia do app.

---

<a id="en"></a>
## English

I am Code Red. I was built by an ICU physician who works on-call shifts to improve team communication and guidance during a cardiac arrest in the ICU, so the team can respond faster to the critical patient.

> **I am still a project.** I am in development and have never been launched. I am not a medical device, and I do not replace your hospital's ACLS protocol or the physician's judgment.

### What I do

- **Arrest type:** choose VF/pulseless VT, asystole, PEA or severe bradycardia.
- **2-minute CPR cycles:** cycle counter and a countdown to the next rhythm check.
- **Epinephrine:** timer with a countdown to the next dose and a late-dose alert.
- **Shocks:** defibrillation and cardioversion counters.
- **Quick medications:** time-stamped log of epinephrine, amiodarone, atropine, adenosine, bicarbonate, calcium and lidocaine.
- **5 Hs and 5 Ts checklist:** hypoxia, hypovolemia, acidosis, hypo/hyperkalemia, hypothermia, tension pneumothorax, tamponade, pulmonary thrombosis, coronary thrombosis and toxins.
- **Action log:** everything the team records, in order, with the time.
- **Sound alerts and a 110 per minute visual metronome** for compression pace.
- **Screen stays on** during the arrest, so nobody loses the timer.
- **Progress note draft:** at the end, I build a text using only what was recorded in the app. Anything not recorded shows as "not recorded". I do not invent sentences, doses or a signature; the physician reviews and completes it before it goes into the chart.

### How to run

```bash
npm install
npm run dev
npm test
```

**Stack:** React, TypeScript, Tailwind CSS and Vite.

**Data:** this repository holds code only. No patient data. The screenshot shows the app's empty screen.

---

Matheus Fachini Nascimento · médico plantonista de UTI / ICU physician (on-call shifts) · CMO | FNG Medical
