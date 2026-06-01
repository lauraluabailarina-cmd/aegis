import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabase";
import { useNavigate } from "react-router-dom";

const LIGHT_PINK = "#FBEAF0";
const MID_PINK = "#F4C0D1";
const PRIMARY = "#8B1A4A";

const mascotsDefault = [
  { name: "Sentinela", role: "Relato recente", img: "/sentinela.png", width: 130, height: 130 },
  { name: "Viora", role: "Área perigosa", img: "/viora.png", width: 130, height: 130 },
  { name: "Lumi", role: "Área segura", img: "/lumi.png", width: 125, height: 125 },
  { name: "Sombra", role: "Rua escura", img: "/sombra.png", width: 125, height: 125 },
  { name: "Nexa", role: "Ponto de apoio", img: "/nexa.png", width: 150, height: 150 },
  { name: "Atena", role: "Ponto de atenção", img: "/atena.png", width: 100, height: 100 },
];

const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";

// ─────────────────────────────────────────────
// CARROSSEL DE SERVIÇOS (loop infinito)
// ─────────────────────────────────────────────
const SERVICES = [
  { title: "Mapa interativo", img: "/mapacrrssl.jpg", page: "mapa" },
  { title: "Matérias exclusivas", img: "/materiascrrssl.jpg", page: "exclusivas" },
  { title: "Alerta de emergência", img: "/botaocrrssl.jpg", page: "alerta" },
  { title: "Localização", img: "/localizacaocrrssl.jpg", page: "localizacao" },
  { title: "Rede de apoio", img: "/apoiocrrssl.jpg", page: "apoio" },
];

const fallbackHero = {
  title: "CONHEÇA A SEGURANÇA QUE CABE NA SUA MÃO.",
  subtitle:
    "Conheça o AEGIS, o aplicativo criado para proteger, apoiar e fortalecer mulheres em qualquer situação. Porque se sentir segura não é privilégio — é direito.",
  tagline1: "Um clique pode salvar uma vida.",
  tagline2: "É mais fácil pelo app!",
};

function rowsToCarousel(rows) {
  return rows
    .filter(r => r.tipo === "carousel")
    .sort((a, b) => a.ordem - b.ordem)
    .map(r => ({
      id: r.id,
      title: r.titulo ?? "",
      img: r.imagem_url ?? "",
      page: r.rota_usuario ?? "",
      rotaUsuario: r.rota_usuario ?? "",
      ordem: r.ordem ?? 0,
    }));
}

function rowsToMascots(rows) {
  return rows
    .filter(r => r.tipo === "mascote")
    .sort((a, b) => a.ordem - b.ordem)
    .map(r => ({
      id: r.id,
      name: r.titulo ?? "",
      role: r.descricao ?? "",
      img: r.imagem_url ?? "",
      width: 130,
      height: 130,
    }));
}

function rowsToHero(rows) {
  const heroRows = rows.filter(r => r.tipo === "hero");
  const get = (key) => heroRows.find(r => r.titulo === key)?.descricao ?? "";
  return {
    title: get("hero_title"),
    subtitle: get("hero_subtitle"),
    tagline1: get("hero_tagline1"),
    tagline2: get("hero_tagline2"),
  };
}

