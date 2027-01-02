// ============================================================
// Wandora — configuração da marca
// Centralize aqui tudo que é específico da Wandora.
// ============================================================

export const WANDORA = {
  name: "Wandora",
  slogan: "Seu próximo parceiro de equipe",
  tagline: "Funcionários Digitais com IA",
  description:
    "A Wandora cria Funcionários Digitais com Inteligência Artificial: agentes que atendem, vendem, qualificam e operam processos de ponta a ponta — 24 horas por dia.",
  url: "https://wandora.com.br",

  // WhatsApp comercial: PENDENTE de número real confirmado pela Wandora.
  // Vazio = nenhum botão ou link de WhatsApp é exibido no site (sem placeholder).
  // Formato quando configurado: internacional, sem "+" nem espaços (55 + DDD + número).
  whatsapp: "",

  // Nome do funcionário digital de vendas da Wandora (atende o WhatsApp)
  assistantName: "Aurora",
} as const;

// URL base das APIs (rota única do site: /)
export const API = {
  events: "/api/wandora/events",
  diagnostic: "/api/wandora/diagnostic",
  stats: "/api/wandora/stats",
  lead: "/api/wandora/lead",
  plan: "/api/wandora/plan",
} as const;

// Links de pagamento (Stripe Payment Links) em modo de teste.
// Vazio = botão cai no diagnóstico. Troque pelos links de produção quando
// a cobrança real for aprovada.
export const CHECKOUT = {
  funcionario: "https://buy.stripe.com/test_aFadRa4Cn00T27P0Ag4Vy00",
  elus360: "https://buy.stripe.com/test_9B6cN6d8TcNF8wd4Qw4Vy01",
} as const;

// Porta de entrada conduzida pela Ana: três perguntas, empresa criada e
// link de pagamento do plano Funcionário Digital (R$ 297/mês, modo teste).
export const ANA_HIRE = {
  planName: "Funcionário Digital",
  priceLabel: "R$ 297/mês",
  amountCents: 29700,
  currency: "brl",
  billingCycle: "monthly",
  intakePath: "/api/wandora/contratar",
  humanPath: "/api/wandora/falar-com-gente",
} as const;

// Página própria do ELUS360: sistema de atendimento (CRM + WhatsApp) com
// Félix azul-roxo e caminho de contratação separado do da Ana.
export const ELUS360_HIRE = {
  planName: "ELUS360",
  priceLabel: "R$ 219/mês",
  amountCents: 21900,
  currency: "brl",
  billingCycle: "monthly",
  checkoutUrl: CHECKOUT.elus360,
} as const;
