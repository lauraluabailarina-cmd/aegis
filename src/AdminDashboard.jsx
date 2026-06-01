import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabase";
import { useNavigate } from "react-router-dom";

const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";
const PRIMARY = "#8B1A4A";
const LIGHT_PINK = "#FBEAF0";
const MID_PINK = "#F4C0D1";

const EMOJI_MAP = [
  "/nota1.png",
  "/nota2.png",
  "/nota3.png",
  "/nota4.png",
  "/nota5.png",
];
const EMOJI_LABELS = ["Muito insatisfeita", "Insatisfeita", "Neutro", "Satisfeita", "Muito satisfeita"];
const NOTA_COLORS = ["#E24B4A", "#EF9F27", "#888780", "#7B2D73 ", "#B61956"];


function BarChart({ data, colors }) {
  const max = Math.max(...data, 1);
  const W = 300, H = 150, barW = 36, gap = 14;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block" }}>
      {data.map((v, i) => {
        const bh = Math.max(4, (v / max) * (H - 50));
        const x = i * (barW + gap) + 10;
        const y = H - 25 - bh;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={bh} rx={4} fill={colors[i]} opacity={0.9} />
            <image href={EMOJI_MAP[i]} x={x + barW / 2 - 10} y={H - 20} width={20} height={20} />
            <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize={11} fill="#888" fontWeight="600">{v}</text>
          </g>
        );
      })}
    </svg>
  );
}

function DonutChart({ values, colors, size = 120 }) {
  const total = values.reduce((a, b) => a + b, 0) || 1;
  const cx = size / 2, cy = size / 2, r = size / 2 - 10, strokeW = 20;
  let cumulative = 0;
  const circumference = 2 * Math.PI * r;
  const segments = values.map((v, i) => {
    const pct = v / total;
    const offset = circumference * (1 - cumulative);
    const dash = circumference * pct;
    cumulative += pct;
    return { dash, offset, color: colors[i] };
  });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f0e0e8" strokeWidth={strokeW} />
      {segments.map((s, i) => (
        <circle key={i} cx={cx} cy={cy} r={r} fill="none"
          stroke={s.color} strokeWidth={strokeW}
          strokeDasharray={`${s.dash} ${circumference - s.dash}`}
          strokeDashoffset={s.offset}
          style={{ transform: "rotate(-90deg)", transformOrigin: "center", transition: "all 0.5s ease" }}
        />
      ))}
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize={18} fontWeight="700" fill={PRIMARY}>
        {values.reduce((a, b) => a + b, 0)}
      </text>
      <text x={cx} y={cy + 20} textAnchor="middle" fontSize={9} fill="#aaa">total</text>
    </svg>
  );
}

