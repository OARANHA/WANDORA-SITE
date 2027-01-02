"use client";

import { useCallback, useRef, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  AssistantCharacter,
  type AssistantCharacterVariant,
} from "./AssistantCharacter";
import { ANA_HIRE } from "@/lib/wandora/config";

interface Employee {
  id: string;
  name: string;
  role: string;
  variant: AssistantCharacterVariant;
  /** Cor própria do mascote (palco, selo e botão). */
  accent: string;
  glow: string;
  badge: string;
  badgeHi?: boolean;
  available: boolean;
  skills: string[];
}

const EMPLOYEES: Employee[] = [
  {
    id: "ana",
    name: "Ana",
    role: "Atendimento 24/7",
    variant: "ana",
    accent: "#d9ff08",
    glow: "rgba(217, 255, 8, 0.34)",
    badge: "Mais contratada",
    badgeHi: true,
    available: true,
    skills: [
      "Responde toda mensagem na hora",
      "Fala com a voz da sua marca",
      "Transfere pro humano certo",
    ],
  },
  {
    id: "vega",
    name: "Vega",
    role: "Prospecção ativa",
    variant: "vega",
    accent: "#ff5cae",
    glow: "rgba(255, 92, 174, 0.34)",
    badge: "Em breve",
    available: false,
    skills: [
      "Vai atrás de cliente novo",
      "Vai abrir conversa com quem ainda não te conhece",
      "Vai insistir no follow-up até marcar reunião",
    ],
  },
  {
    id: "noe",
    name: "Noé",
    role: "Financeiro",
    variant: "noe",
    accent: "#35a2ff",
    glow: "rgba(53, 162, 255, 0.34)",
    badge: "Em breve",
    available: false,
    skills: [
      "Vai cuidar de contas a pagar e receber",
      "Vai acompanhar o fluxo de caixa",
      "Vai cobrar com régua, sem constranger o cliente",
    ],
  },
  {
    id: "iris",
    name: "Íris",
    role: "Inteligência do negócio",
    variant: "iris",
    accent: "#a77bff",
    glow: "rgba(167, 123, 255, 0.34)",
    badge: "Em breve",
    available: false,
    skills: [
      "Vai montar o relatório do seu negócio",
      "Vai mostrar onde você vende e onde perde",
      "Vai apontar o próximo passo com base no dado",
    ],
  },
  {
    id: "fenix",
    name: "Fênix",
    role: "Resgate de clientes",
    variant: "fenix",
    accent: "#ff7a2f",
    glow: "rgba(255, 122, 47, 0.34)",
    badge: "Em breve",
    available: false,
    skills: [
      "Vai recuperar cliente que sumiu",
      "Vai reativar conversa que esfriou",
      "Vai tentar de novo do jeito certo, sem parecer robô",
    ],
  },
];

export function Team() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollBy = useCallback((dir: 1 | -1) => {
    scrollRef.current?.scrollBy({ left: dir * 340, behavior: "smooth" });
  }, []);

  return (
    <section className="team shell" id="equipe" aria-label="Equipe de funcionários digitais">
      <div className="team-head">
        <div>
          <span className="kicker">Contratações disponíveis</span>
          <h2 className="sec-title" style={{ marginBottom: 0 }}>
            A <span className="glitch">equipe</span> pronta
          </h2>
        </div>
        <div className="team-arrows">
          <button
            type="button"
            className="team-arrow"
            aria-label="Ver funcionários anteriores"
            onClick={() => scrollBy(-1)}
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="team-arrow"
            aria-label="Ver próximos funcionários"
            onClick={() => scrollBy(1)}
          >
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="team-scroll" ref={scrollRef} role="list">
        {EMPLOYEES.map((e) => (
          <article
            className={`emp-card${e.available ? " featured" : " soon"}`}
            role="listitem"
            key={e.id}
            data-testid={`team-card-${e.id}`}
            style={
              {
                "--emp-accent": e.accent,
                "--emp-glow": e.glow,
              } as CSSProperties
            }
          >
            <div className="emp-img emp-stage">
              <AssistantCharacter
                variant={e.variant}
                expression="idle"
                className="emp-mascot"
                decorative
              />
              <span className={`emp-badge${e.badgeHi ? " hi" : ""}`}>
                {e.badge}
              </span>
            </div>
            <div className="emp-body">
              <span className="emp-role">{e.role}</span>
              <h3 className="emp-name">{e.name}</h3>
              {e.available ? (
                <span className="emp-price" data-testid="team-ana-price">
                  {ANA_HIRE.priceLabel}
                </span>
              ) : null}
              <ul className="emp-list">
                {e.skills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              {e.available ? (
                <a className="emp-cta" href="/contratar">
                  Contratar a Ana →
                </a>
              ) : (
                <>
                  <button
                    type="button"
                    className="emp-cta emp-cta-soon"
                    disabled
                    aria-disabled="true"
                  >
                    Em breve
                  </button>
                  <p className="emp-soon-note">Lançamento em breve</p>
                </>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
