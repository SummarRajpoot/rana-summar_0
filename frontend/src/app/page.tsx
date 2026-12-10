import { Download } from "lucide-react";
import { BrandIcon } from "@/components/icons/BrandIcon";
import { Navbar } from "@/components/Navbar";
import { HeroStagger, HeroReveal } from "@/components/HeroReveal";
import { TypewriterEyebrow } from "@/components/luxury/TypewriterEyebrow";
import { HeroPhoto } from "@/components/luxury/HeroPhoto";
import { RollButton } from "@/components/luxury/RollButton";
import { ReadStoryHeroButton } from "@/components/ReadStoryHeroButton";
import { NeuralCore3D } from "@/components/three-d/NeuralCore3D";
import { TechMarquee, LargeWordsMarquee } from "@/components/luxury/MarqueeBands";
import { EducationSection } from "@/components/luxury/EducationSection";
import { ExperienceSection } from "@/components/luxury/ExperienceSection";
import { AboutSection } from "@/components/luxury/AboutSection";
import { MySelfSection } from "@/components/MySelfSection";
import { SkillsSection } from "@/components/SkillsSection";
import { ServicesSection } from "@/components/ServicesSection";
import { ProjectsSection } from "@/components/luxury/ProjectsSection";
import { CertificatesSection } from "@/components/luxury/CertificatesSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactSection } from "@/components/ContactSection";
import { FooterSection } from "@/components/luxury/FooterSection";

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        {/* ── 1. HERO ──────────────────────────────────────────── */}
        <section
          id="home"
          className="min-h-screen flex flex-col justify-center px-6 pt-32 sm:pt-36 pb-16 relative overflow-hidden border-b border-[rgba(165,200,240,0.12)]"
        >
          {/* Studio Cobalt Hero Backdrop + Luminous Horizon Floor Mist */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 75% 65% at 50% 35%, rgba(41, 91, 153, 0.24) 0%, rgba(23, 62, 115, 0.18) 38%, rgba(10, 31, 61, 0.12) 65%, rgba(4, 11, 20, 0) 88%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-56"
            style={{
              background:
                "radial-gradient(ellipse 68% 60% at 50% 100%, rgba(148, 194, 242, 0.22) 0%, rgba(23, 62, 115, 0.08) 52%, transparent 80%)",
            }}
          />

          {/* Domain-Specific 3D Glowing Neural Agent Network Canvas */}
          <NeuralCore3D />

          <HeroStagger className="relative z-10 w-full max-w-[1160px] mx-auto flex flex-col-reverse md:flex-row items-center justify-between gap-12 md:gap-16">
            <HeroReveal className="flex-1 flex flex-col items-center md:items-start text-center md:text-left">
              <TypewriterEyebrow text="FULL-STACK AI DEVELOPER" className="mb-6" />

              <h1 className="font-heading font-light text-[clamp(3rem,7.2vw,5.75rem)] leading-[1.03] tracking-[-0.035em] text-[#F8FAFC] mb-6">
                <span className="block overflow-hidden">
                  <span className="inline-block">
                    Rana{" "}
                    <span className="font-normal accent-shimmer drop-shadow-[0_0_24px_rgba(165,200,240,0.28)]">
                      Summar
                    </span>
                  </span>
                </span>
              </h1>

              <p className="font-body font-light text-[clamp(1.0625rem,1.45vw,1.2rem)] leading-[1.7] text-[#CBD8E8] max-w-[36rem] mb-9">
                Final-year BS Software Engineering student at the University of Agriculture, Faisalabad, and freelance Full-Stack AI Developer. I design, build and deploy AI agents and full-stack web applications with <strong className="font-medium text-[#F8FAFC]">Next.js</strong>, <strong className="font-medium text-[#F8FAFC]">FastAPI</strong>, <strong className="font-medium text-[#F8FAFC]">LangChain</strong> and <strong className="font-medium text-[#F8FAFC]">LangGraph</strong>.
              </p>

              {/* Clean 2 Primary CTAs Side-by-Side */}
              <div className="flex flex-col sm:flex-row flex-wrap items-center gap-3.5 w-full sm:w-auto">
                <RollButton href="#projects" variant="primary">
                  View Projects →
                </RollButton>
                <ReadStoryHeroButton />
              </div>

              {/* Subtle Minimal Inline Micro-Bar: Fiverr ↗ · Upwork ↗ · Download CV ↓ */}
              <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-2 text-xs sm:text-[13px] font-medium text-[#8A9FB8]">
                <a
                  href="https://www.fiverr.com/rana_summar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#F8FAFC] transition-colors"
                >
                  <BrandIcon name="Fiverr" size={20} />
                  <span>Fiverr</span>
                  <span aria-hidden="true" className="text-[#7FA6D4]">
                    ↗
                  </span>
                </a>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <a
                  href="https://www.upwork.com/freelancers/ranasummar"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#F8FAFC] transition-colors"
                >
                  <BrandIcon name="Upwork" size={18} />
                  <span>Upwork</span>
                  <span aria-hidden="true" className="text-[#7FA6D4]">
                    ↗
                  </span>
                </a>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <a
                  href="/cv/rana-summar-cv.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex items-center gap-1.5 hover:text-[#F8FAFC] transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#A5C8F0]" aria-hidden="true" />
                  <span>Download CV</span>
                  <span aria-hidden="true" className="text-[#7FA6D4]">
                    ↓
                  </span>
                </a>
              </div>

              {/* Sub Metadata Row */}
              <div className="mt-5 flex flex-wrap items-center justify-center md:justify-start gap-x-3.5 gap-y-2 font-body font-normal text-xs tracking-[0.02em] text-[#8A9FB8]/90">
                <span>Hafizabad, Pakistan</span>
                <span className="hidden sm:inline-block w-px h-3 bg-white/20" aria-hidden="true" />
                <span>Freelance on Fiverr</span>
                <span className="hidden sm:inline-block w-px h-3 bg-white/20" aria-hidden="true" />
                <span>BS Software Engineering, UAF</span>
              </div>
            </HeroReveal>

            {/* Profile Photo */}
            <HeroReveal>
              <HeroPhoto />
            </HeroReveal>
          </HeroStagger>

          {/* Animated Scroll Cue */}
          <div className="relative z-10 w-full flex justify-center mt-14 mb-2">
            <a
              href="#education"
              aria-label="Scroll down to Education"
              className="flex flex-col items-center gap-2 text-[#8A9FB8] hover:text-[#A5C8F0] transition-colors group"
            >
              <div className="w-6 h-10 rounded-full border-[1.5px] border-[rgba(154,194,240,0.22)] bg-[rgba(11,24,43,0.55)] backdrop-blur-sm group-hover:border-[#A5C8F0]/55 flex items-start justify-center p-1.5 transition-colors shadow-[inset_0_1px_0_rgba(214,233,255,0.09)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#A5C8F0] shadow-[0_0_8px_rgba(165,200,240,0.75)] animate-[bounce_2s_infinite]" />
              </div>
            </a>
          </div>
        </section>

        {/* ── TECH MARQUEE BAND (a) ────────────────────────────── */}
        <TechMarquee />

        <div className="divide-y divide-[rgba(165,200,240,0.12)]">
          {/* ── 2. EDUCATION ─────────────────────────────────────── */}
          <EducationSection />

          {/* ── 3. WORK EXPERIENCE ───────────────────────────────── */}
          <ExperienceSection />

          {/* ── 4. ABOUT ME ──────────────────────────────────────── */}
          <AboutSection />

          {/* ── 5. MY SELF ───────────────────────────────────────── */}
          <MySelfSection />

          {/* ── 6. SKILLS ────────────────────────────────────────── */}
          <SkillsSection />

          {/* ── LARGE WORDS MARQUEE BAND (b) ─────────────────────── */}
          <LargeWordsMarquee />

          {/* ── 7. SERVICES & METHODOLOGY & CTA ─────────────────── */}
          <ServicesSection />

          {/* ── 8. FEATURED PROJECTS ─────────────────────────────── */}
          <ProjectsSection />

          {/* ── 9. CERTIFICATES & VERIFICATION ───────────────────── */}
          <CertificatesSection />

          {/* ── 10. TESTIMONIALS ─────────────────────────────────── */}
          <TestimonialsSection />

          {/* ── 11. CONTACT & AVAILABILITY ───────────────────────── */}
          <ContactSection />

          {/* ── 12. FOOTER ───────────────────────────────────────── */}
          <FooterSection />
        </div>
      </main>
    </>
  );
}