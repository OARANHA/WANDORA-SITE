import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { checkRateLimit, clientKey } from "@/lib/wandora/intake";

export const runtime = "nodejs";

const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const safeText = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min)
    .max(max)
    .refine((value) => !CONTROL_CHARS.test(value));

const bodySchema = z.object({
  name: safeText(2, 120),
  companyName: safeText(2, 160),
  email: z.string().trim().email().max(254).refine((value) => !CONTROL_CHARS.test(value)),
  message: z.string().trim().max(1000).optional().default(""),
  consent: z.literal(true),
  website: z.string().max(300).optional().default(""),
});

export async function POST(request: Request) {
  const limit = checkRateLimit(`human:${clientKey(request)}`, 6, 10 * 60_000);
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
      { error: "Preencha seu nome, o nome da empresa, um e-mail válido e autorize o contato." },
      { status: 400 },
    );
  }
  const data = parsed.data;
  if (data.website.trim() !== "") {
    return NextResponse.json({ error: "Revise os dados e tente novamente." }, { status: 400 });
  }
  if (data.message && CONTROL_CHARS.test(data.message)) {
    return NextResponse.json({ error: "Revise os dados e tente novamente." }, { status: 400 });
  }

  try {
    await db.humanContact.create({
      data: {
        name: data.name,
        companyName: data.companyName,
        email: data.email,
        message: data.message || null,
        consentContact: true,
      },
    });
    return NextResponse.json({
      ok: true,
      message: "Recebemos! Uma pessoa da Wandora vai falar com você.",
    });
  } catch {
    return NextResponse.json(
      { error: "Não consegui enviar agora. Tente novamente em instantes." },
      { status: 500 },
    );
  }
}
