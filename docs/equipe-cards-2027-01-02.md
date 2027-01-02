# Equipe pronta — cards da Ana e dos próximos funcionários (2027-01-02)

- Status: **EM REVISÃO (PR aberto; sem merge e sem deploy)**
- Data: 2027-01-02
- Base: `main` `ad9c3ff074af790745509193263e0af3f4f9f011`
- Prints: `docs/evidence/equipe-cards-20270102/*.jpg`

## Desenho entregue (seção “Contratações disponíveis / A equipe pronta”)

1. **Ana é o card principal e o primeiro da fileira**, usando a mesma arte oficial de `/contratar` (`public/wandora/ana_logo.png`, 764×955), selo “Mais contratada”, preço **R$ 297/mês** visível no corpo do card e botão **Contratar a Ana →** levando a `/contratar`.
2. **Vega, Noé, Íris e Fênix** entraram no mesmo layout, com papéis e textos novos por função (nada que a Ana já entrega hoje) e botões **Em breve** desabilitados, sem prometer contratação:

| Card | Papel (linguagem de dono) | Textos da função | Cor própria |
|---|---|---|---|
| Ana | Atendimento 24/7 | Responde toda mensagem na hora; fala com a voz da sua marca; transfere pro humano certo | verde-lima `#d9ff08` |
| Vega | Prospecção ativa | Vai atrás de cliente novo; vai abrir conversa com quem ainda não te conhece; vai insistir no follow-up até marcar reunião | rosa `#ff5cae` |
| Noé | Financeiro | Vai cuidar de contas a pagar e receber; vai acompanhar o fluxo de caixa; vai cobrar com régua, sem constranger o cliente | azul `#35a2ff` |
| Íris | Inteligência do negócio | Vai montar o relatório do seu negócio; vai mostrar onde você vende e onde perde; vai apontar o próximo passo com base no dado | roxo `#a77bff` |
| Fênix | Resgate de clientes | Vai recuperar cliente que sumiu; vai reativar conversa que esfriou; vai tentar de novo do jeito certo, sem parecer robô | laranja `#ff7a2f` |

3. **Card “Sob medida” removido** (`team.tsx` sem o artigo, sem `bento-abstract.webp` e sem o estilo `.emp-card.custom` no CSS).
4. **Wandora sem anunciar CRM incluso nem nomear o ELUS360 fora da porta lateral**: removidas as menções a CRM incluso no plano e o link “Conheça o ELUS360” do rodapé da Wandora. A única menção ao ELUS360 na home é a porta lateral leve da seção de planos: “Precisa só do sistema de atendimento? Conheça o ELUS360”.

## Arte oficial — PENDENTE (bloqueio externo)

A mensagem do Atlas (2027-01-02 07:57) dizia trazer 5 webp anexados (Vega, Noé, Íris, Fênix, Félix), mas **chegou sem anexos** (`attachments: []`, nada em `Shared/Transfers` nem no workspace). Portanto:

- **PENDENTE:** salvar as artes oficiais `vega`, `noe`, `iris`, `fenix` no repo do site e substituir os placeholders SVG da mesma planta do mascote (ADR 0472 rev. 2) usados hoje nos 4 cards.
- **PENDENTE:** arte oficial do Félix na porta lateral da Wandora (hoje a porta lateral existe só com texto).
- A arte oficial da Ana (`ana_logo.png`) já está no repo e em uso.

## Lista de espera — PENDENTE (sem backend novo)

Não existe hoje um mecanismo de lista de espera para a equipe. O modelo `ProductInterest` e a rota `POST /api/wandora/product-interest` existem, mas são fechados ao **Vigia** (`product: z.literal("vigia")`) e não foram criados nem alterados. Os cards “Em breve” não coletam e-mail nem prometem aviso.

## Arquivos

- `src/components/wandora/team.tsx`: dados dos 5 cards com os novos papéis e textos, palco com cor própria, preço da Ana via `ANA_HIRE.priceLabel`, botão `/contratar`, botões `Em breve` desabilitados; sem “Sob medida”.
- `src/components/wandora/pricing.tsx`: removida a menção a CRM incluso; mantida a porta lateral leve para `/elus360`.
- `src/components/wandora/footer.tsx`: removido o link “Conheça o ELUS360” do rodapé da Wandora.
- `src/components/wandora/AssistantCharacter.tsx`: variantes `vega`, `noe`, `iris`, `fenix` na mesma planta SVG (placeholders até chegarem as artes oficiais); `ana` usa a arte oficial; `felix` intacto.
- `src/app/globals.css`: `.emp-stage`, `.emp-price`, `.emp-cta-soon`, `.emp-soon-note`; remoção de `.emp-card.custom`.
- `scripts/verify-team-cards.mjs`: verificador dos cards (ordem, Ana/arte oficial/preço/`/contratar`, novos papéis/textos, 4 mascotes Em breve, remoção do Sob medida, jargão, estilos e CI).
- `scripts/verify-separacao-wandora-elus360.mjs`: passa a exigir ausência de CRM no plano e ausência de ELUS360 no rodapé da Wandora.
- `docs/evidence/equipe-cards-20270102/`: prints atualizados e `verify-dom.json`.

## Verificação local (VPS do OpenBot; nenhum build na VPS da Wandora)

- `node scripts/verify-team-cards.mjs` → **TEAM_CARDS_GREEN**
- `node scripts/verify-separacao-wandora-elus360.mjs` → **SEPARACAO_WANDORA_ELUS360_GREEN**
- `node scripts/verify-ana-porta-de-entrada.mjs` → **ANA_PORTA_DE_ENTRADA_GREEN**
- `node scripts/verify-cursor.mjs` → **WANDORA_CURSOR_GREEN**
- `npm run typecheck` → 0; `npm run lint` → 0; `DATABASE_URL=file:../evidence/site.db npm run build` → 0.
- Navegador real local (`next start`, desktop 1440×900 e mobile 390×844): 5 cards na ordem Ana, Vega, Noé, Íris, Fênix; papéis novos; sem “Sob medida”; sem overflow horizontal; botões “Em breve” desabilitados e clique forçado não navega; clique real no botão da Ana levou a `/contratar` com a Ana e R$ 297/mês. `ELUS360` aparece 1 vez na home (porta lateral) e 0 vezes no rodapé; `CRM` não aparece na seção de planos.
- Observação: o único erro de console é o `favicon.ico` 404, já existente antes desta fatia (`public/` não tem favicon) e fora do escopo.

## Prints para o Aranha

- `01-equipe-desktop-ana.jpg` — seção no desktop com a Ana em primeiro.
- `02-equipe-desktop-resto.jpg` — carrossel no fim (Noé, Íris e Fênix).
- `03-equipe-montagem-5-cards.jpg` — os 5 cards reais lado a lado.
- `04-equipe-mobile.jpg` — mobile 390×844.
- `05-ana-leva-para-contratar.jpg` — página `/contratar` após o clique no card da Ana.
- `06-card-ana.jpg`, `07-card-vega.jpg` — cards individuais.
- `08-porta-lateral-elus360.jpg` — seção de planos com a porta lateral (sem a arte do Félix ainda).

## RED / PENDENTE

- **Artes oficiais (Vega, Noé, Íris, Fênix) e arte do Félix na porta lateral:** PENDENTE — anexos não chegaram nesta entrega; reenviar os webp (ou caminho no Shared) para substituir os placeholders.
- **Sem merge e sem deploy** (exigem autorização exata do Aranha).
- **Lista de espera:** PENDENTE; nenhum backend novo criado.
