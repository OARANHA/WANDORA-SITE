import type { Metadata } from "next";
import {
  ArrowRight,
  BellRing,
  Check,
  ListChecks,
  Lock,
  MessageCircle,
  PackageCheck,
  Users,
} from "lucide-react";
import { AssistantCharacter } from "@/components/wandora/AssistantCharacter";
import { Footer } from "@/components/wandora/footer";
import { Nav } from "@/components/wandora/nav";
import { ELUS360_HIRE } from "@/lib/wandora/config";

export const metadata: Metadata = {
  title: "ELUS360 — Sistema de atendimento no WhatsApp com CRM",
  description:
    "O ELUS360 responde no WhatsApp, organiza seus clientes no CRM e avisa quando você precisa entrar. R$ 219/mês, cancele quando quiser.",
};

const FEATURES = [
  {
    icon: MessageCircle,
    title: "Responde no WhatsApp",
    text: "Atende o cliente na hora, tira dúvidas simples e chama você quando o assunto precisa de decisão.",
  },
  {
    icon: Users,
    title: "Organiza o seu CRM",
    text: "Cada conversa vira ficha de cliente: nome, o que pediu, preço e próximo passo, tudo no mesmo lugar.",
  },
  {
    icon: PackageCheck,
    title: "Conhece o que você vende",
    text: "Usa os seus produtos, preços e regras para responder certo, sem inventar o que não existe.",
  },
  {
    icon: BellRing,
    title: "Avisa quando importa",
    text: "Quando o cliente quer fechar ou o caso é delicado, o sistema chama você na hora certa.",
  },
];

const STEPS = [
  {
    number: "Passo 1",
    title: "Assine o plano",
    text: "São R$ 219/mês. Você recebe o acesso para começar sem burocracia.",
  },
  {
    number: "Passo 2",
    title: "Conecte o WhatsApp e o seu catálogo",
    text: "Em pouco tempo o sistema já sabe o que responder e para quem.",
  },
  {
    number: "Passo 3",
    title: "Acompanhe no painel",
    text: "Você vê as conversas e o andamento dos clientes sem ficar preso no celular.",
  },
];

