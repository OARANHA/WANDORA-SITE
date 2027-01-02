"use client";

import { ArrowRight } from "lucide-react";
import { AssistantCharacter } from "./AssistantCharacter";

interface Plan {
  name: string;
  role: string;
  price: string;
  period: string;
  annual: string;
  badge?: string;
  featured?: boolean;
  features: string[];
  cta: string;
  href: string;
}

const PLANS: Plan[] = [
  {
    name: "Funcionário Digital",
    role: "Wandora · a contratação completa",
    price: "R$ 297",
    period: "/mês",
    annual: "ou R$ 2.970/ano — 2 meses grátis",
    badge: "Recomendado",
    featured: true,
    features: [
      "Um funcionário digital trabalhando pela sua empresa",
      "Atendimento no WhatsApp com IA já incluso",
      "Painel do dono: acompanhe a evolução e aprove o trabalho",
      "Autonomia com limites — o que importa sobe pra você aprovar",
      "Aprende a sua operação e melhora com o tempo",
    ],
    cta: "Quero contratar a Ana",
    href: "/contratar",
  },
];

export function Pricing() {
  return (
    <section className="pricing shell" id="planos" aria-label="Planos e preços">
      <span className="kicker">Planos</span>
      <h2 className="sec-title">
        Quanto custa <span className="glitch">contratar</span>
      </h2>
      <p className="sec-sub">
        Um salário só, sem duas assinaturas: o atendimento no WhatsApp com IA
        já vem junto do funcionário digital.
      </p>

      <div className="pricing-single">
        {PLANS.map((p) => (
          <article
            className={`price-card${p.featured ? " featured" : ""}`}
            key={p.name}
          >
            {p.badge && <span className="price-badge">{p.badge}</span>}
            <span className="emp-role">{p.role}</span>
            <h3 className="price-name">{p.name}</h3>
            <p className="price-value">
              {p.price}
              <span>{p.period}</span>
            </p>
            <p className="price-annual">{p.annual}</p>
            <ul className="emp-list price-list">
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <a
              className={p.featured ? "btn-hard price-cta" : "btn-paper price-cta"}
              href={p.href}
            >
              {p.cta}
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
          </article>
        ))}

        <aside className="price-side-door" data-testid="elus360-side-door">
          <AssistantCharacter
            variant="felix"
            expression="happy"
            className="price-side-mascot"
            title="Félix, assistente do ELUS360"
          />
          <div className="price-side-copy">
            <span className="price-side-kicker">Porta lateral</span>
            <p>Precisa só do sistema de atendimento?</p>
            <a href="/elus360">
              Conheça o ELUS360
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </aside>
      </div>

      <p className="price-note">
        Não sabe qual é o seu caso? Faça o{" "}
        <a href="#diagnostico">diagnóstico grátis</a> — 7 perguntas, resultado
        na hora, sem compromisso.
      </p>
    </section>
  );
}
