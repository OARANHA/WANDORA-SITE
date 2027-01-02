import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { ANA_HIRE } from "@/lib/wandora/config";
import { checkRateLimit, clientKey, readIntakeConfig } from "@/lib/wandora/intake";

export const runtime = "nodejs";

const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const safeText = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min)
    .max(max)
    .refine((value) => !CONTROL_CHARS.test(value));

const companyProfileSchema = z.object({
  organizationDisplayName: safeText(1, 120),
  entityType: z.enum(["pj", "pf"]),
  legalName: safeText(1, 160),
  taxId: safeText(11, 18),
  responsibleName: safeText(1, 120),
  contactEmail: z.string().trim().email().max(254).refine((value) => !CONTROL_CHARS.test(value)),
  phone: safeText(8, 32),
  postalCode: safeText(8, 9),
  addressLine1: safeText(1, 180),
  addressNumber: safeText(1, 32),
  addressComplement: z.string().trim().max(120).refine((value) => !CONTROL_CHARS.test(value)).optional().default(""),
  district: safeText(1, 120),
  city: safeText(1, 120),
  stateCode: z.string().trim().length(2).refine((value) => /^[A-Za-z]{2}$/.test(value)),
  website: z.string().trim().max(512).refine((value) => !CONTROL_CHARS.test(value)).optional().default(""),
  businessSegment: z.string().trim().max(120).refine((value) => !CONTROL_CHARS.test(value)).optional().default(""),
  timezone: z.string().trim().max(64).regex(/^[A-Za-z_]+(?:\/[A-Za-z0-9_+\-]+)+$/),
});

const bodySchema = z.object({
  requestKey: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{16,80}$/),
  name: z.string().trim().min(2).max(120).refine((value) => !CONTROL_CHARS.test(value)),
  companyName: z.string().trim().min(2).max(160).refine((value) => !CONTROL_CHARS.test(value)),
  email: z.string().trim().email().max(254).refine((value) => !CONTROL_CHARS.test(value)),
  website: z.string().max(300).optional().default(""),
  companyProfile: companyProfileSchema,
});

type IntakePaymentLink = {
  id?: string;
  url?: string;
  amountCents?: number;
  currency?: string;
  billingCycle?: string;
  testMode?: boolean;
  productName?: string;
  provisioningProfile?: boolean;
};

const GENERIC_ERROR = "Não consegui preparar o pagamento agora. Tente novamente em instantes.";

