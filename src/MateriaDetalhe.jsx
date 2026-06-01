import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { useNavigate, useParams } from "react-router-dom";

const PRIMARY = "#8B1A4A";
const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";
const MID_PINK = "#F4C0D1";

const categoriaCores = {
  Violência: { bg: "#FBEAF0", color: "#B61956" },
  Apoio: { bg: "#E8F5E9", color: "#2E7D32" },
  Segurança: { bg: "#E3F2FD", color: "#1565C0" },
  Legislação: { bg: "#FFF3E0", color: "#E65100" },
  Saúde: { bg: "#F3E5F5", color: "#6A1B9A" },
  Direitos: { bg: "#FCE4EC", color: "#880E4F" },
};

export default function MateriaDetalhe({ setPage, user, setUser }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const [materia, setMateria] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("materias")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error) console.error(error);
        else setMateria(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return (
    <div style={{ textAlign: "center", padding: "80px 20px", color: PRIMARY, fontFamily: "Poppins" }}>
      Carregando...
    </div>
  );

  if (!materia) {
    return (
      <div style={{ fontFamily: "'Poppins', sans-serif", textAlign: "center", padding: "80px 20px", color: PRIMARY }}>
        <p style={{ fontSize: 16, marginBottom: 20 }}>Matéria não encontrada.</p>
        <button
          onClick={() => navigate("/materias")}
          style={{ background: GRAD, color: "#fff", border: "none", padding: "10px 24px", borderRadius: 20, cursor: "pointer", fontFamily: "Poppins", fontWeight: 600 }}
        >
          Voltar às matérias
        </button>
      </div>
    );
  }
  const artigo = materia.artigo || {};
  const paragrafos = artigo.paragrafos || [materia.conteudo || materia.descricao || ""];
  const imgHero = artigo.imgHero || materia.imagem_url;
  const creditoFoto = artigo.creditoFoto || "";
  const destaque = artigo.destaque || "";
  const fonte = artigo.fonte || "";
  const data = materia.created_at
    ? new Date(materia.created_at).toLocaleDateString("pt-BR")
    : "";
  const cor = categoriaCores[materia.categoria] || { bg: "#FBEAF0", color: PRIMARY };

  return (
    <div
      style={{
        fontFamily: "'Poppins', sans-serif",
        background: "#FFFEF7",
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden",
        color: "#1a1a1a",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { width: 100%; overflow-x: hidden; }

        .nav-link { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; }
        .nav-link:hover { color: #fff; opacity: 0.8; }
        .nav-active { background: #fff; color: #B61956; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; cursor: pointer; }

        .article-body p {
          font-size: 15px;
          line-height: 1.85;
          color: #2a2a2a;
          margin-bottom: 18px;
        }
        .article-body strong { color: ${PRIMARY}; }

        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .social-btn:hover { background: rgba(255,255,255,0.28) !important; }

        @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.5s ease forwards; }

        @media (max-width: 768px) {
          .nav-links-desktop { display: none !important; }
          .footer-grid { grid-template-columns: 1fr !important; gap: 24px; }
          .article-container { padding: 32px 20px !important; }
        }
      `}</style>

      {/* ── NAVBAR ── */}
            <nav style={{ background: GRAD, padding: "0 40px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50, width: "100%" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <img src="/aegislogo.png" alt="AEGIS logo" style={{ width: 140, height: 60 }} />
              </div>
              <div className="nav-links-desktop" style={{ display: "flex", gap: 28, alignItems: "center" }}>
                <span className="nav-link" onClick={() => navigate('/')}>Início</span>
                {user ? (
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
                ) : (
                  <span
                    className="nav-link"
                    onClick={() => navigate("/login")}
                  >
                    Entrar
                  </span>
                )}
                <span className="nav-active" onClick={() => navigate('/materias')}>Matérias</span>
                <span className="nav-link" onClick={() => navigate('/relatosefeedbacks')}>Relatos e Feedbacks</span>
              </div>
            </nav>

      {/* ── Botão Voltar ── */}
      <div
        style={{
          position: "sticky",
          top: 64,
          zIndex: 50,
          width: "100%",
          display: "flex",
          justifyContent: "flex-start",
          padding: "14px 0 0 40px",
        }}
      >
        <button
          onClick={() => navigate("/materias")}
          style={{
            width: 45,
            height: 45,
            borderRadius: "50%",
            background: GRAD,
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(182,25,86,0.25)",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M15 18L9 12L15 6" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* ── ARTIGO ── */}
      <main
        className="article-container fade-up"
        style={{ flex: 1, width: "100%", maxWidth: 860, margin: "0 auto", padding: "40px 40px 60px" }}
      >

        {/* Título */}
        <h1
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontSize: "clamp(24px, 4vw, 36px)",
            fontWeight: 700,
            color: PRIMARY,
            lineHeight: 1.25,
            marginBottom: 28,
            textAlign: "center",
          }}
        >
          {materia.titulo}
        </h1>

        {/* Imagem hero */}
        {imgHero && (
          <>
            <div style={{ borderRadius: 14, overflow: "hidden", marginBottom: 10, border: `1px solid ${MID_PINK}` }}>
              <img
                src={imgHero}
                alt={materia.titulo}
                style={{ width: "100%", height: 380, objectFit: "cover", display: "block" }}
              />
            </div>
            {creditoFoto && (
              <p style={{ fontSize: 11, color: "#aaa", marginBottom: 32, fontStyle: "italic" }}>
                {creditoFoto}
              </p>
            )}
            {!creditoFoto && <div style={{ marginBottom: 32 }} />}
          </>
        )}

        {/* Corpo do artigo */}
        <div className="article-body">
          {paragrafos.map((paragrafo, i) => {
            // Marcador especial: posição da caixa de destaque
            if (paragrafo === "__DESTAQUE__") {
              if (!destaque) return null;
              return (
                <div
                  key={i}
                  style={{
                    background: "linear-gradient(135deg, #FBEAF0, #f9e0ee)",
                    border: `2px solid ${MID_PINK}`,
                    borderLeft: `5px solid #B61956`,
                    borderRadius: 12,
                    padding: "20px 24px",
                    margin: "28px 0",
                  }}
                >
                  <p
                    style={{ margin: 0, fontWeight: 600, color: PRIMARY, fontSize: 15, lineHeight: 1.7 }}
                    dangerouslySetInnerHTML={{ __html: destaque }}
                  />
                </div>
              );
            }

            // Parágrafo normal (suporta <strong> via dangerouslySetInnerHTML)
            return (
              <p key={i} dangerouslySetInnerHTML={{ __html: paragrafo }} />
            );
          })}

          {/* Se não houve __DESTAQUE__ nos parágrafos mas existe texto de destaque, exibe no final */}
          {destaque && !paragrafos.includes("__DESTAQUE__") && (
            <div
              style={{
                background: "linear-gradient(135deg, #FBEAF0, #f9e0ee)",
                border: `2px solid ${MID_PINK}`,
                borderLeft: `5px solid #B61956`,
                borderRadius: 12,
                padding: "20px 24px",
                margin: "28px 0",
              }}
            >
              <p
                style={{ margin: 0, fontWeight: 600, color: PRIMARY, fontSize: 15, lineHeight: 1.7 }}
                dangerouslySetInnerHTML={{ __html: destaque }}
              />
            </div>
          )}

          {/* Fonte */}
          {fonte && (
            <p style={{ fontSize: 12, color: "#aaa", fontStyle: "italic", marginTop: 8 }}>
              {fonte}
            </p>
          )}
        </div>
      </main>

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
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                <img src="/aegislogo.png" alt="AEGIS logo" style={{ width: 200, height: 90 }} />
              </div>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.7, maxWidth: 280 }}>
                Tecnologia criada para proteger, apoiar e fortalecer mulheres em todas as situações do dia a dia.
              </p>
            </div>
            <div>
              <h4 style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Links</h4>
              <a href="#" className="footer-link">Instale o app</a>
              <a
                href="#"
                className="footer-link"
                onClick={(e) => {
                  e.preventDefault();
                  navigate("/termoscondicoes");
                }}
              >
                Termos e condições
              </a>
            </div>
            <div>
              <h4 style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Contate-nos</h4>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <img src="/telefoneicon.png" alt="phone" style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>(11) 0000-1100</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                <img src="/emailicon.png" alt="email" style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>aegis@aegis.com.br</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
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
