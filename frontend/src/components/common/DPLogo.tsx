import { useId } from "react";

/**
 * Defence Pathshala "DP" monogram — official vector mark.
 * Single source of truth for the in-app logo. The same geometry lives in
 * public/logo.svg (used for raster icon generation and external references).
 */
type DPLogoProps = {
  className?: string;
  /** Fill colour. Defaults to the DP brand blue. */
  color?: string;
  /** Accessible name; the mark is decorative when a visible wordmark sits beside it. */
  title?: string;
  /** The mark alone on navy: brand blue lit from above, so it needs no white tile behind it. */
  lit?: boolean;
};

export const DP_BRAND_BLUE = "#285FF2";

export default function DPLogo({
  className = "h-9 w-auto",
  color = DP_BRAND_BLUE,
  title,
  lit = false,
}: DPLogoProps) {
  const id = useId();
  const fill = lit ? `url(#${id})` : color;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="67 70 606 544"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      {lit ? <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="180" y1="70" x2="420" y2="614"><stop offset="0%" stopColor="#a9c4ff" /><stop offset="45%" stopColor="#5a8bff" /><stop offset="100%" stopColor={DP_BRAND_BLUE} /></linearGradient></defs> : null}
      <path
        fill={fill}
        fillRule="evenodd"
        d="M67 70H401A272 272 0 0 1 401 614H274V498H406.5A160.5 160.5 0 0 0 406.5 177H182V498L67 612Z"
      />
      <path fill={fill} d="M274 261H398A76 76 0 0 1 398 413H274Z" />
    </svg>
  );
}
