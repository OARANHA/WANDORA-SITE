"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Lock,
  Mail,
  MessageCircle,
  User,
} from "lucide-react";
import { AssistantCharacter } from "@/components/wandora/AssistantCharacter";
import { Footer } from "@/components/wandora/footer";
import { Nav } from "@/components/wandora/nav";
import { ANA_HIRE } from "@/lib/wandora/config";

type QuestionKey = "name" | "companyName" | "email";
type Phase = "intro" | "question" | "profile" | "loading" | "done" | "error";

type ProfileFieldKey =
  | "entityType"
  | "legalName"
  | "taxId"
  | "responsibleName"
  | "phone"
  | "postalCode"
  | "addressLine1"
  | "addressNumber"
  | "addressComplement"
  | "district"
  | "city"
  | "stateCode"
  | "businessSegment";

type CompanyProfileForm = Record<ProfileFieldKey, string> & {
  entityType: "pj" | "pf";
};

type Question = {
  key: QuestionKey;
  label: string;
  short: string;
  placeholder: string;
  type: "text" | "email";
  autoComplete: string;
  inputMode: "text" | "email";
  maxLength: number;
  validation: string;
};

const QUESTIONS: Question[] = [
  {
    key: "name",
    label: "Como você se chama?",
    short: "Seu nome",
    placeholder: "Ex.: Maria Souza",
    type: "text",
    autoComplete: "name",
    inputMode: "text",
    maxLength: 120,
    validation: "Escreva seu nome para eu te chamar direito.",
  },
  {
    key: "companyName",
    label: "Qual é o nome da sua empresa?",
    short: "Nome da empresa",
    placeholder: "Ex.: Padaria Aurora",
    type: "text",
    autoComplete: "organization",
    inputMode: "text",
    maxLength: 160,
    validation: "Escreva o nome da sua empresa para eu deixar tudo pronto.",
  },
  {
    key: "email",
    label: "Qual é o seu melhor e-mail?",
    short: "Seu e-mail",
    placeholder: "voce@empresa.com.br",
    type: "email",
    autoComplete: "email",
    inputMode: "email",
    maxLength: 254,
    validation: "Confere o e-mail? Ex.: voce@empresa.com.br",
  },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIMEZONE_RE = /^[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+)+$/;

function browserTimezone(): string {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return typeof zone === "string" && TIMEZONE_RE.test(zone) ? zone : "America/Sao_Paulo";
  } catch {
    return "America/Sao_Paulo";
  }
}

type HireResult = {
  companyId: string;
  paymentLink: {
    url: string;
    amountCents: number;
    currency: string;
    billingCycle: string;
    testMode: boolean;
    productName?: string;
  };
};

function createRequestKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `ana-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export default function ContratarPage() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<QuestionKey, string>>({
    name: "",
    companyName: "",
    email: "",
  });
  const [profile, setProfile] = useState<CompanyProfileForm>({
    entityType: "pj",
    legalName: "",
    taxId: "",
    responsibleName: "",
    phone: "",
    postalCode: "",
    addressLine1: "",
    addressNumber: "",
    addressComplement: "",
    district: "",
    city: "",
    stateCode: "",
    businessSegment: "",
  });
  const [fieldError, setFieldError] = useState("");
  const [apiError, setApiError] = useState("");
  const [result, setResult] = useState<HireResult | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const requestKeyRef = useRef("");
  const inputRef = useRef<HTMLInputElement>(null);

  const [humanOpen, setHumanOpen] = useState(false);
  const [humanStatus, setHumanStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [humanError, setHumanError] = useState("");
  const [humanForm, setHumanForm] = useState({
    name: "",
    companyName: "",
    email: "",
    message: "",
    consent: false,
  });

  useEffect(() => {
    if (phase !== "question") return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [phase, step]);

  const firstName = answers.name.trim().split(/\s+/)[0] || "";
  const current = phase === "question" ? QUESTIONS[step] : null;
  const StepIcon = !current
    ? User
    : current.key === "name"
      ? User
      : current.key === "companyName"
        ? Building2
        : Mail;

  let bubble = "";
  if (phase === "intro") {
    bubble =
      "Oi! Eu sou a Ana. Vou te fazer três perguntas rápidas, uma por vez, e já deixo seu link de pagamento pronto. Pode ser?";
  } else if (phase === "question") {
    if (step === 0) bubble = "Primeiro: como você se chama?";
    else if (step === 1) bubble = `Prazer, ${firstName}! Agora me conta: qual é o nome da sua empresa?`;
    else bubble = "Quase lá! Qual é o seu melhor e-mail?";
  } else if (phase === "profile") {
    bubble = "Agora me conta os dados da empresa para a nota e para o seu acesso. É rapidinho.";
  } else if (phase === "loading") {
    bubble = "Deixa eu preparar o seu link de pagamento…";
  } else if (phase === "done") {
    bubble = `Prontinho, ${firstName}! Sua empresa já está cadastrada e o link de pagamento está pronto. O plano é ${ANA_HIRE.priceLabel}.`;
  } else {
    bubble = "Não consegui preparar o seu link agora. Pode tentar de novo?";
  }

  const expression =
    phase === "done" || phase === "intro" || (phase === "question" && step === 0)
      ? "happy"
      : "thinking";

  function validateProfile(): string | null {
    if (profile.legalName.trim().length < 1) return "Informe a razão social ou o nome completo.";
    if (profile.responsibleName.trim().length < 1) return "Informe o nome do responsável.";
    const tax = profile.taxId.replace(/[^0-9A-Za-z]/g, "");
    if (profile.entityType === "pf" && !/^\d{11}$/.test(tax)) return "Confira o CPF (11 dígitos).";
    if (profile.entityType === "pj" && !/^[0-9A-Za-z]{12}\d{2}$/.test(tax)) return "Confira o CNPJ (14 dígitos).";
    if (profile.phone.replace(/\D/g, "").length < 8) return "Informe um telefone ou WhatsApp válido.";
    if (!/^\d{8}$/.test(profile.postalCode.replace(/\D/g, ""))) return "Confira o CEP (8 dígitos).";
    if (profile.addressLine1.trim().length < 1) return "Informe o endereço.";
    if (profile.addressNumber.trim().length < 1) return "Informe o número do endereço.";
    if (profile.district.trim().length < 1) return "Informe o bairro.";
    if (profile.city.trim().length < 1) return "Informe a cidade.";
    if (!/^[A-Za-z]{2}$/.test(profile.stateCode.trim())) return "Informe a UF com duas letras. Ex.: SP.";
    return null;
  }

  function validateCurrent(): string | null {
    if (!current) return null;
    const value = answers[current.key].trim();
    if (current.key === "email") {
      return EMAIL_RE.test(value) ? null : current.validation;
    }
    return value.length >= 2 ? null : current.validation;
  }

  async function submitHire() {
    const profileError = validateProfile();
    if (profileError) {
      setFieldError(profileError);
      setPhase("profile");
      return;
    }
    setPhase("loading");
    setApiError("");
    if (!requestKeyRef.current) requestKeyRef.current = createRequestKey();
    const companyProfile = {
      organizationDisplayName: answers.companyName.trim(),
      entityType: profile.entityType,
      legalName: profile.legalName.trim(),
      taxId: profile.taxId.trim(),
      responsibleName: profile.responsibleName.trim(),
      contactEmail: answers.email.trim().toLowerCase(),
      phone: profile.phone.trim(),
      postalCode: profile.postalCode.trim(),
      addressLine1: profile.addressLine1.trim(),
      addressNumber: profile.addressNumber.trim(),
      addressComplement: profile.addressComplement.trim(),
      district: profile.district.trim(),
      city: profile.city.trim(),
      stateCode: profile.stateCode.trim().toUpperCase(),
      website: "",
      businessSegment: profile.businessSegment.trim(),
      timezone: browserTimezone(),
    };
    try {
      const response = await fetch(ANA_HIRE.intakePath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestKey: requestKeyRef.current,
          name: answers.name.trim(),
          companyName: answers.companyName.trim(),
          email: answers.email.trim(),
          website: honeypot,
          companyProfile,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        companyId?: string;
        company?: { id?: string };
        paymentLink?: HireResult["paymentLink"];
        error?: string;
      };
      const companyId = data.companyId ?? data.company?.id ?? "";
      if (!response.ok || !data.ok || !data.paymentLink?.url || !companyId) {
        setApiError(
          data.error ||
            "Não consegui preparar o pagamento agora. Tente novamente em instantes.",
        );
        setPhase("error");
        return;
      }
      setResult({ companyId, paymentLink: data.paymentLink });
      setPhase("done");
    } catch {
      setApiError("Falha de conexão. Tente novamente em instantes.");
      setPhase("error");
    }
  }

  function handleQuestionSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase !== "question") return;
    const error = validateCurrent();
    if (error) {
      setFieldError(error);
      return;
    }
    setFieldError("");
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
      return;
    }
    setProfile((current) => ({ ...current, responsibleName: current.responsibleName || answers.name.trim() }));
    setPhase("profile");
  }

  function handleProfileSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (phase !== "profile") return;
    const error = validateProfile();
    if (error) {
      setFieldError(error);
      return;
    }
    setFieldError("");
    void submitHire();
  }

  function handleBack() {
    setFieldError("");
    if (phase === "profile") {
      setPhase("question");
      setStep(2);
      return;
    }
    if (step > 0) setStep(step - 1);
    else setPhase("intro");
  }

  async function handleHumanSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (humanStatus === "loading") return;
    if (humanForm.name.trim().length < 2 || humanForm.companyName.trim().length < 2) {
      setHumanError("Preencha seu nome e o nome da empresa.");
      return;
    }
    if (!EMAIL_RE.test(humanForm.email.trim())) {
      setHumanError("Confere o e-mail? Ex.: voce@empresa.com.br");
      return;
    }
    if (!humanForm.consent) {
      setHumanError("Preciso da sua autorização para uma pessoa entrar em contato.");
      return;
    }
    setHumanError("");
    setHumanStatus("loading");
    try {
      const response = await fetch(ANA_HIRE.humanPath, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: humanForm.name.trim(),
          companyName: humanForm.companyName.trim(),
          email: humanForm.email.trim(),
          message: humanForm.message.trim(),
          consent: humanForm.consent,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok || !data.ok) {
        setHumanError(data.error || "Não consegui enviar agora. Tente novamente.");
        setHumanStatus("error");
        return;
      }
      setHumanStatus("success");
    } catch {
      setHumanError("Falha de conexão. Tente novamente em instantes.");
      setHumanStatus("error");
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="noise-overlay" aria-hidden="true" />
      <Nav home={false} />

      <main className="hire-page shell" style={{ marginTop: "16px" }}>
        <div className="hire-head">
          <span className="kicker">Contrate a Ana</span>
          <h1 className="sec-title">
            Sua funcionária digital <span className="glitch">começa aqui</span>
          </h1>
          <p className="sec-sub">
            Três respostas rápidas, uma por vez. A Ana cuida do resto e te leva
            para o pagamento seguro.
          </p>
        </div>

        <div className="hire-hero">
          <section className="hire-stage" aria-label="Ana, sua assistente">
            <div className="hire-stage-top">
              <AssistantCharacter
                variant="ana"
                expression={expression}
                className="hire-mascot"
                title="Ana, assistente comercial digital"
              />
            </div>

            <div
              className="hire-bubble"
              role="status"
              aria-live="polite"
              data-testid="ana-speech-bubble"
            >
              {bubble}
              {phase === "loading" && (
                <span className="hire-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </div>

            <div className="hire-price-chip" data-testid="ana-price-chip">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Plano da Ana</span>
              <strong>{ANA_HIRE.priceLabel}</strong>
            </div>
            <p className="hire-price-note">
              Você vê o valor antes de ir para o cartão. Pagamento seguro.
            </p>

            <div className="hire-human">
              <button
                type="button"
                className="hire-human-toggle"
                onClick={() => setHumanOpen((value) => !value)}
                aria-expanded={humanOpen}
                data-testid="ana-human-toggle"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Quero falar com gente antes
              </button>

              {humanOpen &&
                (humanStatus === "success" ? (
                  <p className="hire-human-ok" role="status">
                    Recebemos! Uma pessoa da Wandora vai falar com você.
                  </p>
                ) : (
                  <form className="hire-human-form" onSubmit={handleHumanSubmit} noValidate>
                    <label>
                      <span>Seu nome</span>
                      <input
                        type="text"
                        value={humanForm.name}
                        onChange={(event) =>
                          setHumanForm({ ...humanForm, name: event.target.value })
                        }
                        autoComplete="name"
                        maxLength={120}
                      />
                    </label>
                    <label>
                      <span>Nome da empresa</span>
                      <input
                        type="text"
                        value={humanForm.companyName}
                        onChange={(event) =>
                          setHumanForm({ ...humanForm, companyName: event.target.value })
                        }
                        autoComplete="organization"
                        maxLength={160}
                      />
                    </label>
                    <label>
                      <span>Seu e-mail</span>
                      <input
                        type="email"
                        value={humanForm.email}
                        onChange={(event) =>
                          setHumanForm({ ...humanForm, email: event.target.value })
                        }
                        autoComplete="email"
                        maxLength={254}
                      />
                    </label>
                    <label>
                      <span>Quer contar o que precisa? (opcional)</span>
                      <textarea
                        value={humanForm.message}
                        onChange={(event) =>
                          setHumanForm({ ...humanForm, message: event.target.value })
                        }
                        rows={2}
                        maxLength={1000}
                      />
                    </label>
                    <label className="hire-human-consent">
                      <input
                        type="checkbox"
                        checked={humanForm.consent}
                        onChange={(event) =>
                          setHumanForm({ ...humanForm, consent: event.target.checked })
                        }
                      />
                      <span>
                        Autorizo a Wandora a entrar em contato comigo sobre este
                        pedido.
                      </span>
                    </label>
                    {humanError && (
                      <p className="hire-human-error" role="alert">
                        {humanError}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="btn-paper btn-sm"
                      disabled={humanStatus === "loading"}
                    >
                      {humanStatus === "loading" ? "Enviando…" : "Falar com uma pessoa"}
                    </button>
                  </form>
                ))}
            </div>
          </section>

          <section className="hire-card" aria-label="Cadastro guiado pela Ana">
            {phase === "intro" && (
              <div className="hire-intro" data-testid="ana-hire-intro">
                <span className="hire-eyebrow">Mini-cadastro · 3 perguntas + dados da empresa</span>
                <h2 className="hire-question">Vamos contratar a Ana?</h2>
                <p className="hire-muted">
                  A Ana pergunta o seu nome, o nome da sua empresa e o seu
                  e-mail. Depois, você completa os dados da empresa para a nota
                  e o seu acesso, e ela já deixa o seu link de pagamento pronto,
                  com o valor de {ANA_HIRE.priceLabel} visível antes do cartão.
                </p>
                <ul className="hire-steps-list">
                  <li>
                    <Check className="h-4 w-4" aria-hidden="true" /> Uma pergunta
                    por vez, e depois os dados da empresa
                  </li>
                  <li>
                    <Check className="h-4 w-4" aria-hidden="true" /> Sua empresa
                    já fica cadastrada
                  </li>
                  <li>
                    <Check className="h-4 w-4" aria-hidden="true" /> O valor
                    aparece antes de você digitar o cartão
                  </li>
                </ul>
                <button
                  type="button"
                  className="btn-hard hire-start"
                  onClick={() => {
                    setPhase("question");
                    setStep(0);
                  }}
                  data-testid="ana-start"
                >
                  Vamos começar
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <p className="hire-muted hire-privacy-note">
                  Usamos seus dados apenas para preparar a sua contratação e o
                  seu acesso.
                </p>
              </div>
            )}

            {phase === "question" && current && (
              <form
                className="hire-form"
                onSubmit={handleQuestionSubmit}
                noValidate
                data-testid="ana-question-form"
              >
                <div className="hire-progress" aria-label={`Pergunta ${step + 1} de 3`}>
                  {[0, 1, 2].map((index) => (
                    <span
                      key={index}
                      className={`hire-dot ${
                        index < step ? "done" : index === step ? "active" : ""
                      }`}
                    />
                  ))}
                  <span className="hire-step-label">Pergunta {step + 1} de 3</span>
                </div>

                <div className="hire-ask">
                  <span className="hire-ask-icon" aria-hidden="true">
                    <StepIcon className="h-5 w-5" />
                  </span>
                  <h2 className="hire-question">{current.label}</h2>
                </div>

                <div className="hire-field">
                  <label htmlFor={`ana-${current.key}`}>{current.short}</label>
                  <input
                    ref={inputRef}
                    id={`ana-${current.key}`}
                    name={current.key}
                    type={current.type}
                    value={answers[current.key]}
                    onChange={(event) => {
                      setAnswers({ ...answers, [current.key]: event.target.value });
                      if (fieldError) setFieldError("");
                    }}
                    placeholder={current.placeholder}
                    autoComplete={current.autoComplete}
                    inputMode={current.inputMode}
                    maxLength={current.maxLength}
                    required
                  />
                </div>

                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(event) => setHoneypot(event.target.value)}
                  className="hire-honeypot"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <p className="hire-error" role="alert">
                  {fieldError}
                </p>

                <div className="hire-actions">
                  <button type="button" className="hire-back" onClick={handleBack}>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Voltar
                  </button>
                  <button type="submit" className="btn-hard">
                    Continuar
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}

            {phase === "profile" && (
              <form
                className="hire-form"
                onSubmit={handleProfileSubmit}
                noValidate
                data-testid="ana-profile-form"
              >
                <div className="hire-ask">
                  <span className="hire-ask-icon" aria-hidden="true">
                    <Building2 className="h-5 w-5" />
                  </span>
                  <h2 className="hire-question">Dados da empresa</h2>
                </div>

                <div className="hire-profile-grid">
                  <div className="hire-field">
                    <label htmlFor="ana-profile-entity">Tipo de cadastro</label>
                    <select
                      id="ana-profile-entity"
                      value={profile.entityType}
                      onChange={(event) =>
                        setProfile({ ...profile, entityType: event.target.value as "pj" | "pf" })
                      }
                      required
                    >
                      <option value="pj">Pessoa jurídica (CNPJ)</option>
                      <option value="pf">Pessoa física (CPF)</option>
                    </select>
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-legalName">Razão social ou nome completo</label>
                    <input
                      id="ana-profile-legalName"
                      type="text"
                      value={profile.legalName}
                      onChange={(event) => {
                        setProfile({ ...profile, legalName: event.target.value });
                        if (fieldError) setFieldError("");
                      }}
                      maxLength={160}
                      autoComplete="organization"
                      required
                    />
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-taxId">CNPJ ou CPF</label>
                    <input
                      id="ana-profile-taxId"
                      type="text"
                      value={profile.taxId}
                      onChange={(event) => {
                        setProfile({ ...profile, taxId: event.target.value });
                        if (fieldError) setFieldError("");
                      }}
                      maxLength={18}
                      inputMode="numeric"
                      required
                    />
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-responsibleName">Responsável</label>
                    <input
                      id="ana-profile-responsibleName"
                      type="text"
                      value={profile.responsibleName}
                      onChange={(event) => {
                        setProfile({ ...profile, responsibleName: event.target.value });
                        if (fieldError) setFieldError("");
                      }}
                      maxLength={120}
                      autoComplete="name"
                      required
                    />
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-phone">Telefone ou WhatsApp</label>
                    <input
                      id="ana-profile-phone"
                      type="tel"
                      value={profile.phone}
                      onChange={(event) => {
                        setProfile({ ...profile, phone: event.target.value });
                        if (fieldError) setFieldError("");
                      }}
                      maxLength={32}
                      autoComplete="tel"
                      required
                    />
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-postalCode">CEP</label>
                    <input
                      id="ana-profile-postalCode"
                      type="text"
                      value={profile.postalCode}
                      onChange={(event) => {
                        setProfile({ ...profile, postalCode: event.target.value });
                        if (fieldError) setFieldError("");
                      }}
                      maxLength={9}
                      inputMode="numeric"
                      autoComplete="postal-code"
                      required
                    />
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-addressLine1">Endereço</label>
                    <input
                      id="ana-profile-addressLine1"
                      type="text"
                      value={profile.addressLine1}
                      onChange={(event) => {
                        setProfile({ ...profile, addressLine1: event.target.value });
                        if (fieldError) setFieldError("");
                      }}
                      maxLength={180}
                      autoComplete="address-line1"
                      required
                    />
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-addressNumber">Número</label>
                    <input
                      id="ana-profile-addressNumber"
                      type="text"
                      value={profile.addressNumber}
                      onChange={(event) => {
                        setProfile({ ...profile, addressNumber: event.target.value });
                        if (fieldError) setFieldError("");
                      }}
                      maxLength={32}
                      required
                    />
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-addressComplement">Complemento (opcional)</label>
                    <input
                      id="ana-profile-addressComplement"
                      type="text"
                      value={profile.addressComplement}
                      onChange={(event) => setProfile({ ...profile, addressComplement: event.target.value })}
                      maxLength={120}
                    />
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-district">Bairro</label>
                    <input
                      id="ana-profile-district"
                      type="text"
                      value={profile.district}
                      onChange={(event) => {
                        setProfile({ ...profile, district: event.target.value });
                        if (fieldError) setFieldError("");
                      }}
                      maxLength={120}
                      required
                    />
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-city">Cidade</label>
                    <input
                      id="ana-profile-city"
                      type="text"
                      value={profile.city}
                      onChange={(event) => {
                        setProfile({ ...profile, city: event.target.value });
                        if (fieldError) setFieldError("");
                      }}
                      maxLength={120}
                      autoComplete="address-level2"
                      required
                    />
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-stateCode">UF</label>
                    <input
                      id="ana-profile-stateCode"
                      type="text"
                      value={profile.stateCode}
                      onChange={(event) => {
                        setProfile({ ...profile, stateCode: event.target.value.toUpperCase() });
                        if (fieldError) setFieldError("");
                      }}
                      maxLength={2}
                      autoComplete="address-level1"
                      required
                    />
                  </div>
                  <div className="hire-field">
                    <label htmlFor="ana-profile-businessSegment">Segmento (opcional)</label>
                    <input
                      id="ana-profile-businessSegment"
                      type="text"
                      value={profile.businessSegment}
                      onChange={(event) => setProfile({ ...profile, businessSegment: event.target.value })}
                      maxLength={120}
                    />
                  </div>
                </div>

                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(event) => setHoneypot(event.target.value)}
                  className="hire-honeypot"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <p className="hire-error" role="alert">
                  {fieldError}
                </p>

                <div className="hire-actions">
                  <button type="button" className="hire-back" onClick={handleBack}>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Voltar
                  </button>
                  <button type="submit" className="btn-hard">
                    Preparar meu pagamento
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}

            {phase === "loading" && (
              <div className="hire-loading" role="status" aria-live="polite">
                <span className="hire-loader" aria-hidden="true" />
                <p>Preparando seu link de pagamento…</p>
                <p className="hire-muted">Isso leva só alguns segundos.</p>
              </div>
            )}

            {phase === "error" && (
              <div className="hire-error-box" role="alert" data-testid="ana-error">
                <h2 className="hire-question">Quase deu certo</h2>
                <p>{apiError}</p>
                <div className="hire-actions">
                  <button
                    type="button"
                    className="btn-paper"
                    onClick={() => setPhase("profile")}
                  >
                    Revisar dados
                  </button>
                  <button type="button" className="btn-hard" onClick={() => void submitHire()}>
                    Tentar de novo
                  </button>
                </div>
              </div>
            )}

            {phase === "done" && result && (
              <div className="hire-done" data-testid="ana-hire-done">
                <div className="hire-progress">
                  <span className="hire-dot done" />
                  <span className="hire-dot done" />
                  <span className="hire-dot done" />
                  <span className="hire-step-label">Tudo pronto</span>
                </div>

                <h2 className="hire-question">Pronto, {firstName}!</h2>

                <div className="hire-plan-card">
                  <span className="emp-role">Plano escolhido</span>
                  <p className="hire-plan-name">{ANA_HIRE.planName}</p>
                  <p className="hire-plan-price">{ANA_HIRE.priceLabel}</p>
                  <ul className="hire-plan-list">
                    <li>
                      <Check className="h-4 w-4" aria-hidden="true" /> Um
                      funcionário digital trabalhando pela sua empresa
                    </li>
                    <li>
                      <Check className="h-4 w-4" aria-hidden="true" /> Painel do
                      dono para acompanhar e aprovar
                    </li>
                    <li>
                      <Check className="h-4 w-4" aria-hidden="true" /> Cancele
                      quando quiser
                    </li>
                  </ul>
                </div>

                <p className="hire-company-line">
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  Empresa cadastrada: <strong>{answers.companyName.trim()}</strong>
                </p>

                <a
                  className="btn-hard hire-pay-cta"
                  href={result.paymentLink.url}
                  data-testid="ana-payment-link"
                >
                  Ir para o pagamento seguro
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </a>

                {result.paymentLink.testMode && (
                  <p className="hire-test-note" data-testid="ana-test-mode-note">
                    Pagamento em ambiente de teste — nenhuma cobrança real será
                    feita.
                  </p>
                )}

                <p className="hire-muted">
                  O valor de {ANA_HIRE.priceLabel} aparece antes de você digitar
                  os dados do cartão.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer home={false} />
    </div>
  );
}
