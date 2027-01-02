#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), "utf8");
const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

const config = read("src/lib/wandora/config.ts");
const footer = read("src/components/wandora/footer.tsx");
const leadForm = read("src/components/wandora/lead-form.tsx");
const screenResult = read("src/components/wandora/screen-result.tsx");
const team = read("src/components/wandora/team.tsx");
const privacy = read("src/app/privacidade/page.tsx");
const ci = read(".github/workflows/ci.yml");
const readme = read("README.md");
const packageJson = JSON.parse(read("package.json"));

// 1) Sem sucesso falso: newsletter não simula inscrição.
check(!footer.includes("Inscrito"), "rodapé não pode simular 'Inscrito'");
check(!footer.includes("setSent"), "rodapé não pode manter estado local de inscrição");
check(!footer.includes("news-form"), "formulário de newsletter sem persistência deve sair");
check(footer.includes("Em breve") && footer.includes("news-soon"), "boletim deve ficar em estado honesto 'Em breve'");

// 2) Sem placeholder de WhatsApp nem link social falso.
check(!config.includes("5511999999999"), "config não pode manter número placeholder de WhatsApp");
check(/whatsapp:\s*""/.test(config), "WhatsApp deve ficar vazio enquanto o número real não for confirmado");
check(!leadForm.includes("5511999999999") && !screenResult.includes("5511999999999"), "componentes não podem conter número placeholder");
check(screenResult.includes("if (!number) return null"), "link de WhatsApp só deve existir com número configurado");
check(leadForm.includes("waHref: string | null"), "LeadForm deve aceitar ausência de WhatsApp");
check(leadForm.includes("liveWa && ("), "botão de WhatsApp deve ser condicional");
check(!footer.includes("#captura"), "rodapé não pode apontar para #captura (alvo inexistente no estado inicial)");
check(!footer.includes('anchor("#topo")') && !footer.includes('href="#topo"'), "rodapé não pode usar #topo como link social");
for (const label of ["WhatsApp", "Instagram", "LinkedIn", "YouTube"]) {
  check(footer.includes(`${label} — em breve`), `canal social ${label} deve aparecer desabilitado como 'em breve'`);
}
check(!/footer-col[^>]*aria-label="Social"[\s\S]{0,600}href=/.test(footer), "coluna social não pode conter links falsos");

// 3) Links do rodapé apontam para alvos reais.
check(footer.includes('<a href="/privacidade">LGPD e privacidade</a>'), "rodapé deve apontar LGPD/privacidade para /privacidade");
check(footer.includes('<a href="/contratar">Falar com a Wandora</a>'), "rodapé deve apontar 'Falar com a Wandora' para /contratar");
check(!footer.includes('{anchor("#faq")}>LGPD'), "LGPD não pode continuar em âncora do FAQ");

// 4) Cards da equipe apontam para a contratação real.
check(!team.includes('className="emp-cta" href="#diagnostico"'), "cards da equipe não podem apontar 'Contratar' para #diagnostico");
check((team.match(/className="emp-cta" href="\/contratar"/g) ?? []).length === 2, "CTAs dos cards da equipe devem apontar para /contratar");

// 5) Página de privacidade é rascunho explícito e não inventa dados legais.
check(existsSync(resolve(root, "src/app/privacidade/page.tsx")), "página /privacidade ausente");
check(privacy.includes('data-testid="privacy-draft-banner"'), "banner de rascunho ausente em /privacidade");
check(privacy.includes("Rascunho — pendente de revisão"), "aviso de rascunho pendente ausente");
check(privacy.includes("encarregado"), "página deve declarar encarregado (DPO) pendente");
check(privacy.includes("pendentes"), "página deve listar pendências de dados legais");
check(!/\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/.test(privacy), "página não pode inventar CNPJ");
check(!/CNPJ:\s*\d/.test(privacy), "página não pode inventar número de CNPJ");
check(privacy.includes("robots: {") && privacy.includes("index: false"), "rascunho deve ficar noindex até revisão");

// 6) Favicon servido de verdade.
check(existsSync(resolve(root, "public/favicon.ico")), "public/favicon.ico ausente");
const ico = readFileSync(resolve(root, "public/favicon.ico"));
check(statSync(resolve(root, "public/favicon.ico")).size > 100, "favicon.ico vazio");
check(ico[0] === 0 && ico[1] === 0 && ico[2] === 1 && ico[3] === 0, "favicon.ico não tem cabeçalho ICO válido");
check(existsSync(resolve(root, "src/app/icon.svg")), "src/app/icon.svg ausente");

// 7) Documentação não promete placeholder.
check(!readme.includes("placeholder em `src/lib/wandora/config.ts`"), "README deve registrar WhatsApp como pendente, não placeholder ativo");

// 8) Verificação na CI.
check(packageJson.scripts?.["verify:links"] === "node scripts/verify-links-confiaveis.mjs", "script verify:links ausente");
check(ci.includes("Verify reliable links and trust items") && ci.includes("node scripts/verify-links-confiaveis.mjs"), "CI deve rodar o verificador de links e confiança");

if (failures.length) {
  console.error("LINKS_CONFIAVEIS_RED");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log("LINKS_CONFIAVEIS_GREEN");
console.log("checks: newsletter(4) whatsapp(5) social(5) rodape(3) equipe(2) privacidade(8) favicon(4) docs(1) ci(2)");
