# Modelo de ameaças do Code Red — Gauntlet

## Superfície de ataque

- PWA pública e estática na Vercel, compilada com React e Vite. O navegador executa o temporizador, a linha do tempo e a geração de relatórios. O app não tem backend, API própria, login, cookies de sessão ou banco de dados.
- A superfície web inclui o HTML, o bundle JavaScript e CSS, o manifesto, os demais arquivos públicos, `public/sw.js`, a configuração da hospedagem e as integrações externas. A integridade e a disponibilidade do temporizador, dos alertas e do conteúdo exibido são prioridades da auditoria.

## Dados e armazenamento local

- Não há dados de pacientes nem dados pessoais de usuários armazenados pelo app na Vercel. O conteúdo estático inclui dados públicos de autoria e contato. Por padrão, os registros do atendimento ficam na memória da página, sem identificadores de paciente. Horários e eventos clínicos podem ser sensíveis se associados a uma pessoa.
- O fluxo web atual não usa armazenamento persistente para esses registros. `src/services/storage.ts` e `src/store/useAppStore.ts` implementam preferências, atendimento atual e histórico via Capacitor Preferences ou `localStorage` (`acls_settings`, `acls_current_session`, `acls_sessions`), mas a interface web atual não os aciona. O service worker de produção guarda o shell estático em caches `code-red-shell-*` e consulta caches anteriores de assets; não persiste registros clínicos.
- O nome do líder da equipe pode ser digitado e fica em memória. O feedback aceita nome, e-mail e texto livre; os campos de contato são usados apenas no e-mail. A issue pública recebe tipo e mensagem, que ainda pode conter dados pessoais digitados pelo usuário. O relatório em texto não inclui nome de paciente e pode ser baixado, copiado ou compartilhado por ação do usuário.

## Verificações obrigatórias para os críticos

1. **XSS em conteúdo renderizado.** Rastrear entradas e seus destinos no DOM, com atenção ao nome do líder, aos campos de feedback e às prévias de relatório. Confirmar que texto variável é renderizado como texto e que URLs externas são fixas, com parâmetros codificados. Verificar a alcançabilidade de `dangerouslySetInnerHTML` em `src/components/ui/chart.tsx`, que gera CSS e está fora do fluxo web atual.
2. **Integridade do service worker e envenenamento de cache.** O build publica `public/sw.js` como `/sw.js`. O código de produção o registra em `src/main.tsx`, com `updateViaCache: none`. Comparar o script servido com o arquivo da versão auditada e verificar o escopo e o ciclo de atualização de qualquer worker ativo, inclusive em instalações anteriores. O script restringe requisições GET à mesma origem, instala o manifesto de assets antes de ativar e mantém caches antigos para sessões abertas. Testar migração, disponibilidade offline e crescimento do cache. Avaliar a persistência de respostas indevidas, a adequação do fallback e a remoção de caches obsoletos.
3. **Segredos no bundle.** Inspecionar os arquivos publicados, inclusive HTML, JavaScript, CSS, service worker e mapas de código-fonte, se disponíveis. Verificar se tokens, chaves privadas, credenciais ou valores sensíveis de variáveis de build foram incorporados. Todo arquivo entregue ao navegador é público.
4. **Cabeçalhos de segurança da hospedagem.** Conferir as respostas do deploy para HTML, recursos estáticos e `/sw.js`. Verificar HTTPS, HSTS, CSP (incluindo `frame-ancestors`), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` e `Cache-Control`, com atenção à atualização do worker. O repositório contém `vercel.json` com CSP, nosniff, Referrer-Policy e Permissions-Policy. A política efetiva depende do deploy.
5. **Privacidade.** Revisar as requisições para a Vercel e o Google Fonts, os metadados e logs de acesso e os fluxos de exportação e compartilhamento. Confirmar que dados de atendimento não saem automaticamente do navegador. Avaliar a exposição em URLs, histórico, arquivos baixados, área de transferência e issues públicas do GitHub, usando dados sintéticos na auditoria.

Cada crítico deve registrar a versão auditada, a evidência, o impacto e a correção proposta para cada achado. Quando a verificação depender do deploy, registrar o que foi observado nele e o que ficou pendente.

## Fora de escopo

- **IDOR/BOLA** — não há API nem objetos remotos privados cujo acesso dependa de identificadores.
- **RLS** — não há banco de dados nem políticas de acesso por linha.
- **Multi-tenant** — não há contas nem recursos que precisem ser isolados por organização.
- **CSRF de sessão** — não há sessão autenticada nem operações de escrita em servidor próprio que usem credenciais enviadas automaticamente pelo navegador.
- **SQL injection** — não há consultas SQL nem conexão a banco de dados.
