#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), "utf8");
const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

const cursor = read("src/components/wandora/cursor.tsx");
const layout = read("src/app/layout.tsx");
const page = read("src/app/page.tsx");
const css = read("src/app/globals.css");
const ci = read(".github/workflows/ci.yml");
const packageJson = JSON.parse(read("package.json"));

// 1) Cursor montado no layout raiz: vale para todas as rotas, inclusive /contratar.
check(layout.includes('import { Cursor } from "@/components/wandora/cursor"'), "layout raiz deve importar o Cursor");
check(layout.includes("<Cursor />"), "layout raiz deve renderizar o Cursor");
check(!page.includes("<Cursor"), "home não deve montar um segundo Cursor");
const appFiles = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full);
    else appFiles.push(full.replace(root + "/", ""));
  }
};
walk(resolve(root, "src/app"));
const layouts = appFiles.filter((f) => /(^|\/)layout\.(t|j)sx?$/.test(f));
check(layouts.length === 1 && layouts[0] === "src/app/layout.tsx", "deve existir um único layout raiz em src/app/layout.tsx");

// 2) Cursor próprio da Wandora: marca, estados e guarda de ponteiro fino.
check(cursor.includes("data-wandora-cursor"), "cursor deve ter data-wandora-cursor");
check(cursor.includes('matchMedia("(pointer: fine)")'), "cursor deve exigir ponteiro fino");
check(cursor.includes("INTERACTIVE_SELECTOR") && cursor.includes("is-interactive"), "cursor deve mudar em elementos clicáveis");
check(cursor.includes("TEXT_SELECTOR") && cursor.includes("is-text"), "cursor deve ter estado de campo de texto");
check(cursor.includes('"pointermove"') && cursor.includes('"pointerover"'), "cursor deve acompanhar o ponteiro");
check(cursor.includes("#d2e823") && cursor.includes("#09090b") && cursor.includes("#f8f4e8"), "cursor deve usar ácido, tinta e papel");
check(!cursor.includes("mix-blend"), "cursor não pode depender de mix-blend-mode (some em fundos parecidos)");
check(!cursor.includes("lerp"), "cursor não pode usar lerp com atraso");

// 3) CSS: nativo só é escondido sob a classe ativada pelo JS; cursor acima de overlays.
check(css.includes(".wandora-cursor"), "estilos do cursor ausentes");
check(css.includes("z-index: 2147483647"), "cursor deve ficar acima de qualquer overlay");
check(css.includes("pointer-events: none"), "cursor não pode bloquear cliques");
check(css.includes("html.wandora-cursor-active"), "classe de ativação do cursor ausente");
check(!/(^|\n)\s*(body|a|button|input|textarea|select|label|summary)\s*,?[^{]*\{[^}]*cursor:\s*none/s.test(css), "CSS não pode esconder o cursor nativo sem o cursor próprio ativo");
check(!css.includes(".cursor-dot"), "regras antigas do cursor-dot devem ser removidas");
check(css.includes("@media (pointer: coarse)"), "cursor deve ser desativado em telas touch/coarse");
check(css.includes("prefers-reduced-motion"), "cursor deve respeitar prefers-reduced-motion");
check(cursor.includes('html.classList.add("wandora-cursor-active")') && cursor.includes('html.classList.remove("wandora-cursor-active")'), "classe de ativação deve ser adicionada e limpa pelo JS");

// 4) Verificação na CI.
check(packageJson.scripts?.["verify:cursor"] === "node scripts/verify-cursor.mjs", "script verify:cursor ausente");
check(ci.includes("Verify Wandora cursor") && ci.includes("node scripts/verify-cursor.mjs"), "CI deve rodar o verificador do cursor");

if (failures.length) {
  console.error("WANDORA_CURSOR_RED");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("WANDORA_CURSOR_GREEN");
