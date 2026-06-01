import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { useNavigate } from "react-router-dom";

const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";
const PRIMARY = "#8B1A4A";
const LIGHT_PINK = "#FBEAF0";
const MID_PINK = "#F4C0D1";

const PAGE_KEY = "mapaadmin";

const initialContent = {
  titulo: "Sobre o mapa interativo",
  paragrafo1:
    "Visualize o mapa em tempo real e veja relatos compartilhados por outras usuárias sobre ruas, bairros e trajetos. Você poderá adicionar comentários, registrar situações, avaliar o nível de segurança e ajudar a alertar outras pessoas.",
  paragrafo2:
    "Assim, o mapa se torna uma rede colaborativa, permitindo escolher caminhos mais seguros e tomar decisões com mais confiança no seu dia a dia.",
  feature1:
    "Veja sua localização em tempo real e consulte a família AEGIS que está pronta para te ajudar!",
  feature2:
    "Use os ícones do mapa como referência para visualizar o nível de segurança das regiões ao seu redor.",
  feature3:
    "O mapa interativo permite identificar áreas de maior movimento e atenção em tempo real.",
  banner_image: "/mapabanner.jpg",
  feature1_icon: "/mapa1.png",
  feature2_icon: "/mapa2.png",
  feature3_icon: "/mapa3.png",
};

