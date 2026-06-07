import { useState, useEffect, useRef } from "react";
import { supabase } from "./lib/supabase";
// ─── GLOBAL CSS ───────────────────────────────────────────────────────────────
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Figtree:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html{scroll-behavior:smooth;}
:root{
  --bg:#08090C;--bg1:#0F1015;--bg2:#161820;
  --border:rgba(255,255,255,0.07);--border-em:rgba(255,255,255,0.14);
  --text:#EDEEF0;--muted:rgba(237,238,240,0.48);--subtle:rgba(237,238,240,0.22);
  --accent:#3D7FFF;--accent-glow:rgba(61,127,255,0.18);
  --accent-muted:rgba(61,127,255,0.1);--accent-em:rgba(61,127,255,0.28);
}
body{font-family:'Figtree',-apple-system,sans-serif;background:var(--bg);color:var(--text);-webkit-font-smoothing:antialiased;overflow-x:hidden;}
.syne{font-family:'Syne',sans-serif;}
::-webkit-scrollbar{width:5px;}::-webkit-scrollbar-track{background:var(--bg);}::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.1);border-radius:3px;}
@keyframes fadeUp{from{opacity:0;transform:translateY(26px);}to{opacity:1;transform:translateY(0);}}
@keyframes dotPulse{0%,100%{opacity:0.5;}50%{opacity:1;}}
@keyframes grain{0%,100%{transform:translate(0,0);}10%{transform:translate(-2%,-3%);}30%{transform:translate(3%,2%);}50%{transform:translate(-1%,4%);}70%{transform:translate(2%,-1%);}90%{transform:translate(-3%,1%);}}
.dot-grid{background-image:radial-gradient(rgba(255,255,255,0.065) 1px,transparent 1px);background-size:28px 28px;}
.grid-card{cursor:default;transition:background 0.2s ease;}
.grid-card:hover{background:rgba(61,127,255,0.05)!important;}
.hover-card{cursor:default;transition:transform 0.22s ease,box-shadow 0.22s ease,border-color 0.22s ease;}
.hover-card:hover{transform:translateY(-3px);box-shadow:0 16px 48px rgba(0,0,0,0.45),0 0 0 1px var(--accent-muted);border-color:var(--accent-em)!important;}
input,textarea,select{font-family:'Figtree',sans-serif;font-size:15px;background:rgba(255,255,255,0.035);border:1px solid var(--border);border-radius:8px;color:var(--text);padding:12px 14px;width:100%;outline:none;transition:border-color 0.2s,box-shadow 0.2s;appearance:none;}
input::placeholder,textarea::placeholder{color:var(--subtle);}
input:focus,textarea:focus,select:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-glow);}
select{cursor:pointer;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' stroke='rgba(255,255,255,0.28)' viewBox='0 0 24 24'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;background-size:16px;padding-right:38px;}
select option{background:#1A1B20;}
.grain-overlay{position:fixed;inset:0;pointer-events:none;z-index:999;opacity:0.02;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E");background-size:200px 200px;}
`;

// ─── HOOKS ────────────────────────────────────────────────────────────────────
function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView];
}

function useWindowWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1200);
  useEffect(() => {
    const h = () => setW(window.innerWidth);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);
  return w;
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

function fadeIn(visible, delay = 0) {
  return {
    opacity: visible ? 1 : 0,
    transform: visible ? "translateY(0)" : "translateY(26px)",
    transition: `opacity 0.68s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.68s cubic-bezier(0.16,1,0.3,1) ${delay}s`,
  };
}

// ─── PRIMITIVES ───────────────────────────────────────────────────────────────
const ArrowRight = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CheckIcon = () => (
  <div style={{ width: 20, height: 20, borderRadius: "50%", background: "var(--accent-muted)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
      <path d="M2 5l2 2 4-4" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

function BtnPrimary({ children, onClick, style = {}, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: "var(--accent)", color: "#fff", border: "none", borderRadius: 8,
        padding: "13px 24px", fontFamily: "Figtree, sans-serif", fontSize: 15,
        fontWeight: 600, letterSpacing: "-0.01em", cursor: disabled ? "default" : "pointer",
        display: "inline-flex", alignItems: "center", gap: 8,
        transition: "all 0.2s ease", opacity: disabled ? 0.65 : 1, ...style,
      }}
      onMouseEnter={e => { if (!disabled) { Object.assign(e.currentTarget.style, { background: "#5590FF", transform: "translateY(-1px)", boxShadow: "0 8px 28px rgba(61,127,255,0.38)" }); }}}
      onMouseLeave={e => { Object.assign(e.currentTarget.style, { background: "var(--accent)", transform: "", boxShadow: "" }); }}
    >{children}</button>
  );
}

function BtnGhost({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "transparent", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8,
        padding: "13px 24px", fontFamily: "Figtree, sans-serif", fontSize: 15, fontWeight: 500,
        cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 8, transition: "all 0.2s ease",
      }}
      onMouseEnter={e => Object.assign(e.currentTarget.style, { borderColor: "var(--border-em)", background: "rgba(255,255,255,0.04)" })}
      onMouseLeave={e => Object.assign(e.currentTarget.style, { borderColor: "var(--border)", background: "transparent" })}
    >{children}</button>
  );
}

const Label = ({ children }) => (
  <span className="syne" style={{ display: "block", fontSize: 11, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--subtle)", marginBottom: 18 }}>
    {children}
  </span>
);

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useWindowWidth() < 768;

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const navLinks = [["Services", "services"], ["Process", "process"], ["Industries", "industries"], ["Why Us", "why"]];

  return (
    <>
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, height: 64,
        padding: "0 clamp(20px, 4vw, 40px)", display: "flex", alignItems: "center", justifyContent: "space-between",
        background: scrolled ? "rgba(8,9,12,0.92)" : "transparent",
        backdropFilter: scrolled ? "blur(24px) saturate(1.6)" : "none",
        borderBottom: scrolled ? "1px solid var(--border)" : "1px solid transparent",
        transition: "all 0.4s cubic-bezier(0.16,1,0.3,1)",
      }}>
        {/* Logo */}
        <button onClick={() => scrollTo("hero")} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 10, padding: 0 }}>
          <div style={{ width: 32, height: 32, background: "var(--accent)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path d="M2.5 12.5L7.5 2.5L12.5 12.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M4.5 9h6" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </div>
          <span className="syne" style={{ fontSize: 18, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.025em" }}>AmbiSoft</span>
        </button>

        {/* Desktop nav */}
        {!isMobile && (
          <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
            {navLinks.map(([label, id]) => (
              <button key={id} onClick={() => scrollTo(id)} style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(237,238,240,0.52)", fontSize: 14, fontWeight: 500, fontFamily: "Figtree, sans-serif", letterSpacing: "-0.01em", transition: "color 0.2s", padding: "4px 0" }}
                onMouseEnter={e => e.target.style.color = "var(--text)"}
                onMouseLeave={e => e.target.style.color = "rgba(237,238,240,0.52)"}
              >{label}</button>
            ))}
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {!isMobile && (
            <BtnPrimary onClick={() => scrollTo("contact")} style={{ padding: "10px 18px", fontSize: 14 }}>
              Book a Call <ArrowRight />
            </BtnPrimary>
          )}
          {isMobile && (
            <button onClick={() => setMobileOpen(o => !o)} style={{ background: "none", border: "none", cursor: "pointer", padding: 8, display: "flex", flexDirection: "column", gap: 5, alignItems: "center" }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 22, height: 1.5, background: "var(--text)", borderRadius: 2,
                  transition: "all 0.25s ease",
                  transform: mobileOpen && i === 1 ? "rotate(45deg) translate(4.5px, 4.5px)" : mobileOpen && i === 2 ? "rotate(-45deg) translate(4.5px, -4.5px)" : "none",
                  opacity: mobileOpen && i === 0 ? 0 : 1,
                }} />
              ))}
            </button>
          )}
        </div>
      </nav>

      {/* Mobile dropdown */}
      {isMobile && mobileOpen && (
        <div style={{
          position: "fixed", top: 64, left: 0, right: 0, zIndex: 49,
          background: "rgba(8,9,12,0.98)", backdropFilter: "blur(24px)",
          borderBottom: "1px solid var(--border)", padding: "24px 28px 36px",
          display: "flex", flexDirection: "column", gap: 4,
        }}>
          {[...navLinks, ["Contact", "contact"]].map(([label, id]) => (
            <button key={id} onClick={() => { scrollTo(id); setMobileOpen(false); }} style={{
              background: "none", border: "none", cursor: "pointer", color: "var(--text)",
              fontSize: 22, fontFamily: "Syne, sans-serif", fontWeight: 700, letterSpacing: "-0.025em",
              textAlign: "left", padding: "12px 0", borderBottom: "1px solid var(--border)",
            }}>{label}</button>
          ))}
          <BtnPrimary onClick={() => { scrollTo("contact"); setMobileOpen(false); }} style={{ marginTop: 20, justifyContent: "center" }}>
            Book a Discovery Call <ArrowRight />
          </BtnPrimary>
        </div>
      )}
    </>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────────
function Hero() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLoaded(true), 80); return () => clearTimeout(t); }, []);

  const metrics = [
    { value: "40%+", label: "Average admin time saved" },
    { value: "3×", label: "Faster client onboarding" },
    { value: "100%", label: "Custom to your business" },
    { value: "24/7", label: "Systems that work without you" },
  ];

  return (
    <section id="hero" style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", padding: "96px clamp(20px,4vw,40px) 80px", overflow: "hidden" }}>
      <div className="dot-grid" style={{ position: "absolute", inset: 0, opacity: 0.55 }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 90% 55% at 50% -5%, rgba(61,127,255,0.16) 0%, transparent 70%)" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 240, background: "linear-gradient(to bottom, transparent, var(--bg))" }} />

      <div style={{ maxWidth: 1100, margin: "0 auto", width: "100%", position: "relative" }}>
        {/* Badge */}
        <div style={{ marginBottom: 28, ...fadeIn(loaded, 0) }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "var(--accent-muted)", border: "1px solid var(--accent-em)",
            color: "var(--accent)", padding: "6px 14px", borderRadius: 100,
            fontSize: 12, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase",
            fontFamily: "Figtree, sans-serif",
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent)", animation: "dotPulse 2s ease-in-out infinite", display: "inline-block" }} />
            Custom Software for Local Business
          </span>
        </div>

        {/* Headline */}
        <h1 className="syne" style={{
          fontSize: "clamp(44px, 7.8vw, 96px)",
          fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 0.96,
          color: "var(--text)", marginBottom: 28, maxWidth: 960,
          ...fadeIn(loaded, 0.08),
        }}>
          Turn Manual Processes<br />
          <span style={{ color: "var(--accent)" }}>Into Automated</span><br />
          Business Systems
        </h1>

        {/* Subtext */}
        <p style={{
          fontSize: "clamp(16px, 1.9vw, 20px)", color: "var(--muted)",
          lineHeight: 1.65, maxWidth: 560, marginBottom: 40,
          ...fadeIn(loaded, 0.17),
        }}>
          AmbiSoft identifies inefficiencies in your business and builds tailored software that eliminates manual work, saves time, reduces costs, and scales with you — without the enterprise price tag.
        </p>

        {/* CTAs */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, ...fadeIn(loaded, 0.25) }}>
          <BtnPrimary onClick={() => scrollTo("contact")}>Book a Discovery Call <ArrowRight /></BtnPrimary>
          <BtnGhost onClick={() => scrollTo("services")}>Explore Services</BtnGhost>
        </div>

        {/* Metrics */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          borderTop: "1px solid var(--border)", marginTop: 72, paddingTop: 40,
          ...fadeIn(loaded, 0.35),
        }}>
          {metrics.map(({ value, label }) => (
            <div key={label} style={{ paddingRight: 24, paddingBottom: 16 }}>
              <div className="syne" style={{ fontSize: "clamp(28px, 3.5vw, 40px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1, color: "var(--text)" }}>{value}</div>
              <div style={{ fontSize: 13, color: "var(--subtle)", marginTop: 7, lineHeight: 1.4 }}>{label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── PROBLEM ──────────────────────────────────────────────────────────────────
const PROBLEMS = [
  { emoji: "⏱", title: "Drowning in Admin", desc: "Hours lost to manual data entry, paperwork, and repetitive tasks — work that software should handle automatically while your team focuses on what matters." },
  { emoji: "📉", title: "Lost Leads & Revenue", desc: "Enquiries go cold, follow-ups are forgotten, and revenue leaks through the cracks of a manual sales and operations process." },
  { emoji: "📅", title: "Scheduling Chaos", desc: "Back-and-forth phone calls, double bookings, last-minute no-shows — your team wastes hours every single week to broken scheduling workflows." },
  { emoji: "📊", title: "Spreadsheet Hell", desc: "Critical business data locked in messy spreadsheets that break, duplicate, go out of date, and fail at the worst possible moments." },
  { emoji: "🔗", title: "Disconnected Tools", desc: "Your CRM doesn't talk to your calendar. Your invoicing doesn't connect to your jobs. Nothing integrates, so everything gets done twice." },
  { emoji: "👁", title: "No Business Visibility", desc: "You're running blind — no real-time dashboard, no performance data, no way to make fast and informed decisions about your business." },
];

function Problem() {
  const [ref, inView] = useInView();
  return (
    <section id="problem" style={{ borderTop: "1px solid var(--border)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "120px clamp(20px,4vw,40px)" }}>
        <div ref={ref}>
          <div style={fadeIn(inView, 0)}><Label>01 // The Problem</Label></div>
          <h2 className="syne" style={{ fontSize: "clamp(30px, 4.8vw, 56px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.08, marginBottom: 16, maxWidth: 680, ...fadeIn(inView, 0.07) }}>
            Your business is being held back<br />by <span style={{ color: "var(--accent)" }}>manual processes</span>
          </h2>
          <p style={{ color: "var(--muted)", fontSize: 17, lineHeight: 1.65, maxWidth: 500, marginBottom: 64, ...fadeIn(inView, 0.12) }}>
            Every hour your team spends on repetitive manual work is an hour not spent growing your business.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden" }}>
          {PROBLEMS.map((p, i) => <ProblemCard key={p.title} p={p} i={i} />)}
        </div>
      </div>
    </section>
  );
}

function ProblemCard({ p, i }) {
  const [ref, inView] = useInView(0.08);
  return (
    <div ref={ref} className="grid-card" style={{
      padding: "32px 28px", borderRight: "1px solid var(--border)", borderBottom: "1px solid var(--border)",
      background: "rgba(255,255,255,0.01)", ...fadeIn(inView, i * 0.055),
    }}>
      <div style={{ fontSize: 28, marginBottom: 16 }}>{p.emoji}</div>
      <h3 className="syne" style={{ fontSize: 17, fontWeight: 700, color: "var(--text)", marginBottom: 10, letterSpacing: "-0.02em" }}>{p.title}</h3>
      <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.68 }}>{p.desc}</p>
    </div>
  );
}

// ─── SERVICES ─────────────────────────────────────────────────────────────────
const SERVICES = [
  {
    num: "01", tag: "Web Presence", title: "Websites & Landing Pages",
    desc: "High-converting, fast-loading websites that position your business as a premium provider and turn visitors into paying clients. Built with modern technology and conversion principles from the ground up.",
    benefits: ["Conversion-optimised design", "Mobile-first & fully responsive", "SEO-ready architecture", "Integrated lead capture", "Performance-optimised loading"],
    examples: ["Trade business websites", "Medical & clinic sites", "Real estate agent profiles", "Restaurant & cafe sites", "High-converting landing pages"],
  },
  {
    num: "02", tag: "Automation", title: "Business Automation",
    desc: "Replace repetitive manual tasks with intelligent automated workflows — from booking confirmations to invoice generation, follow-up sequences, and everything in between.",
    benefits: ["Eliminate repetitive admin", "Automated client communications", "Multi-step workflow triggers", "System-to-system integrations", "Dramatic error rate reduction"],
    examples: ["Automated booking reminders", "Invoice & payment workflows", "Lead follow-up sequences", "Payroll processing automation", "Inventory alerts & reordering"],
  },
  {
    num: "03", tag: "Custom Systems", title: "Internal Business Systems",
    desc: "Custom CRMs, booking platforms, client portals, and dashboards built specifically around how your business actually operates — not how a generic template assumes it does.",
    benefits: ["Tailored to your exact workflow", "Real-time business visibility", "Team collaboration tools", "Client self-service portals", "Scalable architecture"],
    examples: ["Custom CRM systems", "Online booking platforms", "Secure client portals", "Inventory management systems", "Operations dashboards"],
  },
  {
    num: "04", tag: "AI & Intelligence", title: "AI-Powered Solutions",
    desc: "Harness artificial intelligence to handle customer enquiries, surface actionable insights, automate complex decisions, and give your team capabilities they never had before.",
    benefits: ["AI chat & support agents", "Intelligent document processing", "Predictive business analytics", "Smart scheduling & routing", "Automated data extraction"],
    examples: ["AI customer service bots", "Automated quote generation", "Smart scheduling assistants", "Business intelligence dashboards", "AI document processing"],
  },
];

function Services() {
  const [ref, inView] = useInView();
  const [active, setActive] = useState(0);
  const s = SERVICES[active];

  return (
    <section id="services" style={{ borderTop: "1px solid var(--border)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "120px clamp(20px,4vw,40px)" }}>
        <div ref={ref}>
          <div style={fadeIn(inView, 0)}><Label>02 // Services</Label></div>
          <h2 className="syne" style={{ fontSize: "clamp(30px, 4.8vw, 56px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.08, marginBottom: 16, ...fadeIn(inView, 0.07) }}>
            Everything you need to<br /><span style={{ color: "var(--accent)" }}>modernise your business</span>
          </h2>
          <p style={{ color: "var(--muted)", fontSize: 17, lineHeight: 1.65, maxWidth: 520, marginBottom: 48, ...fadeIn(inView, 0.12) }}>
            From a single landing page to a complete business management system — tailored exactly to what you need.
          </p>
        </div>

        {/* Service tabs */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 36 }}>
          {SERVICES.map((svc, i) => (
            <button key={svc.num} onClick={() => setActive(i)} style={{
              padding: "10px 18px", borderRadius: 8, cursor: "pointer",
              fontFamily: "Figtree, sans-serif", fontSize: 14, fontWeight: 600,
              background: active === i ? "var(--accent)" : "rgba(255,255,255,0.04)",
              color: active === i ? "#fff" : "rgba(237,238,240,0.5)",
              border: `1px solid ${active === i ? "var(--accent)" : "var(--border)"}`,
              transition: "all 0.2s ease", display: "flex", alignItems: "center", gap: 8,
            }}>
              <span className="syne" style={{ fontSize: 11, opacity: 0.75 }}>{svc.num}</span>
              {svc.title}
            </button>
          ))}
        </div>

        {/* Active service panel */}
        <div key={active} style={{
          display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden",
          animation: "fadeUp 0.35s cubic-bezier(0.16,1,0.3,1) forwards",
        }}>
          <div style={{ padding: 40, borderRight: "1px solid var(--border)", background: "rgba(255,255,255,0.025)" }}>
            <span style={{ display: "inline-block", fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--accent)", marginBottom: 18, fontFamily: "Figtree, sans-serif" }}>{s.tag}</span>
            <h3 className="syne" style={{ fontSize: "clamp(22px, 2.5vw, 28px)", fontWeight: 800, letterSpacing: "-0.025em", lineHeight: 1.15, marginBottom: 16 }}>{s.title}</h3>
            <p style={{ color: "var(--muted)", fontSize: 15, lineHeight: 1.72 }}>{s.desc}</p>
          </div>
          <div style={{ padding: 40, borderRight: "1px solid var(--border)", background: "rgba(255,255,255,0.01)" }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--subtle)", marginBottom: 22, fontFamily: "Figtree, sans-serif" }}>Key Benefits</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              {s.benefits.map(b => (
                <div key={b} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <CheckIcon />
                  <span style={{ color: "rgba(237,238,240,0.65)", fontSize: 14, lineHeight: 1.55, paddingTop: 1 }}>{b}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ padding: 40, background: "rgba(255,255,255,0.01)" }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--subtle)", marginBottom: 22, fontFamily: "Figtree, sans-serif" }}>What We Build</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {s.examples.map(e => (
                <div key={e} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "rgba(255,255,255,0.03)", borderRadius: 8, border: "1px solid var(--border)" }}>
                  <div style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--accent)", flexShrink: 0 }} />
                  <span style={{ color: "rgba(237,238,240,0.6)", fontSize: 13 }}>{e}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── PROCESS ──────────────────────────────────────────────────────────────────
const STEPS = [
  { num: "01", title: "Discovery", emoji: "🔍", desc: "We start by deeply understanding your business — workflows, pain points, team structure, goals, and the specific outcomes you need software to deliver. No assumptions, no shortcuts." },
  { num: "02", title: "Design", emoji: "✏️", desc: "We map out the solution architecture and user experience, giving you a clear visual blueprint before a single line of code is written. You see exactly what you're getting, and why." },
  { num: "03", title: "Development", emoji: "⚡", desc: "Our team builds your solution using modern, scalable technologies — with regular progress demos, check-ins, and updates so you're never left wondering what's happening." },
  { num: "04", title: "Deployment", emoji: "🚀", desc: "We handle the full launch — testing, configuration, team training, and go-live. Every detail is managed so there's zero disruption to your daily operations." },
  { num: "05", title: "Support", emoji: "🛡️", desc: "We're your long-term technology partner. Ongoing support, performance monitoring, improvements, and new features as your business grows and your needs evolve." },
];

function Process() {
  const [ref, inView] = useInView();
  return (
    <section id="process" style={{ borderTop: "1px solid var(--border)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "120px clamp(20px,4vw,40px)" }}>
        <div ref={ref}>
          <div style={fadeIn(inView, 0)}><Label>03 // Process</Label></div>
          <h2 className="syne" style={{ fontSize: "clamp(30px, 4.8vw, 56px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.08, marginBottom: 16, ...fadeIn(inView, 0.07) }}>
            How we build your<br /><span style={{ color: "var(--accent)" }}>perfect solution</span>
          </h2>
          <p style={{ color: "var(--muted)", fontSize: 17, lineHeight: 1.65, maxWidth: 520, marginBottom: 72, ...fadeIn(inView, 0.12) }}>
            A structured, transparent process that keeps you informed and in control — from first conversation to live system.
          </p>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {STEPS.map((step, i) => <ProcessStep key={step.num} step={step} i={i} />)}
        </div>
      </div>
    </section>
  );
}

function ProcessStep({ step, i }) {
  const [ref, inView] = useInView(0.08);
  return (
    <div ref={ref} style={{
      display: "flex", alignItems: "flex-start", gap: "clamp(20px, 3vw, 36px)",
      padding: "28px 0", borderBottom: "1px solid rgba(255,255,255,0.05)",
      ...fadeIn(inView, i * 0.07),
    }}>
      <div style={{
        width: 52, height: 52, flexShrink: 0,
        borderRadius: "50%", background: "var(--accent-muted)", border: "1px solid var(--accent-em)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <span className="syne" style={{ fontSize: 13, fontWeight: 700, color: "var(--accent)" }}>{step.num}</span>
      </div>
      <div style={{ flex: 1, paddingTop: 4 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <h3 className="syne" style={{ fontSize: "clamp(18px, 2vw, 22px)", fontWeight: 700, letterSpacing: "-0.02em" }}>{step.title}</h3>
          <span style={{ fontSize: 18 }}>{step.emoji}</span>
        </div>
        <p style={{ color: "var(--muted)", fontSize: 15, lineHeight: 1.68, maxWidth: 640 }}>{step.desc}</p>
      </div>
    </div>
  );
}

// ─── CTA BANNER ───────────────────────────────────────────────────────────────
function CTABanner() {
  const [ref, inView] = useInView();
  return (
    <section style={{ borderTop: "1px solid var(--border)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "80px clamp(20px,4vw,40px)" }}>
        <div ref={ref} style={{
          ...fadeIn(inView, 0),
          background: "linear-gradient(135deg, rgba(61,127,255,0.13) 0%, rgba(61,127,255,0.04) 60%, transparent 100%)",
          border: "1px solid var(--accent-em)", borderRadius: 18,
          padding: "clamp(40px, 6vw, 80px)",
          display: "flex", flexWrap: "wrap", gap: 36, alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <h2 className="syne" style={{ fontSize: "clamp(24px, 3.8vw, 46px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.12, marginBottom: 14 }}>
              Ready to stop working{" "}
              <em style={{ fontStyle: "italic", color: "var(--accent)" }}>in</em> your business<br />
              and start working{" "}
              <em style={{ fontStyle: "italic", color: "var(--accent)" }}>on</em> it?
            </h2>
            <p style={{ color: "var(--muted)", fontSize: 16, maxWidth: 440, lineHeight: 1.65 }}>
              Book a free 30-minute discovery call. We'll identify exactly where software can make the biggest impact in your business — no sales pitch, no commitment.
            </p>
          </div>
          <BtnPrimary onClick={() => scrollTo("contact")} style={{ fontSize: 16, padding: "16px 32px", flexShrink: 0 }}>
            Book a Free Call <ArrowRight size={15} />
          </BtnPrimary>
        </div>
      </div>
    </section>
  );
}

// ─── INDUSTRIES ───────────────────────────────────────────────────────────────
const INDUSTRIES = [
  { emoji: "🔨", name: "Trades & Construction", examples: "Job tracking, quoting, scheduling, invoicing, field team management" },
  { emoji: "🏥", name: "Healthcare & Medical", examples: "Patient booking, records, appointment reminders, billing systems" },
  { emoji: "🏠", name: "Real Estate", examples: "Listing portals, CRM, lead capture, document automation, dashboards" },
  { emoji: "🍽️", name: "Hospitality", examples: "Booking systems, menu management, loyalty programs, staff scheduling" },
  { emoji: "🛍️", name: "Retail", examples: "Inventory management, POS integration, loyalty programs, e-commerce" },
  { emoji: "💪", name: "Gyms & Fitness", examples: "Membership management, class booking, trainer scheduling, payments" },
  { emoji: "💼", name: "Professional Services", examples: "Client portals, CRM, project tracking, billing automation, reporting" },
  { emoji: "🏪", name: "Any Local Business", examples: "Custom solutions built around your specific workflows, team, and goals" },
];

function Industries() {
  const [ref, inView] = useInView();
  return (
    <section id="industries" style={{ borderTop: "1px solid var(--border)", background: "rgba(255,255,255,0.008)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "120px clamp(20px,4vw,40px)" }}>
        <div ref={ref}>
          <div style={fadeIn(inView, 0)}><Label>04 // Industries</Label></div>
          <h2 className="syne" style={{ fontSize: "clamp(30px, 4.8vw, 56px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.08, marginBottom: 16, ...fadeIn(inView, 0.07) }}>
            Built for the businesses<br />that <span style={{ color: "var(--accent)" }}>run our communities</span>
          </h2>
          <p style={{ color: "var(--muted)", fontSize: 17, lineHeight: 1.65, maxWidth: 520, marginBottom: 64, ...fadeIn(inView, 0.12) }}>
            We specialise in understanding the unique workflows and challenges of local industries — then building technology that fits perfectly.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden" }}>
          {INDUSTRIES.map((ind, i) => <IndCard key={ind.name} ind={ind} i={i} />)}
        </div>
      </div>
    </section>
  );
}

function IndCard({ ind, i }) {
  const [ref, inView] = useInView(0.06);
  return (
    <div ref={ref} className="grid-card" style={{
      padding: "28px 24px", borderRight: "1px solid var(--border)", borderBottom: "1px solid var(--border)",
      background: "rgba(255,255,255,0.01)", ...fadeIn(inView, i * 0.04),
    }}>
      <div style={{ fontSize: 28, marginBottom: 13 }}>{ind.emoji}</div>
      <h3 className="syne" style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, letterSpacing: "-0.01em", color: "var(--text)" }}>{ind.name}</h3>
      <p style={{ fontSize: 13, color: "var(--subtle)", lineHeight: 1.58 }}>{ind.examples}</p>
    </div>
  );
}

// ─── WHY AMBISOFT ─────────────────────────────────────────────────────────────
const REASONS = [
  { title: "Tailored to Your Business", desc: "Every solution starts from scratch — designed around your specific workflows, not adapted from a generic template. Your business is unique; your software should be too." },
  { title: "Business-First Thinking", desc: "We don't lead with technology — we lead with outcomes. Every feature we build maps directly to a business result: time saved, revenue increased, costs reduced." },
  { title: "Local Business Specialists", desc: "We understand the pressure of running a local business. Tight margins, small teams, and customers who expect enterprise-level service — we build accordingly." },
  { title: "Long-Term Partnership", desc: "We're not here for a one-off project. As your business grows and changes, we grow with you — improving, extending, and evolving your systems over time." },
  { title: "Scalable by Design", desc: "Every system we build is architected to scale. Start with what you need today and expand seamlessly as your team, clients, and operations grow." },
  { title: "Transparent & Reliable", desc: "Clear pricing, realistic timelines, honest communication. We set proper expectations and deliver on them — every time, no surprises, no hidden costs." },
];

function Why() {
  const [ref, inView] = useInView();
  return (
    <section id="why" style={{ borderTop: "1px solid var(--border)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "120px clamp(20px,4vw,40px)" }}>
        <div ref={ref}>
          <div style={fadeIn(inView, 0)}><Label>05 // Why AmbiSoft</Label></div>
          <h2 className="syne" style={{ fontSize: "clamp(30px, 4.8vw, 56px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.08, marginBottom: 16, ...fadeIn(inView, 0.07) }}>
            A technology partner,<br />not just a <span style={{ color: "var(--accent)" }}>developer</span>
          </h2>
          <p style={{ color: "var(--muted)", fontSize: 17, lineHeight: 1.65, maxWidth: 540, marginBottom: 64, ...fadeIn(inView, 0.12) }}>
            We invest in understanding your business so deeply that we become the technology arm of your organisation.
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
          {REASONS.map((r, i) => <ReasonCard key={r.title} r={r} i={i} />)}
        </div>
      </div>
    </section>
  );
}

function ReasonCard({ r, i }) {
  const [ref, inView] = useInView(0.08);
  return (
    <div ref={ref} className="hover-card" style={{
      background: "rgba(255,255,255,0.025)", border: "1px solid var(--border)",
      borderRadius: 12, padding: 28, cursor: "default",
      ...fadeIn(inView, i * 0.06),
    }}>
      <div style={{ width: 38, height: 38, background: "var(--accent-muted)", border: "1px solid var(--accent-em)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
        <span className="syne" style={{ fontSize: 12, fontWeight: 700, color: "var(--accent)" }}>{String(i + 1).padStart(2, "0")}</span>
      </div>
      <h3 className="syne" style={{ fontSize: 17, fontWeight: 700, marginBottom: 10, letterSpacing: "-0.015em", lineHeight: 1.3 }}>{r.title}</h3>
      <p style={{ fontSize: 14, color: "var(--muted)", lineHeight: 1.68 }}>{r.desc}</p>
    </div>
  );
}

// ─── CONTACT ──────────────────────────────────────────────────────────────────
function Contact() {
  const [ref, inView] = useInView();
  const [form, setForm] = useState({ name: "", business: "", email: "", phone: "", service: "", challenge: "" });
  const [status, setStatus] = useState("idle");
  const update = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

 const submit = async (e) => {
  e.preventDefault();

  try {
    setStatus("sending");

    const { error } = await supabase
      .from("leads")
      .insert([form]);

    if (error) {
      console.error(error);
      alert(error.message);
      setStatus("idle");
      return;
    }

    setStatus("sent");
  } catch (err) {
    console.error(err);
    setStatus("idle");
    alert("Something went wrong. Please try again.");
  }
};

  return (
    <section id="contact" style={{ borderTop: "1px solid var(--border)", background: "rgba(61,127,255,0.03)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "120px clamp(20px,4vw,40px)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "clamp(40px, 6vw, 80px)", alignItems: "start" }}>
          {/* Left copy */}
          <div ref={ref}>
            <div style={fadeIn(inView, 0)}><Label>06 // Contact</Label></div>
            <h2 className="syne" style={{ fontSize: "clamp(30px, 4.8vw, 52px)", fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.08, marginBottom: 20, ...fadeIn(inView, 0.07) }}>
              Ready to modernise<br />your business?
            </h2>
            <p style={{ color: "var(--muted)", fontSize: 16, lineHeight: 1.72, marginBottom: 40, ...fadeIn(inView, 0.12) }}>
              Book a free 30-minute discovery call. We'll learn about your business, identify where software can make the biggest impact, and outline a solution — no sales pressure, no commitment.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 18, ...fadeIn(inView, 0.17) }}>
              {[
                ["Free consultation", "No cost, no commitment required"],
                ["Proposal within 48 hours", "Clear scope, timeline, and fixed pricing"],
                ["Fixed-price projects", "No hourly billing surprises ever"],
                ["Ongoing partnership", "Support and growth beyond launch day"],
              ].map(([title, sub]) => (
                <div key={title} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <CheckIcon />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>{title}</div>
                    <div style={{ fontSize: 13, color: "var(--subtle)" }}>{sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form card */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid var(--border)", borderRadius: 16, padding: "clamp(28px, 4vw, 44px)" }}>
            {status === "sent" ? (
              <div style={{ textAlign: "center", padding: "36px 0" }}>
                <div style={{ width: 60, height: 60, borderRadius: "50%", background: "var(--accent-muted)", border: "1px solid var(--accent-em)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 12l6 6L20 6" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
                <h3 className="syne" style={{ fontSize: 24, fontWeight: 700, marginBottom: 14 }}>We'll be in touch!</h3>
                <p style={{ color: "var(--muted)", lineHeight: 1.68, fontSize: 15 }}>Thanks for reaching out. Expect a response within 24 hours to schedule your free discovery call.</p>
              </div>
            ) : (
              <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div>
                  <h3 className="syne" style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.025em", marginBottom: 4 }}>Book a Discovery Call</h3>
                  <p style={{ color: "var(--subtle)", fontSize: 13 }}>Free 30-minute consultation, no commitment.</p>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  {[["name", "Name *", "John Smith", true], ["business", "Business *", "Acme Plumbing Co.", true]].map(([k, label, ph, req]) => (
                    <div key={k}>
                      <label style={{ display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--subtle)", marginBottom: 6, fontFamily: "Figtree, sans-serif" }}>{label}</label>
                      <input required={req} value={form[k]} onChange={update(k)} placeholder={ph} />
                    </div>
                  ))}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={{ display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--subtle)", marginBottom: 6, fontFamily: "Figtree, sans-serif" }}>Email *</label>
                    <input required type="email" value={form.email} onChange={update("email")} placeholder="john@business.com" />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--subtle)", marginBottom: 6, fontFamily: "Figtree, sans-serif" }}>Phone</label>
                    <input value={form.phone} onChange={update("phone")} placeholder="+61 400 000 000" />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--subtle)", marginBottom: 6, fontFamily: "Figtree, sans-serif" }}>Service Interest</label>
                  <select value={form.service} onChange={update("service")}>
                    <option value="">Select a service area...</option>
                    {["Website or Landing Page", "Business Automation", "CRM or Booking System", "Client Portal", "AI-Powered Solutions", "Custom Business System", "Not Sure — Need Advice"].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--subtle)", marginBottom: 6, fontFamily: "Figtree, sans-serif" }}>Biggest Business Challenge *</label>
                  <textarea required rows={4} value={form.challenge} onChange={update("challenge")} placeholder="Tell us about the biggest challenge or inefficiency in your business right now..." style={{ resize: "vertical", minHeight: 100 }} />
                </div>

                <BtnPrimary style={{ justifyContent: "center", width: "100%", padding: "15px 24px", fontSize: 15, marginTop: 4 }} disabled={status === "sending"}>
                  {status === "sending" ? "Sending..." : <><span>Book My Discovery Call</span><ArrowRight /></>}
                </BtnPrimary>
                <p style={{ fontSize: 12, color: "var(--subtle)", textAlign: "center" }}>We respond within 24 hours. Your information is never shared with third parties.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────
function Footer() {
  const cols = [
    {
      title: "Services",
      items: ["Websites & Landing Pages", "Business Automation", "CRM & Booking Systems", "Client Portals", "AI Solutions", "Custom Development"],
    },
    {
      title: "Industries",
      items: ["Trades & Construction", "Healthcare", "Real Estate", "Hospitality", "Retail", "Professional Services"],
    },
    {
      title: "Company",
      items: [["Our Process", "process"], ["Why AmbiSoft", "why"], ["Get in Touch", "contact"]],
    },
  ];

  return (
    <footer style={{ borderTop: "1px solid var(--border)", padding: "72px clamp(20px,4vw,40px) 40px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 48, marginBottom: 64 }}>
          {/* Brand */}
          <div style={{ minWidth: 200 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
              <div style={{ width: 28, height: 28, background: "var(--accent)", borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <path d="M2 11L6.5 2L11 11" stroke="white" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M4 8.2h5" stroke="white" strokeWidth="2.1" strokeLinecap="round" />
                </svg>
              </div>
              <span className="syne" style={{ fontSize: 16, fontWeight: 700, color: "var(--text)", letterSpacing: "-0.025em" }}>AmbiSoft</span>
            </div>
            <p style={{ fontSize: 13, color: "var(--subtle)", lineHeight: 1.68, maxWidth: 220, marginBottom: 20 }}>
              Custom software solutions for local businesses. We turn manual processes into automated systems.
            </p>
            <a href="mailto:hello@ambisoft.com.au" style={{ fontSize: 13, color: "var(--accent)", textDecoration: "none" }}
              onMouseEnter={e => e.target.style.opacity = "0.75"}
              onMouseLeave={e => e.target.style.opacity = "1"}
            >hello@ambisoft.com.au</a>
          </div>

          {/* Link columns */}
          {cols.map(col => (
            <div key={col.title}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--subtle)", marginBottom: 20, fontFamily: "Figtree, sans-serif" }}>{col.title}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {col.items.map(item => {
                  const [label, id] = Array.isArray(item) ? item : [item, null];
                  return (
                    <span key={label} onClick={id ? () => scrollTo(id) : undefined} style={{ fontSize: 13, color: "rgba(237,238,240,0.38)", cursor: id ? "pointer" : "default", transition: "color 0.2s" }}
                      onMouseEnter={e => { if (id) e.target.style.color = "var(--text)"; }}
                      onMouseLeave={e => e.target.style.color = "rgba(237,238,240,0.38)"}
                    >{label}</span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, borderTop: "1px solid var(--border)", paddingTop: 28 }}>
          <span style={{ fontSize: 12, color: "rgba(237,238,240,0.2)", fontFamily: "Figtree, sans-serif" }}>© 2025 AmbiSoft. All rights reserved.</span>
          <span style={{ fontSize: 12, color: "rgba(237,238,240,0.2)", fontFamily: "Figtree, sans-serif" }}>Custom software for local businesses.</span>
        </div>
      </div>
    </footer>
  );
}

// ─── APP ─────────────────────────────────────────────────────────────────────
export default function App() {
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = GLOBAL_CSS;
    document.head.prepend(el);
    return () => el.remove();
  }, []);

  return (
    <div style={{ background: "var(--bg)", color: "var(--text)", minHeight: "100vh" }}>
      <div className="grain-overlay" />
      <Navbar />
      <Hero />
      <Problem />
      <Services />
      <Process />
      <CTABanner />
      <Industries />
      <Why />
      <Contact />
      <Footer />
    </div>
  );
}