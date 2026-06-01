import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { useNavigate } from "react-router-dom";

const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";
const PRIMARY = "#8B1A4A";
const LIGHT_PINK = "#FBEAF0";
const MID_PINK = "#F4C0D1";

const categorias = ["Todas", "Violência", "Apoio", "Segurança", "Legislação", "Saúde", "Direitos"];

const categoriaCores = {
  Violência: { bg: "#FBEAF0", color: "#B61956" },
  Apoio: { bg: "#E8F5E9", color: "#2E7D32" },
  Segurança: { bg: "#E3F2FD", color: "#1565C0" },
  Legislação: { bg: "#FFF3E0", color: "#E65100" },
  Saúde: { bg: "#F3E5F5", color: "#6A1B9A" },
  Direitos: { bg: "#FCE4EC", color: "#880E4F" },
};

function mapMateriaParaExibicao(m) {
  return {
    id: m.id,
    titulo: m.titulo,
    descricao: m.descricao,
    categoria: m.categoria,
    img: m.imagem_url,
    data: m.created_at
      ? new Date(m.created_at).toLocaleDateString("pt-BR")
      : "Data não definida",
    page: `materia${m.id}`,
  };
}

export default function Materias({ user, setUser }) {
  const navigate = useNavigate();
  const [materias, setMaterias] = useState([]);
  const [filtro, setFiltro] = useState("Todas");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usuario, setUsuario] = useState(null);

  useEffect(() => {
    carregarMaterias();
  }, []);

  useEffect(() => {
    const carregarUsuario = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        setUsuario(session.user);
      }
    };

    carregarUsuario();
  }, []);

  async function carregarMaterias() {
    setLoading(true);
    setError(null);

    const { data, error: supabaseError } = await supabase
      .from("materias")
      .select("*")
      .order("created_at", { ascending: false });

    if (supabaseError) {
      console.error("Erro ao carregar matérias:", supabaseError);
      setError("Não foi possível carregar as matérias.");
    } else {
      setMaterias(data.map(mapMateriaParaExibicao));
    }

    setLoading(false);
  }

  async function abrirMateria(id) {
    console.log("abrirMateria chamada com id:", id);
    const { data, error } = await supabase
      .from("materias")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Erro ao carregar matéria:", error);
      return;
    }
    console.log("Matéria carregada:", data);

    navigate(`/materia/${id}`);
  }

  const categorias = [
    "Todas",
    ...new Set(materias.map((m) => m.categoria)),
  ];

  const materiasFiltradas = filtro === "Todas"
    ? materias
    : materias.filter((m) => m.categoria === filtro);

  if (error) {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px" }}>
        <p style={{ color: "#B61956", marginBottom: 20 }}>{error}</p>
        <button
          onClick={carregarMaterias}
          style={{
            background: GRAD,
            color: "#fff",
            border: "none",
            padding: "10px 24px",
            borderRadius: 20,
            cursor: "pointer",
          }}
        >
          Tentar novamente
        </button>
      </div>
    );
  }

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

        .nav-link { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; pointer-events: auto; }
        .nav-link:hover { color: #fff; opacity: 0.8; }
        .nav-active { background: #fff; color: #B61956; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; cursor: pointer; }

        .filtro-btn {
          padding: 7px 18px;
          border-radius: 20px;
          border: 2px solid ${MID_PINK};
          background: transparent;
          color: ${PRIMARY};
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          font-family: 'Poppins', sans-serif;
          transition: all 0.2s;
          white-space: nowrap;
        }
        .filtro-btn:hover { border-color: #B61956; background: ${LIGHT_PINK}; }
        .filtro-btn.active { background: ${GRAD}; color: #fff; border-color: transparent; }

        .materia-card {
          background: #fff;
          border-radius: 16px;
          overflow: hidden;
          border: 1.5px solid ${MID_PINK};
          transition: transform 0.22s, box-shadow 0.22s;
          cursor: pointer;
          display: flex;
          flex-direction: column;
        }
        .materia-card:hover { transform: translateY(-4px); box-shadow: 0 10px 32px rgba(182,25,86,0.13); }

        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .social-btn:hover { background: rgba(255,255,255,0.28) !important; }

        @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
        .fade-up   { animation: fadeUp 0.5s ease forwards; }
        .fade-up-2 { animation: fadeUp 0.5s ease 0.12s both; }
        .fade-up-3 { animation: fadeUp 0.5s ease 0.24s both; }

        @media (max-width: 768px) {
          .nav-links-desktop { display: none !important; }
          .footer-grid { grid-template-columns: 1fr !important; gap: 24px; }
          .cards-grid { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 1024px) {
          .cards-grid { grid-template-columns: repeat(2, 1fr) !important; }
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
      className="nav-active"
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

      {/* ── CONTEÚDO PRINCIPAL ── */}
      <section style={{ padding: "60px 64px 72px", maxWidth: 1100, margin: "0 auto", width: "100%" }}>

        {/* Título */}
        <h1 className="fade-up" style={{ fontFamily: "'Poppins', serif", fontSize: "clamp(28px, 4vw, 42px)", color: PRIMARY, textAlign: "center", marginBottom: 14 }}>
          Matérias Exclusivas
        </h1>

        {/* Subtítulo */}
        <p className="fade-up-2" style={{ textAlign: "center", fontSize: 15, color: "#7B2D73", fontWeight: 500, marginBottom: 36, lineHeight: 1.7 }}>
          Conteúdos selecionados sobre segurança, direitos e bem-estar feminino,{" "}
          <span style={{ color: PRIMARY, fontWeight: 700 }}>atualizados diariamente para você.</span>
        </p>

        {/* Filtros */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginBottom: 44 }}>
          {categorias.map((cat) => (
            <button
              key={cat}
              className={`filtro-btn${filtro === cat ? " active" : ""}`}
              onClick={() => setFiltro(cat)}
              style={{
                padding: "7px 18px",
                borderRadius: 20,
                border: `2px solid ${MID_PINK}`,
                background: filtro === cat ? GRAD : "transparent",
                color: filtro === cat ? "#fff" : PRIMARY,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#b61956", fontFamily: "poppins" }}>
            <p>Carregando matérias...</p>
          </div>
        )}

        {/* Cards grid */}
        {!loading && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24 }}>
            {materiasFiltradas.map((m) => {
              const cor = categoriaCores[m.categoria] || { bg: LIGHT_PINK, color: PRIMARY };
              return (
                <div
                  key={m.id}
                  onClick={() => navigate(`/materia/${m.id}`)}
                  style={{
                    background: "#fff",
                    borderRadius: 16,
                    overflow: "hidden",
                    border: `1.5px solid ${MID_PINK}`,
                    cursor: "pointer",
                    transition: "transform 0.22s, box-shadow 0.22s",
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px)";
                    e.currentTarget.style.boxShadow = "0 10px 32px rgba(182,25,86,0.13)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  {/* Imagem */}
                  <div style={{ height: 180, overflow: "hidden", position: "relative", flexShrink: 0 }}>
                    <img
                      src={m.img || "/placeholder.jpg"}
                      alt={m.titulo}
                      style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.3s" }}
                      onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
                      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                    />
                    <span
                      style={{
                        position: "absolute",
                        top: 12,
                        left: 12,
                        background: cor.bg,
                        color: cor.color,
                        fontSize: 11,
                        fontWeight: 700,
                        padding: "4px 10px",
                        borderRadius: 12,
                      }}
                    >
                      {m.categoria}
                    </span>
                  </div>

                  {/* Conteúdo*/}
                  <div
                    style={{
                      padding: "20px 20px 22px",
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <p style={{ fontSize: 11, color: "#bbb", fontWeight: 500, marginBottom: 8 }}>
                      {m.data}
                    </p>
                    <h3
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: PRIMARY,
                        lineHeight: 1.45,
                        marginBottom: 10,
                      }}
                    >
                      {m.titulo}
                    </h3>
                    <p
                      style={{
                        fontSize: 12,
                        color: "#777",
                        lineHeight: 1.6,
                        marginBottom: 16,
                        flex: 1,
                      }}
                    >
                      {m.descricao}
                    </p>

                    {/* Botão */}
                    <div
                        onClick={(e) => { e.stopPropagation(); navigate(`/materia/${m.id}`); }}
                      style={{
                        marginTop: "auto",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        padding: "7px 14px",
                        borderRadius: 12,
                        background: GRAD,
                        color: "#fff",
                        fontSize: 12,
                        fontWeight: 600,
                        width: "fit-content",
                        boxShadow: "0 3px 10px rgba(182,25,86,0.12)",
                      }}
                    >
                      Ver matéria
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty state */}
        {!loading && materiasFiltradas.length === 0 && (
          <div style={{ textAlign: "center", padding: "60px 0", color: "#ccc" }}>
            <p style={{ fontSize: 16, fontWeight: 600 }}>Nenhuma matéria encontrada nessa categoria.</p>
          </div>
        )}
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
