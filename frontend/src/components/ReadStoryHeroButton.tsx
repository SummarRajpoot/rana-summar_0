"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";

export function ReadStoryHeroButton() {
  return (
    <Magnetic strength={0.3}>
      <Link
        href="/story"
        aria-label="Read My Story — Personal journey from village fields to AI engineering"
        className="group relative w-full sm:w-auto overflow-hidden rounded-full bg-white/[0.06] border border-[#A5C8F0]/25 text-[#F8FAFC] backdrop-blur-md px-7 sm:px-8 py-3.5 font-body font-medium text-[0.9375rem] tracking-[0.01em] shadow-[inset_0_1px_0_rgba(214,233,255,0.09)] hover:bg-white/[0.11] hover:border-[#A5C8F0]/45 hover:shadow-[0_10px_28px_-6px_rgba(165,200,240,0.22)] hover:-translate-y-0.5 active:scale-95 transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer z-10"
      >
        <BookOpen className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110 group-hover:rotate-[-6deg] text-[#7FA6D4]" />
        <span className="font-medium">Read My Story</span>

        {/* Subtle shimmer highlight */}
        <div
          aria-hidden="true"
          className="will-change-transform absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-[#A5C8F0]/20 to-transparent -skew-x-12 -translate-x-full group-hover:translate-x-[300%] transition-transform duration-700 ease-in-out pointer-events-none"
        />
      </Link>
    </Magnetic>
  );
}