export default function Elus360Page() {
  const isTestCheckout = ELUS360_HIRE.checkoutUrl.includes("/test_");

  return (
    <div className="elus-page flex min-h-screen flex-col">
      <div className="noise-overlay" aria-hidden="true" />
      <Nav product="elus360" />

      <main className="elus-main shell" style={{ marginTop: "16px" }}>
        <section className="elus-hero" aria-label="ELUS360, o sistema de atendimento">
          <div className="elus-hero-copy">
            <span className="kicker">ELUS360 · sistema de atendimento</span>
            <h1 className="elus-title">
              Seu atendimento <span>no WhatsApp</span> em ordem.
            </h1>
            <p className="elus-lede">
              O ELUS360 responde seus clientes no WhatsApp, guarda cada conversa
              no CRM e avisa quando você precisa entrar. Simples assim, sem
              precisar entender de tecnologia.
            </p>

            <div className="elus-price-row" data-testid="elus360-price">
              <span className="elus-price-label">Plano ELUS360</span>
              <strong>{ELUS360_HIRE.priceLabel}</strong>
              <span className="elus-price-note">cancele quando quiser</span>
            </div>

            <div className="elus-ctas">
              <a
                href={ELUS360_HIRE.checkoutUrl}
                className="btn-hard"
                data-testid="elus360-cta-hero"
              >
                Quero o ELUS360
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </a>
              <a href="#como-funciona" className="btn-paper">
                Ver como funciona
              </a>
            </div>

            {isTestCheckout && (
              <p className="elus-test-note" data-testid="elus360-test-note-hero">
                Pagamento em ambiente de teste — nenhuma cobrança real será
                feita.
              </p>
            )}
          </div>

          <div className="elus-stage" aria-label="Félix, assistente do ELUS360">
            <AssistantCharacter
              variant="felix"
              expression="happy"
              className="elus-mascot"
              title="Félix, assistente do ELUS360"
            />

            <div
              className="elus-bubble"
              role="status"
              aria-live="polite"
              data-testid="elus360-speech-bubble"
            >
              Oi! Eu sou o Félix. Eu respondo no WhatsApp e deixo o seu CRM em
              dia enquanto você cuida do negócio.
            </div>

            <div className="elus-chip">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Plano do Félix</span>
              <strong>{ELUS360_HIRE.priceLabel}</strong>
            </div>
          </div>
        </section>

        <section
          className="elus-section"
          id="sistema"
          aria-labelledby="elus-sistema-title"
        >
          <div className="elus-section-head">
            <span className="kicker">O que o sistema faz</span>
            <h2 className="sec-title" id="elus-sistema-title">
              Menos cliente <span className="glitch">esperando</span>
            </h2>
            <p className="sec-sub">
              O ELUS360 cuida do atendimento e da organização para você não
              perder venda por demora nem esquecer de responder alguém.
            </p>
          </div>

          <div className="elus-cards">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article className="elus-card" key={feature.title}>
                  <span className="elus-card-icon" aria-hidden="true">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section
          className="elus-section"
          id="como-funciona"
          aria-labelledby="elus-como-title"
        >
          <div className="elus-section-head">
            <span className="kicker">Como funciona</span>
            <h2 className="sec-title" id="elus-como-title">
              Do zero ao atendimento <span className="glitch">no ar</span>
            </h2>
            <p className="sec-sub">
              Três passos simples para o seu WhatsApp começar a trabalhar do
              jeito que o seu cliente merece.
            </p>
          </div>

          <ol className="elus-steps">
            {STEPS.map((step) => (
              <li className="elus-step" key={step.number}>
                <span className="elus-step-num">{step.number}</span>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section
          className="elus-plan"
          id="contratar"
          aria-labelledby="elus-plan-title"
        >
          <div className="elus-plan-copy">
            <span className="kicker">Plano único</span>
            <h2 id="elus-plan-title">{ELUS360_HIRE.planName}</h2>
            <p className="elus-plan-price" data-testid="elus360-plan-price">
              {ELUS360_HIRE.priceLabel}
            </p>
            <p>
              O sistema de atendimento completo para quem quer operar na mão,
              com clareza e sem complicação.
            </p>
            <ul className="elus-plan-list">
              <li>
                <Check className="h-4 w-4" aria-hidden="true" /> Atendimento no
                WhatsApp com respostas na hora
              </li>
              <li>
                <Check className="h-4 w-4" aria-hidden="true" /> CRM simples
                para ver cada cliente e cada conversa
              </li>
              <li>
                <Check className="h-4 w-4" aria-hidden="true" /> Avisos quando
                você precisa entrar na conversa
              </li>
              <li>
                <Check className="h-4 w-4" aria-hidden="true" /> Painel para
                acompanhar o dia sem ficar preso no celular
              </li>
            </ul>
          </div>

          <div className="elus-plan-cta">
            <ListChecks className="h-6 w-6" aria-hidden="true" />
            <p className="elus-plan-cta-title">Comece hoje pelo ELUS360</p>
            <a
              className="btn-hard"
              href={ELUS360_HIRE.checkoutUrl}
              data-testid="elus360-checkout"
            >
              Quero o ELUS360
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <p className="elus-plan-mini">
              O valor de {ELUS360_HIRE.priceLabel} aparece antes de você
              digitar os dados do cartão.
            </p>
            {isTestCheckout && (
              <p className="elus-test-note" data-testid="elus360-test-note">
                Pagamento em ambiente de teste — nenhuma cobrança real será
                feita.
              </p>
            )}
          </div>
        </section>

        <section
          className="elus-section"
          id="duvidas"
          aria-labelledby="elus-duvidas-title"
        >
          <div className="elus-section-head">
            <span className="kicker">Dúvidas rápidas</span>
            <h2 className="sec-title" id="elus-duvidas-title">
              Perguntas de <span className="glitch">dono</span>
            </h2>
          </div>

          <div className="elus-faq">
            <details>
              <summary>Preciso entender de tecnologia?</summary>
              <p>
                Não. Você conecta o WhatsApp, cadastra o que vende e acompanha
                o atendimento no painel. O resto é com o sistema.
              </p>
            </details>
            <details>
              <summary>Funciona no WhatsApp que eu já uso?</summary>
              <p>
                Sim. O atendimento acontece no WhatsApp que os seus clientes já
                conhecem, sem eles precisarem instalar nada novo.
              </p>
            </details>
            <details>
              <summary>Posso cancelar quando quiser?</summary>
              <p>
                Sim. O plano é mensal, custa {ELUS360_HIRE.priceLabel} e você
                cancela quando quiser.
              </p>
            </details>
            <details>
              <summary>E se eu quiser alguém cuidando disso por mim?</summary>
              <p>
                Aí o caminho é a Ana, a funcionária digital da Wandora. Ela
                atende por você e trabalha junto com o seu time.
              </p>
            </details>
          </div>
        </section>

        <aside className="elus-ana-invite" data-testid="elus360-ana-invite">
          <div>
            <span className="elus-ana-tag">Wandora</span>
            <p>
              Também quer alguém cuidando do atendimento por você?
            </p>
          </div>
          <a href="/contratar">
            Conheça a Ana
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </aside>
      </main>

      <Footer product="elus360" />
    </div>
  );
}
