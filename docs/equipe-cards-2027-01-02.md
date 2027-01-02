# Equipe pronta — cards com artes oficiais de Ana, Vega, Noé, Íris, Fênix e Félix (2027-01-02)

- Status: **EM REVISÃO (PR #11 aberto; sem merge e sem deploy)**
- Data: 2027-01-02
- Base: `main` `ad9c3ff074af790745509193263e0af3f4f9f011`
- Prints: `docs/evidence/equipe-cards-20270102/*.jpg`
- Manifesto das artes recebidas: `docs/evidence/equipe-cards-20270102/artes-oficiais.json`

## Artes oficiais recebidas (2ª entrega, 2027-01-02 18:41 UTC)

Desta vez os 5 anexos chegaram íntegros (JPG 360×450), mapeados pelo Atlas:

| Arquivo | Bytes | Uso | SHA-256 (curto) |
|---|---|---|---|
| `vega.jpg` | 24.740 | Vega (prospecção ativa) | `82e3761d…` |
| `noe.jpg` | 25.592 | Noé (financeiro) | `569f0d4a…` |
| `iris.jpg` | 24.986 | Íris (inteligência) | `97ffe1b8…` |
| `fenix.jpg` | 24.277 | Fênix (resgate) | `adf5aab0…` |
| `felix.jpg` | 24.523 | Félix (porta lateral ELUS360 / página ELUS360) | `69bfb2e0…` |

Cada arte foi recortada em fundo transparente e salva localmente em
`public/wandora/team/<nome>.webp` (sem dependência externa):

| Asset | Dimensões do recorte | Bytes |
|---|---|---|
| `public/wandora/team/vega.webp` | 300×312 | 20.988 |
| `public/wandora/team/noe.webp` | 262×342 | 22.424 |
| `public/wandora/team/iris.webp` | 290×371 | 21.534 |
| `public/wandora/team/fenix.webp` | 222×374 | 19.290 |
| `public/wandora/team/felix.webp` | 297×363 | 19.286 |

A arte oficial da Ana (`public/wandora/ana_logo.png`, 764×955, PNG original com transparência) continua a mesma de `/contratar`.

## Desenho entregue (seção “Contratações disponíveis / A equipe pronta”)

1. **Padrão visual da Ana, com fundo creme combinando com o card:** o palco dos cards passou de fundo escuro para o mesmo creme do corpo do card (`var(--paper)` = `#f8f4e8`), mantendo o halo da cor própria de cada funcionário, o selo, o botão colorido e a borda/sombra dura do design system. Os mascotes aparecem recortados sobre esse fundo, como a Ana.
2. **Ana é o card principal e o primeiro da fileira**, com a arte oficial de `/contratar`, selo “Mais contratada”, preço **R$ 297/mês** visível no corpo do card e botão **Contratar a Ana →** levando a `/contratar`.
3. **Vega, Noé, Íris e Fênix** usam as artes oficiais e mantêm os textos novos por função (nada que a Ana já entrega hoje), com selo **Em breve**, `<button disabled>` “Em breve” sem link e “Lançamento em breve”:

| Card | Papel (linguagem de dono) | Textos da função | Cor própria |
|---|---|---|---|
| Ana | Atendimento 24/7 | Responde toda mensagem na hora; fala com a voz da sua marca; transfere pro humano certo | verde-lima `#d9ff08` |
| Vega | Prospecção ativa | Vai atrás de cliente novo; vai abrir conversa com quem ainda não te conhece; vai insistir no follow-up até marcar reunião | rosa `#ff5cae` |
| Noé | Financeiro | Vai cuidar de contas a pagar e receber; vai acompanhar o fluxo de caixa; vai cobrar com régua, sem constranger o cliente | azul `#35a2ff` |
| Íris | Inteligência do negócio | Vai montar o relatório do seu negócio; vai mostrar onde você vende e onde perde; vai apontar o próximo passo com base no dado | roxo `#a77bff` |
| Fênix | Resgate de clientes | Vai recuperar cliente que sumiu; vai reativar conversa que esfriou; vai tentar de novo do jeito certo, sem parecer robô | laranja `#ff7a2f` |

4. **Card “Sob medida” removido** (`team.tsx` sem o artigo, sem `bento-abstract.webp` e sem o estilo `.emp-card.custom` no CSS).
5. **ELUS360 só na porta lateral da Wandora, sem anunciar CRM incluso no plano:** a porta lateral da seção de planos agora exibe o **Félix oficial** (`/wandora/team/felix.webp`) ao lado de “Precisa só do sistema de atendimento? Conheça o ELUS360 →”. O rodapé da Wandora não nomeia nem linka o ELUS360; `CRM` não aparece em `#planos`. A página própria `/elus360` também passou a usar o Félix oficial (mesmo componente `AssistantCharacter`).

## Arquivos

- `public/wandora/team/{vega,noe,iris,fenix,felix}.webp`: artes oficiais recortadas em fundo transparente.
- `src/components/wandora/AssistantCharacter.tsx`: todas as variantes renderizam as artes oficiais locais (`ASSISTANT_CHARACTER_ART`), com `alt`/título acessível, `data-testid="assistant-character-<variante>"` e `data-expression` preservado; sem SVG placeholder e sem imagem externa.
- `src/components/wandora/team.tsx`: dados dos 5 cards com os papéis e textos novos, preço da Ana via `ANA_HIRE.priceLabel`, botão `/contratar`, botões “Em breve” desabilitados; sem “Sob medida”.
- `src/components/wandora/pricing.tsx`: porta lateral com `AssistantCharacter variant="felix"` (arte oficial) e texto enxuto; sem CRM no plano.
- `src/app/globals.css`: `.emp-stage` com fundo creme (`var(--paper)`) + halo por card; `.price-side-door` em duas colunas com `.price-side-mascot`; estilos de `.emp-price`, `.emp-cta-soon`, `.emp-soon-note`; remoção de `.emp-card.custom`.
- `scripts/verify-team-cards.mjs`: verificador dos cards (ordem, Ana/arte oficial/preço/`/contratar`, artes oficiais locais de Vega/Noé/Íris/Fênix/Félix, ausência de SVG placeholder, palco creme `var(--paper)`, porta lateral com Félix, remoção do Sob medida, jargão, CI).
- `scripts/verify-ana-porta-de-entrada.mjs` e `scripts/verify-separacao-wandora-elus360.mjs`: atualizados para exigir as artes oficiais locais (Ana, Félix e demais) e o Félix na porta lateral.
- `docs/evidence/equipe-cards-20270102/`: prints refeitos e DOM verificado (`verify-dom.json`, `dom-side-door.json`, `dom-elus360.json`, `artes-oficiais.json`, `site-build-local.log`).

## Verificação local (VPS do OpenBot; nenhum build na VPS da Wandora)

- `node scripts/verify-team-cards.mjs` → **TEAM_CARDS_GREEN**
- `node scripts/verify-ana-porta-de-entrada.mjs` → **ANA_PORTA_DE_ENTRADA_GREEN**
- `node scripts/verify-separacao-wandora-elus360.mjs` → **SEPARACAO_WANDORA_ELUS360_GREEN**
- `node scripts/verify-cursor.mjs` → **WANDORA_CURSOR_GREEN**
- `npm run typecheck` → 0; `npm run lint` → 0; `DATABASE_URL=file:../evidence/site.db npm run build` → 0.
- Navegador real local (build standalone em `127.0.0.1:3123`, desktop 1440×900 e mobile 390×844): 5 cards na ordem Ana, Vega, Noé, Íris, Fênix; todos os mascotes carregam como `<img>` (webp oficiais; `naturalWidth` > 0); palco creme; sem “Sob medida”; sem overflow horizontal; botões “Em breve” desabilitados e clique forçado não navega; clique real no botão da Ana abriu `/contratar` com a Ana e R$ 297/mês. Porta lateral com Félix carregado (297×363); `ELUS360` aparece 1 vez na home (porta lateral), 0 vezes no rodapé; `CRM` não aparece em `#planos`. `/elus360` mostra o Félix oficial (297×363). Sem erros de rede; único 404 de console: `favicon.ico` pré-existente (`public/` sem favicon), fora do escopo.

## Prints (versionados em `docs/evidence/equipe-cards-20270102/`)

- `01-equipe-desktop-ana.jpg` — seção no desktop com a Ana em primeiro.
- `02-equipe-desktop-resto.jpg` — carrossel no fim (Noé, Íris, Fênix).
- `03-equipe-montagem-5-cards.jpg` — os 5 cards reais lado a lado.
- `04-equipe-mobile.jpg` — mobile 390×844.
- `05-ana-leva-para-contratar.jpg` — `/contratar` após o clique.
- `06-card-ana.jpg`, `07-card-vega.jpg`, `08-card-noe.jpg`, `09-card-iris.jpg`, `10-card-fenix.jpg` — cards individuais com as artes oficiais.
- `11-porta-lateral-elus360.jpg` — seção de planos com a porta lateral e o Félix.
- `12-porta-lateral-detalhe.jpg` — detalhe da porta lateral com o Félix oficial.
- `13-elus360-felix-oficial.jpg` — hero do `/elus360` com o Félix oficial.

## Pendências

- **Sem merge e sem deploy** (exigem autorização exata do Aranha).
- **Lista de espera:** PENDENTE; nenhum backend novo criado (`ProductInterest`/`/api/wandora/product-interest` continua restrito ao Vigia). Os cards “Em breve” não coletam e-mail nem prometem aviso.
