import { cn } from "@/lib/utils";

/// SILA's brand guide documents this exact text-rendered fallback for
/// when a real logo file isn't available in the build environment
/// (none was supplied here) — see references/brand.md's "Rendering the
/// Logo in Code (text-based fallback)". Swap this for an <Image> of the
/// real SILA mark the moment one is provided; every call site below
/// only needs this one component to change.
///
/// "SILA" must always render in full caps per SILA's own brand rule
/// ("it's 'SILA', not 'Sila'").
export function SilaLogo({
  product = "Intelligence",
  size = "md",
  tone = "dark",
  withArabic = false,
  withTagline = false,
  className,
}: {
  /// The product name shown after the SILA mark. Pass null for the bare
  /// corporate mark with no product suffix.
  product?: string | null;
  size?: "sm" | "md" | "lg";
  /// Which background this sits on — "dark" (SILA Black/Deep Black
  /// chrome, the common case) or "light" (a white/off-white surface).
  tone?: "dark" | "light";
  withArabic?: boolean;
  withTagline?: boolean;
  className?: string;
}) {
  const sizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  } as const;

  return (
    <span className={cn("inline-flex flex-col", className)}>
      <span className={cn("font-display font-bold tracking-tight", sizes[size])}>
        <span className={tone === "dark" ? "text-gold-500" : "text-gold-600"}>SILA</span>
        {withArabic ? (
          <span
            className={cn("mx-1.5", tone === "dark" ? "text-gold-500" : "text-gold-600")}
            lang="ar"
            dir="rtl"
          >
            صِلَّة
          </span>
        ) : null}
        {product ? (
          <span
            className={cn(
              "font-normal",
              tone === "dark" ? "text-text-inverse" : "text-text-primary"
            )}
          >
            {" "}
            {product}
          </span>
        ) : null}
      </span>
      {withTagline ? (
        <span
          className={cn(
            "mt-0.5 text-[11px] font-semibold italic tracking-wide",
            tone === "dark" ? "text-gold-400" : "text-gold-600"
          )}
        >
          Strategic Communication &amp; Public Affairs
        </span>
      ) : null}
    </span>
  );
}
