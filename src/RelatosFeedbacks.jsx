import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { useNavigate } from "react-router-dom";

const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";
const PRIMARY = "#8B1A4A";
const LIGHT_PINK = "#FBEAF0";
const MID_PINK = "#F4C0D1";



export default function RelatosFeedbacks({ setPage, user, setUser }) {
  const navigate = useNavigate();
  const [comentarios, setComentarios] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const buscarComentarios = async () => {
      const { data, error } = await supabase
        .from("comentarios")
        .select(`
  id, nome, anonimo, texto, created_at, foto_url,
  profiles:user_id ( nome, foto_url )
`)
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (!error && data) setComentarios(data);
      setCarregando(false);
    };

    buscarComentarios();
  }, []);

  const todos = comentarios.map((c) => ({
    nome: c.anonimo ? "Anônima" : (c.profiles?.nome ?? c.nome ?? "Usuária"),
    foto: c.anonimo ? null : (c.profiles?.foto_url ?? c.foto_url ?? null),
    texto: c.texto,
  }));

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", background: "#FFFEF7", minHeight: "100vh", width: "100%", overflowX: "hidden", color: "#1a1a1a" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Nunito:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { width: 100%; overflow-x: hidden; }
        .nav-link { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; pointer-events: auto; }
        .nav-link:hover { color: #fff; opacity: 0.8; }
        .nav-active { background: #fff; color: #B61956; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; cursor: pointer; }
        .reviews-scroll { display: flex; flex-direction: column; gap: 16px; max-height: 580px; overflow-y: auto; padding-right: 8px; scroll-behavior: smooth; }
        .reviews-scroll::-webkit-scrollbar { width: 5px; }
        .reviews-scroll::-webkit-scrollbar-track { background: ${LIGHT_PINK}; border-radius: 10px; }
        .reviews-scroll::-webkit-scrollbar-thumb { background: ${MID_PINK}; border-radius: 10px; }
        .reviews-scroll::-webkit-scrollbar-thumb:hover { background: #D4537E; }
        .review-card { background: #fff; border-radius: 16px; padding: 18px; border: 1.5px solid ${MID_PINK}; transition: transform 0.2s, box-shadow 0.2s; }
        .review-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(182,25,86,0.10); }
        .btn-add { display: inline-flex; align-items: center; gap: 6px; background: ${GRAD}; color: #fff; border: none; padding: 14px 32px; border-radius: 30px; font-size: 20px; font-weight: 700; cursor: pointer; font-family: 'Poppins', sans-serif; transition: opacity 0.25s ease, transform 0.25s ease; margin-top: 35px; position: relative; top: -140px; }
        .btn-add:hover { opacity: 0.95; transform: scale(1.015); }
        .avatar-placeholder { width: 48px; height: 48px; border-radius: 50%; background: ${GRAD}; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 700; color: #fff; flex-shrink: 0; border: 2px solid ${MID_PINK}; }
        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .social-btn:hover { background: rgba(255,255,255,0.28) !important; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.6s ease forwards; }
        @media (max-width: 768px) {
          .main-grid { grid-template-columns: 1fr !important; }
          .hero-col { min-height: 320px !important; }
          .nav-links-desktop { display: none !important; }
          .footer-grid { grid-template-columns: 1fr !important; gap: 24px; }
          .reviews-scroll { max-height: 420px; }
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
      className="nav-link"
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
      className="nav-active"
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

      {/* MAIN */}
      <div className="main-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", minHeight: "115vh" }}>
        {/* LEFT */}
        <div className="hero-col" style={{ position: "relative", overflow: "hidden", minHeight: "calc(100vh - 64px)", display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "60px 48px" }}>
          <img src="/relatosbg.jpg" alt="hero" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", filter: "grayscale(60%)" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(182,25,86,0.1), rgba(123,45,115,0.1), rgba(200,96,122,0.1))" }} />
          <div style={{ position: "relative", zIndex: 1 }} className="fade-up">
            <h1 style={{ fontFamily: "'Poppins', serif", fontSize: "clamp(36px, 5vw, 62px)", fontWeight: 700, color: "#B61956", lineHeight: 1.05, textTransform: "uppercase", marginBottom: 15, textShadow: "1.5px 1.5px 0px rgba(40,7,52,0.48)" }}>
              O que dizem<br />sobre a<br />AEGIS
            </h1>
            <p style={{ fontSize: 18, color: "#ffffff", lineHeight: 1.7, maxWidth: 340, marginBottom: 130 }}>
              Confira relatos e feedbacks de pessoas que conheceram a proposta da Aegis.
            </p>
            <button className="btn-add" onClick={() => navigate("/deixecomentario")}>
              Adicionar comentário
            </button>
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ background: "#FFFEF7", padding: "48px 40px 48px 32px", display: "flex", flexDirection: "column" }}>
          <h2 style={{ fontFamily: "'Poppins', serif", fontSize: 40, color: PRIMARY, marginBottom: 24 }}>Relatos e Feedbacks</h2>

          {carregando ? (
            <p style={{ color: MID_PINK, fontSize: 14 }}>Carregando comentários...</p>
          ) : (
            <div className="reviews-scroll">
              {todos.map((a, i) => (
                <div className="review-card" key={i}>
                  <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 10 }}>
                    {/* Avatar */}
                    {a.foto ? (
                      <div style={{ width: 48, height: 48, borderRadius: "50%", overflow: "hidden", flexShrink: 0, border: `2px solid ${MID_PINK}` }}>
                        <img src={a.foto} alt={a.nome} style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          onError={e => { e.target.style.display = "none"; }} />
                      </div>
                    ) : (
                      <div className="avatar-placeholder">
                        {a.nome === "Anônima" ? "?" : a.nome.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <p style={{ fontWeight: 700, fontSize: 15, color: PRIMARY }}>{a.nome}</p>
                  </div>
                  <p style={{ fontSize: 13, color: "#555", lineHeight: 1.65 }}>{a.texto}</p>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12 }}>
            <span style={{ fontSize: 12, color: "#aaa" }}>Role para ver mais avaliações</span>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div style={{ position: "relative", marginTop: "-83px" }}>
        <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", width: "100%", marginBottom: -2 }} preserveAspectRatio="none">
          <defs><linearGradient id="fg" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#B61956" /><stop offset="100%" stopColor="#7B2D73" /></linearGradient></defs>
          <path d="M0,0 Q360,80 720,80 Q1080,80 1440,0 L1440,80 L0,80 Z" fill="url(#fg)" />
        </svg>
        <footer style={{ background: GRAD, padding: "30px 40px 32px", width: "100%" }}>
          <div className="footer-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 40, maxWidth: 1100, margin: "0 auto", paddingBottom: 32, borderBottom: "0.5px solid rgba(255,255,255,0.2)" }}>
            <div>
              <img src="/aegislogo.png" alt="AEGIS logo" style={{ width: 200, height: 90, marginBottom: 14 }} />
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.7, maxWidth: 280 }}>Tecnologia criada para proteger, apoiar e fortalecer mulheres em todas as situações do dia a dia.</p>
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
          <p style={{ textAlign: "center", color: "rgba(255,255,255,0.4)", fontSize: 12, marginTop: 24 }}>2026 AEGIS – Todos os direitos reservados.</p>
        </footer>
      </div>
    </div>
  );
}