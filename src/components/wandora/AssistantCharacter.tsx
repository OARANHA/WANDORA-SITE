/**
 * Mascotes oficiais da casa (2027-01-02).
 *
 * Todas as variantes usam as artes oficiais aprovadas pelo Aranha,
 * recortadas em fundo transparente e servidas localmente:
 * - Ana: `public/wandora/ana_logo.png` (764×955)
 * - Félix: `public/wandora/team/felix.webp` (porte lateral e página própria)
 * - Vega, Noé, Íris e Fênix: `public/wandora/team/<nome>.webp`
 */

export type AssistantCharacterVariant =
  | "felix"
  | "ana"
  | "vega"
  | "noe"
  | "iris"
  | "fenix";
export type AssistantCharacterExpression = "idle" | "thinking" | "happy";

type OfficialArt = {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly label: string;
};

export const ASSISTANT_CHARACTER_ART: Readonly<
  Record<AssistantCharacterVariant, OfficialArt>
> = {
  ana: {
    src: "/wandora/ana_logo.png",
    width: 764,
    height: 955,
    label: "Ana, assistente comercial digital",
  },
  vega: {
    src: "/wandora/team/vega.webp",
    width: 300,
    height: 312,
    label: "Vega, funcionária digital de prospecção ativa",
  },
  noe: {
    src: "/wandora/team/noe.webp",
    width: 262,
    height: 342,
    label: "Noé, funcionário digital financeiro",
  },
  iris: {
    src: "/wandora/team/iris.webp",
    width: 290,
    height: 371,
    label: "Íris, funcionária digital de inteligência do negócio",
  },
  fenix: {
    src: "/wandora/team/fenix.webp",
    width: 222,
    height: 374,
    label: "Fênix, funcionário digital de resgate de clientes",
  },
  felix: {
    src: "/wandora/team/felix.webp",
    width: 297,
    height: 363,
    label: "Félix, assistente do escritório",
  },
};

export function AssistantCharacter({
  variant = "ana",
  expression = "idle",
  className,
  decorative = false,
  title,
}: {
  variant?: AssistantCharacterVariant;
  expression?: AssistantCharacterExpression;
  className?: string;
  decorative?: boolean;
  title?: string;
}) {
  const art = ASSISTANT_CHARACTER_ART[variant];
  const label = title ?? art.label;

  return (
    <img
      src={art.src}
      alt={decorative ? "" : label}
      aria-hidden={decorative ? true : undefined}
      className={className}
      data-testid={`assistant-character-${variant}`}
      data-expression={expression}
      draggable={false}
      width={art.width}
      height={art.height}
    />
  );
}
