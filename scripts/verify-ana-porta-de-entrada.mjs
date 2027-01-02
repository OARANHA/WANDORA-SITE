#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), "utf8");
const failures = [];
const check = (condition, message) => {
  if (!condition) failures.push(message);
};

const character = read("src/components/wandora/AssistantCharacter.tsx");
const page = read("src/app/contratar/page.tsx");
const config = read("src/lib/wandora/config.ts");
const contractRoute = read("src/app/api/wandora/contratar/route.ts");
const humanRoute = read("src/app/api/wandora/falar-com-gente/route.ts");
const schema = read("prisma/schema.prisma");
const css = read("src/app/globals.css");
const nav = read("src/components/wandora/nav.tsx");
const hero = read("src/components/wandora/hero.tsx");
const pricing = read("src/components/wandora/pricing.tsx");
const ci = read(".github/workflows/ci.yml");
const packageJson = JSON.parse(read("package.json"));

// 1) Identidade: Ana usa a arte oficial local; Félix mantém a planta única em SVG.
check((character.match(/<svg\b/g) ?? []).length === 1, "Félix deve manter exatamente um SVG (planta única)");
check(character.includes('src="/wandora/ana_logo.png"'), "Ana deve usar a arte oficial /wandora/ana_logo.png");
check(character.includes('data-testid="assistant-character-ana"'), "variante Ana deve expor data-testid próprio");
check(existsSync(resolve(root, "public/wandora/ana_logo.png")), "asset oficial da Ana ausente em public/wandora/ana_logo.png");
check(!/(?:src|href)=["']https?:\/\//.test(character) && !/url\(["']?https?:\/\//.test(character), "personagem não pode carregar imagem externa");
check(character.includes("ASSISTANT_CHARACTER_PALETTES"), "paletas oficiais ausentes");
const anaBlock = character.slice(character.indexOf("ana: {"), character.indexOf("};", character.indexOf("ana: {")));
for (const color of ["#d9ff08", "#e0f808", "#c0f000", "#d9fa10", "#a6d400"]) {
  check(anaBlock.includes(color), `paleta ana sem a cor oficial ${color}`);
}
const felixBlock = character.slice(character.indexOf("felix: {"), character.indexOf("ana: {"));
for (const color of ["#008ffe", "#a532fb", "#00e8f8", "#d13dff"]) {
  check(felixBlock.includes(color), `paleta felix sem a cor oficial ${color}`);
}
check(character.includes('brand: "wandora"') && character.includes('brand: "elus"'), "marca do emblema por variante ausente");
check(character.includes("M114.5 191") || character.includes("M109 173.5"), "emblema W da Ana ausente");
check(character.includes("C115 172 104 172 104 182"), "emblema infinito do Félix ausente");
check(character.includes('"idle" | "thinking" | "happy"'), "expressões idle/thinking/happy ausentes");
check(character.includes("data-expression={expression}"), "expressão do visor não é exposta no SVG");
check(character.includes("expression === \"happy\"") && character.includes("expression === \"thinking\""), "variação de visor para pensando/feliz ausente");
check(character.includes('variant = "ana"'), "variante padrão deve ser ana");
check(!character.includes("fetch(") && !character.includes("localStorage"), "personagem deve ser puramente visual");

// 2) Preço e plano: R$ 297/mês visível antes do cartão, coerente no servidor.
check(config.includes('priceLabel: "R$ 297/mês"'), "preço visível R$ 297/mês ausente na configuração");
check(config.includes("amountCents: 29700"), "valor em centavos diferente de 29700");
check(config.includes('currency: "brl"') && config.includes('billingCycle: "monthly"'), "moeda/ciclo do plano divergentes");
check((page.match(/ANA_HIRE\.priceLabel/g) ?? []).length >= 2, "página deve exibir ANA_HIRE.priceLabel na oferta e no resumo");
check(page.includes('data-testid="ana-price-chip"'), "chip de preço visível ausente");
check(page.includes("O valor de {ANA_HIRE.priceLabel} aparece antes"), "aviso de preço antes do cartão ausente");
check(page.includes('data-testid="ana-test-mode-note"'), "aviso de ambiente de teste ausente");

// 3) Jornada: três perguntas, uma por vez, balão e caminho humano menor.
check(page.includes('variant="ana"'), "página deve usar a Ana");
check(page.includes("<AssistantCharacter"), "página deve renderizar o mascote oficial");
check(page.includes('data-testid="ana-speech-bubble"'), "balão de fala da Ana ausente");
for (const label of [
  "Como você se chama?",
  "Qual é o nome da sua empresa?",
  "Qual é o seu melhor e-mail?",
]) {
  check(page.includes(label), `pergunta ausente: ${label}`);
}
check(page.includes('data-testid="ana-profile-form"'), "formulário de dados da empresa ausente");
check(page.includes("Dados da empresa"), "etapa de dados da empresa ausente");
for (const label of [
  "Razão social ou nome completo",
  "CNPJ ou CPF",
  "Responsável",
  "Telefone ou WhatsApp",
  "CEP",
  "Endereço",
  "Número",
  "Bairro",
  "Cidade",
  "UF",
  "Tipo de cadastro",
]) {
  check(page.includes(label), `campo do perfil da empresa ausente: ${label}`);
}
check(page.includes("Preparar meu pagamento"), "botão final de preparar pagamento ausente");
check(page.includes("Pergunta {step + 1} de 3"), "indicador de uma pergunta por vez ausente");
check(page.includes('data-testid="ana-question-form"'), "formulário de pergunta ausente");
check(page.includes("Quero falar com gente antes"), "caminho menor para falar com gente ausente");
check(page.includes('data-testid="ana-human-toggle"'), "toggle do caminho humano ausente");
check(page.includes('data-testid="ana-hire-done"'), "estado final do cadastro ausente");
check(page.includes('data-testid="ana-payment-link"'), "link de pagamento final ausente");
check(page.includes("href={result.paymentLink.url}"), "botão final deve usar o link gerado");
check(page.includes("requestKey"), "requestKey de idempotência ausente na página");
check(page.includes("website: honeypot"), "honeypot ausente na página");
for (const forbidden of ["ELUS360", "Paperclip", "Stripe", "webhook", "metadata", "client_reference_id", "provisioning"]) {
  check(!page.includes(forbidden), `página não deve conter jargão interno: ${forbidden}`);
  check(!character.includes(forbidden), `personagem não deve conter jargão interno: ${forbidden}`);
}

// 4) API do cadastro: intake autenticado, idempotente e com validação de preço/modo teste.
check(contractRoute.includes("readIntakeConfig"), "rota deve ler configuração validada do intake");
check(contractRoute.includes('"Idempotency-Key": data.requestKey'), "rota deve enviar Idempotency-Key");
check(contractRoute.includes("Authorization: `Bearer ${config.token}`"), "rota deve autenticar o intake com Bearer");
check(contractRoute.includes("db.hireRequest.findUnique") && contractRoute.includes("db.hireRequest.upsert"), "rota deve persistir/idempotirizar o pedido");
check(contractRoute.includes("link.amountCents === ANA_HIRE.amountCents"), "rota deve exigir o valor 29700 do plano");
check(contractRoute.includes("link.currency === ANA_HIRE.currency"), "rota deve exigir BRL");
check(contractRoute.includes("link.billingCycle === ANA_HIRE.billingCycle"), "rota deve exigir ciclo mensal");
check(contractRoute.includes("link.testMode === true"), "rota deve recusar link fora do modo teste");
check(contractRoute.includes('linkUrl.hostname === "buy.stripe.com"'), "rota deve exigir domínio de link de pagamento");
check(contractRoute.includes('linkUrl.searchParams.get("client_reference_id") === companyId'), "rota deve exigir link amarrado à empresa");
check(contractRoute.includes('data.website.trim() !== ""'), "rota deve rejeitar honeypot preenchido");
check(contractRoute.includes("companyProfileSchema"), "rota deve validar o perfil completo da empresa");
check(contractRoute.includes("companyProfile: data.companyProfile"), "rota deve enviar o perfil completo ao intake");
check(contractRoute.includes('companyProfile.contactEmail.toLowerCase() !== data.email.toLowerCase()'), "rota deve exigir e-mail do perfil igual ao e-mail informado");
check(contractRoute.includes("link.provisioningProfile === true"), "rota deve exigir confirmação de perfil completo no link");
check(contractRoute.includes("checkRateLimit"), "rota deve ter limite de tentativas");
check(contractRoute.includes("CONTROL_CHARS"), "rota deve rejeitar caracteres de controle");
check(!contractRoute.includes("NEXT_PUBLIC_"), "segredo/config do intake não pode ser público");
check(!contractRoute.includes("sk_test_") && !contractRoute.includes("sk_test"), "rota não pode conter chave Stripe");

// 5) Caminho humano e persistência.
check(humanRoute.includes("db.humanContact.create"), "rota humana deve registrar o contato");
check(humanRoute.includes("consent: z.literal(true)"), "rota humana deve exigir consentimento");
check(humanRoute.includes("checkRateLimit"), "rota humana deve ter limite de tentativas");
check(schema.includes("model HireRequest") && schema.includes("model HumanContact"), "modelos Prisma ausentes");
check(schema.includes("requestKey      String   @unique"), "requestKey deve ser único no banco");

// 6) Entrada no site: CTA principal leva à jornada da Ana e não ao link estático antigo.
check(nav.includes("Quero contratar a Ana") && nav.includes('href="/contratar"'), "nav deve apontar para /contratar com o CTA da Ana");
check(hero.includes("Quero contratar a Ana") && hero.includes('href="/contratar"'), "hero deve apontar para /contratar com o CTA da Ana");
check(pricing.includes('cta: "Quero contratar a Ana"'), "plano Funcionário Digital deve usar o CTA da Ana");
check(pricing.includes('href: "/contratar"'), "plano Funcionário Digital deve apontar para /contratar");
check(!pricing.includes("CHECKOUT.funcionario"), "plano Funcionário Digital não pode cair no Payment Link estático sem empresa");
check(css.includes(".hire-hero") && css.includes(".hire-bubble") && css.includes(".hire-mascot"), "estilos da jornada ausentes");

// 7) Verificação na CI.
check(packageJson.scripts?.["verify:ana"] === "node scripts/verify-ana-porta-de-entrada.mjs", "script verify:ana ausente");
check(ci.includes("Verify Ana entry journey") && ci.includes("node scripts/verify-ana-porta-de-entrada.mjs"), "CI deve rodar o verificador da Ana");

if (failures.length) {
  console.error("ANA_PORTA_DE_ENTRADA_RED");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log("ANA_PORTA_DE_ENTRADA_GREEN");
console.log("checks: identidade(14) preco(5) jornada(13) intake(15) humano(4) entrada(4) ci(2)");
