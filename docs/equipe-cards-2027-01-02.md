# Equipe pronta — cards da Ana e dos próximos funcionários (2027-01-02)

- Status: **EM REVISÃO (PR aberto; sem merge e sem deploy)**
- Data: 2027-01-02
- Base: `main` `ad9c3ff074af790745509193263e0af3f4f9f011`
- Prints: `docs/evidence/equipe-cards-20270102/*.jpg`

## Desenho entregue (seção “Contratações disponíveis / A equipe pronta”)

1. **Ana é o card principal e o primeiro da fileira**, usando a mesma arte oficial de `/contratar` (`public/wandora/ana_logo.png`, 764×955), selo “Mais contratada”, preço **R$ 297/mês** visível no corpo do card e botão **Contratar a Ana →** levando a `/contratar`.
2. **Vega, Noé, Íris e Fênix** entraram no mesmo layout e na mesma família visual: mesma planta de mascote do ADR 0472 rev. 2 (o SVG único do `AssistantCharacter`, agora com as variantes `vega`, `noe`, `iris` e `fenix`, todas com emblema **W** da Wandora), cada um com sua cor própria no halo do palco, no selo e no botão:

| Card | Papel (linguagem de dono) | Cor própria |
|---|---|---|
| Ana | Atendimento 24/7 | verde-lima `#d9ff08` (paleta oficial) |
| Vega | Vendas | rosa `#ff5cae` |
| Noé | Rotina e operação | azul `#35a2ff` |
| Íris | Painel e dados | roxo `#a77bff` |
| Fênix | Resgate de conversas | laranja `#ff7a2f` |

   Os quatro cards **Em breve** não prometem contratação: o botão virou um `<button disabled>` **Em breve** (sem link, sem `href`), com o texto **Lançamento em breve**; as habilidades estão no futuro (“Vai qualificar…”, “Vai mover…”) e o selo do palco também diz “Em breve”.
3. **Card “Sob medida” removido** (`team.tsx` sem o artigo, sem `bento-abstract.webp` e sem o estilo `.emp-card.custom` no CSS).
4. **Coerência do nome oficial:** `WANDORA.assistantName` passou de “Aurora” para “Ana” (o formulário de diagnóstico e o plano passam a falar da Ana) e o exemplo de painel em `thesis.tsx` trocou “Aurora” por “Ana”. O restante do site não foi alterado.

## Lista de espera — PENDENTE (sem backend novo)

Não existe hoje um mecanismo de lista de espera para a equipe. O modelo `ProductInterest` e a rota `POST /api/wandora/product-interest` existem, mas são fechados ao **Vigia** (`product: z.literal("vigia")`, origens `vigia.wandora.com.br` / `app-vigia.wandora.com.br`) e não foram criados nem alterados. Portanto os cards “Em breve” não coletam e-mail nem prometem aviso: apenas informam o lançamento futuro. Uma lista de espera real exigiria backend novo (rota/modelo/consentimento e deploy) e autorização própria.

## Arquivos

- `src/components/wandora/team.tsx`: dados dos 5 cards, palco com cor própria, preço da Ana via `ANA_HIRE.priceLabel`, botão `/contratar`, botões `Em breve` desabilitados; remoção do card “Sob medida”.
- `src/components/wandora/AssistantCharacter.tsx`: variantes `vega`, `noe`, `iris`, `fenix` na mesma planta SVG e com as paletas próprias; `ana` continua usando a arte oficial; `felix` intacto.
- `src/app/globals.css`: `.emp-stage` (palco escuro no estilo de `/contratar`, halo na cor do mascote), `.emp-price`, `.emp-cta-soon`, `.emp-soon-note`, selo colorido dos “Em breve”; remoção de `.emp-card.custom`.
- `src/lib/wandora/config.ts`: `assistantName: "Ana"`.
- `src/components/wandora/thesis.tsx`: “Aurora” → “Ana” no exemplo de painel.
- `scripts/verify-team-cards.mjs` (novo): verificador dos cards (ordem, Ana/arte oficial/preço/`/contratar`, 4 mascotes Em breve, remoção do Sob medida, jargão, estilos e CI).
- `package.json` (`verify:equipe`) e `.github/workflows/ci.yml` (passo **Verify team cards**).
- `docs/evidence/equipe-cards-20270102/`: prints e `verify-dom.json`.

## Verificação local (VPS do OpenBot; nenhum build na VPS da Wandora)

- `node scripts/verify-team-cards.mjs` → **TEAM_CARDS_GREEN**
- `node scripts/verify-ana-porta-de-entrada.mjs` → **ANA_PORTA_DE_ENTRADA_GREEN**
- `node scripts/verify-cursor.mjs` → **WANDORA_CURSOR_GREEN**
- `node scripts/verify-separacao-wandora-elus360.mjs` → **SEPARACAO_WANDORA_ELUS360_GREEN**
- `npm run typecheck` → 0; `npm run lint` → 0; `DATABASE_URL=file:../evidence/build.db npm run build` → 0 (rotas `/`, `/contratar`, `/elus360` geradas).
- Navegador real local (`next start` + SQLite temporário), desktop 1440×900 e mobile 390×844: 5 cards na ordem Ana, Vega, Noé, Íris, Fênix; sem “Sob medida”; sem overflow horizontal; imagem da Ana carregada (`naturalWidth=764`, `naturalHeight=955`, `complete=true`); SVG presente nos 4 mascotes; botões “Em breve” desabilitados e o clique forçado não muda a URL; clique real no botão da Ana levou a `/contratar` com a Ana e R$ 297/mês; sem erros de página ou de rede.
- Observação: o único erro de console é o `favicon.ico` 404, já existente antes desta fatia (`public/` não tem favicon) e fora do escopo.

## Prints para o Aranha

- `01-equipe-desktop-ana.jpg` — seção no desktop com a Ana em primeiro.
- `02-equipe-desktop-resto.jpg` — carrossel no fim (Noé, Íris e Fênix).
- `03-equipe-montagem-5-cards.jpg` — os 5 cards reais lado a lado (montagem dos prints).
- `04-equipe-mobile.jpg` — mobile 390×844.
- `05-ana-leva-para-contratar.jpg` — página `/contratar` após o clique no card da Ana.
- `06-card-ana.jpg`, `07-card-vega.jpg` — cards individuais.

## RED / PENDENTE

- **Sem merge e sem deploy** (exigem autorização exata do Aranha).
- **Lista de espera:** PENDENTE; não há mecanismo para a equipe e nenhum backend novo foi criado (ver acima).
- **CI do head exato:** aguardando o run do PR.
