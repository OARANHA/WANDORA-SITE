#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), "utf8");
const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

const team = read("src/components/wandora/team.tsx");
const character = read("src/components/wandora/AssistantCharacter.tsx");
const pricing = read("src/components/wandora/pricing.tsx");
const css = read("src/app/globals.css");
const config = read("src/lib/wandora/config.ts");
const ci = read(".github/workflows/ci.yml");
const packageJson = JSON.parse(read("package.json"));

// 1) Ordem da fileira: Ana é o card principal e o primeiro.
const ids = [...team.matchAll(/^\s*id: "([a-z]+)",$/gm)].map((m) => m[1]);
check(
  JSON.stringify(ids) === JSON.stringify(["ana", "vega", "noe", "iris", "fenix"]),
  `ordem da equipe deve ser Ana, Vega, Noé, Íris, Fênix (encontrado: ${ids.join(", ")})`
);

// 2) Ana: arte oficial (mesma de /contratar), preço visível e botão para /contratar.
check(team.includes('variant: "ana"'), "card da Ana deve usar a variante ana");
check(team.includes("AssistantCharacter"), "cards devem usar o mascote oficial (AssistantCharacter)");
check(character.includes('src: "/wandora/ana_logo.png"'), "Ana deve continuar usando a arte oficial /wandora/ana_logo.png");
check(existsSync(resolve(root, "public/wandora/ana_logo.png")), "asset oficial da Ana ausente em public/wandora/ana_logo.png");
check(team.includes('import { ANA_HIRE } from "@/lib/wandora/config"'), "card da Ana deve ler o preço de ANA_HIRE");
check(team.includes("{ANA_HIRE.priceLabel}"), "preço oficial deve aparecer no card da Ana");
check(config.includes('priceLabel: "R$ 297/mês"'), "preço oficial da Ana deve ser R$ 297/mês");
check(team.includes('data-testid="team-ana-price"'), "preço do card da Ana deve ter marcador");
check(team.includes('href="/contratar"'), "botão da Ana deve levar para /contratar");
check(team.includes("Contratar a Ana →"), "botão do card da Ana deve convidar a contratar a Ana");
check(team.includes("available: true"), "card da Ana deve estar disponível para contratação");
check(team.includes('badge: "Mais contratada"') && team.includes("badgeHi: true"), "selo de destaque da Ana ausente");

// 3) Vega, Noé, Íris e Fênix: mesma planta, cor própria, Em breve sem prometer contratação.
const soon = [
  { id: "vega", nome: "Vega", variant: "vega", cor: "#ff5cae" },
  { id: "noe", nome: "Noé", variant: "noe", cor: "#35a2ff" },
  { id: "iris", nome: "Íris", variant: "iris", cor: "#a77bff" },
  { id: "fenix", nome: "Fênix", variant: "fenix", cor: "#ff7a2f" },
];