export async function POST(request: Request) {
  const limit = checkRateLimit(`contratar:${clientKey(request)}`, 12, 10 * 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Revise os dados e tente novamente." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Revise os dados do cadastro e tente novamente." },
      { status: 400 },
    );
  }
  const data = parsed.data;
  if (data.website.trim() !== "") {
    return NextResponse.json(
      { error: "Revise os dados do cadastro e tente novamente." },
      { status: 400 },
    );
  }
  if (data.companyProfile.contactEmail.toLowerCase() !== data.email.toLowerCase()) {
    return NextResponse.json(
      { error: "Revise os dados do cadastro e tente novamente." },
      { status: 400 },
    );
  }

  const config = await readIntakeConfig();
  if (!config) {
    return NextResponse.json(
      { error: "O cadastro guiado está sendo preparado. Tente novamente em instantes." },
      { status: 503 },
    );
  }

  try {
    const existing = await db.hireRequest.findUnique({ where: { requestKey: data.requestKey } });
    if (existing?.status === "pronto" && existing.companyId && existing.paymentLinkUrl) {
      return NextResponse.json({
        ok: true,
        companyId: existing.companyId,
        paymentLink: {
          url: existing.paymentLinkUrl,
          amountCents: existing.amountCents ?? ANA_HIRE.amountCents,
          currency: existing.currency ?? ANA_HIRE.currency,
          billingCycle: existing.billingCycle ?? ANA_HIRE.billingCycle,
          testMode: existing.testMode,
          productName: ANA_HIRE.planName,
        },
      });
    }

    await db.hireRequest.upsert({
      where: { requestKey: data.requestKey },
      create: {
        requestKey: data.requestKey,
        name: data.name,
        companyName: data.companyName,
        email: data.email,
        status: "pendente",
      },
      update: {
        name: data.name,
        companyName: data.companyName,
        email: data.email,
        status: "pendente",
        errorCode: null,
      },
    });

    let response: Response;
    try {
      response = await fetch(config.url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.token}`,
          "Content-Type": "application/json",
          "Idempotency-Key": data.requestKey,
        },
        body: JSON.stringify({
          requestKey: data.requestKey,
          name: data.name,
          companyName: data.companyName,
          email: data.email,
          website: "",
          companyProfile: data.companyProfile,
        }),
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(20_000),
      });
    } catch {
      await db.hireRequest
        .update({
          where: { requestKey: data.requestKey },
          data: { status: "erro", errorCode: "intake-unreachable" },
        })
        .catch(() => undefined);
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 502 });
    }

    const payload = (await response.json().catch(() => ({}))) as {
      ok?: boolean;
      result?: {
        company?: { id?: string };
        paymentLink?: IntakePaymentLink;
      };
      error?: string;
      message?: string;
    };

    if (!response.ok) {
      const code = typeof payload.error === "string" ? payload.error.slice(0, 80) : "intake-error";
      await db.hireRequest
        .update({
          where: { requestKey: data.requestKey },
          data: { status: "erro", errorCode: code },
        })
        .catch(() => undefined);
      if (code === "hire-intake-in-progress") {
        return NextResponse.json(
          { error: "Estou terminando de preparar o seu link. Tente novamente em instantes." },
          { status: 409 },
        );
      }
      return NextResponse.json({ error: GENERIC_ERROR }, { status: 502 });
    }

    const companyId = typeof payload.result?.company?.id === "string" ? payload.result.company.id : "";
    const link = payload.result?.paymentLink ?? {};
    let linkUrl: URL | null = null;
    try {
      linkUrl = typeof link.url === "string" ? new URL(link.url) : null;
    } catch {
      linkUrl = null;
    }
    const validLink =
      UUID_RE.test(companyId) &&
      linkUrl !== null &&
      linkUrl.protocol === "https:" &&
      linkUrl.hostname === "buy.stripe.com" &&
      linkUrl.searchParams.get("client_reference_id") === companyId &&
      link.amountCents === ANA_HIRE.amountCents &&
      link.currency === ANA_HIRE.currency &&
      link.billingCycle === ANA_HIRE.billingCycle &&
      link.testMode === true &&
      link.provisioningProfile === true;

    if (!validLink || !linkUrl || !link.url) {
      await db.hireRequest
        .update({
          where: { requestKey: data.requestKey },
          data: { status: "erro", errorCode: "invalid-payment-link" },
        })
        .catch(() => undefined);
      return NextResponse.json(
        { error: "Não consegui confirmar o valor do plano agora. Tente novamente em instantes." },
        { status: 502 },
      );
    }

    await db.hireRequest.update({
      where: { requestKey: data.requestKey },
      data: {
        status: "pronto",
        companyId,
        paymentLinkId: typeof link.id === "string" ? link.id : null,
        paymentLinkUrl: link.url,
        amountCents: link.amountCents,
        currency: link.currency,
        billingCycle: link.billingCycle,
        testMode: true,
        errorCode: null,
      },
    });

    return NextResponse.json({
      ok: true,
      companyId,
      paymentLink: {
        url: link.url,
        amountCents: link.amountCents,
        currency: link.currency,
        billingCycle: link.billingCycle,
        testMode: true,
        productName: typeof link.productName === "string" ? link.productName : ANA_HIRE.planName,
      },
    });
  } catch {
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 502 });
  }
}
