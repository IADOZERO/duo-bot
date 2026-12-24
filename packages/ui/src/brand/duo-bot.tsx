import { BRAND_NAME } from "@agenteschat/i18n/brand";
import type { CSSProperties } from "react";
import { cx } from "../cx";

/**
 * Duo Bot's mark, provisional until the final logo: two circles, a person and an agent, and what they share. The same
 * drawing as deploy/duobot/make-assets.py, which writes the icons.
 */
export function DuoMark({
  size,
  className,
  label,
  mono,
}: {
  size?: number;
  className?: string;
  label?: string;
  mono?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cx("ac-logo__mark", className)}
      style={size ? { width: size, height: size } : undefined}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle cx="11.5" cy="16" r="9.5" fill={mono ? "currentColor" : "#4f46e5"} fillOpacity={mono ? 0.6 : 1} />
      <circle cx="20.5" cy="16" r="9.5" fill={mono ? "currentColor" : "#14b8a6"} fillOpacity={mono ? 0.6 : 1} />
      <path d="M16 7.63a9.5 9.5 0 0 1 0 16.74a9.5 9.5 0 0 1 0-16.74z" fill={mono ? "currentColor" : "#ffffff"} />
    </svg>
  );
}

/** The mark and the name. */
export function DuoLogo({
  mono,
  compact,
  size,
  className,
  style,
}: {
  mono?: boolean;
  compact?: boolean;
  size: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      className={cx("ac-logo", mono && "ac-logo--mono", compact && "ac-logo--compact", className)}
      style={{ fontSize: size, ...style }}
      role="img"
      aria-label={BRAND_NAME}
    >
      <DuoMark mono={mono} />
      <span aria-hidden="true">{BRAND_NAME}</span>
    </span>
  );
}
