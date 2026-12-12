"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, ExternalLink, Download, ShieldCheck, Award, Copy, Check, Eye } from "lucide-react";
import { BrandIcon } from "@/components/icons/BrandIcon";
import { Counter } from "@/components/motion/Counter";
import { CredentialVault3D } from "@/components/three-d/CredentialVault3D";
import { Certificate, certificatesData } from "@/data/certificates";

export type { Certificate };

export function CertificatesSection() {
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;

  const copyToClipboard = (id: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(id);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  useEffect(() => {
    if (!selectedCert) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedCert(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedCert]);

  useEffect(() => {
    if (selectedCert) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [selectedCert]);

  const totalCertifications = certificatesData.length;
  const totalInstitutions = new Set(certificatesData.map((c) => c.issuer)).size;

  return (
    <section id="certificates" className="py-24 px-6 relative overflow-hidden">
      {/* Studio Cobalt Ambient Halo Behind Credentials */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 70% 56% at 50% 45%, rgba(30, 75, 133, 0.16) 0%, rgba(23, 62, 115, 0.07) 54%, transparent 82%)",
        }}
      />

      {/* Bespoke 3D Holographic Vault Shields & Laser Verification Backdrop */}
      <CredentialVault3D />

      <div className="max-w-[1160px] mx-auto relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="eyebrow-label mb-3 justify-center">Credentials</div>
          <h2 className="font-heading font-bold text-3xl sm:text-4xl md:text-5xl text-[#F8FAFC] tracking-tight">
            Certificates &amp; Verification
          </h2>
        </div>

        {/* Horizontal Drag Carousel */}
        <div className="relative mb-20">
          <p className="text-xs text-[#8A9FB8] font-body text-center mb-4 sm:hidden">
            Swipe sideways to explore &rarr;
          </p>

          <motion.div
            ref={carouselRef}
            data-cursor="drag"
            className="flex gap-6 overflow-x-auto pb-8 pt-2 no-scrollbar cursor-grab active:cursor-grabbing select-none"
            whileTap={{ cursor: "grabbing" }}
          >
            {certificatesData.map((cert, index) => {
              const isNewest = index === 0;
              return (
                <motion.div
                  key={cert.id}
                  layoutId={`cert-card-${cert.id}`}
                  onClick={() => setSelectedCert(cert)}
                  whileHover={{ y: -6, transition: { duration: 0.25 } }}
                  className={`shrink-0 w-[290px] sm:w-[350px] surface-card rounded-[20px] p-5 flex flex-col justify-between transition-all duration-300 cursor-pointer group relative overflow-hidden ${isNewest
                    ? "border-[#A5C8F0]/35 shadow-[0_0_28px_rgba(165,200,240,0.16)] hover:shadow-[0_0_40px_rgba(165,200,240,0.25)] hover:border-[#A5C8F0]/55"
                    : "hover:border-[rgba(175,212,250,0.34)] shadow-[0_12px_40px_rgba(2,8,18,0.55)] hover:shadow-[0_20px_50px_rgba(148,194,242,0.16)]"
                    }`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#CBE2FC]/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-t-[20px] shadow-[0_0_12px_rgba(165,200,240,0.5)]"
                  />

                  {/* GPU Diagonal Holographic Glass Sheen on Hover */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#E6F2FF]/12 to-transparent group-hover:translate-x-[380%] transition-transform duration-1000 ease-out z-20"
                  />

                  <div>
                    {/* Top Badges / Tags */}
                    {(cert.badge || cert.result) && (
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        {cert.badge && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold tracking-wide uppercase bg-[#173E73]/35 text-[#A5C8F0] border border-[#A5C8F0]/30 shadow-sm">
                            <Award className="w-3 h-3" />
                            {cert.badge}
                          </span>
                        )}
                        {cert.result && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold tracking-wide uppercase bg-[#A5C8F0]/15 text-[#CBE2FC] border border-[#A5C8F0]/30">
                            {cert.result}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Certificate Thumbnail (3:4 for portrait hackathon cert, h-44 for others) */}
                    <div
                      className={`relative w-full ${cert.badge === "Hackathon" ? "aspect-[3/4]" : "h-44"
                        } rounded-xl overflow-hidden bg-[#06101F] mb-4 border border-[rgba(154,194,240,0.16)]`}
                    >
                      <Image
                        src={cert.image}
                        alt={cert.title}
                        fill
                        sizes="350px"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#040B14]/75 to-transparent" />
                      <span className="absolute bottom-2.5 right-2.5 text-[11px] font-semibold text-[#CBE2FC] bg-[#06101F]/88 px-2.5 py-1 rounded-full border border-[#A5C8F0]/25 backdrop-blur-sm flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </span>
                    </div>

                    <h3 className="font-heading font-bold text-base sm:text-lg text-[#F8FAFC] mb-1 line-clamp-2 group-hover:text-[#CBE2FC] transition-colors">
                      {cert.title}
                    </h3>
                    <p className="inline-flex items-center gap-1.5 text-[#7FA6D4] text-xs font-semibold mb-1">
                      <BrandIcon name={cert.issuer} size={13} onDark />
                      <span>{cert.issuer}</span>
                    </p>
                    <p className="text-[#8A9FB8] text-xs mb-3">{cert.date}</p>
                    <p className="text-[#CBD8E8] text-xs line-clamp-2 leading-relaxed">
                      {cert.description}
                    </p>

                    {/* Credential ID Line with Copy Button */}
                    {cert.credentialId && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center justify-between gap-2 mt-3 p-2 rounded-lg bg-[#071221]/85 border border-[rgba(154,194,240,0.15)] text-[11px] font-mono"
                      >
                        <div className="truncate text-[#8A9FB8]">
                          <span className="text-[#7FA6D4] font-semibold">ID:</span>{" "}
                          <span className="text-[#F8FAFC] select-all">{cert.credentialId}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(cert.credentialId!)}
                          className="shrink-0 text-[#A5C8F0] hover:text-[#F8FAFC] p-1 rounded hover:bg-[#A5C8F0]/15 transition-colors flex items-center gap-1 cursor-pointer"
                          title="Copy Credential ID"
                          aria-label="Copy Credential ID"
                        >
                          {copiedId === cert.credentialId ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#CBE2FC]" />
                              <span className="text-[10px] text-[#CBE2FC] font-sans">Copied</span>
                            </>
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Card Actions: View Certificate & Download PDF */}
                  <div className="mt-4 pt-3 border-t border-[rgba(165,200,240,0.12)] flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCert(cert)}
                      className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold bg-[#173E73]/35 text-[#CBE2FC] hover:bg-[#295B99]/40 hover:text-[#F8FAFC] border border-[#A5C8F0]/25 hover:border-[#A5C8F0]/45 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Certificate</span>
                    </button>
                    {cert.pdf && (
                      <a
                        href={cert.pdf}
                        download
                        onClick={(e) => e.stopPropagation()}
                        className="py-2 px-3 rounded-xl text-xs font-semibold border border-[rgba(154,194,240,0.18)] hover:border-[#A5C8F0]/45 hover:bg-white/[0.06] text-[#CBD8E8] hover:text-[#F8FAFC] flex items-center justify-center gap-1.5 transition-all"
                        title="Download PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </a>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>

        {/* ── VERIFICATION STATS BLOCK ────────────────────────── */}
        <div className="surface-card rounded-[24px] p-8 sm:p-12 shadow-[0_16px_50px_rgba(2,8,18,0.6)] relative overflow-hidden">
          {/* Subtle Animated Glowing Hairline Accent along Top Border */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#A5C8F0]/35 to-transparent overflow-hidden"
          >
            {!prefersReducedMotion && (
              <motion.div
                animate={{ x: ["-40%", "140%"] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", repeatDelay: 1.5 }}
                className="will-change-transform w-1/3 h-full bg-gradient-to-r from-transparent via-[#E6F2FF]/90 to-transparent shadow-[0_0_12px_rgba(203,226,252,0.8)]"
              />
            )}
          </div>
          <div className="text-center max-w-xl mx-auto mb-10">
            <div className="flex items-center justify-center gap-2 text-[#7FA6D4] mb-2">
              <ShieldCheck className="w-5 h-5 text-[#7FA6D4]" />
              <span className="font-heading font-bold text-sm tracking-wider uppercase">
                Verified Credentials
              </span>
            </div>
            <p className="text-[#CBD8E8] text-sm leading-relaxed">
              Every course and award is backed by official digital certificates and institution verifications.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div className="p-4 rounded-2xl bg-[#071221]/75 border border-[rgba(154,194,240,0.15)]">
              <div className="font-heading font-bold text-3xl sm:text-4xl text-[#F8FAFC] mb-1">
                <Counter value={totalCertifications} suffix="+" />
              </div>
              <div className="text-xs sm:text-sm font-body text-[#8A9FB8]">
                Certifications
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#071221]/75 border border-[rgba(154,194,240,0.15)]">
              <div className="font-heading font-bold text-3xl sm:text-4xl text-[#CBE2FC] mb-1">
                <Counter value={totalInstitutions} />
              </div>
              <div className="text-xs sm:text-sm font-body text-[#8A9FB8]">
                Institutions
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#071221]/75 border border-[rgba(154,194,240,0.15)]">
              <div className="font-heading font-bold text-3xl sm:text-4xl text-[#F8FAFC] mb-1">
                <Counter value={2026} />
              </div>
              <div className="text-xs sm:text-sm font-body text-[#8A9FB8]">
                Active &amp; Current
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#071221]/75 border border-[rgba(154,194,240,0.15)]">
              <div className="font-heading font-bold text-3xl sm:text-4xl text-[#A5C8F0] mb-1">
                <Counter value={100} suffix="%" />
              </div>
              <div className="text-xs sm:text-sm font-body text-[#8A9FB8]">
                Verified Authenticity
              </div>
            </div>
          </div>
        </div>

        {/* ── SHARED-ELEMENT MODAL (layoutId) ─────────────────── */}
        <AnimatePresence>
          {selectedCert && (
            <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedCert(null)}
                className="fixed inset-0 bg-[#040B14]/88 backdrop-blur-md"
              />

              {/* Modal Card */}
              <motion.div
                layoutId={`cert-card-${selectedCert.id}`}
                className="relative z-10 w-full max-w-3xl max-h-[92vh] overflow-y-auto surface-card rounded-[24px] p-6 sm:p-8 border border-[rgba(154,194,240,0.28)] shadow-[0_24px_80px_rgba(0,0,0,0.85)] my-auto"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  className="absolute top-5 right-5 w-9 h-9 rounded-full bg-[#071221]/90 border border-[rgba(154,194,240,0.22)] text-[#F8FAFC] hover:text-[#A5C8F0] hover:border-[#A5C8F0] flex items-center justify-center transition-all cursor-pointer z-20"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* PDF Viewer with Small-Screen Fallback */}
                {selectedCert.pdf ? (
                  <div className="mb-6">
                    {/* Desktop / Large Screen: PDF embed with toolbar=0&view=FitH */}
                    <div className="hidden sm:block relative w-full h-[520px] rounded-xl overflow-hidden bg-[#040B14] border border-[rgba(154,194,240,0.18)]">
                      <object
                        data={`${selectedCert.pdf}#toolbar=0&view=FitH`}
                        type="application/pdf"
                        className="w-full h-full"
                      >
                        <div className="relative w-full h-full">
                          <Image
                            src={selectedCert.image}
                            alt={selectedCert.title}
                            fill
                            className="object-contain"
                          />
                        </div>
                      </object>
                    </div>

                    {/* Small / Mobile Screen Fallback */}
                    <div className="block sm:hidden relative w-full h-64 rounded-xl overflow-hidden bg-[#040B14] border border-[rgba(154,194,240,0.18)]">
                      <Image
                        src={selectedCert.image}
                        alt={selectedCert.title}
                        fill
                        className="object-contain"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="relative w-full h-64 sm:h-84 rounded-xl overflow-hidden bg-[#040B14] mb-6 border border-[rgba(154,194,240,0.18)]">
                    <Image
                      src={selectedCert.image}
                      alt={selectedCert.title}
                      fill
                      className="object-contain"
                    />
                  </div>
                )}

                <div className="space-y-4">
                  {/* Badge & Type */}
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedCert.badge && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold tracking-wide uppercase bg-[#173E73]/35 text-[#A5C8F0] border border-[#A5C8F0]/30">
                        <Award className="w-3 h-3" />
                        {selectedCert.badge}
                      </span>
                    )}
                    {selectedCert.result && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold tracking-wide uppercase bg-[#A5C8F0]/15 text-[#CBE2FC] border border-[#A5C8F0]/30">
                        {selectedCert.result}
                      </span>
                    )}
                    {selectedCert.type && (
                      <span className="text-xs font-mono text-[#8A9FB8] bg-[#071221]/80 px-2.5 py-0.5 rounded-full border border-[rgba(154,194,240,0.15)]">
                        {selectedCert.type}
                      </span>
                    )}
                  </div>

                  {/* Issuer & Date */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[#7FA6D4] text-xs font-semibold uppercase tracking-wider">
                      <BrandIcon name={selectedCert.issuer} size={14} onDark />
                      <span>{selectedCert.issuer}</span>
                    </span>
                    <span className="text-[#8A9FB8] text-xs font-mono">{selectedCert.date}</span>
                  </div>

                  <h3 className="font-heading font-bold text-xl sm:text-2xl text-[#F8FAFC]">
                    {selectedCert.title}
                  </h3>

                  <p className="font-body text-[#CBD8E8] text-sm leading-relaxed">
                    {selectedCert.description}
                  </p>

                  {/* Credential ID with Copy in Modal */}
                  {selectedCert.credentialId && (
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#071221]/85 border border-[rgba(154,194,240,0.16)] font-mono text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-[#7FA6D4] font-semibold">Credential ID:</span>
                        <span className="text-[#F8FAFC] select-all">{selectedCert.credentialId}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(selectedCert.credentialId!)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#173E73]/35 text-[#CBE2FC] hover:bg-[#295B99]/45 hover:text-[#F8FAFC] border border-[#A5C8F0]/25 text-xs transition-colors cursor-pointer"
                      >
                        {copiedId === selectedCert.credentialId ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#CBE2FC]" />
                            <span className="text-[#CBE2FC]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy ID</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  {/* Project Strip in Modal */}
                  {selectedCert.project && (
                    <div className="p-4 rounded-xl bg-[#071221]/75 border border-[rgba(154,194,240,0.15)] space-y-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono text-[#8A9FB8] uppercase tracking-wider">
                          Associated Project:
                        </span>
                        <span className="text-sm font-semibold text-[#F8FAFC]">
                          {selectedCert.project}
                        </span>
                      </div>
                      {selectedCert.links && (
                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          {selectedCert.links.demo && (
                            <a
                              href={selectedCert.links.demo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#173E73]/35 text-[#CBE2FC] hover:bg-[#295B99]/45 hover:text-[#F8FAFC] border border-[#A5C8F0]/25 hover:border-[#A5C8F0]/50 transition-all"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Live Demo</span>
                            </a>
                          )}
                          {selectedCert.links.github && (
                            <a
                              href={selectedCert.links.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/[0.06] text-[#F8FAFC] hover:text-[#CBE2FC] border border-[rgba(154,194,240,0.18)] hover:border-[#A5C8F0]/45 transition-all"
                            >
                              <BrandIcon name="GitHub" size={14} onDark />
                              <span>GitHub</span>
                            </a>
                          )}
                          {selectedCert.links.linkedin && (
                            <a
                              href={selectedCert.links.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0A66C2]/20 text-[#CBE2FC] hover:bg-[#0A66C2]/30 border border-[#0A66C2]/40 transition-all"
                            >
                              <BrandIcon name="LinkedIn" size={14} />
                              <span>LinkedIn Post</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* PDF Action Buttons */}
                  {selectedCert.pdf && (
                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <a
                        href={selectedCert.pdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 btn-primary-luxury px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-md"
                      >
                        <ExternalLink className="w-4 h-4" />
                        <span>Open Official PDF</span>
                      </a>
                      <a
                        href={selectedCert.pdf}
                        download
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-white/[0.06] border border-[#A5C8F0]/25 hover:border-[#A5C8F0]/45 hover:bg-white/[0.11] text-[#F8FAFC] transition-all"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download PDF</span>
                      </a>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

