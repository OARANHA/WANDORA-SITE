#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), "utf8");
const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

const config = read("src/lib/wandora/config.ts");
const layout = read("src/app/layout.tsx");
const hero = read("src/components/wandora/hero.tsx");
const nav = read("src/components/wandora/nav.tsx");
const pricing = read("src/components/wandora/pricing.tsx");
const footer = read("src/components/wandora/footer.tsx");
const elusPage = read("src/app/elus360/page.tsx");
const character = read("src/components/wandora/AssistantCharacter.tsx");
const css = read("src/app/globals.css");
const ci = read(".github/workflows/ci.yml");
const packageJson = JSON.parse(read("package.json"));

// 1) Slogan novo da Wandora e saída do antigo "não tem CPF".
check(config.includes('slogan: "Seu próximo parceiro de equipe"'), "slogan da Wandora ausente na configuração");
check(
  hero.includes("Seu próximo") && hero.includes("parceiro") && hero.includes("de equipe"),
  "hero da Wandora deve exibir 'Seu próximo parceiro de equipe'"
);
check(!/CPF/i.test(hero), "hero da Wandora não pode manter o antigo 'não tem CPF'");
check(!hero.includes("cpf-box") && !css.includes(".cpf-box"), "resquício visual do antigo CPF no hero");
check(layout.includes("Seu próximo parceiro de equipe"), "metadados da Wandora devem usar o novo slogan");
check(footer.includes("Seu próximo parceiro de equipe"), "rodapé da Wandora deve reforçar o novo slogan");

// 2) Página separada do ELUS360 com Félix azul-roxo, preço visível e caminho próprio.
check(elusPage.includes('AssistantCharacter') && elusPage.includes('variant="felix"'), "página do ELUS360 deve usar o Félix oficial");
check(character.includes('src: "/wandora/team/felix.webp"'), "variante felix deve usar a arte oficial /wandora/team/felix.webp");
check(existsSync(resolve(root, "public/wandora/team/felix.webp")), "asset oficial do Félix ausente em public/wandora/team/felix.webp");
check(config.includes('priceLabel: "R$ 219/mês"'), "preço do ELUS360 deve ser R$ 219/mês");
check(config.includes("amountCents: 21900"), "valor em centavos do ELUS360 deve ser 21900");
check(config.includes("checkoutUrl: CHECKOUT.elus360"), "ELUS360 deve ter checkout próprio configurado");
check(elusPage.includes("ELUS360_HIRE.priceLabel"), "página do ELUS360 deve usar o preço configurado");
check((elusPage.match(/ELUS360_HIRE\.priceLabel/g) ?? []).length >= 3, "preço do ELUS360 deve ficar visível na oferta, no plano e nas dúvidas");
check(elusPage.includes("href={ELUS360_HIRE.checkoutUrl}"), "CTA do ELUS360 deve usar o checkout próprio");
check(elusPage.includes('data-testid="elus360-checkout"'), "CTA final de contratação do ELUS360 ausente");
check(elusPage.includes('data-testid="elus360-speech-bubble"'), "balão do Félix ausente");
check(elusPage.includes('data-testid="elus360-price"'), "chip de preço do ELUS360 ausente");
check(elusPage.includes('data-testid="elus360-test-note"'), "aviso de ambiente de teste do ELUS360 ausente");
check(
  nav.includes('product === "elus360"') && nav.includes('href="#contratar"'),
  "navegação própria do ELUS360 ausente"
);
check(nav.includes("Quero o ELUS360"), "nav do ELUS360 deve ter CTA própria");
check(footer.includes('product === "elus360"') && footer.includes("ELUS"), "rodapé próprio do ELUS360 ausente");
const elusBody = elusPage.slice(elusPage.indexOf("export default function"));
for (const forbidden of ["webhook", "metadata", "client_reference_id", "provisioning", "Paperclip", "Stripe", "sk_test", "NEXT_PUBLIC_"]) {
  check(!elusBody.includes(forbidden), `página do ELUS360 não deve conter jargão interno: ${forbidden}`);
}
for (const jargon of ["API", "SaaS", "omnichannel"]) {
  check(!elusBody.includes(jargon), `página do ELUS360 deve falar como dono leigo: ${jargon}`);
}

// 3) Wandora: ELUS360 só como porta lateral leve, sem competir com a Ana.
check(pricing.includes("Precisa só do sistema de atendimento?"), "anúncio leve do ELUS360 ausente na Wandora");
check(pricing.includes("Conheça o ELUS360"), "convite para conhecer o ELUS360 ausente na Wandora");
check(pricing.includes('href="/elus360"'), "porta lateral deve apontar para /elus360");
check(pricing.includes('data-testid="elus360-side-door"'), "marcador da porta lateral ausente");
check(pricing.includes("AssistantCharacter") && pricing.includes('variant="felix"') && pricing.includes("price-side-mascot"), "porta lateral deve exibir a arte oficial do Félix");
check(css.includes(".price-side-mascot"), "estilo do Félix na porta lateral ausente");
check(!/CRM/i.test(pricing), "Wandora não deve anunciar CRM incluso no plano");
const footerWandora = footer.slice(footer.indexOf('<footer className="footer">'));
check(!/ELUS360/i.test(footerWandora), "Wandora não deve nomear o ELUS360 fora da porta lateral");
check(!footerWandora.includes("/elus360"), "rodapé da Wandora não deve linkar /elus360 fora da porta lateral");
check(pricing.includes('cta: "Quero contratar a Ana"') && pricing.includes('href: "/contratar"'), "plano da Ana deve continuar sendo a oferta principal");
check(!pricing.includes("CHECKOUT.elus360"), "Wandora não deve vender ELUS360 direto no checkout");
check(!pricing.includes("CHECKOUT.funcionario"), "plano da Ana não pode cair no Payment Link estático");
check((pricing.match(/name: "/g) ?? []).length === 1, "pricing da Wandora deve ter um único plano em destaque (Ana)");

// 4) Convite leve para a Ana na página do ELUS360.
check(elusPage.includes('data-testid="elus360-ana-invite"'), "convite para conhecer a Ana ausente no ELUS360");
check(elusPage.includes('href="/contratar"'), "convite do ELUS360 deve apontar para /contratar");
check(elusPage.includes("Conheça a Ana"), "texto do convite para a Ana ausente");

// 5) Isolamento visual e estilos.
check(css.includes(".elus-page") && css.includes("--elus-blue: #008ffe") && css.includes("--elus-purple: #a532fb"), "tema azul-roxo do ELUS360 ausente");
check(css.includes(".price-side-door") && css.includes(".elus-ana-invite"), "estilos da separação ausentes");
check(css.includes(".footer-top-single"), "estilo do rodapé próprio do ELUS360 ausente");

// 6) Verificação na CI.
check(packageJson.scripts?.["verify:elus360"] === "node scripts/verify-separacao-wandora-elus360.mjs", "script verify:elus360 ausente");
check(ci.includes("Verify Wandora-ELUS360 separation") && ci.includes("node scripts/verify-separacao-wandora-elus360.mjs"), "CI deve rodar o verificador da separação");

if (failures.length) {
  console.error("SEPARACAO_WANDORA_ELUS360_RED");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log("SEPARACAO_WANDORA_ELUS360_GREEN");
