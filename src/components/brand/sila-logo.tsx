import Image from "next/image";
import { cn } from "@/lib/utils";

// The real SILA wordmark, supplied by SILA for Strategic Communication &
// Public Affairs and cropped in two ways for different placements — see
// public/brand/sila-logo-*.png (generated once from the source file, not
// regenerated at build time). The mark is a single gold ink on a
// transparent background, so it renders correctly as-is on both SILA's
// dark (Black/Deep Black) and light (Off White) surfaces — no inversion
// or backing chip needed.
//
// "SILA" always renders in full caps per SILA's own brand rule ("it's
// 'SILA', not 'Sila'") — that's baked into the logo image itself, so
// nothing here needs to enforce it separately.

/// public/brand/sila-logo-mark.png — infinity mark + "SILA" + Arabic
/// name only (no tagline). Intrinsic 169x115.
const MARK_RATIO = 169 / 115;
/// public/brand/sila-logo-full.png — the complete lockup, including the
/// English/Arabic tagline line. Intrinsic 297x170.
const FULL_RATIO = 297 / 170;

const HEIGHTS = { sm: 24, md: 34, lg: 56 } as const;

export function SilaLogo({
  size = "md",
  variant = "mark",
  product = "Intelligence",
  tone = "dark",
  className,
}: {
  size?: "sm" | "md" | "lg";
  /// "mark" — icon + SILA + Arabic name, for compact nav/sidebar use
  /// (paired with a `product` text suffix). "full" — the complete
  /// lockup including the tagline, for hero placements (auth page,
  /// footer) that have room to breathe.
  variant?: "mark" | "full";
  /// Product name shown after the mark. Pass null for the bare mark.
  /// Ignored when variant="full" — the tagline baked into that image
  /// already carries the corporate identity.
  product?: string | null;
  /// Which background this sits on — only affects the `product` text
  /// color; the logo image itself is unaffected (see above).
  tone?: "dark" | "light";
  className?: string;
}) {
  const isFull = variant === "full";
  const height = HEIGHTS[size];
  const width = Math.round(height * (isFull ? FULL_RATIO : MARK_RATIO));

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image
        src={isFull ? "/brand/sila-logo-full.png" : "/brand/sila-logo-mark.png"}
        alt="SILA"
        width={width}
        height={height}
        className="shrink-0"
      />
      {!isFull && product ? (
        <span
          className={cn(
            "font-display font-semibold tracking-tight",
            size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-lg",
            tone === "dark" ? "text-text-inverse" : "text-text-primary"
          )}
        >
          {product}
        </span>
      ) : null}
    </span>
  );
}
