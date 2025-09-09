import * as React from "react";

type LogoProps = React.SVGProps<SVGSVGElement> & {
  title?: string;
  variant?: "gradient" | "mono";
  monoColor?: string;
};

/**
 * Nysa Mountain Logo – simple, scalable mark suitable for UI and branding.
 * - Default: purple gradient fill with subtle contour lines.
 * - Variant "mono": single-color fill for flexible backgrounds.
 */
export function Logo({
  width = 80,
  height = 40,
  title = "Nysa Mountain Logo",
  variant = "gradient",
  monoColor = "#7c3aed",
  className,
  ...props
}: LogoProps) {
  const id = React.useId();
  const gradId = `nysa-grad-${id}`;

  return (
    <svg
      viewBox="0 0 128 48"
      width={width}
      height={height}
      role={title ? "img" : undefined}
      aria-label={title}
      className={className}
      {...props}
    >
      {title ? <title>{title}</title> : null}

      {/* Gradient definition (scoped per render via useId) */}
      {variant === "gradient" && (
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
      )}

      {/* Mountain silhouette: two peaks with a confident, logo-friendly shape */}
      <path
        d="M6 44 L40 10 L56 24 L72 14 L108 44 L6 44 Z"
        fill={variant === "gradient" ? `url(#${gradId})` : monoColor}
      />

      {/* Snowcap (simple negative-space feel) */}
      <path
        d="M40 14 L56 24 L52 22 L46 24 L42 22 Z"
        fill="#f5f3ff"
        opacity={variant === "gradient" ? 0.85 : 0.7}
      />

      {/* Subtle contour lines for texture; low-opacity for logo usage */}
      <path
        d="M18 40 Q 40 28 64 30 Q 86 32 100 40"
        fill="none"
        stroke={variant === "gradient" ? "#6d28d9" : monoColor}
        strokeWidth={1.25}
        strokeLinecap="round"
        opacity={0.22}
      />
      <path
        d="M26 36 Q 46 26 70 28 Q 90 30 98 36"
        fill="none"
        stroke={variant === "gradient" ? "#7c3aed" : monoColor}
        strokeWidth={1.1}
        strokeLinecap="round"
        opacity={0.18}
      />
    </svg>
  );
}

export default Logo;

