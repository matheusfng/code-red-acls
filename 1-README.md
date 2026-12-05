# Code Red (ACLS Timer Pro)

Sou o Code Red. Fui criado por um médico plantonista de UTI para melhorar a comunicação e a orientação da equipe durante uma parada cardiorrespiratória na UTI, para que a equipe responda mais rápido ao paciente crítico.

> **Ainda sou um projeto.** Estou em desenvolvimento e nunca fui lançado. Não sou um dispositivo médico e não substituo o protocolo de ACLS do seu serviço nem o julgamento do médico.

<p align="center"><img src="docs/tela-inicial.png" alt="Tela inicial do Code Red no celular" width="300"></p>

## O que eu faço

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

## Como rodar

```bash
npm install
npm run dev
npm test
```

**Tecnologia:** React, TypeScript, Tailwind CSS e Vite.

**Dados:** este repositório tem só código. Nenhum dado de paciente. Os prints usam a tela vazia do app.

---
Matheus Fachini Nascimento, médico plantonista de UTI · CMO | FNG Medical
