"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { Magnetic } from "@/components/motion/Magnetic";

interface RollButtonProps {
  href: string;
  children: string;
  isExternal?: boolean;
  className?: string;
  variant?: "primary" | "secondary" | "tertiary";
  icon?: ReactNode;
}

export function RollButton({
  href,
  children,
  isExternal = false,
  className = "",
  variant = "primary",
  icon,
}: RollButtonProps) {
  const content = (
    <span className="relative z-10 flex items-center justify-center gap-2.5">
      {icon && (
        <span className="shrink-0 transition-transform duration-300 group-hover:scale-110">
          {icon}
        </span>
      )}
      <span className="font-body font-semibold text-[0.9375rem] tracking-[0.01em] whitespace-nowrap">
        {children}
      </span>
    </span>
  );

  let variantClasses = "";
  if (variant === "primary") {
    variantClasses =
      "bg-gradient-to-r from-[#A4C8F7] to-[#C9E1FF] hover:from-[#B8D6FC] hover:to-[#DCEEFF] text-[#050E1B] border border-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_0_28px_rgba(165,200,240,0.28)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_0_34px_rgba(203,226,252,0.38)] hover:-translate-y-0.5";
  } else if (variant === "secondary") {
    variantClasses =
      "bg-white/[0.06] border border-[#A5C8F0]/25 text-[#F8FAFC] backdrop-blur-md shadow-[inset_0_1px_0_rgba(214,233,255,0.09)] hover:bg-white/[0.11] hover:border-[#A5C8F0]/45 hover:shadow-[0_10px_26px_-6px_rgba(165,200,240,0.2)] hover:-translate-y-0.5";
  } else {
    variantClasses =
      "bg-[#CBE2FC] text-[#050E1B] hover:bg-[#DCEEFF] hover:shadow-[0_10px_28px_-6px_rgba(165,200,240,0.35)] hover:-translate-y-0.5";
  }

  const baseClasses = `group relative inline-flex items-center justify-center w-full sm:w-auto px-7 sm:px-8 py-3.5 rounded-full transition-all duration-300 overflow-hidden cursor-pointer active:scale-95 ${variantClasses} ${className}`;

  if (isExternal) {
    return (
      <Magnetic strength={0.3}>
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={baseClasses}
        >
          {/* Light-sweep shine for primary button */}
          {variant === "primary" ? (
            <span
              aria-hidden="true"
              className="will-change-transform pointer-events-none absolute inset-0 -translate-x-full animate-[sweep_4s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/35 to-transparent"
            />
          ) : (
            <span
              aria-hidden="true"
              className="will-change-transform pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-[#A5C8F0]/20 to-transparent"
            />
          )}
          {content}
        </a>
      </Magnetic>
    );
  }

  return (
    <Magnetic strength={0.3}>
      <Link href={href} className={baseClasses}>
        {variant === "primary" ? (
          <span
            aria-hidden="true"
            className="will-change-transform pointer-events-none absolute inset-0 -translate-x-full animate-[sweep_4s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/45 to-transparent"
          />
        ) : (
          <span
            aria-hidden="true"
            className="will-change-transform pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-[#A5C8F0]/20 to-transparent"
          />
        )}
        {content}
      </Link>
    </Magnetic>
  );
}
