import { Link } from "react-router-dom";

/** Reusable brand mark and site title link for header and footer. */
export default function BrandLink({ size = "md", className = "" }) {
  const isSmall = size === "sm";
  return (
    <Link
      to="/"
      className={`inline-flex items-center font-[family-name:var(--font-display)] font-extrabold tracking-[-0.4px] whitespace-nowrap ${
        isSmall ? "gap-2 text-xs text-[#354252]" : "gap-2 sm:gap-2.5 text-[13px] sm:text-base text-ink"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`grid place-items-center bg-[#263f76] text-white tracking-normal ${
          isSmall
            ? "size-[23px] rounded-[7px] text-xs"
            : "size-[26px] sm:size-[29px] rounded-[9px] text-[15px]"
        }`}
      >
        M
      </span>
      <span>My Visuals</span>
    </Link>
  );
}

