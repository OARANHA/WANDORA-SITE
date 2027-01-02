# Ana — arte oficial `ana_logo.png` (2027-01-02)

A pedido do Aranha, a Ana no site passou a usar a arte oficial fornecida (`ana_logo.png`, 764×955, PNG com transparência) em vez da variante SVG desenhada no código.

## O que mudou

- Asset local: `public/wandora/ana_logo.png` (sem dependência externa).
- `src/components/wandora/AssistantCharacter.tsx`: a variante `ana` renderiza `<img src="/wandora/ana_logo.png">` com `alt`/título acessível, `data-testid="assistant-character-ana"` e `data-expression` preservado.
- Atualização 2027-01-02 (artes oficiais da família): Félix, Vega, Noé, Íris e Fênix também passaram a usar artes oficiais locais (`public/wandora/team/*.webp`), sem SVG placeholder; ver `docs/equipe-cards-2027-01-02.md`.
- `scripts/verify-ana-porta-de-entrada.mjs`: identidade exige os assets oficiais locais (Ana, Félix e demais) e ausência de imagem externa.
- `docs/ana-porta-de-entrada-v1.md`: nota da arte oficial atualizada.

## Onde a Ana aparece

- `/contratar` — palco esquerdo da jornada (desktop e mobile), em todos os estados (intro, pergunta, carregamento, sucesso, erro) e no caminho “Quero falar com gente antes”.

## Evidências

- `docs/evidence/ana-logo-oficial-20270102/01-contratar-desktop.jpg`
- `docs/evidence/ana-logo-oficial-20270102/02-contratar-mobile.jpg`
- `docs/evidence/ana-logo-oficial-20270102/03-contratar-pergunta.jpg`
- Checagem local (`work`): `IMG` carregada (`naturalWidth=764`, `naturalHeight=955`, `complete=true`), sem erros de rede/console, desktop 260×325 e mobile 171×214.

## Verificação local

- `node scripts/verify-ana-porta-de-entrada.mjs` → ANA_PORTA_DE_ENTRADA_GREEN
- `npm run typecheck` → 0; `npm run lint` → 0; `npm run build` → 0
