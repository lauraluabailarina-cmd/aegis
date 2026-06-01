import { useNavigate } from "react-router-dom";
import { supabase } from "./supabase";
import { useState, useEffect } from "react";

const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";
const PRIMARY = "#B61956";

// ─── Ícones inline simples ───────────────────────────────────
const IconEdit   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>;
const IconTrash  = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" stroke="currentColor" strokeWidth="2"/></svg>;
const IconPlus   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/><line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>;
const IconEye    = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M1 12S5 4 12 4s11 8 11 8-4 8-11 8S1 12 1 12z" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/></svg>;
const IconEyeOff = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="1" y1="1" x2="23" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>;
const IconSave   = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2"/><polyline points="17 21 17 13 7 13 7 21" stroke="currentColor" strokeWidth="2"/><polyline points="7 3 7 8 15 8" stroke="currentColor" strokeWidth="2"/></svg>;
const IconClose  = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/><line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>;
const IconUp     = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><polyline points="18 15 12 9 6 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
const IconDown   = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>;

// ─── Toast simples ───────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3200);
    return () => clearTimeout(t);
  }, [onClose]);
  const bg = type === "error" ? "#ffe0e8" : "#e6f9ec";
  const color = type === "error" ? "#B61956" : "#1a7a3c";
  return (
    <div style={{ position: "fixed", bottom: 28, right: 28, zIndex: 9999, background: bg, color, borderRadius: 12, padding: "14px 22px", fontWeight: 600, fontSize: 14, boxShadow: "0 6px 24px rgba(0,0,0,0.13)", display: "flex", alignItems: "center", gap: 12, minWidth: 260 }}>
      <span style={{ flex: 1 }}>{msg}</span>
      <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color, display: "flex" }}><IconClose /></button>
    </div>
  );
}