for (const e of soon) {
  check(team.includes(`name: "${e.nome}"`), `card de ${e.nome} ausente`);
  check(team.includes(`variant: "${e.variant}"`), `variante ${e.variant} ausente no card de ${e.nome}`);
  check(team.includes(`accent: "${e.cor}"`), `cor própria de ${e.nome} (${e.cor}) ausente`);
  check(
    new RegExp(`id: "${e.id}"[\\s\\S]*?available: false`).test(team),
    `card de ${e.nome} deve estar como Em breve (available: false)`
  );
  check(!team.includes(`Contratar a ${e.nome}`), `card de ${e.nome} não pode prometer contratação`);
  const artSrc = `/wandora/team/${e.variant}.webp`;
  const artFile = `public/wandora/team/${e.variant}.webp`;
  check(character.includes(`src: "${artSrc}"`), `variante ${e.variant} deve usar a arte oficial ${artSrc}`);
  check(existsSync(resolve(root, artFile)), `asset oficial de ${e.nome} ausente em ${artFile}`);
  check(existsSync(resolve(root, artFile)) && statSync(resolve(root, artFile)).size > 8000, `asset oficial de ${e.nome} vazio ou suspeito em ${artFile}`);
}
const officialArt = [
  ["vega", "/wandora/team/vega.webp"],
  ["noe", "/wandora/team/noe.webp"],
  ["iris", "/wandora/team/iris.webp"],
  ["fenix", "/wandora/team/fenix.webp"],
  ["felix", "/wandora/team/felix.webp"],
];
for (const [id, src] of officialArt) {
  check(character.includes(`src: "${src}"`), `arte oficial de ${id} deve estar em AssistantCharacter (${src})`);
  check(existsSync(resolve(root, `public${src}`)), `asset oficial ausente em public${src}`);
}
check((character.match(/<svg\b/g) ?? []).length === 0, "mascotes devem usar as artes oficiais, sem placeholder SVG");
check(character.includes('data-testid={`assistant-character-${variant}`}'), "variantes devem expor data-testid próprio");
check(character.includes('data-expression={expression}'), "variantes devem preservar data-expression");
check(character.includes('src: "/wandora/ana_logo.png"'), "variante ana deve continuar com a arte oficial");
check(
  !/(?:src|href)=["']https?:\/\//.test(character) &&
    !/url\(["']?https?:\/\//.test(character) &&
    !/https?:\/\//.test(team),
  "mascotes e cards não podem carregar imagem externa"
);
check((team.match(/badge: "Em breve"/g) ?? []).length === 4, "os quatro cards em breve devem ter selo Em breve");
check((team.match(/available: false/g) ?? []).length === 4, "os quatro cards em breve devem estar indisponíveis para contratação");
check(team.includes('className="emp-cta emp-cta-soon"'), "botão dos cards em breve deve usar emp-cta-soon");
check(team.includes("disabled") && team.includes('aria-disabled="true"'), "botão Em breve deve estar desabilitado");
check(team.includes(">Em breve<") || team.includes("\n                    Em breve\n"), "botão deve exibir Em breve");
check(team.includes("Lançamento em breve"), "texto de lançamento em breve ausente");
check(!team.includes('href="#diagnostico"'), "cards não podem cair no diagnóstico como se fosse contratação");

// 3b) Textos novos por função (nada que a Ana já entrega hoje).
const roleChecks = [
  ["vega", "Prospecção ativa", "Vai atrás de cliente novo"],
  ["noe", "Financeiro", "Vai cuidar de contas a pagar e receber"],
  ["iris", "Inteligência do negócio", "Vai mostrar onde você vende e onde perde"],
  ["fenix", "Resgate de clientes", "Vai recuperar cliente que sumiu"],
];
for (const [id, role, skill] of roleChecks) {
  check(team.includes(`role: "${role}"`), `papel novo de ${id} ausente: ${role}`);
  check(team.includes(`"${skill}"`), `habilidade nova de ${id} ausente: ${skill}`);
}

// 4) Card Sob medida removido.
check(!/Sob medida/i.test(team), "card Sob medida deve estar removido");
check(!/Sob encomenda/i.test(team), "selo Sob encomenda deve estar removido");
check(!team.includes("bento-abstract"), "imagem do card Sob medida deve estar removida");
check(!css.includes(".emp-card.custom"), "estilo do card Sob medida deve estar removido");

// 5) Linguagem de dono leigo: sem jargão interno na seção.
for (const forbidden of ["ELUS360", "Paperclip", "Stripe", "webhook", "metadata", "client_reference_id", "provisioning", "SDR", "Backoffice", "API", "SaaS", "omnichannel"]) {
  check(!team.includes(forbidden), `equipe não deve conter jargão interno: ${forbidden}`);
}

// 6) Estilos do palco (fundo creme igual ao card da Ana), botão Em breve e porta lateral com Félix.
check(css.includes(".emp-stage") && css.includes(".emp-stage .emp-mascot"), "estilos do palco dos mascotes ausentes");
const stageCss = css.slice(css.indexOf(".emp-stage {"), css.indexOf("}", css.indexOf(".emp-stage {")));
check(stageCss.includes("var(--paper)"), "palco do mascote deve usar o fundo creme do card (var(--paper))");
check(!stageCss.includes("var(--ink)"), "palco do mascote não pode voltar ao fundo escuro");
check(css.includes(".emp-cta-soon") && css.includes(".emp-soon-note"), "estilos do botão Em breve ausentes");
check(css.includes("var(--emp-accent)") && css.includes("var(--emp-glow"), "cores próprias por card não são aplicadas no estilo");
check(pricing.includes("AssistantCharacter") && pricing.includes('variant="felix"') && pricing.includes("price-side-mascot"), "porta lateral deve exibir o Félix com a arte oficial");
check(css.includes(".price-side-mascot"), "estilo do Félix na porta lateral ausente");

// 7) Verificação na CI.
check(packageJson.scripts?.["verify:equipe"] === "node scripts/verify-team-cards.mjs", "script verify:equipe ausente");
check(ci.includes("Verify team cards") && ci.includes("node scripts/verify-team-cards.mjs"), "CI deve rodar o verificador dos cards da equipe");

if (failures.length) {
  console.error("TEAM_CARDS_RED");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log("TEAM_CARDS_GREEN");
console.log("checks: ordem(4) ana(9) equipe-em-breve(9) remocao(4) linguagem(3) estilos(4) ci(2)");
