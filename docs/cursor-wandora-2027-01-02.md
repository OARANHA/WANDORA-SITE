# Cursor próprio da Wandora — diagnóstico e correção (2027-01-02)

## Causa raiz do ponteiro sumindo em `/contratar`

1. `src/app/globals.css` escondia o cursor nativo em **todo o site** com `cursor: none` para `body, a, button, input, textarea, select, label, summary` dentro de `@media (pointer: fine)`.
2. O componente `<Cursor />` antigo (`.cursor-dot`) só era montado em `src/app/page.tsx` (home). A rota `/contratar` não renderizava nenhum cursor próprio.
3. Resultado em `/contratar`: cursor nativo oculto por CSS + nenhum cursor customizado no DOM → ponteiro invisível. Exceção pontual: `.hire-human-toggle` tinha `cursor: pointer` próprio e aparecia com o cursor nativo, evidenciando a inconsistência.
4. O cursor antigo também dependia de `mix-blend-mode: difference` (pode sumir sobre fundos parecidos) e de lerp com atraso.

Confirmado na produção em 2027-01-02: em `/contratar`, `body` com `cursor: none`, `document.querySelector('.cursor-dot')` ausente e nenhum custom cursor em tela.

## Correção

- `<Cursor />` passou para `src/app/layout.tsx`, valendo para todas as rotas (inclusive `/contratar`); removido de `page.tsx` para não duplicar.
- Novo cursor em `src/components/wandora/cursor.tsx`:
  - seta ácido `#d2e823` com contorno de tinta `#09090b` e halo de papel `#f8f4e8` — legível em fundo claro, escuro e ácido, sem `mix-blend-mode`;
  - acompanha o ponteiro direto (sem atraso), `z-index: 2147483647`, `pointer-events: none`;
  - muda em elementos clicáveis (selo circular ácido com “W”) e em campos de texto (caret “I”);
  - feedback de clique (`is-down`);
  - nunca some durante a navegação; fica visível na última posição;
  - desligado em telas touch/coarse;
  - respeita `prefers-reduced-motion`.
- O cursor nativo **só** é escondido quando o JS monta e ativa o cursor próprio (`html.wandora-cursor-active`). Sem JS, o cursor nativo continua visível.
- Verificação automática `scripts/verify-cursor.mjs` adicionada ao CI (`Verify Wandora cursor`).

## Evidências (2027-01-02)

- `docs/evidence/cursor-wandora-20270102/03-antes-depois-contratar.jpg` — antes (produção) e depois (build local) com o mouse no mesmo ponto do botão “Vamos começar”.
- `01-antes-contratar.jpg`, `02-depois-contratar.jpg`, `04-depois-seta.jpg`, `05-depois-campo-texto.jpg`, `06-depois-home-cta.jpg`.
- Dados: `work/round-cursor-wandora-20270102/evidence/before-after.json`:
  - antes: `hasCustomCursor=false`, `nativeCursorAtPoint="none"`, `bodyCursor="none"`;
  - depois: `htmlActive=true`, `cursorOpacity=1`, `zIndex=2147483647`, `is-interactive`; em campo de texto `is-text`; na home `is-interactive`;
  - sem JS: `htmlActive=false`, `bodyCursor="auto"`, link `pointer`;
  - touch: cursor customizado `display: none`, `htmlActive=false`.
- Build local: `verify:ana` GREEN, `verify:cursor` GREEN, `tsc --noEmit` 0, `eslint .` 0, `next build` 0.

## Comandos

```bash
node scripts/verify-cursor.mjs
node scripts/verify-ana-porta-de-entrada.mjs
npm run typecheck && npm run lint
```