export default function MapaInterativo({ setPage, user, setUser }) {
  const navigate = useNavigate();
  const [content, setContent] = useState(initialContent);

  // ── Carrega conteúdo do Supabase 
  useEffect(() => {
    supabase
      .from("page_content")
      .select("key, value")
      .eq("page", PAGE_KEY)
      .then(({ data, error }) => {
        if (error) {
          console.error("Erro ao carregar page_content:", error);
          return;
        }
        if (data?.length) {
          const map = {};
          data.forEach(({ key, value }) => {
            map[key] = value;
          });
          setContent((prev) => ({ ...prev, ...map }));
        }
      });
  }, []);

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
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { width: 100%; overflow-x: hidden; }
        strong { color: #8B1A4A; }

        .nav-link { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; pointer-events: auto; }
        .nav-link:hover { color: #fff; opacity: 0.8; }
        .nav-active { background: #fff; color: #B61956; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; cursor: pointer; }

        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .social-btn:hover { background: rgba(255,255,255,0.28) !important; }

        @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
        .fade-up   { animation: fadeUp 0.5s ease forwards; }
        .fade-up-2 { animation: fadeUp 0.5s ease 0.12s both; }
        .fade-up-3 { animation: fadeUp 0.5s ease 0.24s both; }

        @keyframes pulseRing {
          0%   { transform: scale(1);   opacity: 0.7; }
          70%  { transform: scale(2.4); opacity: 0; }
          100% { transform: scale(2.4); opacity: 0; }
        }
        .pulse-ring {
          position: absolute;
          border-radius: 50%;
          border: 2px solid #D4537E;
          animation: pulseRing 2s ease-out infinite;
          pointer-events: none;
        }

        .feature-row { display: flex; align-items: center; gap: 20px; padding: 18px 0; }
        .feature-row + .feature-row { border-top: 1.5px solid ${MID_PINK}; }

        @media (max-width: 768px) {
          .content-grid { grid-template-columns: 1fr !important; }
          .nav-links-desktop { display: none !important; }
          .footer-grid { grid-template-columns: 1fr !important; gap: 24px; }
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

      {/* ── VOLTAR ── */}
      <div
        style={{
          position: "sticky",
          top: 90,
          zIndex: 50,
          width: "100%",
          display: "flex",
          justifyContent: "flex-start",
          paddingLeft: 20,
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{
            width: 45,
            height: 45,
            borderRadius: "50%",
            background: GRAD,
            border: "none",
            cursor: "pointer",
            marginLeft: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(182,25,86,0.25)",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 18L9 12L15 6"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* ── CONTEÚDO PRINCIPAL ── */}
      <section style={{ padding: "60px 64px 72px", maxWidth: 1100, margin: "0 auto" }}>

        {/* Título */}
        <h1
          className="fade-up"
          style={{
            fontFamily: "'Poppins', serif",
            fontSize: "clamp(28px, 4vw, 42px)",
            color: PRIMARY,
            textAlign: "center",
            marginBottom: 33,
          }}
        >
          {content.titulo}
        </h1>

        {/* Texto descritivo */}
        <div
          className="fade-up-2"
          style={{
            fontSize: 15,
            lineHeight: 1.8,
            color: "#444",
            maxWidth: 700,
            marginBottom: 50,
            textAlign: "center",
            margin: "0 auto",
          }}
        >
          <p
            style={{ marginBottom: 12 }}
            dangerouslySetInnerHTML={{ __html: content.paragrafo1 }}
          />
          <p dangerouslySetInnerHTML={{ __html: content.paragrafo2 }} />
        </div>

        {/* Grid: mapa + features */}
        <div
          className="content-grid fade-up-3"
          style={{
            display: "grid",
            gridTemplateColumns: "1.1fr 1fr",
            gap: 48,
            alignItems: "center",
            marginTop: 60,
          }}
        >
          {/* Banner */}
          <div
            style={{
              borderRadius: 16,
              overflow: "hidden",
              border: `3px solid #b61956`,
              boxShadow: "0 6px 28px rgba(109, 20, 54, 0.34)",
              height: 545,
              width: 440,
              position: "relative",
              background: "#e8e0d5",
            }}
          >
            <img
              src={content.banner_image || "/mapabanner.jpg"}
              alt="Mapa Interativo"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </div>

          {/* FEATURES */}
          <div>
            <div className="feature-row">
              <div
                style={{
                  width: 88,
                  height: 88,
                  flexShrink: 0,
                  borderRadius: "50%",
                  background: LIGHT_PINK,
                  border: `2px solid #b61956`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                <img
                  src={content.feature1_icon || "/mapa1.png"}
                  alt="feature1"
                  style={{ width: 72, height: 72, objectFit: "contain" }}
                />
              </div>
              <p
                style={{ fontSize: 15, color: "#333", lineHeight: 1.65, fontWeight: 600 }}
                dangerouslySetInnerHTML={{ __html: content.feature1 }}
              />
            </div>

            <div className="feature-row">
              <div
                style={{
                  width: 88,
                  height: 88,
                  flexShrink: 0,
                  borderRadius: "50%",
                  background: LIGHT_PINK,
                  border: `2px solid #b61956`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                <img
                  src={content.feature2_icon || "/mapa2.png"}
                  alt="feature2"
                  style={{ width: 72, height: 72, objectFit: "contain" }}
                />
              </div>
              <p
                style={{ fontSize: 15, color: "#333", lineHeight: 1.65, fontWeight: 600 }}
                dangerouslySetInnerHTML={{ __html: content.feature2 }}
              />
            </div>

            <div className="feature-row">
              <div
                style={{
                  width: 88,
                  height: 88,
                  flexShrink: 0,
                  borderRadius: "50%",
                  background: LIGHT_PINK,
                  border: `2px solid #b61956`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                <img
                  src={content.feature3_icon || "/mapa3.png"}
                  alt="feature3"
                  style={{ width: 72, height: 72, objectFit: "contain" }}
                />
              </div>
              <p
                style={{ fontSize: 15, color: "#333", lineHeight: 1.65, fontWeight: 600 }}
                dangerouslySetInnerHTML={{ __html: content.feature3 }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <div style={{ position: "relative" }}>
        <svg
          viewBox="0 0 1440 80"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: "block", width: "100%", marginBottom: -2 }}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="fg" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B61956" />
              <stop offset="100%" stopColor="#7B2D73" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 Q360,80 720,80 Q1080,80 1440,0 L1440,80 L0,80 Z"
            fill="url(#fg)"
          />
        </svg>

        <footer style={{ background: GRAD, padding: "30px 40px 32px", width: "100%" }}>
          <div
            className="footer-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr",
              gap: 40,
              maxWidth: 1100,
              margin: "0 auto",
              paddingBottom: 32,
              borderBottom: "0.5px solid rgba(255,255,255,0.2)",
            }}
          >
            <div>
              <div
                style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}
              >
                <img
                  src="/aegislogo.png"
                  alt="AEGIS logo"
                  style={{ width: 200, height: 90 }}
                />
              </div>
              <p
                style={{
                  fontSize: 13,
                  color: "rgba(255,255,255,0.65)",
                  lineHeight: 1.7,
                  maxWidth: 280,
                }}
              >
                Tecnologia criada para proteger, apoiar e fortalecer mulheres em todas as
                situações do dia a dia.
              </p>
            </div>

            <div>
              <h4
                style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 16 }}
              >
                Links
              </h4>
              <a href="#" className="footer-link">
                Instale o app
              </a>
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
              <h4
                style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 16 }}
              >
                Contate-nos
              </h4>
              <div
                style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}
              >
                <img
                  src="/telefoneicon.png"
                  alt="phone"
                  style={{ width: 18, height: 18 }}
                />
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
                  (11) 0000-1100
                </span>
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}
              >
                <img src="/emailicon.png" alt="email" style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
                  aegis@aegis.com.br
                </span>
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}
              >
                <img
                  src="/instagramicon.png"
                  alt="instagram"
                  style={{ width: 18, height: 18 }}
                />
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
                  @_.aegiss
                </span>
              </div>
            </div>
          </div>

          <p
            style={{
              textAlign: "center",
              color: "rgba(255,255,255,0.4)",
              fontSize: 12,
              marginTop: 24,
            }}
          >
            2026 AEGIS – Todos os direitos reservados.
          </p>
        </footer>
      </div>
    </div>
  );
}
