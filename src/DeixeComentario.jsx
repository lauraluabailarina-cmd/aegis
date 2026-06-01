import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { useNavigate } from "react-router-dom";

const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";
const PRIMARY = "#8B1A4A";
const MID_PINK = "#F4C0D1";
const LIGHT_PINK = "#FBEAF0";

const emojis = [
  { src: "/nota1.png", label: "Muito insatisfeita" },
  { src: "/nota2.png", label: "Insatisfeita" },
  { src: "/nota3.png", label: "Neutro" },
  { src: "/nota4.png", label: "Satisfeita" },
  { src: "/nota5.png", label: "Muito satisfeita" },
];

export default function DeixeComentario({ setPage }) {
  const navigate = useNavigate();
  const [texto, setTexto] = useState("");
  const [nota, setNota] = useState(null);
  const [tipo, setTipo] = useState("anonimo");
  const [publicado, setPublicado] = useState(false);
  const [alertaNegativo, setAlertaNegativo] = useState(false);
  const [feedbackNegativo, setFeedbackNegativo] = useState(false);
  const [mensagemNegativa, setMensagemNegativa] = useState("");
  const [feedbackEnviado, setFeedbackEnviado] = useState(false);
  const [mensagemTudoBem, setMensagemTudoBem] = useState(false);
  const [erroLogin, setErroLogin] = useState(false);
  const [erroPublicar, setErroPublicar] = useState("");

  const [usuario, setUsuario] = useState(null);
  const [perfil, setPerfil] = useState(null);

  useEffect(() => {
    const carregarUsuario = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUsuario(session.user);

        const { data: prof } = await supabase
          .from("profiles")
          .select("nome, foto_url")
          .eq("id", session.user.id)
          .single();

        if (prof) setPerfil(prof);
      }
    };
    carregarUsuario();
  }, []);

  const resetAll = () => {
    setTexto(""); setNota(null); setTipo("anonimo");
    setAlertaNegativo(false); setFeedbackNegativo(false);
    setMensagemNegativa(""); setFeedbackEnviado(false);
    setErroLogin(false); setErroPublicar("");
  };

  const salvarComentario = async (textoFinal) => {
    const isAnonimo = tipo === "anonimo";

    if (!isAnonimo && !usuario) {
      setErroLogin(true);
      return false;
    }

    const payload = {
      // FIX: garantir que campos nulos sejam explicitamente null (não undefined)
      user_id: isAnonimo ? null : usuario.id,
      nome: isAnonimo ? null : (perfil?.nome ?? usuario.email ?? null),
      anonimo: isAnonimo,
      texto: textoFinal,
      nota: nota !== null ? nota : null,
      status: "pending",
      foto_url: isAnonimo ? null : (perfil?.foto_url ?? null),
    };

    const { error } = await supabase.from("comentarios").insert(payload);

    if (error) {
      console.error("Erro ao salvar comentário:", error);
      setErroPublicar("Ocorreu um erro ao publicar. Tente novamente.");
      return false;
    }

    return true;
  };

  const handlePublicar = async () => {
    if (!texto.trim()) return;
    setErroPublicar("");

    if (nota !== null && nota <= 1) {
      setAlertaNegativo(true);
    } else {
      const ok = await salvarComentario(texto);
      if (ok) {
        setPublicado(true);
        setTimeout(() => { setPublicado(false); resetAll(); }, 1800);
      }
    }
  };

  const handleAlertaSim = () => {
    setAlertaNegativo(false);
    setFeedbackNegativo(true);
  };

  const handleAlertaNao = async () => {
    setAlertaNegativo(false);
    const ok = await salvarComentario(texto);
    if (ok) {
      setMensagemTudoBem(true);
      setTimeout(() => { setMensagemTudoBem(false); resetAll(); }, 1800);
    }
  };

  const handleEnviarFeedback = async () => {
    if (!mensagemNegativa.trim()) return;
    const ok = await salvarComentario(mensagemNegativa);
    if (ok) {
      setFeedbackNegativo(false);
      setFeedbackEnviado(true);
      setTimeout(() => { setFeedbackEnviado(false); resetAll(); }, 1800);
    }
  };

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", background: "#FFFEF7", minHeight: "100vh", width: "100%", overflowX: "hidden", color: "#1a1a1a" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Nunito:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { width: 100%; overflow-x: hidden; }
        .nav-link { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; pointer-events: auto; }
        .nav-link:hover { color: #fff; opacity: 0.8; }
        .nav-active { background: #fff; color: #B61956; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; cursor: pointer; }
        .form-textarea {
          width: 100%; min-height: 250px; border-radius: 14px; padding: 16px;
          font-size: 14px; font-family: 'Poppins', sans-serif; color: #1a1a1a;
          outline: none; resize: vertical; border: 2px solid transparent;
          background: linear-gradient(#FBEAF0, #FBEAF0) padding-box, linear-gradient(90deg, #B61956, #7B2D73) border-box;
          transition: all 0.2s;
        }
        .form-textarea:focus { border-color: #B61956; border-style: solid; }
        .emoji-btn {
          width: 52px; height: 52px; border-radius: 50%; border: 2.5px solid transparent;
          background: none; font-size: 30px; cursor: pointer;
          transition: transform 0.2s, border-color 0.2s;
          display: flex; align-items: center; justify-content: center; line-height: 1;
        }
        .emoji-btn:hover { transform: scale(1.18); }
        .emoji-btn.selected { border-color: #B61956; background: ${LIGHT_PINK}; transform: scale(1.18); }
        .radio-label { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; font-size: 14px; font-weight: 600; color: ${PRIMARY}; }
        .radio-custom { width: 20px; height: 20px; border-radius: 50%; border: 2.5px solid ${MID_PINK}; display: flex; align-items: center; justify-content: center; transition: border-color 0.2s; flex-shrink: 0; }
        .radio-custom.checked { border-color: #B61956; }
        .radio-dot { width: 10px; height: 10px; border-radius: 50%; background: #B61956; transition: transform 0.15s; }
        .btn-publicar { padding: 14px 56px; border-radius: 30px; border: none; background: linear-gradient(90deg, #B61956, #7B2D73); color: #fff; font-size: 17px; font-weight: 700; cursor: pointer; font-family: 'Poppins', sans-serif; transition: opacity 0.2s, transform 0.15s; display: block; margin: 0 auto; }
        .btn-publicar:hover { opacity: 0.88; transform: scale(1.03); }
        .btn-publicar:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }
        .label-tag { display: inline-block; padding: 6px 16px; font-size: 20px; font-weight: 700; font-family: 'Poppins'; color: #7B2D73; margin-bottom: 10px; margin-left: -15px; }
        .success-box { position: fixed; inset: 0; z-index: 300; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.35); }
        .success-inner { background: #fff; border-radius: 20px; padding: 40px 48px; text-align: center; max-width: 360px; width: 90%; animation: popIn 0.25s ease forwards; font-family: 'Poppins'; }
        .modal-close { position: absolute; top: 12px; right: 14px; background: transparent; border: none; font-size: 20px; color: #B61956; cursor: pointer; font-weight: 700; transition: transform 0.15s, opacity 0.15s; }
        .modal-close:hover { transform: scale(1.2); opacity: 0.7; }
        @keyframes popIn { from { opacity:0; transform:scale(0.9); } to { opacity:1; transform:scale(1); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
        .fade-up { animation: fadeUp 0.5s ease forwards; }
        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .social-btn:hover { background: rgba(255,255,255,0.28) !important; }
        @media (max-width: 768px) {
          .main-grid { grid-template-columns: 1fr !important; }
          .hero-col { min-height: 260px !important; }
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

    {!usuario && (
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

    {usuario && (
      <span
        className="nav-link"
        onClick={async () => {
          await supabase.auth.signOut();
          setUsuario(null);
          navigate("/");
        }}
      >
        Sair
      </span>
    )}
  </div>
</nav>

      {/* MAIN */}
      <div className="main-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", minHeight: "125vh" }}>
        {/* LEFT — foto */}
        <div className="hero-col" style={{ position: "relative", minHeight: 500, overflow: "hidden" }}>
          <img src="/deixebg.jpg" alt="background" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center", filter: "grayscale(70%)" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right, rgba(255,253,247,0.05) 0%, rgba(255,253,247,0.25) 100%)" }} />
        </div>

        {/* RIGHT — formulário */}
        <div style={{ background: "#FFFEF7", padding: "16px 48px 48px", display: "flex", flexDirection: "column", justifyContent: "flex-start" }}>
          <div className="fade-up">
            <div style={{ position: "sticky", top: 90, zIndex: 50, width: "100%", display: "flex", justifyContent: "flex-start", paddingLeft: 20 }}>
              <button
                onClick={() => navigate("/relatosefeedbacks")}
                style={{ width: 45, height: 45, borderRadius: "50%", background: GRAD, border: "none", cursor: "pointer", marginLeft: "-20px", marginBottom: "15px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(182,25,86,0.25)" }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path d="M15 18L9 12L15 6" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            <h1 style={{ fontFamily: "'Poppins', serif", fontSize: 40, color: PRIMARY, marginBottom: 10 }}>
              Deixe seu comentário:
            </h1>
            <div className="label-tag">Descreva sua experiência:</div>

            <textarea
              className="form-textarea"
              placeholder="Digite aqui..."
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
            />

            {/* Emojis */}
            <div style={{ marginTop: 28, marginBottom: 8 }}>
              <p style={{ fontWeight: 700, fontSize: 20, color: PRIMARY, marginBottom: 16, textAlign: "center" }}>
                O que você achou do app AEGIS?
              </p>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", alignItems: "center" }}>
                {emojis.map((e, i) => (
                  <button
                    key={i}
                    className={`emoji-btn${nota === i ? " selected" : ""}`}
                    title={e.label}
                    onClick={() => setNota(i)}
                  >
                    <img src={e.src} alt={e.label} style={{ width: 35, height: 35, objectFit: "contain" }} />
                  </button>
                ))}
              </div>
              <div style={{ marginTop: 14, height: 5, borderRadius: 2, background: MID_PINK, position: "relative", maxWidth: 280, margin: "10px auto 0" }}>
                <div style={{ position: "absolute", left: 0, top: 0, height: "100%", borderRadius: 2, background: GRAD, width: nota !== null ? `${((nota + 1) / 5) * 100}%` : "0%", transition: "width 0.3s ease" }} />
              </div>
              {nota !== null && (
                <p style={{ textAlign: "center", fontSize: 14, color: "#999", marginTop: 6 }}>{emojis[nota].label}</p>
              )}
            </div>

            {/* Tipo de relato */}
            <div style={{ marginTop: 28, marginBottom: 8 }}>
              <p style={{ fontWeight: 700, fontSize: 20, color: PRIMARY, marginBottom: 14, textAlign: "center" }}>
                Tipo de relato:
              </p>
              <div style={{ display: "flex", gap: 28, justifyContent: "center" }}>
                {[{ value: "anonimo", label: "Anônimo" }, { value: "usuario", label: "Mostrar usuário" }].map((op) => (
                  <label key={op.value} className="radio-label" onClick={() => { setTipo(op.value); setErroLogin(false); }}>
                    <div className={`radio-custom${tipo === op.value ? " checked" : ""}`}>
                      {tipo === op.value && <div className="radio-dot" />}
                    </div>
                    {op.label}
                  </label>
                ))}
              </div>

              {tipo === "usuario" && !usuario && (
                <p style={{ textAlign: "center", fontSize: 13, color: "#a1072b", marginTop: 10, fontWeight: 500 }}>
                  ⚠ Você precisa estar{" "}
                  <span onClick={() => navigate("/login")} style={{ textDecoration: "underline", cursor: "pointer", color: PRIMARY }}>
                    logada
                  </span>{" "}
                  para usar essa opção.
                </p>
              )}

              {tipo === "usuario" && usuario && (
                <p style={{ textAlign: "center", fontSize: 13, color: "#7B2D73", marginTop: 10, fontWeight: 600 }}>
                  ✓ Publicando como: <strong>{perfil?.nome ?? usuario.email}</strong>
                </p>
              )}
            </div>

            {erroPublicar && (
              <p style={{ textAlign: "center", fontSize: 13, color: "#e53e3e", marginTop: 12, fontWeight: 500 }}>
                ⚠ {erroPublicar}
              </p>
            )}

            <button
              className="btn-publicar"
              style={{ marginTop: 32 }}
              disabled={!texto.trim() || (tipo === "usuario" && !usuario)}
              onClick={handlePublicar}
            >
              Publicar
            </button>
          </div>
        </div>
      </div>

      {/* MODAIS */}
      {alertaNegativo && (
        <div className="success-box">
          <div className="success-inner" style={{ maxWidth: 400, position: "relative" }}>
            <button className="modal-close" onClick={() => setAlertaNegativo(false)}>✕</button>
            <img src="/iconcurioso.png" alt="" style={{ width: 70, height: 70, objectFit: "contain", marginBottom: 14 }} />
            <h3 style={{ fontFamily: "'Poppins', serif", color: PRIMARY, fontSize: 20, marginBottom: 10 }}>Sentimos muito pela sua experiência.</h3>
            <p style={{ fontSize: 14, color: "#666", lineHeight: 1.65, marginBottom: 24 }}>Estamos sempre buscando melhorar. Você gostaria de nos dizer por que está insatisfeita?</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={handleAlertaSim} style={{ padding: "11px 32px", borderRadius: 24, border: "none", background: GRAD, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'Poppins', sans-serif" }}>Sim, quero dizer</button>
              <button onClick={handleAlertaNao} style={{ padding: "11px 32px", borderRadius: 24, border: `2px solid ${MID_PINK}`, background: "transparent", color: PRIMARY, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'Poppins'" }}>Não, obrigada</button>
            </div>
          </div>
        </div>
      )}

      {feedbackNegativo && (
        <div className="success-box">
          <div className="success-inner" style={{ maxWidth: 440, position: "relative" }}>
            <button className="modal-close" onClick={() => { setFeedbackNegativo(false); setMensagemNegativa(""); }}>✕</button>
            <h3 style={{ fontFamily: "'Poppins', serif", color: PRIMARY, fontSize: 20, marginBottom: 8 }}>O que podemos melhorar?</h3>
            <p style={{ fontSize: 13, color: "#888", marginBottom: 18, lineHeight: 1.6 }}>Sua opinião é muito importante para nós.</p>
            <textarea
              value={mensagemNegativa}
              onChange={e => setMensagemNegativa(e.target.value)}
              placeholder="Escreva aqui sua sugestão ou crítica..."
              style={{ width: "100%", minHeight: 120, border: `2px dashed ${MID_PINK}`, borderRadius: 12, padding: 14, fontSize: 14, fontFamily: "'Poppins', sans-serif", color: "#1a1a1a", background: LIGHT_PINK, outline: "none", resize: "vertical", marginBottom: 14 }}
            />
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={handleEnviarFeedback} disabled={!mensagemNegativa.trim()} style={{ padding: "11px 32px", borderRadius: 24, border: "none", background: mensagemNegativa.trim() ? GRAD : "#ddd", color: "#fff", fontSize: 14, fontWeight: 700, cursor: mensagemNegativa.trim() ? "pointer" : "not-allowed", fontFamily: "'Poppins', sans-serif" }}>Enviar feedback</button>
              <button onClick={handleAlertaNao} style={{ padding: "11px 28px", borderRadius: 24, border: `2px solid ${MID_PINK}`, background: "transparent", color: PRIMARY, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'Poppins', sans-serif" }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {publicado && (
        <div className="success-box">
          <div className="success-inner">
            <img src="/iconfeliz.png" alt="" style={{ width: 70, height: 70, objectFit: "contain", marginBottom: 14 }} />
            <h3 style={{ fontFamily: "'Poppins', serif", color: PRIMARY, fontSize: 22, marginBottom: 10 }}>Relato publicado!</h3>
            <p style={{ fontSize: 14, color: "#888", lineHeight: 1.6 }}>Obrigada por compartilhar sua experiência. Sua voz faz a diferença.</p>
          </div>
        </div>
      )}

      {feedbackEnviado && (
        <div className="success-box">
          <div className="success-inner">
            <img src="/iconfeliz.png" alt="" style={{ width: 70, height: 70, objectFit: "contain", marginBottom: 14 }} />
            <h3 style={{ fontFamily: "'Poppins', serif", color: PRIMARY, fontSize: 22, marginBottom: 10 }}>Feedback recebido!</h3>
            <p style={{ fontSize: 14, color: "#888", lineHeight: 1.6 }}>Obrigada pela honestidade. Vamos usar isso para melhorar o AEGIS.</p>
          </div>
        </div>
      )}

      {mensagemTudoBem && (
        <div className="success-box">
          <div className="success-inner">
            <img src="/iconfeliz.png" alt="" style={{ width: 70, height: 70, objectFit: "contain", marginBottom: 14 }} />
            <h3 style={{ fontFamily: "'Poppins', serif", color: PRIMARY, fontSize: 22, marginBottom: 10 }}>Tudo bem!</h3>
            <p style={{ fontSize: 14, color: "#888", lineHeight: 1.6 }}>Obrigada por compartilhar sua experiência com a AEGIS.</p>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <div style={{ position: "relative", marginTop: "-83px" }}>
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
