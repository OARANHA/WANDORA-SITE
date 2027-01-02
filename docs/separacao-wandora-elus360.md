# Separação Wandora × ELUS360 no site

- Status: **EM REVISÃO (PR aberto; sem merge e sem deploy)**
- Data: 2027-01-02
- Base: `main` `302e7d4eb8aa` (merge do PR #6 — porta de entrada da Ana)
- Prints: `docs/evidence/0476-separacao-wandora-elus360/*.jpg`

## Desenho entregue

- **Wandora vende a Ana (gente):** hero com o slogan aprovado **"Seu próximo parceiro de equipe"** (o antigo "não tem CPF" saiu), plano único Funcionário Digital **R$ 297/mês** e CTA "Quero contratar a Ana" para `/contratar`.
- **Porta lateral leve do ELUS360:** a seção de planos da Wandora mantém a Ana em destaque e mostra apenas um convite discreto — *"Precisa só do sistema de atendimento? Conheça o ELUS360"* — apontando para `/elus360`, com o Félix oficial (`/wandora/team/felix.webp`) ao lado.
- **Página própria do ELUS360 (`/elus360`):** Félix azul-roxo na paleta oficial (`#008ffe`, `#a532fb`, `#00e8f8`, `#d13dff`, emblema infinito), balão de fala, preço **R$ 219/mês** visível no hero, no chip do Félix e no plano, e caminho de contratação próprio pelo Payment Link de teste do ELUS360 (`CHECKOUT.elus360`), sem passar por `/contratar`.
- **Convite leve à Ana:** rodapé da página do ELUS360 traz *"Também quer alguém cuidando do atendimento por você? Conheça a Ana"* apontando para `/contratar`, com destaque discreto em verde-lima.
- **Linguagem de dono leigo:** sem jargão técnico na página do ELUS360; o verificador bloqueia termos internos (`webhook`, `metadata`, `client_reference_id`, `provisioning`, `Paperclip`, `Stripe`, `API`, `SaaS`, `omnichannel`).
- **Identidade oficial:** o Félix usa o mesmo componente `AssistantCharacter` com a arte oficial local `/wandora/team/felix.webp` (recorte da arte oficial aprovada pelo Aranha em 2027-01-02); a porta lateral e a página `/elus360` usam a mesma arte.

## Arquivos

- `src/app/elus360/page.tsx` (novo): página própria do ELUS360.
- `src/lib/wandora/config.ts`: `WANDORA.slogan` e `ELUS360_HIRE` (R$ 219/mês, `amountCents: 21900`, mensal, `checkoutUrl: CHECKOUT.elus360`).
- `src/components/wandora/{hero,pricing,nav,footer}.tsx`: slogan novo, porta lateral, navegação/rodapé próprios do ELUS360 e convite à Ana.
- `src/app/layout.tsx`: título/descrição/OpenGraph com o novo slogan.
- `src/app/globals.css`: tema azul-roxo escopado em `.elus-page`, estilos da porta lateral e do convite à Ana; remoção do antigo `.cpf-box`.
- `scripts/verify-separacao-wandora-elus360.mjs` (novo) + `.github/workflows/ci.yml` + `package.json`: verificador `verify:elus360` rodando na CI junto do `verify:ana`.

## Verificação local (fora da VPS da Wandora)

- `node scripts/verify-ana-porta-de-entrada.mjs` → **ANA_PORTA_DE_ENTRADA_GREEN**.
- `node scripts/verify-separacao-wandora-elus360.mjs` → **SEPARACAO_WANDORA_ELUS360_GREEN**.
- `npm run typecheck` → 0; `npm run lint` → 0; `DATABASE_URL=file:../evidence/e2e.db npm run build` → 0 (rotas `/` e `/elus360` estáticas).
- Navegador real local (`next start` + banco SQLite temporário): sem erro de página; `/` → clique na porta lateral → `/elus360` → clique em "Conheça a Ana" → `/contratar` (Ana verde, R$ 297/mês; Félix ausente). `/elus360` mostra Félix `happy`, balão, R$ 219/mês em 3 pontos e dois CTAs para `https://buy.stripe.com/test_9B6cN6d8TcNF8wd4Qw4Vy01`; nenhum overflow horizontal em 1440px e 390px; nenhuma imagem quebrada. Evidência: `docs/evidence/0476-separacao-wandora-elus360/verify-dom.json`.

## Prints para o Aranha

- `01-home-slogan.jpg` — home da Wandora com o slogan novo.
- `02-home-porta-elus360.jpg` — plano da Ana + porta lateral do ELUS360.
- `03-elus360-hero.jpg` — hero do ELUS360 com o Félix azul-roxo e R$ 219/mês.
- `04-elus360-o-que-faz.jpg` — o que o sistema faz.
- `05-elus360-plano-checkout.jpg` — plano e CTA próprio de contratação.
- `06-elus360-convite-ana.jpg` — convite leve para conhecer a Ana.
- `07-mobile-home.jpg` / `08-mobile-elus360.jpg` — versões mobile.

## RED / PENDENTE

- **Sem merge e sem deploy** (exigem autorização exata do Aranha; PR fica para revisão do Atlas).
- **Checkout do ELUS360:** usa o Payment Link de teste já existente em `CHECKOUT.elus360`; a página avisa quando o link é de teste. A cobrança real e o provisionamento do ELUS360 continuam dependendo da configuração de produção fora desta fatia.
- **Build Docker do CI:** não executado localmente (sem Docker nesta VPS); o job de CI valida `verify`, typecheck, lint, build e imagem.
