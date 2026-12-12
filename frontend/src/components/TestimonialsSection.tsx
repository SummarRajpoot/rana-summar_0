"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Star, Send } from "lucide-react";
import { ResonanceWave3D } from "@/components/three-d/ResonanceWave3D";

const MAX_NAME_LENGTH = 60;
const MAX_ROLE_LENGTH = 80;
const MAX_COMPANY_LENGTH = 80;
const MIN_MESSAGE_LENGTH = 20;
const MAX_MESSAGE_LENGTH = 500;
const SUBMIT_COOLDOWN_MS = 4000;

export interface Testimonial {
  id: string;
  name: string;
  message: string;
  role?: string | null;
  company?: string | null;
  rating?: number | null;
  created_at: string;
}

function StarRating({ rating }: { rating: number }) {
  const clamped = Math.min(5, Math.max(1, Math.round(rating)));
  return (
    <div className="flex gap-1" aria-label={`${clamped} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < clamped
            ? "text-[#A5C8F0] fill-[#A5C8F0]"
            : "text-[#8A9FB8]/30 fill-none"
            }`}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatDate(iso: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-PK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

interface TestimonialFormProps {
  onSuccess?: (newTestimonial?: Testimonial) => void;
}

function TestimonialForm({ onSuccess }: TestimonialFormProps) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCooldown, setIsCooldown] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) {
        clearTimeout(cooldownTimerRef.current);
      }
    };
  }, []);

  const startCooldown = () => {
    setIsCooldown(true);
    if (cooldownTimerRef.current) {
      clearTimeout(cooldownTimerRef.current);
    }
    cooldownTimerRef.current = setTimeout(() => {
      setIsCooldown(false);
    }, SUBMIT_COOLDOWN_MS);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");

    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    const trimmedRole = role.trim();
    const trimmedCompany = company.trim();

    if (!trimmedName || !trimmedMessage) {
      setErrorMessage("Please enter your name and review message.");
      return;
    }

    if (trimmedName.length > MAX_NAME_LENGTH) {
      setErrorMessage(`Name must be ${MAX_NAME_LENGTH} characters or fewer.`);
      return;
    }

    if (trimmedMessage.length < MIN_MESSAGE_LENGTH) {
      setErrorMessage(`Review message must be at least ${MIN_MESSAGE_LENGTH} characters long.`);
      return;
    }

    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
      setErrorMessage(`Review message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`);
      return;
    }

    if (honeypot) {
      setIsSubmitted(true);
      setName("");
      setRole("");
      setCompany("");
      setMessage("");
      setHoneypot("");
      startCooldown();
      return;
    }

    setIsSubmitting(true);
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

    try {
      const response = await fetch(`${baseUrl}/testimonials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          message: trimmedMessage,
          role: trimmedRole || null,
          company: trimmedCompany || null,
          rating,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to submit testimonial.");
      }

      const savedTestimonial = await response.json();
      setIsSubmitted(true);
      setName("");
      setRole("");
      setCompany("");
      setMessage("");
      startCooldown();

      if (onSuccess) {
        onSuccess(savedTestimonial);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="surface-card rounded-[24px] p-8 sm:p-12 text-center border border-[#A5C8F0]/30 shadow-[0_16px_50px_rgba(2,8,18,0.68)]">
        <div className="w-16 h-16 rounded-full bg-[#173E73]/40 text-[#A5C8F0] mx-auto flex items-center justify-center mb-5 border border-[#A5C8F0]/30">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h4 className="text-[#F8FAFC] font-bold font-heading text-xl sm:text-2xl mb-2">
          Thank you! Your review is now live.
        </h4>
        <p className="text-[#CBD8E8] font-body text-sm sm:text-base max-w-md mx-auto leading-relaxed mb-6">
          Your feedback has been added directly to the reviews section above. Thank you for your support!
        </p>
        <button
          type="button"
          onClick={() => setIsSubmitted(false)}
          className="text-sm text-[#A5C8F0] hover:text-[#CBE2FC] underline font-body font-semibold cursor-pointer transition-colors"
        >
          Submit another feedback &rarr;
        </button>
      </div>
    );
  }

  const submitDisabled = isSubmitting || isCooldown;

  return (
    <div className="relative p-[1px] rounded-[25px] overflow-hidden bg-[rgba(154,194,240,0.16)] shadow-[0_20px_50px_rgba(2,8,18,0.68)]">
      {/* Subtle Animated Glacial Ice-Blue Conic Specular Border Sheen */}
      {!prefersReducedMotion && (
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, rgba(165, 200, 240, 0.22) 38deg, rgba(230, 242, 255, 0.72) 66deg, rgba(165, 200, 240, 0.24) 94deg, transparent 142deg, transparent 220deg, rgba(139, 188, 235, 0.42) 256deg, transparent 310deg, transparent 360deg)",
          }}
          className="will-change-transform pointer-events-none absolute -inset-[45%] rounded-full opacity-75"
        />
      )}

      <form
        onSubmit={handleSubmit}
        className="relative z-10 rounded-[24px] bg-[#0B182B]/94 backdrop-blur-md p-7 sm:p-10 shadow-[inset_0_1px_0_rgba(214,233,255,0.1)]"
      >
      <div className="eyebrow-label text-xs mb-2">Feedback</div>
      <h3 className="text-[#F8FAFC] font-bold font-heading text-2xl sm:text-3xl mb-1.5">
        Leave a Testimonial
      </h3>
      <p className="text-[#8A9FB8] font-body text-sm sm:text-base mb-8">
        Share your experience working with me.
      </p>

      {/* Honeypot for bot filtering */}
      <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
        <label htmlFor="website_honeypot">Website</label>
        <input
          type="text"
          id="website_honeypot"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="space-y-6">
        {/* Name and Rating */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="testimonial_name"
              className="block text-xs font-semibold uppercase tracking-wider text-[#CBD8E8] mb-2 font-body"
            >
              Your Name <span className="text-[#7FA6D4]">*</span>
            </label>
            <input
              type="text"
              id="testimonial_name"
              name="name"
              required
              maxLength={MAX_NAME_LENGTH}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
              className="w-full bg-[#071221]/85 border border-[rgba(154,194,240,0.15)] rounded-xl px-4 py-3.5 text-[#F8FAFC] placeholder:text-[#6B829E] focus:border-[#A5C8F0] focus:ring-2 focus:ring-[#A5C8F0]/20 focus:shadow-[0_0_16px_rgba(165,200,240,0.16)] focus:outline-none transition-all font-body text-sm"
            />
            <p className="text-[#8A9FB8]/80 text-xs mt-1 font-body">
              {name.length}/{MAX_NAME_LENGTH}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#CBD8E8] mb-2 font-body">
              Rating
            </label>
            <div
              className="flex items-center gap-1.5 py-2.5 px-3.5 bg-[#071221]/85 border border-[rgba(154,194,240,0.15)] focus-within:border-[#A5C8F0]/55 rounded-xl w-fit transition-colors"
              role="radiogroup"
              aria-label="Rating out of 5"
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 text-[#A5C8F0] transition-all duration-200 hover:scale-120 hover:drop-shadow-[0_0_8px_rgba(165,200,240,0.55)] focus:outline-none cursor-pointer"
                  aria-label={`${star} star${star > 1 ? "s" : ""}`}
                >
                  <Star
                    className={`w-5 h-5 transition-colors duration-200 ${
                      (hoverRating || rating) >= star
                        ? "text-[#A5C8F0] fill-[#A5C8F0]"
                        : "text-[#8A9FB8]/30 fill-none"
                    }`}
                  />
                </button>
              ))}
              <span className="text-[#CBE2FC] font-body text-xs ml-2 font-semibold">
                {hoverRating || rating}/5
              </span>
            </div>
          </div>
        </div>

        {/* Role & Company */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="testimonial_role"
              className="block text-xs font-semibold uppercase tracking-wider text-[#CBD8E8] mb-2 font-body"
            >
              Role / Title <span className="text-[#8A9FB8]/70 text-xs normal-case">(Optional)</span>
            </label>
            <input
              type="text"
              id="testimonial_role"
              name="role"
              maxLength={MAX_ROLE_LENGTH}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Founder, Product Lead"
              className="w-full bg-[#071221]/85 border border-[rgba(154,194,240,0.15)] rounded-xl px-4 py-3.5 text-[#F8FAFC] placeholder:text-[#6B829E] focus:border-[#A5C8F0] focus:ring-2 focus:ring-[#A5C8F0]/20 focus:shadow-[0_0_16px_rgba(165,200,240,0.16)] focus:outline-none transition-all font-body text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="testimonial_company"
              className="block text-xs font-semibold uppercase tracking-wider text-[#CBD8E8] mb-2 font-body"
            >
              Company / Platform <span className="text-[#8A9FB8]/70 text-xs normal-case">(Optional)</span>
            </label>
            <input
              type="text"
              id="testimonial_company"
              name="company"
              maxLength={MAX_COMPANY_LENGTH}
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Upwork, Tech Startup"
              className="w-full bg-[#071221]/85 border border-[rgba(154,194,240,0.15)] rounded-xl px-4 py-3.5 text-[#F8FAFC] placeholder:text-[#6B829E] focus:border-[#A5C8F0] focus:ring-2 focus:ring-[#A5C8F0]/20 focus:shadow-[0_0_16px_rgba(165,200,240,0.16)] focus:outline-none transition-all font-body text-sm"
            />
          </div>
        </div>

        {/* Message */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="testimonial_message"
              className="block text-xs font-semibold uppercase tracking-wider text-[#CBD8E8] font-body"
            >
              Your Review <span className="text-[#7FA6D4]">*</span>
            </label>
            <span className="text-xs text-[#8A9FB8] font-body">
              Min {MIN_MESSAGE_LENGTH} characters
            </span>
          </div>
          <textarea
            id="testimonial_message"
            name="message"
            rows={4}
            required
            minLength={MIN_MESSAGE_LENGTH}
            maxLength={MAX_MESSAGE_LENGTH}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your feedback (minimum 20 characters)..."
            className="w-full bg-[#071221]/85 border border-[rgba(154,194,240,0.15)] rounded-xl px-4 py-3.5 text-[#F8FAFC] placeholder:text-[#6B829E] focus:border-[#A5C8F0] focus:ring-2 focus:ring-[#A5C8F0]/20 focus:shadow-[0_0_16px_rgba(165,200,240,0.16)] focus:outline-none transition-all font-body text-sm resize-none"
          />
          <div className="flex items-center justify-between mt-1 text-xs font-body">
            <span className={message.trim().length > 0 && message.trim().length < MIN_MESSAGE_LENGTH ? "text-[#A5C8F0]" : "text-[#8A9FB8]"}>
              {message.trim().length < MIN_MESSAGE_LENGTH
                ? `${MIN_MESSAGE_LENGTH - message.trim().length} more characters needed`
                : "Length requirement met"}
            </span>
            <span className="text-[#8A9FB8]">
              {message.length}/{MAX_MESSAGE_LENGTH}
            </span>
          </div>
        </div>

        {errorMessage && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-200 text-sm rounded-xl p-3.5 text-center font-body">
            {errorMessage}
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitDisabled}
            className="w-full sm:w-auto btn-primary-luxury px-9 py-3.5 rounded-full font-body font-semibold text-[#050E1B] hover:brightness-105 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-base cursor-pointer"
          >
            {isSubmitting ? (
              <span className="w-5 h-5 border-2 border-[#050E1B] border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Submit Testimonial</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
      </form>
    </div>
  );
}

export function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  const loadTestimonials = useCallback(async () => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

    try {
      const response = await fetch(`${baseUrl}/testimonials`);

      if (!response.ok) {
        throw new Error("Could not load testimonials.");
      }

      const data = await response.json();
      if (Array.isArray(data)) {
        setTestimonials(data);
        setFetchError(null);
      }
    } catch {
      setFetchError("Testimonials are temporarily unavailable. Please check back soon.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

    const run = async () => {
      try {
        const response = await fetch(`${baseUrl}/testimonials`);
        if (!response.ok) {
          throw new Error("Could not load testimonials.");
        }
        const data = await response.json();
        if (!cancelled && Array.isArray(data)) {
          setTestimonials(data);
          setFetchError(null);
        }
      } catch {
        if (!cancelled) {
          setFetchError("Testimonials are temporarily unavailable. Please check back soon.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleTestimonialSubmitted = (newTestimonial?: Testimonial) => {
    if (newTestimonial && newTestimonial.id) {
      setTestimonials((prev) => {
        const exists = prev.some((t) => t.id === newTestimonial.id);
        if (exists) return prev;
        return [newTestimonial, ...prev];
      });
    }
    loadTestimonials();
  };

  return (
    <section id="testimonials" className="py-24 px-6 relative overflow-hidden">
      {/* Studio Cobalt Ambient Halo Framing Testimonials */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 72% 58% at 50% 48%, rgba(30, 75, 133, 0.16) 0%, rgba(23, 62, 115, 0.08) 54%, transparent 82%)",
        }}
      />

      {/* Bespoke 3D Fluid Silk Resonance Waves & Luminous Aurora Backdrop */}
      <ResonanceWave3D />

      <div className="max-w-[1160px] mx-auto relative z-10">
        <div className="text-center mb-16">
          <div className="eyebrow-label mb-3 justify-center">What People Say</div>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl text-[#F8FAFC] tracking-tight mb-4">
            Testimonials
          </h2>
          <p className="text-[#CBD8E8] font-body text-center max-w-xl mx-auto leading-relaxed">
            Genuine feedback from clients and collaborators I&apos;ve worked with.
          </p>
        </div>

        {/* Skeleton Loaders */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="surface-card rounded-[20px] p-7 animate-pulse flex flex-col justify-between h-64"
              >
                <div>
                  <div className="flex gap-1 mb-5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <div key={s} className="w-4 h-4 bg-[#A5C8F0]/15 rounded" />
                    ))}
                  </div>
                  <div className="space-y-2.5">
                    <div className="h-3.5 bg-[#A5C8F0]/12 rounded w-full" />
                    <div className="h-3.5 bg-[#A5C8F0]/12 rounded w-5/6" />
                  </div>
                </div>
                <div className="flex items-center gap-3 pt-5 border-t border-[rgba(165,200,240,0.12)] mt-6">
                  <div className="w-11 h-11 rounded-full bg-[#A5C8F0]/15 shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 bg-[#A5C8F0]/12 rounded w-1/2" />
                    <div className="h-3 bg-[#A5C8F0]/05 rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error Banner */}
        {!loading && fetchError && (
          <div className="text-center py-10 px-6 mb-12 surface-card rounded-2xl max-w-xl mx-auto">
            <p className="text-[#CBD8E8] font-body text-sm leading-relaxed">
              {fetchError}
            </p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !fetchError && testimonials.length === 0 && (
          <div className="max-w-xl mx-auto mb-16 text-center">
            <div className="rounded-[24px] border border-dashed border-[#A5C8F0]/28 bg-[rgba(11,24,43,0.72)] backdrop-blur-md p-10 sm:p-12 shadow-[inset_0_1px_0_rgba(214,233,255,0.09)]">
              <span className="eyebrow-label text-xs mb-3 justify-center">No reviews yet</span>
              <h3 className="font-heading font-bold text-xl sm:text-2xl text-[#F8FAFC] mb-2">
                Be the first to leave feedback
              </h3>
              <p className="text-[#CBD8E8] font-body text-sm leading-relaxed mb-6">
                Have we collaborated on an AI solution, project, or contract? Share your thoughts below.
              </p>
              <button
                type="button"
                onClick={() => {
                  formRef.current?.scrollIntoView({ behavior: "smooth" });
                }}
                className="btn-primary-luxury px-7 py-3 rounded-full text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Write a Review
              </button>
            </div>
          </div>
        )}

        {/* Testimonials List */}
        {!loading && !fetchError && testimonials.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-16">
            {testimonials.map((t, index) => {
              const subtitle = [t.role, t.company].filter(Boolean).join(" · ");
              const initials = getInitials(t.name);

              return (
                <motion.div
                  key={t.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  className="surface-card rounded-[20px] p-7 sm:p-8 hover:border-[rgba(175,212,250,0.34)] hover:-translate-y-1 transition-all duration-300 shadow-[0_12px_35px_rgba(2,8,18,0.5)] flex flex-col justify-between"
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between">
                      <StarRating rating={t.rating || 5} />
                      <span className="text-[#8A9FB8] text-xs font-mono">
                        Verified
                      </span>
                    </div>

                    <blockquote className="text-[#CBD8E8] font-body text-sm sm:text-base leading-relaxed mb-6 italic">
                      &ldquo;{t.message}&rdquo;
                    </blockquote>
                  </div>

                  <div className="flex items-center gap-3 pt-5 border-t border-[rgba(165,200,240,0.12)] mt-2">
                    <div className="w-11 h-11 rounded-full bg-[#071221]/85 border border-[#A5C8F0]/30 flex items-center justify-center shrink-0 shadow-[0_0_12px_rgba(165,200,240,0.16)]">
                      <span className="text-[#CBE2FC] font-bold text-sm font-heading">
                        {initials}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[#F8FAFC] font-bold font-heading text-base truncate">
                        {t.name}
                      </p>
                      {subtitle && (
                        <p className="text-[#7FA6D4] text-xs font-body truncate mt-0.5">
                          {subtitle}
                        </p>
                      )}
                      {t.created_at && (
                        <p className="text-[#8A9FB8] text-xs font-body mt-0.5">
                          {formatDate(t.created_at)}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Submission Form Section */}
        <div ref={formRef} className="max-w-2xl mx-auto">
          <TestimonialForm onSuccess={handleTestimonialSubmitted} />
        </div>
      </div>
    </section>
  );
}