export default function AdminDashboard({ setPage }) {
  const [dropOpen, setDropOpen] = useState(false);
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("todos");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    carregarComentarios();
  }, [filter, search]);

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };
    getUser();
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const carregarComentarios = async () => {
    setLoading(true);
    try {
      // FIX: buscar todos os comentários sem filtro de search no Supabase
      // para evitar problemas com nome null no .or()
      let query = supabase
        .from('comentarios')
        .select(`
          *,
          profiles:user_id (
            nome,
            foto_url
          )
        `)
        .order('created_at', { ascending: false });

      // FIX: só aplica filtro de status se não for "todos"
      if (filter !== 'todos') {
        query = query.eq('status', filter);
      }

      // FIX: só aplica busca textual se o campo search não estiver vazio
      // e busca apenas em texto (evita crash com nome null no banco)
      if (search) {
        query = query.ilike('texto', `%${search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      // FIX: proteção contra nome null ao formatar
      const comentariosFormatados = data.map(comentario => ({
        ...comentario,
        nome: comentario.profiles?.nome || comentario.nome || "Anônima",
        foto_perfil: comentario.profiles?.foto_url || null,
      }));

      setComments(comentariosFormatados || []);
    } catch (error) {
      console.error("Erro:", error);
      showToast("Erro ao carregar comentários", "danger");
    } finally {
      setLoading(false);
    }
  };

  const changeStatus = async (id, newStatus) => {
    try {
      const { error } = await supabase
        .from('comentarios')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) throw error;

      showToast(newStatus === "approved" ? "Comentário aprovado!" : "Comentário rejeitado.");
      carregarComentarios();
    } catch (error) {
      console.error("Erro:", error);
      showToast("Erro ao atualizar status", "danger");
    }
  };

  const deleteComment = async (id) => {
    try {
      const { error } = await supabase
        .from('comentarios')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setDeleteConfirm(null);
      showToast("Comentário excluído.", "danger");
      carregarComentarios();
    } catch (error) {
      console.error("Erro:", error);
      showToast("Erro ao excluir comentário", "danger");
    }
  };

  // Stats
  const total = comments.length;
  const pending = comments.filter(c => c.status === "pending").length;
  const approved = comments.filter(c => c.status === "approved").length;
  const rejected = comments.filter(c => c.status === "rejected").length;
  const avg = total > 0 ? (comments.reduce((s, c) => s + (c.nota ?? 0), 0) / total) : 0;
  const notaCounts = [0, 1, 2, 3, 4].map(i => comments.filter(c => c.nota === i).length);
  const anonimos = comments.filter(c => c.anonimo === true).length;
  const identificados = comments.filter(c => c.anonimo === false).length;

  // FIX: filtro local com proteção contra nome/texto null
  const filtered = comments.filter(c => {
    const matchF = filter === "todos" || c.status === filter;
    const s = search.toLowerCase();
    const nomeSafe = (c.nome || "").toLowerCase();
    const textoSafe = (c.texto || "").toLowerCase();
    const matchS = !s || nomeSafe.includes(s) || textoSafe.includes(s);
    return matchF && matchS;
  });

  const statusLabel = { pending: "Pendente", approved: "Aprovado", rejected: "Rejeitado" };
  const statusStyle = {
    pending: { background: "#FAEEDA", color: "#854F0B" },
    approved: { background: "#EAF3DE", color: "#3B6D11" },
    rejected: { background: "#FCEBEB", color: "#A32D2D" },
  };
  const borderAccent = { pending: "#EF9F27", approved: "#639922", rejected: "#E24B4A" };

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", background: "#F8F0F4", minHeight: "100vh", width: "100%", overflowX: "hidden", color: "#1a1a1a" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { width: 100%; overflow-x: hidden; }

        .nav-link { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; }
        .nav-link:hover { color: #fff; opacity: 0.8; }
        .nav-active { background: #fff; color: #B61956; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; cursor: pointer; }

        .metric-card { background: #fff; border-radius: 16px; padding: 18px 20px; border: 1.5px solid ${MID_PINK}; flex: 1; min-width: 140px; transition: transform 0.2s, box-shadow 0.2s; }
        .metric-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(182,25,86,0.10); }

        .section-card { background: #fff; border-radius: 16px; padding: 24px; border: 1.5px solid ${MID_PINK}; margin-bottom: 20px; }

        .filter-btn { padding: 7px 16px; border-radius: 20px; border: 1.5px solid ${MID_PINK}; background: transparent; cursor: pointer; font-size: 13px; font-weight: 600; font-family: 'Poppins', sans-serif; color: ${PRIMARY}; transition: all 0.15s; }
        .filter-btn:hover { background: ${LIGHT_PINK}; }
        .filter-btn.active { background: ${GRAD}; color: #fff; border-color: transparent; }

        .search-box { width: 100%; border: 1.5px solid ${MID_PINK}; border-radius: 12px; padding: 10px 14px; font-size: 14px; font-family: 'Poppins', sans-serif; color: #1a1a1a; background: ${LIGHT_PINK}; outline: none; transition: border 0.2s; }
        .search-box:focus { border-color: #B61956; background: #fff; }

        .comment-card { background: #fff; border-radius: 14px; padding: 16px 18px; border: 1.5px solid ${MID_PINK}; margin-bottom: 10px; transition: box-shadow 0.2s; }
        .comment-card:hover { box-shadow: 0 4px 16px rgba(182,25,86,0.08); }

        .action-btn { padding: 6px 14px; border-radius: 20px; border: 1.5px solid; cursor: pointer; font-size: 12px; font-weight: 600; font-family: 'Poppins', sans-serif; transition: all 0.15s; display: inline-flex; align-items: center; gap: 4px; }
        .btn-approve { border-color: #639922; color: #3B6D11; background: transparent; }
        .btn-approve:hover { background: #EAF3DE; }
        .btn-reject { border-color: #E24B4A; color: #A32D2D; background: transparent; }
        .btn-reject:hover { background: #FCEBEB; }
        .btn-delete { border-color: ${MID_PINK}; color: #aaa; background: transparent; }
        .btn-delete:hover { background: ${LIGHT_PINK}; color: #B61956; border-color: #B61956; }

        .bar-prog-bg { background: ${LIGHT_PINK}; border-radius: 4px; height: 7px; overflow: hidden; flex: 1; }
        .bar-prog-fill { height: 100%; border-radius: 4px; transition: width 0.5s ease; }

        .toast { position: fixed; bottom: 28px; right: 28px; padding: 13px 22px; border-radius: 14px; font-size: 14px; font-weight: 600; font-family: 'Poppins', sans-serif; color: #fff; z-index: 500; animation: slideUp 0.3s ease; }
        @keyframes slideUp { from { opacity:0; transform: translateY(10px); } to { opacity:1; transform: translateY(0); } }

        .modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 300; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal-box { background: #fff; border-radius: 20px; padding: 32px; max-width: 380px; width: 100%; text-align: center; animation: popIn 0.2s ease; }
        @keyframes popIn { from { opacity:0; transform: scale(0.92); } to { opacity:1; transform: scale(1); } }

        .comments-scroll { max-height: 460px; overflow-y: auto; padding-right: 4px; }
        .comments-scroll::-webkit-scrollbar { width: 5px; }
        .comments-scroll::-webkit-scrollbar-thumb { background: ${MID_PINK}; border-radius: 4px; }

        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .social-btn:hover { background: rgba(255,255,255,0.28) !important; }

        @media (max-width: 768px) {
          .metrics-row { flex-wrap: wrap !important; }
          .charts-grid { grid-template-columns: 1fr !important; }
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
                width: "100%"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <img
                  src="/aegislogo.png"
                  alt="AEGIS logo"
                  style={{ width: 140, height: 60, cursor: "pointer" }}
                  onClick={() => navigate("/admin")}
                />
              </div>
      
              <div
                className="nav-links-desktop"
                style={{ display: "flex", gap: 28, alignItems: "center" }}
              >
                <span
                  className="nav-link"
                  onClick={() => navigate("/admin")}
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
                  onClick={() => navigate("/materiasadmin")}
                >
                  Matérias
                </span>
      
                <span
                  className="nav-active"
                  onClick={() => navigate("/dashboard")}
                >
                  Relatos e Feedbacks
                </span>
      
                {/* Dropdown Admin */}
      {(() => {
        
        return (
          <div style={{ position: "relative" }}>
        <span
          className="nav-active"
          onClick={() => setDropOpen(!dropOpen)}
          style={{ cursor: "pointer", userSelect: "none" }}
        >
          Admin ▾
        </span>
      
        {dropOpen && (
          <div
            style={{
              position: "absolute",
              top: "calc(100% + 10px)",
              right: 0,
              background: "#fff",
              borderRadius: 12,
              boxShadow: "0 8px 30px rgba(139,26,74,0.2)",
              minWidth: 140,
              overflow: "hidden",
              zIndex: 9999
            }}
          >
            {user && (
              <button
                onClick={async () => {
                  await supabase.auth.signOut();
                  setUser(null);
                  navigate("/");
                }}
                style={{
                  width: "100%",
                  padding: "12px 18px",
                  background: "transparent",
                  border: "none",
                  textAlign: "left",
                  fontSize: 13,
                  fontWeight: 600,
                  fontFamily: "'Poppins', sans-serif",
                  color: PRIMARY,
                  cursor: "pointer"
                }}
                onMouseEnter={e =>
                  (e.currentTarget.style.background = LIGHT_PINK)
                }
                onMouseLeave={e =>
                  (e.currentTarget.style.background = "transparent")
                }
              >
                Sair
              </button>
            )}
          </div>
        )}
      </div>
        );
      })()}
      
              
              </div>
            </nav>

      {/* ── CONTENT ── */}
      <div style={{ padding: "32px 40px 0", maxWidth: 1200, margin: "0 auto" }}>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
          <div>
            <h1 style={{ fontFamily: "'Poppins', serif", fontSize: 32, color: PRIMARY, fontWeight: 700, marginBottom: 4 }}>Painel Administrativo</h1>
            <p style={{ fontSize: 14, color: "#aaa" }}>Gerencie comentários e acompanhe as avaliações recebidas.</p>
          </div>
        </div>

        {/* ── MÉTRICAS ── */}
        <div className="metrics-row" style={{ display: "flex", gap: 14, marginBottom: 24 }}>
          {[
            { label: "Total de comentários", val: total, sub: "recebidos", color: PRIMARY },
            { label: "Pendentes", val: pending, sub: "aguardando revisão", color: "#854F0B" },
            { label: "Aprovados", val: approved, sub: "publicados", color: "#3B6D11" },
            { label: "Rejeitados", val: rejected, sub: "ocultados", color: "#A32D2D" },
            { label: "Nota média", val: avg.toFixed(1), sub: "de 5.0", color: "#B61956" },
          ].map((m, i) => (
            <div className="metric-card" key={i}>
              <p style={{ fontSize: 12, color: "#aaa", marginBottom: 6 }}>{m.label}</p>
              <p style={{ fontSize: 28, fontWeight: 700, color: m.color, lineHeight: 1 }}>{m.val}</p>
              <p style={{ fontSize: 12, color: "#bbb", marginTop: 4 }}>{m.sub}</p>
            </div>
          ))}
        </div>

        {/* ── CHARTS ROW ── */}
        <div className="charts-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 24 }}>

          <div className="section-card">
            <h3 style={{ fontSize: 18, fontWeight: 700, color: PRIMARY, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
              <img src="/dashboard.png" alt="Gráfico" style={{ width: 30, height: 30, objectFit: "contain" }} />
              Distribuição de avaliações
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 16 }}>
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: 42, fontWeight: 700, color: "#B61956", lineHeight: 1 }}>{avg.toFixed(1)}</p>
                <p style={{ fontSize: 13, color: "#aaa", marginTop: 2 }}>média geral</p>
              </div>
              <div style={{ flex: 1 }}>
                {[4, 3, 2, 1, 0].map(i => {
                  const count = notaCounts[i];
                  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 7 }}>
                      <img src={EMOJI_MAP[i]} alt={EMOJI_LABELS[i]} style={{ width: 20, height: 20 }} />
                      <div className="bar-prog-bg">
                        <div className="bar-prog-fill" style={{ width: `${pct}%`, background: NOTA_COLORS[i] }} />
                      </div>
                      <span style={{ fontSize: 12, color: "#aaa", minWidth: 28, textAlign: "right" }}>{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <BarChart data={notaCounts} colors={NOTA_COLORS} />
          </div>

          <div className="section-card" style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: PRIMARY, marginBottom: 20, display: "flex", alignItems: "center", gap: 8 }}>
              <img src="/status.png" alt="Status" style={{ width: 22, height: 30 }} />
              Status dos comentários
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
              <DonutChart values={[approved, pending, rejected]} colors={["#639922", "#EF9F27", "#E24B4A"]} size={130} />
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { label: "Aprovados", val: approved, color: "#639922", bg: "#EAF3DE" },
                  { label: "Pendentes", val: pending, color: "#854F0B", bg: "#FAEEDA" },
                  { label: "Rejeitados", val: rejected, color: "#A32D2D", bg: "#FCEBEB" },
                ].map((s, i) => (
                  <div key={i} style={{ background: s.bg, borderRadius: 10, padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: s.color }}>{s.label}</span>
                    <span style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.val}</span>
                  </div>
                ))}
              </div>
            </div>
            <div style={{ borderTop: `1.5px solid ${MID_PINK}`, marginTop: 20, paddingTop: 16 }}>
              <h4 style={{ fontSize: 18, fontWeight: 700, color: PRIMARY, marginBottom: 12, display: "flex", alignItems: "center", gap: 8, paddingLeft: 5 }}>
                <img src="/tipoicon.png" alt="Tipo de relato" style={{ width: 22, height: 22 }} />
                Tipo de relato
              </h4>
              <div style={{ display: "flex", gap: 18 }}>
                {[
                  { label: "Anônimos", val: anonimos },
                  { label: "Identificados", val: identificados },
                ].map((t, i) => (
                  <div key={i} style={{ flex: 1, background: LIGHT_PINK, borderRadius: 12, padding: "18px", textAlign: "center", border: `1.5px solid ${MID_PINK}` }}>
                    <p style={{ fontSize: 24, fontWeight: 700, color: PRIMARY }}>{t.val}</p>
                    <p style={{ fontSize: 14, color: "#aaa" }}>{t.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── GESTÃO DE COMENTÁRIOS ── */}
        <div className="section-card" style={{ marginBottom: 0 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: PRIMARY, marginBottom: 16 }}>Gestão de comentários</h3>

          <div style={{ position: "relative", marginBottom: 12 }}>
            <img src="/lupa.png" alt="Buscar" style={{ width: 18, height: 18, position: "absolute", left: 14, top: "37%", transform: "translateY(-50%)", pointerEvents: "none" }} />
            <input
              className="search-box"
              type="text"
              placeholder="Buscar por nome ou conteúdo..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 40, marginBottom: 12 }}
            />
          </div>

          <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
            {[
              { key: "todos", label: `Todos (${total})` },
              { key: "pending", label: `Pendentes (${pending})` },
              { key: "approved", label: `Aprovados (${approved})` },
              { key: "rejected", label: `Rejeitados (${rejected})` },
            ].map(f => (
              <button key={f.key} className={`filter-btn${filter === f.key ? " active" : ""}`} onClick={() => setFilter(f.key)}>
                {f.label}
              </button>
            ))}
          </div>

          <div className="comments-scroll">
            {loading && (
              <div style={{ textAlign: "center", color: "#bbb", padding: "2rem", fontSize: 14 }}>
                Carregando comentários...
              </div>
            )}
            {!loading && filtered.length === 0 && (
              <div style={{ textAlign: "center", color: "#bbb", padding: "2rem", fontSize: 14 }}>
                Nenhum comentário encontrado.
              </div>
            )}
            {!loading && filtered.map(c => (
              <div key={c.id} className="comment-card" style={{ borderLeft: `4px solid ${borderAccent[c.status]}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 40, height: 40, borderRadius: "50%", overflow: "hidden", background: LIGHT_PINK, border: `2px solid ${MID_PINK}`, flexShrink: 0 }}>
                      {c.foto_perfil ? (
                        <img src={c.foto_perfil} alt={c.nome}style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => { e.target.src = "/avatar-padrao.png"; }} />
                      ) : (
                        <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: PRIMARY }}>
                          {/* FIX: proteção contra nome null no avatar */}
                          {c.nome ? c.nome[0].toUpperCase() : "?"}
                        </div>
                      )}
                    </div>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 700, color: PRIMARY, lineHeight: 1.2 }}>{c.nome}</p>
                      <p style={{ fontSize: 11, color: "#bbb" }}>
                        {c.anonimo ? "Anônima" : "Identificada"} · {new Date(c.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {/* FIX: proteção contra nota null no emoji */}
                    {c.nota !== null && c.nota !== undefined && (
                      <img src={EMOJI_MAP[c.nota]} alt={EMOJI_LABELS[c.nota]} style={{ width: 22, height: 22 }} title={EMOJI_LABELS[c.nota]} />
                    )}
                    <span style={{ fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, ...statusStyle[c.status] }}>
                      {statusLabel[c.status]}
                    </span>
                  </div>
                </div>

                <p style={{ fontSize: 13, color: "#666", lineHeight: 1.65, marginBottom: 10 }}>{c.texto}</p>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {c.status !== "approved" && (
                    <button className="action-btn btn-approve" onClick={() => changeStatus(c.id, "approved")}>✓ Aprovar</button>
                  )}
                  {c.status !== "rejected" && (
                    <button className="action-btn btn-reject" onClick={() => changeStatus(c.id, "rejected")}>✕ Rejeitar</button>
                  )}
                  <button className="action-btn btn-delete" onClick={() => setDeleteConfirm(c.id)}>🗑 Excluir</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <div style={{ position: "relative", marginTop: "40px" }}>
        <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", width: "100%", marginBottom: -2 }} preserveAspectRatio="none">
          <defs>
            <linearGradient id="fg2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B61956" />
              <stop offset="100%" stopColor="#7B2D73" />
            </linearGradient>
          </defs>
          <path d="M0,0 Q360,80 720,80 Q1080,80 1440,0 L1440,80 L0,80 Z" fill="url(#fg2)" />
        </svg>
        <footer style={{ background: GRAD, padding: "30px 40px 32px", width: "100%" }}>
          <div className="footer-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 40, maxWidth: 1100, margin: "0 auto", paddingBottom: 32, borderBottom: "0.5px solid rgba(255,255,255,0.2)" }}>
            <div>
              <img src="/aegislogo.png" alt="AEGIS" style={{ width: 200, height: 90, marginBottom: 10 }} />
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
                  navigate("/termosadmin");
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

      {/* ── MODAL CONFIRMAR EXCLUSÃO ── */}
      {deleteConfirm && (
        <div className="modal-backdrop" onClick={() => setDeleteConfirm(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <img src="/lixeirarosa.png" alt="Excluir" style={{ width: 40, height: 60, marginBottom: 12 }} />
            <h3 style={{ fontFamily: "'Poppins', serif", fontSize: 20, color: PRIMARY, marginBottom: 10 }}>Excluir comentário?</h3>
            <p style={{ fontSize: 14, color: "#888", lineHeight: 1.6, marginBottom: 24 }}>Esta ação não pode ser desfeita. O comentário será removido permanentemente.</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button onClick={() => deleteComment(deleteConfirm)} style={{ padding: "11px 28px", borderRadius: 24, border: "none", background: "#7b113a", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'Poppins', sans-serif" }}>Sim, excluir</button>
              <button onClick={() => setDeleteConfirm(null)} style={{ padding: "11px 28px", borderRadius: 24, border: `1.5px solid ${MID_PINK}`, background: "transparent", color: PRIMARY, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "'Poppins', sans-serif" }}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* ── TOAST ── */}
      {toast && (
        <div className="toast" style={{ background: GRAD }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <img src={toast.type === "danger" ? "/lixeira.png" : "/sucesso.png"} alt="icon" style={{ width: 18, height: 18 }} />
            <span>{toast.msg}</span>
          </div>
        </div>
      )}
    </div>
  );
}
