import { useState } from "react";
import { supabase } from "./supabase"
import { useNavigate } from "react-router-dom";

const PRIMARY = "#8B1A4A";
const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";
const LIGHT_PINK = "#FBEAF0";

export default function Login({ setPage, user, setUser }) {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", senha: "" });
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState("");

    const handleChange = (e) => {
        setErro("");
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async () => {
        if (!form.email || !form.senha) {
            setErro("Preencha email e senha.");
            return;
        }

        setLoading(true);
        setErro("");

        // 1. Autenticar com Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email: form.email,
            password: form.senha,
        });

        if (authError) {
            setLoading(false);
            setErro("Email ou senha incorretos.");
            return;
        }

        // 2. Buscar is_admin na sua tabela de perfis
        // Troque "profiles" pelo nome real da sua tabela
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("is_admin")
            .eq("id", authData.user.id)
            .single();

        setLoading(false);

        if (profileError || !profile) {
            // Se não achou perfil, entra como usuário normal
            navigate("/");
            return;
        }

        if (profile.is_admin) {
            setUser(authData.user);
            navigate("/admin");
        } else {
            setUser(authData.user);
            navigate("/");
        }
    };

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
                .input-field {
                    width: 100%; padding: 11px 16px;
                    border: 2px solid transparent; border-radius: 12px;
                    font-size: 14px; font-family: 'Poppins', sans-serif; color: #1a1a1a;
                    background: linear-gradient(${LIGHT_PINK}, ${LIGHT_PINK}) padding-box,
                                linear-gradient(90deg, #B61956, #7B2D73) border-box;
                    outline: none; transition: box-shadow 0.2s;
                }
                .input-field::placeholder { color: #c494b0; }
                .input-field:focus {
                    background: linear-gradient(#fff0f6, #fff0f6) padding-box,
                                linear-gradient(90deg, #B61956, #7B2D73) border-box;
                    box-shadow: 0 0 0 3px rgba(182,25,86,0.1);
                }
                .input-error {
                    border-color: #e53e3e !important;
                    background: linear-gradient(#fff5f5, #fff5f5) padding-box,
                                linear-gradient(90deg, #e53e3e, #e53e3e) border-box !important;
                }
                .btn-criar {
                    width: 100%; padding: 13px;
                    background: ${GRAD}; color: #fff; border: none;
                    border-radius: 12px; font-size: 18px; font-weight: 700;
                    cursor: pointer; font-family: 'Poppins', sans-serif;
                    transition: opacity 0.2s, transform 0.15s;
                    box-shadow: 0 3px 10px rgba(182,25,86,0.3); letter-spacing: 0.5px;
                }
                .btn-criar:hover { opacity: 0.92; transform: scale(1.02); }
                .btn-criar:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }
                .social-btn:hover { background: rgba(255,255,255,0.28) !important; }
                .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
                .footer-link:hover { color: #fff; }
                @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
                .fade-up { animation: fadeUp 0.5s ease forwards; }
                @media (max-width: 768px) {
                    .card-flex { flex-direction: column !important; }
                    .card-image { display: none !important; }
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

            {/* MAIN */}
            <main style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 20px" }}>
                <div
                    className="card-flex fade-up"
                    style={{
                        background: "linear-gradient(#fff, #fff) padding-box, linear-gradient(90deg, #B61956, #7B2D73) border-box",
                        border: "2px solid transparent", borderRadius: 20,
                        boxShadow: "0 8px 40px rgba(95,10,44,0.47)",
                        display: "flex", overflow: "hidden", maxWidth: 820, width: "100%",
                    }}
                >
                    {/* FORM */}
                    <div style={{ padding: "48px 44px", flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                        <h1 style={{ fontSize: 40, fontWeight: 700, color: "#B61956", marginBottom: 6, lineHeight: 1.1 }}>
                            Entrar
                        </h1>
                        <p style={{ fontSize: 18, color: "#7B2D73", fontWeight: 500, marginBottom: 28 }}>
                            Acesse sua conta Aegis.
                        </p>

                        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 8 }}>
                            <input
                                className={`input-field${erro ? " input-error" : ""}`}
                                type="email" name="email" placeholder="Email"
                                value={form.email} onChange={handleChange}
                            />
                            <input
                                className={`input-field${erro ? " input-error" : ""}`}
                                type="password" name="senha" placeholder="Senha"
                                value={form.senha} onChange={handleChange}
                            />
                        </div>

                        {/* Mensagem de erro */}
                        {erro && (
                            <p style={{ color: "#e53e3e", fontSize: 13, marginBottom: 12, fontWeight: 500 }}>
                                ⚠ {erro}
                            </p>
                        )}

                        <button className="btn-criar" onClick={handleSubmit} disabled={loading} style={{ marginTop: 8 }}>
                            {loading ? "Entrando..." : "Entrar"}
                        </button>

                        {/* Divisor */}
                        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "20px 0" }}>
                            <div style={{ flex: 1, height: 2, background: "#aa4a7a" }} />
                            <span style={{ fontSize: 14, color: "#aa4a7a", fontWeight: 500, whiteSpace: "nowrap" }}>ou continue com</span>
                            <div style={{ flex: 1, height: 2, background: "#aa4a7a" }} />
                        </div>

                        {/* Ícones sociais */}
                        <div style={{ display: "flex", gap: 14, justifyContent: "center", margin: "18px 0 14px" }}>
                            {[
                                {
                                    src: "/google.png", alt: "Google",
                                    onClick: async () => {
                                        const { error } = await supabase.auth.signInWithOAuth({ provider: "google" });
                                        if (error) setErro("Erro ao entrar com Google.");
                                    }
                                },
                                { src: "/facebook.png", alt: "Facebook", onClick: () => { } },
                                { src: "/applee.png", alt: "Apple", onClick: () => { } },
                            ].map((s, i) => (
                                <img
                                    key={i} src={s.src} alt={s.alt}
                                    onClick={s.onClick}
                                    style={{
                                        width: 33, height: 34, cursor: "pointer",
                                        padding: 6, borderRadius: 10,
                                        border: "2px solid #b54168", background: "#fffef7"
                                    }}
                                />
                            ))}
                        </div>
                        <p
                            onClick={() => navigate("/cadastro")}
                            style={{
                                textAlign: "center",
                                fontSize: 13,
                                color: "#7B2D73",
                                cursor: "pointer",
                                fontWeight: 500,
                                marginTop: 2,
                            }}
                        >
                            Não tem conta ainda?{" "}

                            <span
                                style={{
                                    color: "#B61956",
                                    fontWeight: 700,
                                }}
                            >
                                Cadastre-se
                            </span>
                        </p>
                    </div>


                    {/* IMAGE SIDE */}
                    <div className="card-image" style={{ width: 300, flexShrink: 0, position: "relative", overflow: "hidden" }}>
                        <img src="/loginimg.jpg" alt="Imagem login" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: "grayscale(40%) contrast(1.05)" }} />
                        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, rgba(182,25,86,0.1), rgba(123,45,115,0.1))" }} />
                    </div>
                </div>
            </main>

            {/* FOOTER */}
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