# Porta de entrada conduzida pela Ana — v1

- Status: **EM REVISÃO (PR aberto; sem merge e sem deploy)**
- Data: 2027-01-02
- Base: `main` `22c1124c7c` (`feat(site): ligar checkout aos Payment Links Stripe de teste (#5)`)
- Backend empilhado: `OARANHA/wandora` PR #491 (ADR 0474), sobre o PR #490
- Prints da jornada: `docs/evidence/0475-ana-porta-de-entrada/*.jpg`

## Cenário atendido

A pessoa entra no site, clica **Quero contratar a Ana** (nav, hero e plano Funcionário Digital) e responde a três perguntas, uma por vez, com a Ana verde conduzindo: nome, nome da empresa e e-mail. A Ana tem balão de fala e expressões do visor (pensando e feliz), usando a mesma planta do Félix (ADR 0472 rev. 2) e a paleta verde-lima oficial da Wandora, sem robô novo.

Ao concluir, o servidor do site chama o intake interno do Platform Admin (PR #491), que cria a empresa no Paperclip pelo caminho oficial e reusa a ação auditada de link de pagamento do PR #490 com o preço de teste de **R$ 297,00/mês** (`WANDORA_STRIPE_FUNCIONARIO_PRICE_ID`) e `?client_reference_id=<companyId>`. O site valida o retorno (empresa UUID, domínio de link de pagamento, `amountCents=29700`, BRL, ciclo mensal, `testMode=true` e `client_reference_id` igual ao da empresa) antes de mostrar o botão final. O preço **R$ 297/mês** fica visível desde a entrada e antes do cartão. Stripe continua em modo teste, sem cobrança real.

Ao lado, o caminho menor **Quero falar com gente antes** abre um formulário compacto com consentimento e grava um contato humano no banco do site.

## O que mudou

- `src/app/contratar/page.tsx` (novo): jornada em três perguntas, balão, expressões, chip de preço, estado de carregamento/erro/sucesso, link final de pagamento e caminho humano.
- `src/components/wandora/AssistantCharacter.tsx` (novo): Ana usa a arte oficial local `public/wandora/ana_logo.png` (fornecida pelo Aranha em 2027-01-02); Félix mantém a planta única em SVG (ADR 0472 rev. 2), com expressões `idle`, `thinking` e `happy`; sem imagem externa.
- `src/app/api/wandora/contratar/route.ts` (novo): validação/honeypot/rate-limit, leitura do token por arquivo (ou env só do servidor), chamada ao intake com `Idempotency-Key`, validação de preço/modo teste e registro em `HireRequest`.
- `src/app/api/wandora/falar-com-gente/route.ts` (novo): contato humano com consentimento, rate-limit e registro em `HumanContact`.
- `src/lib/wandora/intake.ts` (novo): configuração validada do intake (URL interna exata, HTTPS ou host privado, token 24+ caracteres) e limite de tentativas.
- `prisma/schema.prisma`: modelos `HireRequest` e `HumanContact` (aditivos).
- `src/components/wandora/{nav,hero,pricing,footer}.tsx`, `src/lib/wandora/config.ts`, `src/app/globals.css`: CTA "Quero contratar a Ana" em `/contratar`, plano Funcionário Digital sem o Payment Link estático antigo, estilos responsivos e preço configurado em `ANA_HIRE`.
- `scripts/verify-ana-porta-de-entrada.mjs` (novo) + `.github/workflows/ci.yml`: verificador no CI para identidade, preço, três perguntas, expressões, ausência de jargão na tela, guardas do intake e CTA.
- `.env.example`, `compose.intake.yaml`, README e evidências versionadas.

## Verificação local (Node 22.23.2, fora da VPS da Wandora)

- `node scripts/verify-ana-porta-de-entrada.mjs` → **ANA_PORTA_DE_ENTRADA_GREEN**.
- `npm run typecheck` → exit 0; `npm run lint` → exit 0; `npm run build` → exit 0 (rota `/contratar` estática e rotas de API dinâmicas; sem aviso de tracing).
- E2E local: `next start` + Platform Admin local do PR #491 + Paperclip/Stripe simulados. Jornada completa sem erros de console; chamadas registradas: `POST /api/companies` uma vez (`{name:"Padaria Aurora"}`), `POST /v1/payment_links` uma vez com `line_items[0][price]=price_funcionario297`, `metadata[product]=elus360`, `paperclip_company_id` no link e na assinatura; URL final `https://buy.stripe.com/test_ana_e2e_link?client_reference_id=11111111-1111-4111-8111-111111111111`; auditoria `company.hire.elus360` + `company.payment-link.elus360` com ator `wandora-site-intake`, sem PII; replay pelo mesmo `requestKey` não criou nova empresa nem novo link; `HireRequest` e `HumanContact` persistidos. Evidência: `docs/evidence/0475-ana-porta-de-entrada/evidence.json` e prints `01` a `08`.

## RED / PENDENTE

- **Sem merge e sem deploy** (exigem autorização exata do Aranha).
- **Stripe teste real / Paperclip real:** PENDENTE de deploy e configuração do preço de teste de R$ 297/mês e do token de intake; o E2E desta rodada usa mocks locais.
- **Rede privada site ↔ Platform Admin:** PENDENTE; o overlay `compose.intake.yaml` usa a rede `wandora-hire`, criada no deploy autorizado, e o mesmo arquivo de token 0600 do lado do Platform Admin (`infra/stacks/platform-admin/compose.intake.yaml` no PR #491).
- **Docker build do CI:** `docker build --no-cache` não foi executado localmente (sem Docker nesta VPS); o CI do PR é a verificação do job.