function CarouselCard({ s }) {


  
  const navigate = useNavigate();

  return (
    <div
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-8px) scale(1.02)";
        e.currentTarget.style.boxShadow = "0 12px 30px rgba(95, 10, 44, 0.35)";
      }}

      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0px) scale(1)";
        e.currentTarget.style.boxShadow = "none";
      }}

      style={{
        flex: "0 0 calc((100% - 32px) / 2.5)",
        minWidth: 0,
        height: 330,
        borderRadius: 16,
        overflow: "hidden",
        position: "relative",
        cursor: "pointer",
        transition: "transform 0.25s ease, box-shadow 0.25s ease",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url('${s.img}')`,
          backgroundSize: "cover",
          backgroundPosition: "center"
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(100,10,45,0.65) 60%, rgba(70,5,30,0.88) 100%)"
        }}
      />

      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "20px 22px",
          display: "flex",
          flexDirection: "column",
          gap: 10
        }}
      >
        <p
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontSize: 16,
            fontWeight: 700,
            color: "#fff",
            lineHeight: 1.25,
            margin: 0
          }}
        >
          {s.title}
        </p>

        <button
           onClick={() => navigate(`/${s.rota_usuario || s.page}`)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            background: "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)",
            border: "none",
            color: "#fff",
            fontSize: 12,
            fontWeight: 600,
            fontFamily: "'Poppins', sans-serif",
            padding: "7px 16px",
            borderRadius: 30,
            cursor: "pointer",
            width: "fit-content",
            transition: "opacity 0.2s"
          }}
        >
          Ver mais
        </button>
      </div>
    </div>
  );
}

function AutoCarousel({ setPage, services }) {
  if (!services || services.length === 0) {
    return null;
  }
  const CLONE_COUNT = 3;
  const clonesBefore = services.slice(-CLONE_COUNT);
  const clonesAfter = services.slice(0, CLONE_COUNT);
  const allItems = [...clonesBefore, ...services, ...clonesAfter];


  const [index, setIndex] = useState(CLONE_COUNT);
  const trackRef = useRef(null);
  const timerRef = useRef(null);
  const isJumping = useRef(false);

  const getOffset = (idx) => {
    if (!trackRef.current) return 0;
    const cardW = trackRef.current.children[0].offsetWidth;
    return idx * (cardW + 16);
  };

  const moveTo = (idx, animated = true) => {
    if (!trackRef.current) return;
    trackRef.current.style.transition = animated
      ? "transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94)"
      : "none";
    trackRef.current.style.transform = `translateX(-${getOffset(idx)}px)`;
  };

  const advance = () => {
    if (isJumping.current) return;
    setIndex((prev) => {
      const next = prev + 1;
      moveTo(next);
      return next;
    });
  };

  const handleTransitionEnd = () => {
    setIndex((prev) => {
      const total = services.length;
      if (prev >= CLONE_COUNT + total) {
        const reset = CLONE_COUNT + (prev - (CLONE_COUNT + total));
        isJumping.current = true;
        moveTo(reset, false);
        setTimeout(() => { isJumping.current = false; }, 50);
        return reset;
      }
      if (prev < CLONE_COUNT) {
        const reset = CLONE_COUNT + total + prev - CLONE_COUNT;
        isJumping.current = true;
        moveTo(reset, false);
        setTimeout(() => { isJumping.current = false; }, 50);
        return reset;
      }
      return prev;
    });
  };

  const startAuto = () => { timerRef.current = setInterval(advance, 2000); };
  const stopAuto = () => { clearInterval(timerRef.current); };


  useEffect(() => {
    moveTo(CLONE_COUNT, false);
    startAuto();
    return () => stopAuto();
  }, []);


  const realIndex =
    ((index - CLONE_COUNT) % services.length + services.length) %
    services.length;

  const goToReal = (i) => {
    const newIdx = CLONE_COUNT + i;
    setIndex(newIdx);
    moveTo(newIdx);
  };

  return (
    <div
      style={{
        overflow: "visible",
        padding: "15px 0"
      }}
      onMouseEnter={stopAuto}
      onMouseLeave={startAuto}
    >
      <div
        ref={trackRef}
        onTransitionEnd={handleTransitionEnd}
        style={{
          display: "flex",
          gap: 16,
          willChange: "transform",
          padding: "10px 0"
        }}
      >
        {allItems.map((s, i) => (
          <CarouselCard key={i} s={s} setPage={setPage} />
        ))}
      </div>

      {/* Dots */}
      <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 24 }}>
        {services.map((_, i) => (
          <button
            key={i}
            onClick={() => goToReal(i)}
            style={{ width: realIndex === i ? 24 : 8, height: 8, borderRadius: 4, background: realIndex === i ? "#B61956" : MID_PINK, border: "none", cursor: "pointer", transition: "all 0.3s", padding: 0 }}
          />
        ))}
      </div>
    </div>
  );
}

export default function AegisLanding({ setPage, user, setUser }) {
  const [carousel, setCarousel] = useState([]);
  const [mascots, setMascots] = useState([]);
  const [hero, setHero] = useState({
    title: "",
    subtitle: "",
    tagline1: "",
    tagline2: "",
  });

  useEffect(() => {
    async function fetchContent() {
      const { data, error } = await supabase
        .from("home_content")
        .select("*")
        .order("ordem", { ascending: true });

      if (!error && data) {
        setCarousel(rowsToCarousel(data));
        setMascots(rowsToMascots(data));

        const h = rowsToHero(data);

        setHero({
          title: h.title || "",
          subtitle: h.subtitle || "",
          tagline1: h.tagline1 || "",
          tagline2: h.tagline2 || "",
        });
      }
    }

    fetchContent();
  }, []);

  const navigate = useNavigate();
  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", background: "#FFFEF7", minHeight: "100vh", width: "100%", overflowX: "hidden", color: "#1a1a1a" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { width: 100%; overflow-x: hidden; }
        .nav-link { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; pointer-events: auto; }
        .nav-link:hover { color: #fff; opacity: 0.8; }
        .nav-active { background: #fff; color: #B61956; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; cursor: pointer; }
        .btn-outline { background: transparent; color: ${PRIMARY}; border: 2px solid ${PRIMARY}; padding: 8px 20px; border-radius: 20px; font-size: 13px; font-weight: 700; cursor: pointer; font-family: 'Nunito', sans-serif; transition: all 0.2s; }
        .btn-outline:hover { background: ${PRIMARY}; color: #fff; }
        .mascot-card { text-align: center; }
        .mascot-blob { transition: transform 0.25s; cursor: default; }
        .mascot-blob:hover { transform: scale(1.1) rotate(-3deg); }
        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .social-btn:hover { background: rgba(255,255,255,0.28) !important; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.6s ease forwards; }
        @media (max-width: 768px) {
          .hero-flex { flex-direction: column !important; }
          .hero-right { text-align: left !important; margin-top: 24px; }
          .footer-grid { grid-template-columns: 1fr !important; gap: 24px; }
          .nav-links-desktop { display: none !important; }
        }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ background: GRAD, padding: "0 40px", height: 64, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50, width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src="/aegislogo.png" alt="AEGIS logo" style={{ width: 140, height: 60 }} />
        </div>
        <div className="nav-links-desktop" style={{ display: "flex", gap: 28, alignItems: "center" }}>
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
      <section
        className="hero-flex"
        style={{ minHeight: 650, padding: "60px 90px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 40, position: "relative", overflow: "hidden", width: "100%" }}
      >
        <img src="/homefundo.jpg" alt="background" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.6 }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(255, 248, 168, 0), rgba(251, 255, 191, 0), rgba(255, 255, 196, 0))" }} />

        <div style={{ maxWidth: 480, position: "relative", zIndex: 1 }} className="fade-up">
          <h1 style={{ fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 700, color: "#B61956", lineHeight: 1.1, marginBottom: 20, textTransform: "uppercase", letterSpacing: 1, textShadow: "1.5px 1.5px 0px rgba(40, 7, 52, 0.48)" }}>
            {hero.title}
          </h1>
          <p style={{ fontSize: 16, fontWeight: 500, color: "#000", lineHeight: 1.8, maxWidth: 460 }}>
            {hero.subtitle}
          </p>
        </div>

        <div className="hero-right" style={{ textAlign: "right", position: "relative", zIndex: 1, flexShrink: 0 }}>
          <p style={{ color: "#7B2D73", fontWeight: 600, fontSize: 35, marginBottom: 6, lineHeight: 1.3, textShadow: "1.5px 1.5px 0px rgba(40, 7, 52, 0.48)" }}>
            {hero.tagline1}
          </p>
          <p style={{ fontSize: 33, fontWeight: 600, marginBottom: 20, background: "linear-gradient(90deg, #B61956, #7B2D73)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            {hero.tagline2}
          </p>
          <div
            style={{
              background: "linear-gradient(90deg, #B61956, #7B2D73)",
              color: "#fff",
              border: "none",
              padding: "12px 24px",
              borderRadius: 30,
              fontSize: 15,
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              boxShadow: "0 3px 5px rgba(92, 13, 43, 0.3)"
            }}
          >
            <span>Confira na</span>

            <a
              href="https://play.google.com/store"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                transition: "transform 0.2s ease, opacity 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px) scale(1.08)";
                e.currentTarget.style.opacity = "0.85";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0px) scale(1)";
                e.currentTarget.style.opacity = "1";
              }}
            >
              <img
                src="/playstore.png"
                alt="Google Play"
                style={{ width: 22, cursor: "pointer" }}
              />
            </a>

            <span style={{ fontWeight: 600 }}>e</span>

            <a
              href="https://www.apple.com/br/app-store/"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: "flex",
                alignItems: "center",
                transition: "transform 0.2s ease, opacity 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px) scale(1.08)";
                e.currentTarget.style.opacity = "0.85";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0px) scale(1)";
                e.currentTarget.style.opacity = "1";
              }}
            >
              <img
                src="/appstore.png"
                alt="App Store"
                style={{ width: 22, cursor: "pointer" }}
              />
            </a>
          </div>
        </div>
      </section>

      {/* ── DIVIDER ── */}
      <div style={{ height: 5, background: GRAD, width: "100%" }} />

      {/* ── SERVICES ── */}
      <section style={{ padding: "60px 40px", background: "#FFFEF7", width: "100%", overflow: "hidden" }}>
        <h2 style={{ textAlign: "center", fontFamily: "'Poppins', sans-serif", fontSize: 40, fontWeight: 700, color: "#B61956", marginBottom: 6 }}>
          Serviços
        </h2>
        <p style={{ textAlign: "center", fontFamily: "'Poppins', sans-serif", fontSize: 20, fontWeight: 500, color: "#7B2D73", marginBottom: 50 }}>
          Porque você deve nos escolher.
        </p>

        <AutoCarousel setPage={setPage} services={carousel} />
      </section>

      {/* ── DIVIDER ── */}
      <div style={{ height: 5, background: GRAD, width: "100%" }} />

      {/* ── FAMILY ── */}
      <section
        style={{
          padding: "90px 40px",
          background: "#FFFEF7",
          width: "100%",
          position: "relative",
          overflow: "hidden",
        }}
      >


        <h2
          style={{
            textAlign: "center",
            fontFamily: "'Poppins', serif",
            fontSize: 49,
            color: PRIMARY,
            marginBottom: 10,
            position: "relative",
            zIndex: 2,
          }}
        >
          Conheça a família AEGIS
        </h2>

        <p
          style={{
            textAlign: "center",
            color: "#7B2D73",
            fontSize: 18,
            marginBottom: 60,
            maxWidth: 700,
            marginInline: "auto",
            lineHeight: 1.7,
            position: "relative",
            zIndex: 2,
          }}
        >
          Cada mascote representa alertas, pontos de apoio e informações importantes
          para tornar seus trajetos mais seguros.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "32px",
            maxWidth: 1050,
            margin: "0 auto",
            position: "relative",
            zIndex: 2,
          }}
        >
          {mascots.map((m, i) => (
            <div
              key={i}
              className="mascot-card"
              style={{
                background: "#fff8fc",
                borderRadius: 26,
                padding: "28px 22px",
                border: "1.5px solid #e06487",
                boxShadow: "0 8px 24px rgba(182, 25, 85, 0.23)",
                transition: "0.25s",
                textAlign: "center",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-6px)";
                e.currentTarget.style.boxShadow =
                  "0 22px 45px rgba(182, 25, 85, 0.2)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 8px 24px rgba(182,25,86,0.08)";
              }}
            >
              <div
                className="mascot-blob"
                style={{
                  width: 150,
                  height: 150,
                  borderRadius: "50%",
                  border: "3px solid #B61956",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 18px",
                  background: "#FFF7FA",
                }}
              >
                <img
                  src={m.img}
                  alt={m.name}
                  style={{
                    width: m.width,
                    height: m.height,
                    objectFit: "contain",
                  }}
                />
              </div>

              <p
                style={{
                  fontWeight: 700,
                  fontSize: 24,
                  color: PRIMARY,
                  marginBottom: 8,
                }}
              >
                {m.name}
              </p>

              <p
                style={{
                  fontSize: 15,
                  color: "#444",
                  lineHeight: 1.6,
                }}
              >
                {m.role}
              </p>
            </div>
          ))}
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
                <img src="/instagramicon.png" alt="email" style={{ width: 18, height: 18 }} />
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
