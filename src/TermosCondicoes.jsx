import { useNavigate } from "react-router-dom";
import { supabase } from "./supabase";
import { useState, useEffect } from "react";

const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";

export default function TermosCondicoes({ user, setUser }) {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Busca seções do banco ──
  useEffect(() => {
    async function fetchSections() {
      setLoading(true);
      const { data, error } = await supabase
        .from("terms_sections")
        .select("*")
        .eq("is_active", true)
        .order("order", { ascending: true });

      if (error) {
        console.error("Erro ao buscar termos:", error);
        setError("Não foi possível carregar os termos. Tente novamente.");
      } else {
        setSections(data || []);
      }
      setLoading(false);
    }
    fetchSections();
  }, []);

  // Última atualização: data mais recente do banco
  const lastUpdated = sections.length
    ? new Date(
      Math.max(...sections.map((s) => new Date(s.updated_at).getTime()))
    ).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
    : "maio de 2026";

  return (
    <div
      style={{
        fontFamily: "'Poppins', sans-serif",
        background: "#FFFEF7",
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden",
        color: "#1a1a1a",
      }}
    >
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { width: 100%; overflow-x: hidden; }
        .nav-link { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; pointer-events: auto; }
        .nav-link:hover { color: #fff; opacity: 0.8; }
        .nav-active { background: #fff; color: #B61956; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; cursor: pointer; }
        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .terms-section {
          border: 1.5px solid #e8c5d3;
          border-radius: 18px;
          overflow: hidden;
          transition: box-shadow 0.25s, border-color 0.25s;
          background: #fff;
        }
        .terms-section:hover {
          box-shadow: 0 8px 28px rgba(182,25,86,0.13);
          border-color: #B61956;
        }
        .terms-header {
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 22px 28px;
          cursor: pointer;
          user-select: none;
          transition: background 0.2s;
        }
        .terms-header:hover { background: #FFF0F5; }
        .terms-body {
          overflow: hidden;
          transition: max-height 0.4s cubic-bezier(0.4,0,0.2,1), opacity 0.3s;
        }
        .chevron { transition: transform 0.35s cubic-bezier(0.4,0,0.2,1); flex-shrink: 0; }
        .toc-item {
          display: flex; align-items: center; gap: 10px;
          padding: 9px 14px; border-radius: 10px; cursor: pointer;
          transition: background 0.18s, color 0.18s; font-size: 13px;
          font-weight: 500; color: #444; text-decoration: none;
        }
        .toc-item:hover { background: #FBEAF0; color: #B61956; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.55s ease forwards; }
        @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        .skeleton {
          background: linear-gradient(90deg,#f0e0e8 25%,#fae6ef 50%,#f0e0e8 75%);
          background-size: 800px 100%;
          animation: shimmer 1.5s infinite linear;
          border-radius: 10px;
        }
        @media (max-width: 900px) {
          .terms-layout { flex-direction: column !important; }
          .toc-sidebar { position: static !important; width: 100% !important; }
          .footer-grid { grid-template-columns: 1fr !important; gap: 24px; }
          .nav-links-desktop { display: none !important; }
        }
      `}</style>

      {/* ── NAVBAR ── */}
<nav
  style={{
    background: GRAD,
    padding: "0 40px",
    height: 64,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    position: "sticky",
    top: 0,
    zIndex: 50,
    width: "100%",
  }}
>
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <img
      src="/aegislogo.png"
      alt="AEGIS logo"
      style={{ width: 140, height: 60 }}
    />
  </div>

  <div
    className="nav-links-desktop"
    style={{ display: "flex", gap: 28, alignItems: "center" }}
  >
    <span
      className="nav-active"
      onClick={() => navigate("/")}
    >
      Início
    </span>

    {!user && (
      <span
        className="nav-link"
        onClick={() => navigate("/login")}
      >
        Entrar
      </span>
    )}

    <span
      className="nav-link"
      onClick={() => navigate("/materias")}
    >
      Matérias
    </span>

    <span
      className="nav-link"
      onClick={() => navigate("/relatosefeedbacks")}
    >
      Relatos e Feedbacks
    </span>

    {user && (
      <span
        className="nav-link"
        onClick={async () => {
          await supabase.auth.signOut();
          setUser(null);
          navigate("/");
        }}
      >
        Sair
      </span>
    )}
  </div>
</nav>

      {/* ── HERO ── */}
      <section style={{ backgroundImage: 'url("/termosimg.jpeg")', backgroundSize: "cover", backgroundPosition: "center", padding: "56px 40px 64px", position: "relative", overflow: "hidden" }}>
        <div className="fade-up" style={{ maxWidth: 760, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 1 }}>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 48px)", fontWeight: 800, color: "#b61956", lineHeight: 1.15, marginBottom: 16, letterSpacing: -0.5, textShadow: "1.5px 1.5px 0px rgba(40,7,52,0.48)" }}>
            TERMOS E CONDIÇÕES
          </h1>
          <p style={{ color: "rgba(255,255,255,0.82)", fontSize: 16, lineHeight: 1.75, maxWidth: 560, margin: "0 auto 28px" }}>
            Ao utilizar o AEGIS, você concorda com os termos descritos abaixo. Leia com atenção para entender seus direitos e responsabilidades na plataforma.
          </p>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 8, padding: "8px 18px", fontSize: 12, color: "rgba(255,255,255,0.7)" }}>
            Última atualização: {lastUpdated}
          </div>
        </div>
      </section>

      {/* ── MAIN ── */}
      <section style={{ padding: "60px 40px 80px", maxWidth: 1200, margin: "0 auto" }}>
        {error && (
          <div style={{ background: "#fff0f5", border: "1.5px solid #B61956", borderRadius: 12, padding: "16px 22px", marginBottom: 32, color: "#B61956", fontWeight: 500, fontSize: 14 }}>
            ⚠️ {error}
          </div>
        )}

        <div className="terms-layout" style={{ display: "flex", gap: 40, alignItems: "flex-start" }}>
          {/* Sidebar TOC */}
          <aside className="toc-sidebar" style={{ position: "sticky", top: 84, width: 260, flexShrink: 0, background: "#fff", border: "1.5px solid #e8c5d3", borderRadius: 18, padding: "22px 16px", boxShadow: "0 4px 18px rgba(182,25,86,0.07)" }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "#B61956", letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 14, paddingLeft: 14 }}>
              Neste documento
            </p>

            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 36, marginBottom: 6 }} />
              ))
              : sections.map((s, i) => (
                <a
                  key={i}
                  className="toc-item"
                  href={`#section-${s.section_id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(`section-${s.section_id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                    setActiveSection(s.section_id);
                  }}
                >
                  <span style={{ width: 24, height: 24, borderRadius: 6, background: activeSection === s.section_id ? GRAD : "#FBEAF0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: activeSection === s.section_id ? "#fff" : "#B61956", flexShrink: 0, transition: "background 0.2s" }}>
                    {s.section_id}
                  </span>
                  {s.title}
                </a>
              ))}

            <div style={{ marginTop: 20, padding: "14px 16px", background: "linear-gradient(135deg,#FFF0F5 0%,#F9E8F3 100%)", borderRadius: 12, border: "1px solid #e8c5d3" }}>
              <p style={{ fontSize: 11, color: "#7B2D73", lineHeight: 1.6, fontWeight: 500 }}>
                Ao usar o AEGIS, você automaticamente aceita estes termos e nossa política de privacidade.
              </p>
            </div>
          </aside>

          {/* Sections */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 70, borderRadius: 18 }} />
              ))
              : sections.map((s, i) => {
                const isOpen = activeSection === s.section_id;
                return (
                  <div key={i} id={`section-${s.section_id}`} className="terms-section" style={{ boxShadow: isOpen ? "0 8px 28px rgba(182,25,86,0.13)" : undefined, borderColor: isOpen ? "#B61956" : undefined }}>
                    <div className="terms-header" onClick={() => setActiveSection(isOpen ? null : s.section_id)}>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: isOpen ? GRAD : "#FBEAF0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800, color: isOpen ? "#fff" : "#B61956", flexShrink: 0, transition: "background 0.3s" }}>
                        {s.section_id}
                      </div>
                      <h3 style={{ flex: 1, fontSize: 16, fontWeight: 700, color: isOpen ? "#B61956" : "#1a1a1a", transition: "color 0.2s" }}>
                        {s.title}
                      </h3>
                      <svg className="chevron" style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }} width="20" height="20" viewBox="0 0 24 24" fill="none">
                        <path d="M6 9l6 6 6-6" stroke={isOpen ? "#B61956" : "#999"} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                    <div className="terms-body" style={{ maxHeight: isOpen ? 800 : 0, opacity: isOpen ? 1 : 0 }}>
                      <div style={{ padding: "0 28px 26px 86px", borderTop: isOpen ? "1px solid #f3d6e4" : "none", paddingTop: isOpen ? 22 : 0 }}>
                        {s.content.split("\n\n").map((para, j, arr) => (
                          <p key={j} style={{ fontSize: 14.5, color: "#333", lineHeight: 1.85, marginBottom: j < arr.length - 1 ? 16 : 0 }}>
                            {para}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}

            {/* CTA */}
            <div style={{ marginTop: 12, padding: "32px 36px", background: GRAD, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, flexWrap: "wrap" }}>
              <div>
                <p style={{ color: "#fff", fontWeight: 700, fontSize: 18, marginBottom: 6 }}>Ainda tem dúvidas?</p>
                <p style={{ color: "rgba(255,255,255,0.78)", fontSize: 13, lineHeight: 1.6 }}>Entre em contato com nossa equipe pelo e-mail aegis@aegis.com.br</p>
              </div>
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=aegis@aegis.com.br"
                style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "#fff", color: "#B61956", fontWeight: 700, fontSize: 14, padding: "12px 24px", borderRadius: 30, textDecoration: "none", whiteSpace: "nowrap", boxShadow: "0 4px 14px rgba(0,0,0,0.15)" }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="#B61956" strokeWidth="2" />
                  <path d="M22 6l-10 7L2 6" stroke="#B61956" strokeWidth="2" strokeLinecap="round" />
                </svg>
                Falar com o suporte
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <div style={{ position: "relative" }}>
        <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", width: "100%", marginBottom: -2 }} preserveAspectRatio="none">
          <defs>
            <linearGradient id="fg" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B61956" />
              <stop offset="100%" stopColor="#7B2D73" />
            </linearGradient>
          </defs>
          <path d="M0,0 Q360,80 720,80 Q1080,80 1440,0 L1440,80 L0,80 Z" fill="url(#fg)" />
        </svg>
        <footer style={{ background: GRAD, padding: "30px 40px 32px", width: "100%" }}>
          <div className="footer-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 40, maxWidth: 1100, margin: "0 auto", paddingBottom: 32, borderBottom: "0.5px solid rgba(255,255,255,0.2)" }}>
            <div>
              <img src="/aegislogo.png" alt="AEGIS logo" style={{ width: 200, height: 90, marginBottom: 14 }} />
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.7, maxWidth: 280 }}>
                Tecnologia criada para proteger, apoiar e fortalecer mulheres em todas as situações do dia a dia.
              </p>
            </div>
            <div>
              <h4 style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Links</h4>
              <a href="#" className="footer-link">Instale o app</a>
              <a href="#" className="footer-link" onClick={(e) => { e.preventDefault(); navigate("/termoscondicoes"); }}>Termos e condições</a>
            </div>
            <div>
              <h4 style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Contate-nos</h4>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <img src="/telefoneicon.png" alt="phone" style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>(11) 0000-1100</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <img src="/emailicon.png" alt="email" style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>aegis@aegis.com.br</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <img src="/instagramicon.png" alt="instagram" style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>@_.aegiss</span>
              </div>
            </div>
          </div>
          <p style={{ textAlign: "center", color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 24 }}>
            2026 AEGIS – Todos os direitos reservados.
          </p>
        </footer>
      </div>
    </div>
  );
}
