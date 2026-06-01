import { useState } from "react";
import { supabase } from "./supabase";
import { useNavigate } from "react-router-dom";

const PRIMARY = "#8B1A4A";
const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";
const LIGHT_PINK = "#FBEAF0";
const MID_PINK = "#F4C0D1";


export default function Cadastro({ setPage, user, setUser }) {
  const [foto, setFoto] = useState(null);
  const [fotoFile, setFotoFile] = useState(null);
  const [form, setForm] = useState({ nome: "", email: "", senha: "" });
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleFoto = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFotoFile(file);
      setFoto(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async () => {
    if (!form.nome || !form.email || !form.senha) {
      alert("Preencha todos os campos.");
      return;
    }

    setLoading(true);

    try {
      // 1. Cria o usuário no Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: form.email,
        password: form.senha,
      });
      if (authError) throw authError;

      console.log("authData:", authData);
      const userId = authData.user?.id;

      // 2. Upload da foto (se tiver)
      let fotoUrl = null;
      if (fotoFile && userId) {
        const ext = fotoFile.name.split(".").pop();
        const path = `avatars/${userId}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("fotos-perfil") // nome do seu bucket
          .upload(path, fotoFile, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("fotos-perfil")
          .getPublicUrl(path);

        fotoUrl = urlData?.publicUrl ?? null;
      }

      // 3. Salva na tabela profiles
      const { error: insertError } = await supabase
        .from("profiles")
        .upsert({
          id: userId,
          nome: form.nome,
          email: form.email,
          foto_url: fotoUrl,
          is_admin: false,
          created_at: new Date().toISOString(),
        });
      if (insertError) throw insertError;

      setUser(authData.user);

      const { data: profileData } = await supabase
        .from("profiles")
        .select("is_admin")
        .eq("id", userId)
        .single();

      if (profileData?.is_admin) {
        navigate("/admin");
      } else {
        navigate("/");
      }

    } catch (err) {
      console.error(err);
      alert("Erro ao criar conta: " + (err.message || "Tente novamente."));
    } finally {
      setLoading(false);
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
          width: 100%;
          padding: 11px 16px;
          border: 2px solid transparent;
          border-radius: 12px;
          font-size: 14px;
          font-family: 'Poppins', sans-serif;
          color: #1a1a1a;

          background: 
            linear-gradient(${LIGHT_PINK}, ${LIGHT_PINK}) padding-box,
            linear-gradient(90deg, #B61956, #7B2D73) border-box;

          outline: none;
          transition: box-shadow 0.2s;
        }
                .input-field::placeholder { color: #c494b0; }
                .input-field:focus {
                background: 
            linear-gradient(#fff0f6, #fff0f6) padding-box,
            linear-gradient(90deg, #B61956, #7B2D73) border-box;
          box-shadow: 0 0 0 3px rgba(182,25,86,0.1);
        }

        .btn-criar {
          width: 100%;
          padding: 13px;
          background: ${GRAD};
          color: #fff;
          border: none;
          border-radius: 12px;
          font-size: 18px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Poppins', sans-serif;
          transition: opacity 0.2s, transform 0.15s;
          box-shadow: 0 3px 10px rgba(182,25,86,0.3);
          letter-spacing: 0.5px;
        }
        .btn-criar:hover { opacity: 0.92; transform: scale(1.02); }
        .btn-criar:disabled { opacity: 0.7; cursor: not-allowed; transform: none; }

        .social-btn:hover {
  background: rgba(255,255,255,0.28) !important;
}

        .btn-outline {
          background: transparent;
          color: ${PRIMARY};
          border: 2px solid ${PRIMARY};
          padding: 8px 20px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Poppins', sans-serif;
          transition: all 0.2s;
        }
        .btn-outline:hover { background: ${PRIMARY}; color: #fff; }

        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .social-icon-btn:hover { background: rgba(255,255,255,0.28) !important; }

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
                   onClick={() => navigate("/cadastro")}
                 >
                   Cadastre-se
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

      {/* ── MAIN ── */}
      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "60px 20px",
        }}
      >
        <div
          className="card-flex fade-up"
          style={{
            background: "linear-gradient(#fff, #fff) padding-box, linear-gradient(90deg, #B61956, #7B2D73) border-box",
            border: "2px solid transparent",
            borderRadius: 20,
            boxShadow: "0 8px 40px rgba(95, 10, 44, 0.47)",
            display: "flex",
            overflow: "hidden",
            maxWidth: 820,
            width: "100%",
          }}
        >
          {/* FORM SIDE */}
          <div style={{ padding: "48px 44px", flex: 1, minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <h1
              style={{
                fontFamily: "'Poppins', sans-serif",
                fontSize: 40,
                fontWeight: 700,
                color: "#B61956",
                marginBottom: 6,
                lineHeight: 1.1,
              }}
            >
              Cadastre-se!
            </h1>
            <p style={{ fontSize: 18, color: "#7B2D73", fontWeight: 500, marginBottom: 28 }}>
              Crie sua conta e faça parte da Aegis.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
                <label style={{ cursor: "pointer", position: "relative" }}>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFoto}
                    style={{ display: "none" }}
                  />

                  <div
                    style={{
                      width: 90,
                      height: 90,
                      borderRadius: "50%",
                      border: "3px solid #B61956",
                      background: foto ? `url(${foto}) center/cover` : LIGHT_PINK,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                      boxShadow: "0 6px 18px rgba(182,25,86,0.15)",
                    }}
                  >
                    {!foto && (
                      <img
                        src="/fotoperfil.png"
                        alt="Adicionar foto"
                        style={{ width: 70, height: 70 }}
                      />
                    )}
                  </div>

                </label>
              </div>
              <input
                className="input-field"
                type="text"
                name="nome"
                placeholder="Nome"
                value={form.nome}
                onChange={handleChange}
              />
              <input
                className="input-field"
                type="email"
                name="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
              />
              <input
                className="input-field"
                type="password"
                name="senha"
                placeholder="Senha"
                value={form.senha}
                onChange={handleChange}
              />
            </div>

            <button className="btn-criar" onClick={handleSubmit} disabled={loading}>
              {loading ? "Criando conta..." : "Criar conta"}
            </button>


            {/* divisa*/}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              margin: "20px 0"
            }}>
              <div style={{ flex: 1, height: 2, background: "#aa4a7a" }} />

              <span style={{
                fontSize: 14,
                color: "#aa4a7a",
                fontWeight: 500,
                whiteSpace: "nowrap"
              }}>
                ou continue com
              </span>

              <div style={{ flex: 1, height: 2, background: "#aa4a7a" }} />
            </div>

            {/* icons redes */}
            <div style={{ display: "flex", gap: 14, justifyContent: "center", margin: "18px 0 14px" }}>

              <img
                src="/google.png"
                alt="Google"
                style={{
                  width: 33,
                  height: 34,
                  cursor: "pointer",
                  padding: 6,
                  borderRadius: 10,
                  border: "2px solid #b54168",
                  background: "#fffef7"
                }}
                onClick={async () => {
                  const { data, error } = await supabase.auth.signInWithOAuth({
                    provider: "google",
                  });

                  if (error) {
                    console.error(error);
                  }
                }}
              />

              <img
                src="/facebook.png"
                alt="Facebook"
                style={{
                  width: 32,
                  height: 34,
                  cursor: "pointer",
                  padding: 6,
                  borderRadius: 10,
                  border: "2px solid #b54168",
                  background: "#fffef7"
                }}
              />

              <img
                src="/applee.png"
                alt="Apple"
                style={{
                  width: 33,
                  height: 34,
                  cursor: "pointer",
                  padding: 6,
                  borderRadius: 10,
                  border: "2px solid #b54168",
                  background: "#fffef7"
                }}
              />
            </div>
            <div
              style={{
                marginTop: 18,
                textAlign: "center",
                fontSize: 14,
                color: "#7B2D73",
              }}
            >
              Já tem conta?{" "}

              <span
                onClick={() => navigate("/login")}
                style={{
                  color: "#B61956",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Entrar
              </span>
            </div>
          </div>



          {/* IMAGE SIDE */}
          <div
            className="card-image"
            style={{ width: 300, flexShrink: 0, position: "relative", overflow: "hidden" }}
          >
            <img
              src="/entrar.jpg"
              alt="Pessoas caminhando"
              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: "grayscale(40%) contrast(1.05)" }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(135deg, rgba(182,25,86,0.1), rgba(123,45,115,0.1), rgba(200,96,122,0.1))",
              }}
            />
          </div>
        </div>
      </main>


      {/* ── alert conta ── */}
      {showSuccess && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0, 0, 0, 0.47)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 999
        }}>
          <div style={{
            background: "#fff",
            padding: "32px 28px",
            borderRadius: 20,
            textAlign: "center",
            maxWidth: 350,
            width: "95%",
            boxShadow: "0 10px 40px rgba(0, 0, 0, 0.21)",
            border: "2px solid transparent",
            backgroundImage: "linear-gradient(#fff, #fff), linear-gradient(90deg, #B61956, #7B2D73)",
            backgroundOrigin: "border-box",
            backgroundClip: "padding-box, border-box"
          }}>

            <h3 style={{ color: "#B61956", marginBottom: 10 }}>
              Conta criada!
            </h3>

            <p style={{ fontSize: 16, color: "#555", marginBottom: 20 }}>
              Comece a aproveitar a AEGIS agora mesmo.
            </p>

            <button
              onClick={() => {
                setShowSuccess(false);
                navigate("/");
              }}
              style={{
                background: "linear-gradient(90deg, #B61956, #7B2D73)",
                color: "#fff",
                border: "none",
                padding: "10px 20px",
                borderRadius: 20,
                fontWeight: 700,
                cursor: "pointer"
              }}
            >
              Continuar
            </button>

          </div>
        </div>
      )}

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