// ─── Modal de edição / criação ────────────────────────────────
function SectionModal({ section, onClose, onSaved }) {
  const isNew = !section?.id;
  const [form, setForm] = useState({
    section_id: section?.section_id || "",
    title:      section?.title || "",
    content:    section?.content || "",
    is_active:  section?.is_active ?? true,
    order:      section?.order ?? 0,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const field = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  async function handleSave() {
    if (!form.section_id.trim() || !form.title.trim() || !form.content.trim()) {
      setErr("Preencha todos os campos obrigatórios.");
      return;
    }
    setSaving(true);
    setErr("");
    const payload = { ...form, order: Number(form.order) };
    let error;
    if (isNew) {
      ({ error } = await supabase.from("terms_sections").insert([payload]));
    } else {
      ({ error } = await supabase.from("terms_sections").update(payload).eq("id", section.id));
    }
    setSaving(false);
    if (error) { setErr(error.message); return; }
    onSaved(isNew ? "Seção criada com sucesso!" : "Seção atualizada com sucesso!");
  }

  const inputStyle = {
    width: "100%", padding: "11px 14px", borderRadius: 10,
    border: "1.5px solid #e8c5d3", fontSize: 14, fontFamily: "'Poppins', sans-serif",
    outline: "none", transition: "border-color 0.2s",
    background: "#fff", color: "#1a1a1a",
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(30,0,20,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#FFFEF7", borderRadius: 22, width: "100%", maxWidth: 660, maxHeight: "92vh", overflow: "auto", boxShadow: "0 24px 64px rgba(182,25,86,0.22)", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{ padding: "24px 28px 18px", borderBottom: "1.5px solid #f3d6e4", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: PRIMARY }}>
            {isNew ? "Nova Seção" : "Editar Seção"}
          </h2>
          <button onClick={onClose} style={{ background: "#FBEAF0", border: "none", borderRadius: 8, padding: 8, cursor: "pointer", color: PRIMARY, display: "flex" }}><IconClose /></button>
        </div>

        {/* Body */}
        <div style={{ padding: "24px 28px", display: "flex", flexDirection: "column", gap: 18 }}>
          {err && <div style={{ background: "#ffe0e8", color: PRIMARY, borderRadius: 8, padding: "10px 14px", fontSize: 13, fontWeight: 500 }}>⚠️ {err}</div>}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1fr", gap: 12 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#7B2D73", textTransform: "uppercase", letterSpacing: 0.8, display: "block", marginBottom: 6 }}>ID *</label>
              <input style={inputStyle} value={form.section_id} onChange={(e) => field("section_id")(e.target.value)} placeholder="01" disabled={!isNew} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#7B2D73", textTransform: "uppercase", letterSpacing: 0.8, display: "block", marginBottom: 6 }}>Título *</label>
              <input style={inputStyle} value={form.title} onChange={(e) => field("title")(e.target.value)} placeholder="Nome da seção" />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#7B2D73", textTransform: "uppercase", letterSpacing: 0.8, display: "block", marginBottom: 6 }}>Ordem</label>
              <input style={inputStyle} type="number" value={form.order} onChange={(e) => field("order")(e.target.value)} min={0} />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: "#7B2D73", textTransform: "uppercase", letterSpacing: 0.8, display: "block", marginBottom: 6 }}>Conteúdo * <span style={{ fontWeight: 400, color: "#999", textTransform: "none", letterSpacing: 0 }}>(parágrafos separados por linha em branco)</span></label>
            <textarea
              style={{ ...inputStyle, minHeight: 240, resize: "vertical", lineHeight: 1.7 }}
              value={form.content}
              onChange={(e) => field("content")(e.target.value)}
              placeholder="Escreva o conteúdo da seção aqui..."
            />
          </div>

          {/* Toggle ativo */}
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              onClick={() => field("is_active")(!form.is_active)}
              style={{ width: 46, height: 26, borderRadius: 13, background: form.is_active ? GRAD : "#ddd", cursor: "pointer", position: "relative", transition: "background 0.25s", flexShrink: 0 }}
            >
              <div style={{ position: "absolute", top: 3, left: form.is_active ? 22 : 3, width: 20, height: 20, borderRadius: "50%", background: "#fff", transition: "left 0.25s", boxShadow: "0 1px 4px rgba(0,0,0,0.2)" }} />
            </div>
            <span style={{ fontSize: 14, fontWeight: 600, color: form.is_active ? PRIMARY : "#888" }}>
              {form.is_active ? "Seção visível para usuários" : "Seção oculta"}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div style={{ padding: "16px 28px 24px", display: "flex", justifyContent: "flex-end", gap: 12 }}>
          <button onClick={onClose} style={{ padding: "10px 22px", borderRadius: 30, border: "1.5px solid #e8c5d3", background: "#fff", color: "#666", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "'Poppins', sans-serif" }}>
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{ padding: "10px 26px", borderRadius: 30, border: "none", background: saving ? "#ddd" : GRAD, color: "#fff", fontWeight: 700, fontSize: 14, cursor: saving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 8, fontFamily: "'Poppins', sans-serif" }}
          >
            <IconSave />
            {saving ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal de confirmação de exclusão ─────────────────────────
function DeleteModal({ section, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false);

  async function handleDelete() {
    setLoading(true);
    const { error } = await supabase.from("terms_sections").delete().eq("id", section.id);
    setLoading(false);
    if (error) { alert(error.message); return; }
    onDeleted("Seção excluída.");
  }

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(30,0,20,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#FFFEF7", borderRadius: 20, maxWidth: 420, width: "100%", padding: "32px 32px 28px", boxShadow: "0 24px 64px rgba(182,25,86,0.22)", textAlign: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#ffe0e8", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px", color: PRIMARY }}>
          <IconTrash />
        </div>
        <h3 style={{ fontSize: 18, fontWeight: 800, color: "#1a1a1a", marginBottom: 10 }}>Excluir seção?</h3>
        <p style={{ fontSize: 14, color: "#555", lineHeight: 1.6, marginBottom: 24 }}>
          A seção <strong>"{section.title}"</strong> será removida permanentemente do banco de dados.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button onClick={onClose} style={{ padding: "10px 22px", borderRadius: 30, border: "1.5px solid #e8c5d3", background: "#fff", color: "#666", fontWeight: 600, fontSize: 14, cursor: "pointer", fontFamily: "'Poppins', sans-serif" }}>
            Cancelar
          </button>
          <button onClick={handleDelete} disabled={loading} style={{ padding: "10px 26px", borderRadius: 30, border: "none", background: PRIMARY, color: "#fff", fontWeight: 700, fontSize: 14, cursor: loading ? "not-allowed" : "pointer", fontFamily: "'Poppins', sans-serif" }}>
            {loading ? "Excluindo..." : "Confirmar exclusão"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Página principal admin ───────────────────────────────────
export default function TermosAdmin({ user, setUser }) {
  const [dropOpen, setDropOpen] = useState(false);
  const navigate = useNavigate();
  const [sections, setSections]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(null);   
  const [toast, setToast]         = useState(null);   
  const [search, setSearch]       = useState("");

  async function fetchSections() {
    setLoading(true);
    const { data, error } = await supabase
      .from("terms_sections")
      .select("*")
      .order("order", { ascending: true });
    if (!error) setSections(data || []);
    setLoading(false);
  }

  useEffect(() => { fetchSections(); }, []);

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setModal(null);
    fetchSections();
  }

  // Mover ordem
  async function moveSection(section, dir) {
    const sorted = [...sections].sort((a, b) => a.order - b.order);
    const idx = sorted.findIndex((s) => s.id === section.id);
    const swapIdx = idx + dir;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;
    const target = sorted[swapIdx];

    await supabase.from("terms_sections").update({ order: target.order }).eq("id", section.id);
    await supabase.from("terms_sections").update({ order: section.order }).eq("id", target.id);
    fetchSections();
  }

  // Toggle visibilidade rápido
  async function toggleActive(s) {
    await supabase.from("terms_sections").update({ is_active: !s.is_active }).eq("id", s.id);
    fetchSections();
    setToast({ msg: `Seção "${s.title}" ${!s.is_active ? "ativada" : "ocultada"}.`, type: "success" });
  }

  const filtered = sections.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.section_id.includes(search)
  );

  const totalActive = sections.filter((s) => s.is_active).length;

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", background: "#F7F0F5", minHeight: "100vh", color: "#1a1a1a" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .admin-row { background: #fff; border-radius: 14px; border: 1.5px solid #f0d6e4; transition: box-shadow 0.2s, border-color 0.2s; }
        .admin-row:hover { box-shadow: 0 4px 18px rgba(182,25,86,0.1); border-color: #e8c5d3; }
         .nav-link { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; pointer-events: auto; }
        .nav-link:hover { color: #fff; opacity: 0.8; }
        .nav-active { background: #fff; color: #B61956; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; cursor: pointer; }
        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .btn-icon { background: #FBEAF0; border: none; border-radius: 8px; padding: 8px; cursor: pointer; color: #B61956; display: flex; align-items: center; justify-content: center; transition: background 0.18s; }
        .btn-icon:hover { background: #f3c8d8; }
        .btn-icon.danger { background: #ffe0e8; }
        .btn-icon.danger:hover { background: #ffb8cc; }
        .btn-icon.neutral { background: #f0f0f0; color: #555; }
        .btn-icon.neutral:hover { background: #e0e0e0; }
        .stat-card { background: #fff; border-radius: 16px; border: 1.5px solid #f0d6e4; padding: 20px 24px; flex: 1; }
        input:focus { border-color: #B61956 !important; }
        @keyframes fadeIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
        .row-anim { animation: fadeIn 0.3s ease forwards; }
        @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        .skeleton { background: linear-gradient(90deg,#f0e0e8 25%,#fae6ef 50%,#f0e0e8 75%); background-size: 800px 100%; animation: shimmer 1.5s infinite linear; border-radius: 10px; }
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
                  className="nav-active"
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
                  className="nav-link"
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

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "36px 24px 80px" }}>
        {/* ── Cabeçalho ── */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: PRIMARY, marginBottom: 6 }}>Gerenciar Termos</h1>
          <p style={{ color: "#888", fontSize: 14 }}>Crie, edite, reordene e oculte seções dos Termos e Condições.</p>
        </div>

        {/* ── Stats ── */}
        <div style={{ display: "flex", gap: 16, marginBottom: 28, flexWrap: "wrap" }}>
          {[
            { label: "Total de seções", value: sections.length },
            { label: "Seções ativas", value: totalActive },
            { label: "Seções ocultas", value: sections.length - totalActive },
          ].map((stat, i) => (
            <div key={i} className="stat-card">
              <p style={{ fontSize: 12, fontWeight: 700, color: "#B61956", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 }}>{stat.label}</p>
              <p style={{ fontSize: 32, fontWeight: 800, color: "#1a1a1a" }}>
                {loading ? <span className="skeleton" style={{ display: "inline-block", width: 40, height: 36 }} /> : stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* ── Barra de ações ── */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <input
            type="text"
            placeholder="Buscar seção..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 200, padding: "10px 16px", borderRadius: 10, border: "1.5px solid #e8c5d3", fontSize: 14, fontFamily: "'Poppins', sans-serif", outline: "none", background: "#fff" }}
          />
          <button
            onClick={() => setModal({ type: "new", section: null })}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 22px", borderRadius: 30, border: "none", background: GRAD, color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "'Poppins', sans-serif", boxShadow: "0 4px 14px rgba(182,25,86,0.3)", whiteSpace: "nowrap" }}
          >
            <IconPlus /> Nova seção
          </button>
        </div>

        {/* ── Tabela / Lista ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {/* Header row */}
          <div style={{ display: "grid", gridTemplateColumns: "60px 60px 1fr 90px 88px", gap: 16, padding: "0 18px", marginBottom: 2 }}>
            {["Ordem", "ID", "Seção", "Status", "Ações"].map((h) => (
              <span key={h} style={{ fontSize: 11, fontWeight: 700, color: "#B61956", textTransform: "uppercase", letterSpacing: 0.8 }}>{h}</span>
            ))}
          </div>

          {loading
            ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 68, borderRadius: 14 }} />
              ))
            : filtered.length === 0
            ? (
                <div style={{ textAlign: "center", padding: "60px 0", color: "#aaa", fontSize: 15 }}>
                  Nenhuma seção encontrada.
                </div>
              )
            : filtered.map((s, i) => (
                <div key={s.id} className="admin-row row-anim" style={{ display: "grid", gridTemplateColumns: "60px 60px 1fr 90px 88px", gap: 16, padding: "16px 18px", alignItems: "center", opacity: s.is_active ? 1 : 0.55 }}>
                  {/* Ordem */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, alignItems: "center" }}>
                    <button className="btn-icon neutral" onClick={() => moveSection(s, -1)} title="Mover para cima"><IconUp /></button>
                    <button className="btn-icon neutral" onClick={() => moveSection(s, 1)} title="Mover para baixo"><IconDown /></button>
                  </div>

                  {/* ID badge */}
                  <div style={{ display: "flex", justifyContent: "center" }}>
                    <span style={{ width: 36, height: 36, borderRadius: 9, background: s.is_active ? GRAD : "#ddd", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: s.is_active ? "#fff" : "#999" }}>
                      {s.section_id}
                    </span>
                  </div>

                  {/* Título + preview */}
                  <div style={{ overflow: "hidden" }}>
                    <p style={{ fontWeight: 700, fontSize: 15, color: "#1a1a1a", marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.title}</p>
                    <p style={{ fontSize: 12, color: "#999", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {s.content.replace(/\n/g, " ").slice(0, 80)}…
                    </p>
                    <p style={{ fontSize: 11, color: "#ccc", marginTop: 2 }}>
                      Atualizado em {new Date(s.updated_at).toLocaleDateString("pt-BR")}
                    </p>
                  </div>

                  {/* Status toggle */}
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div onClick={() => toggleActive(s)} style={{ width: 40, height: 22, borderRadius: 11, background: s.is_active ? GRAD : "#ddd", cursor: "pointer", position: "relative", transition: "background 0.25s", flexShrink: 0 }}>
                      <div style={{ position: "absolute", top: 2, left: s.is_active ? 19 : 2, width: 18, height: 18, borderRadius: "50%", background: "#fff", transition: "left 0.25s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
                    </div>
                    <span style={{ fontSize: 12, color: s.is_active ? PRIMARY : "#aaa", fontWeight: 600 }}>{s.is_active ? "Ativo" : "Oculto"}</span>
                  </div>

                  {/* Ações */}
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="btn-icon" onClick={() => setModal({ type: "edit", section: s })} title="Editar"><IconEdit /></button>
                    <button className="btn-icon danger" onClick={() => setModal({ type: "delete", section: s })} title="Excluir"><IconTrash /></button>
                  </div>
                </div>
              ))}
        </div>
        
      </div>

      {/* ── Modais ── */}
      {(modal?.type === "new" || modal?.type === "edit") && (
        <SectionModal
          section={modal.section}
          onClose={() => setModal(null)}
          onSaved={(msg) => showToast(msg)}
        />
      )}
      {modal?.type === "delete" && (
        <DeleteModal
          section={modal.section}
          onClose={() => setModal(null)}
          onDeleted={(msg) => showToast(msg)}
        />
      )}

      {/* ── Toast ── */}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    
      {/* ── FOOTER ── */}
<div style={{ position: "relative", marginTop: 60 }}>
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
    <path d="M0,0 Q360,80 720,80 Q1080,80 1440,0 L1440,80 L0,80 Z" fill="url(#fg)" />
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
        borderBottom: "0.5px solid rgba(255,255,255,0.2)"
      }}
    >
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <img src="/aegislogo.png" alt="AEGIS logo" style={{ width: 200, height: 90 }} />
        </div>

        <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.7, maxWidth: 280 }}>
          Tecnologia criada para proteger, apoiar e fortalecer mulheres em todas as situações do dia a dia.
        </p>
      </div>

      <div>
        <h4 style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
          Links
        </h4>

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
        <h4 style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
          Contate-nos
        </h4>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
          <img src="/telefoneicon.png" alt="phone" style={{ width: 18, height: 18 }} />
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
            (11) 0000-1100
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
          <img src="/emailicon.png" alt="email" style={{ width: 18, height: 18 }} />
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
            aegis@aegis.com.br
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <img src="/instagramicon.png" alt="instagram" style={{ width: 18, height: 18 }} />
          <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
            @_.aegiss
          </span>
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
