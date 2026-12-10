"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Clock,
  Calendar,
  Globe,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export interface AvailabilityItem {
  id: string;
  label: string;
  value: string;
  colorScheme: "blue" | "green" | "white" | "purple";
  icon: LucideIcon;
  showLiveClock?: boolean;
}

export const defaultAvailabilityData: AvailabilityItem[] = [
  {
    id: "response-time",
    label: "Response time",
    value: "Within 24 hours",
    colorScheme: "blue",
    icon: Clock,
  },
  {
    id: "project-start",
    label: "Project start",
    value: "1-2 weeks",
    colorScheme: "green",
    icon: Calendar,
  },
  {
    id: "timezone",
    label: "Timezone",
    value: "PKT (UTC+5)",
    colorScheme: "white",
    icon: Globe,
    showLiveClock: true,
  },
  {
    id: "mentorship",
    label: "Mentorship",
    value: "Available",
    colorScheme: "purple",
    icon: Sparkles,
  },
];

interface AvailabilityCardProps {
  items?: AvailabilityItem[];
  className?: string;
}

export function AvailabilityCard({
  items = defaultAvailabilityData,
  className = "",
}: AvailabilityCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [pakistanTime, setPakistanTime] = useState<string>("");
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    const updateTime = () => {
      try {
        const now = new Date();
        const formatted = now.toLocaleTimeString("en-US", {
          timeZone: "Asia/Karachi",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });
        setPakistanTime(`${formatted} PKT`);
      } catch {
        const now = new Date();
        setPakistanTime(`${now.toLocaleTimeString("en-US", { hour12: true })} PKT`);
      }
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`relative ${className}`}>
      <motion.div
        ref={cardRef}
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: "some" }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="will-change-transform surface-card glass-card-interactive rounded-[20px] p-6 sm:p-8 overflow-hidden relative group"
      >
        {/* Subtle Top Specular Highlight */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A5C8F0]/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        />
        {/* Header Section */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-6 border-b border-[rgba(165,200,240,0.12)]">
          <div>
            <span className="eyebrow-label text-xs mb-1">
              Status &amp; Schedule
            </span>
            <h3 className="font-heading font-bold text-2xl sm:text-3xl text-[#F8FAFC] tracking-tight">
              Availability
            </h3>
          </div>

          {/* Pulsing Emerald Status Pill */}
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-500/12 border border-emerald-400/35 w-fit shrink-0 shadow-[0_0_16px_rgba(16,185,129,0.18)]">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 shadow-[0_0_8px_#34D399]" />
            </span>
            <span className="text-xs font-semibold text-emerald-200 font-body tracking-wide">
              Open for new projects
            </span>
          </div>
        </div>

        {/* Rows List */}
        <div className="relative z-10 pt-2 divide-y divide-[rgba(165,200,240,0.12)]">
          {items.map((item) => {
            const Icon = item.icon;
            const iconColor =
              item.colorScheme === "blue"
                ? "#38BDF8"
                : item.colorScheme === "green"
                  ? "#34D399"
                  : item.colorScheme === "purple"
                    ? "#C084FC"
                    : "#CBE2FC";

            return (
              <div
                key={item.id}
                className="group/row relative py-4 transition-colors duration-200"
              >
                <div className="flex items-center justify-between gap-4 flex-wrap sm:flex-nowrap">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#071221]/85 border border-[rgba(154,194,240,0.2)] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" style={{ color: iconColor }} />
                    </div>
                    <span className="text-[#CBD8E8] font-body font-medium text-sm sm:text-base">
                      {item.label}
                    </span>
                  </div>

                  <div className="shrink-0">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs sm:text-sm font-semibold font-body border border-[rgba(154,194,240,0.16)] bg-white/[0.05] text-[#F8FAFC] shadow-[inset_0_1px_0_rgba(214,233,255,0.09)]">
                      {item.value}
                    </span>
                  </div>
                </div>

                {/* Live Clock for Timezone */}
                {item.showLiveClock && (
                  <div className="mt-2.5 flex items-center justify-between text-xs text-[#8A9FB8] pl-10.5 pr-1 flex-wrap gap-2">
                    <span className="font-body text-[#8A9FB8]">
                      Live local time:
                    </span>
                    <span className="font-mono text-[#A5C8F0] font-semibold tracking-wide flex items-center gap-1.5 bg-[#06101F]/90 px-2.5 py-1 rounded-full border border-[#A5C8F0]/25 shadow-[0_0_10px_rgba(165,200,240,0.14)]">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#A5C8F0] animate-pulse" />
                      {pakistanTime ? (
                        <span>Now: {pakistanTime}</span>
                      ) : (
                        <span>Calculating PKT...</span>
                      )}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Assurance Footer */}
        <div className="relative z-10 mt-6 pt-5 border-t border-[rgba(165,200,240,0.12)] flex items-center justify-between text-xs text-[#8A9FB8] font-body">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A5C8F0]" />
            Fast turnaround guaranteed
          </span>
          <span className="text-[#A5C8F0] font-medium">Hafizabad, Pakistan</span>
        </div>
      </motion.div>
    </div>
  );
}
