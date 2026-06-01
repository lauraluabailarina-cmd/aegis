import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { useNavigate } from "react-router-dom";

function mapMateria(m) {
  return {
    id: m.id,
    titulo: m.titulo,
    descricao: m.descricao,
    categoria: m.categoria,
    img: m.imagem_url,
    data: m.created_at
      ? new Date(m.created_at).toLocaleDateString("pt-BR")
      : "",
    page: `materia${m.id}`,
    artigo: m.artigo || {
      imgHero: m.imagem_url,
      creditoFoto: "",
      paragrafos: [m.conteudo || ""],
      destaque: "",
      fonte: "",
    },
  };
}

const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";
const PRIMARY = "#8B1A4A";
const LIGHT_PINK = "#FBEAF0";
const MID_PINK = "#F4C0D1";

const categoriaCores = {
  Violência: { bg: "#FBEAF0", color: "#B61956" },
  Apoio: { bg: "#E8F5E9", color: "#2E7D32" },
  Segurança: { bg: "#E3F2FD", color: "#1565C0" },
  Legislação: { bg: "#FFF3E0", color: "#E65100" },
  Saúde: { bg: "#F3E5F5", color: "#6A1B9A" },
  Direitos: { bg: "#FCE4EC", color: "#880E4F" },
};

const CATEGORIAS = ["Violência", "Apoio", "Segurança", "Legislação", "Saúde", "Direitos"];

const FORM_VAZIO = { titulo: "", categoria: "Violência", data: "", descricao: "", img: "", page: "" };
const ARTIGO_VAZIO = { imgHero: "", creditoFoto: "", paragrafos: [""], destaque: "", fonte: "" };

// ─── Estilos base ─────────────────────────────────────────────────────────────
const labelStyle = { fontSize: 11, fontWeight: 700, color: "#7B2D73", textTransform: "uppercase", letterSpacing: "0.5px", display: "block", marginBottom: 6 };
const inputStyle = { width: "100%", padding: "9px 12px", border: `1.5px solid ${MID_PINK}`, borderRadius: 9, fontSize: 13, fontFamily: "Poppins", color: "#333", background: "#FFFEF7", outline: "none", boxSizing: "border-box" };
const btnCancelStyle = { background: "#f5f5f5", color: "#555", border: "none", borderRadius: 10, padding: "9px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "Poppins" };
const btnSaveStyle = { background: GRAD, color: "#fff", border: "none", borderRadius: 10, padding: "9px 22px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "Poppins" };

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, tipo, visivel }) {
  return (
    <div style={{
      position: "fixed", bottom: 28, right: 28,
      background: "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)",
      color: "#fff", padding: "12px 20px", borderRadius: 12, fontSize: 13,
      fontWeight: 600, zIndex: 2000, display: "flex", alignItems: "center",
      gap: 8, opacity: visivel ? 1 : 0, transition: "opacity 0.3s", pointerEvents: "none"
    }}>
      <img src={tipo === "erro" ? "/erroicon.png" : "/sucesso.png"} alt="status" style={{ width: 18, height: 18 }} />
      {msg}
    </div>
  );
}

// ─── Cabeçalho dos modais ─────────────────────────────────────────────────────
function ModalHeader({ titulo, onClose }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
      <p style={{ fontSize: 17, fontWeight: 700, color: PRIMARY }}>{titulo}</p>
      <button onClick={onClose} style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: LIGHT_PINK, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <img src="/fecharicon.png" alt="Fechar" style={{ width: 14, height: 14 }} />
      </button>
    </div>
  );
}

// ─── Modal: editar dados do card ──────────────────────────────────────────────
function ModalCard({ aberto, titulo, form, onChange, onSave, onClose, onCriarArtigo }) {
  if (!aberto) return null;
  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 18, padding: 32, width: "100%", maxWidth: 540, maxHeight: "85vh", overflowY: "auto", border: `1.5px solid ${MID_PINK}` }}>
        <ModalHeader titulo={titulo} onClose={onClose} />

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Título</label>
          <input style={inputStyle} value={form.titulo} onChange={(e) => onChange("titulo", e.target.value)} placeholder="Ex: Lei Maria da Penha..." />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div>
            <label style={labelStyle}>Categoria</label>
            <select style={inputStyle} value={form.categoria} onChange={(e) => onChange("categoria", e.target.value)}>
              {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Data</label>
            <input style={inputStyle} value={form.data} onChange={(e) => onChange("data", e.target.value)} placeholder="10 Abr 2026" />
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={labelStyle}>Descrição</label>
          <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 80 }} value={form.descricao} onChange={(e) => onChange("descricao", e.target.value)} placeholder="Breve descrição da matéria..." />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
          <div>
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Capa da matéria</label>
              <label htmlFor="upload-capa" style={{ width: "100%", height: 100, borderRadius: 18, border: `2px dashed ${MID_PINK}`, background: "linear-gradient(180deg, #FFF8FB 0%, #FFFDFE 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden", position: "relative", transition: "0.2s", boxShadow: "0 6px 20px rgba(182,25,86,0.06)" }}>
                {!form.img ? (
                  <>
                    <div style={{ width: 35, height: 35, borderRadius: "50%", background: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                      <img src="/uploadicon.png" alt="Upload" style={{ width: 25, height: 25, opacity: 0.85 }} />
                    </div>
                    <p style={{ fontSize: 12, fontWeight: 700, color: PRIMARY, marginBottom: 6 }}>Clique para enviar uma imagem</p>
                  </>
                ) : (
                  <img src={form.img} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                )}
                <input
                  id="upload-capa"
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const nomeArquivo = `${Date.now()}-${file.name}`;
                    const { error } = await supabase.storage.from("materias").upload(nomeArquivo, file);
                    if (error) { console.error(error); return; }
                    const { data } = supabase.storage.from("materias").getPublicUrl(nomeArquivo);
                    onChange("img", data.publicUrl);
                  }}
                />
              </label>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <button
              onClick={onCriarArtigo}
              style={{
                marginTop: 12,
                background: LIGHT_PINK,
                border: `1.5px solid ${MID_PINK}`,
                color: PRIMARY,
                fontWeight: 800,
                fontSize: 13,
                padding: "12px 14px",
                borderRadius: 10,
                cursor: "pointer",
                width: "100%",
                fontFamily: "Poppins"
              }}
            >
              Criar artigo da matéria
            </button>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 22 }}>
          <button onClick={onClose} style={btnCancelStyle}>Cancelar</button>
          <button onClick={onSave} style={{ ...btnSaveStyle, display: "flex", alignItems: "center", gap: 8 }}>
            <img src="/salvaricon.png" alt="Salvar" style={{ width: 20, height: 20 }} />
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal: editar conteúdo completo do artigo ────────────────────────────────
function ModalArtigo({ aberto, tituloMateria, artigo, onChange, onSave, onClose }) {
  if (!aberto) return null;

  function updateParagrafo(i, valor) {
    const novos = [...artigo.paragrafos];
    novos[i] = valor;
    onChange("paragrafos", novos);
  }
  function addParagrafo() { onChange("paragrafos", [...artigo.paragrafos, ""]); }
  function removeParagrafo(i) { onChange("paragrafos", artigo.paragrafos.filter((_, idx) => idx !== i)); }
  function moveUp(i) {
    if (i === 0) return;
    const novos = [...artigo.paragrafos];
    [novos[i - 1], novos[i]] = [novos[i], novos[i - 1]];
    onChange("paragrafos", novos);
  }
  function moveDown(i) {
    if (i === artigo.paragrafos.length - 1) return;
    const novos = [...artigo.paragrafos];
    [novos[i], novos[i + 1]] = [novos[i + 1], novos[i]];
    onChange("paragrafos", novos);
  }
  function insertDestaque(i) {
    const novos = [...artigo.paragrafos];
    novos.splice(i + 1, 0, "__DESTAQUE__");
    onChange("paragrafos", novos);
  }

  const jaTemDestaque = artigo.paragrafos.includes("__DESTAQUE__");

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 18, padding: 32, width: "100%", maxWidth: 680, maxHeight: "90vh", overflowY: "auto", border: `1.5px solid ${MID_PINK}` }}>
        <ModalHeader titulo="Editar conteúdo do artigo" onClose={onClose} />

        <p style={{ fontSize: 12, color: "#aaa", marginBottom: 24, marginTop: -14, lineHeight: 1.5 }}>{tituloMateria}</p>

        {/* Imagem hero + crédito */}
        <div style={{ background: LIGHT_PINK, borderRadius: 12, padding: "16px 18px", marginBottom: 22 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: PRIMARY, marginBottom: 14 }}>Imagem do artigo</p>

          {/* UPLOAD*/}
          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Imagem hero</label>
            <label htmlFor="upload-hero" style={{ width: "100%", height: 90, borderRadius: 14, border: `2px dashed ${MID_PINK}`, background: "#fff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden", position: "relative" }}>
              {!artigo.imgHero ? (
                <>
                  <div style={{ width: 30, height: 30, borderRadius: "50%", background: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                    <img src="/uploadicon.png" alt="Upload" style={{ width: 20, height: 20, opacity: 0.85 }} />
                  </div>
                  <p style={{ fontSize: 11, fontWeight: 700, color: PRIMARY }}>Clique para enviar</p>
                </>
              ) : (
                <img src={artigo.imgHero} alt="Preview hero" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              )}
              <input
                id="upload-hero"
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  
                  const nomeArquivo = `hero-${Date.now()}-${file.name}`;
                  const { error } = await supabase.storage
                    .from("materias")
                    .upload(nomeArquivo, file);

                  if (error) {
                    console.error("Erro no upload da imagem hero:", error);
                    return;
                  }

                  const { data } = supabase.storage
                    .from("materias")
                    .getPublicUrl(nomeArquivo);

                  // Salva a URL  
                  onChange("imgHero", data.publicUrl);
                }}
              />
            </label>
          </div>

          <div>
            <label style={labelStyle}>Crédito / legenda da foto</label>
            <input style={inputStyle} value={artigo.creditoFoto} onChange={(e) => onChange("creditoFoto", e.target.value)} placeholder="Foto por Alice Vergueiro/Estadão..." />
          </div>
        </div>

        {/* Parágrafos */}
        <p style={{ ...labelStyle, marginBottom: 6 }}>Parágrafos</p>
        <p style={{ fontSize: 11, color: "#aaa", marginBottom: 14, lineHeight: 1.6 }}>
          Use <code style={{ background: "#f0f0f0", padding: "1px 5px", borderRadius: 4, fontSize: 11 }}>&lt;strong&gt;texto&lt;/strong&gt;</code> para negrito.
          O marcador <code style={{ background: "#fbeaf0", padding: "1px 5px", borderRadius: 4, fontSize: 11, color: "#B61956" }}>__DESTAQUE__</code> define onde a caixa de destaque aparece.
        </p>

        {artigo.paragrafos.map((p, i) => (
          <div key={i} style={{ marginBottom: 10, border: `1.5px solid ${p === "__DESTAQUE__" ? "#B61956" : MID_PINK}`, borderRadius: 10, padding: 12, background: p === "__DESTAQUE__" ? "#FFF0F5" : "#fff" }}>
            {p === "__DESTAQUE__" ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#B61956" }}> Caixa de destaque — posição {i + 1}</span>
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => moveUp(i)} title="Mover acima" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: PRIMARY, lineHeight: 1 }}>↑</button>
                  <button onClick={() => moveDown(i)} title="Mover abaixo" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: PRIMARY, lineHeight: 1 }}>↓</button>
                  <button onClick={() => removeParagrafo(i)} title="Remover" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: "#B61956", lineHeight: 1 }}>✕</button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", gap: 6, justifyContent: "flex-end", marginBottom: 6 }}>
                  <button onClick={() => moveUp(i)} title="Mover acima" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 15, color: PRIMARY, lineHeight: 1 }}>↑</button>
                  <button onClick={() => moveDown(i)} title="Mover abaixo" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 15, color: PRIMARY, lineHeight: 1 }}>↓</button>
                  {!jaTemDestaque && (
                    <button onClick={() => insertDestaque(i)} style={{ background: LIGHT_PINK, border: "none", borderRadius: 6, cursor: "pointer", fontSize: 11, color: "#B61956", padding: "2px 8px", fontWeight: 700, fontFamily: "Poppins" }}>+ destaque aqui</button>
                  )}
                  <button onClick={() => removeParagrafo(i)} title="Remover" style={{ background: "none", border: "none", cursor: "pointer", fontSize: 15, color: "#B61956", lineHeight: 1 }}>✕</button>
                </div>
                <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 68, background: "#FFFEF7" }} value={p} onChange={(e) => updateParagrafo(i, e.target.value)} placeholder={`Parágrafo ${i + 1}...`} />
              </>
            )}
          </div>
        ))}

        <button onClick={addParagrafo} style={{ background: "#FFFEF7", border: `1.5px dashed ${MID_PINK}`, borderRadius: 10, color: PRIMARY, fontWeight: 600, fontSize: 13, padding: "9px 16px", cursor: "pointer", width: "100%", marginBottom: 24, fontFamily: "Poppins" }}>
          + Adicionar parágrafo
        </button>

        {/* Caixa de destaque */}
        <div style={{ background: "#FFF0F5", border: `1.5px solid #B61956`, borderRadius: 12, padding: "16px 18px", marginBottom: 18 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#B61956", marginBottom: 10 }}> Texto da caixa de destaque</p>
          <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 80, background: "#fff" }} value={artigo.destaque} onChange={(e) => onChange("destaque", e.target.value)} placeholder="Texto que aparece em evidência na caixa rosa..." />
        </div>

        {/* Fonte */}
        <div style={{ marginBottom: 24 }}>
          <label style={labelStyle}>Fonte / crédito ao final do artigo</label>
          <input style={inputStyle} value={artigo.fonte} onChange={(e) => onChange("fonte", e.target.value)} placeholder="Desenvolvido por: ..." />
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={btnCancelStyle}>Cancelar</button>
          <button onClick={onSave} style={{ ...btnSaveStyle, display: "flex", alignItems: "center", gap: 8 }}>
            <img src="/salvaricon.png" alt="Salvar" style={{ width: 20, height: 20 }} />
            Salvar artigo
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Modal: confirmar remoção ─────────────────────────────────────────────────
function ModalConfirm({ aberto, tituloMateria, onConfirm, onClose }) {
  if (!aberto) return null;
  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 16, padding: 28, maxWidth: 400, width: "100%", border: `1.5px solid ${MID_PINK}`, textAlign: "center" }}>
        <img src="/lixeirarosa.png" alt="Remover" style={{ width: 42, height: 60, marginBottom: 12, opacity: 0.9 }} />
        <p style={{ fontSize: 16, fontWeight: 700, color: "#333", marginBottom: 8 }}>Remover matéria?</p>
        <p style={{ fontSize: 13, color: "#777", marginBottom: 24, lineHeight: 1.5 }}>
          {tituloMateria ? `"${tituloMateria.slice(0, 55)}..."` : "Esta ação não pode ser desfeita."}
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button onClick={onClose} style={btnCancelStyle}>Cancelar</button>
          <button onClick={onConfirm} style={{ ...btnSaveStyle, background: "#B61956" }}>Sim, remover</button>
        </div>
      </div>
    </div>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────
export default function AdminMaterias({ setPage, user, setUser }) {
  const [dropOpen, setDropOpen] = useState(false);
  const navigate = useNavigate();
  const [materias, setMaterias] = useState([]);

  useEffect(() => {
    carregarMaterias();
  }, []);

  async function carregarMaterias() {
    const { data, error } = await supabase
      .from("materias")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setMaterias(data.map(mapMateria));
  }

  // Modal card
  const [modalCard, setModalCard] = useState(false);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(FORM_VAZIO);

  // Modal artigo
  const [modalArtigo, setModalArtigo] = useState(false);
  const [artigoEditandoId, setArtigoEditandoId] = useState(null);
  const [formArtigo, setFormArtigo] = useState(ARTIGO_VAZIO);
  const [isCriandoArtigo, setIsCriandoArtigo] = useState(false);

  // Confirm
  const [confirmAberto, setConfirmAberto] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Toast
  const [toast, setToast] = useState({ visivel: false, msg: "", tipo: "ok" });

  // Dropdown menu
  const [openMenu, setOpenMenu] = useState(null);
  function toggleMenu(id) { setOpenMenu((prev) => (prev === id ? null : id)); }

  function showToast(msg, tipo = "ok") {
    setToast({ visivel: true, msg, tipo });
    setTimeout(() => setToast((t) => ({ ...t, visivel: false })), 2800);
  }

  // ── Card ──
  function abrirAdicionar() {
    setModoEdicao(false);
    setEditandoId(null);
    setForm(FORM_VAZIO);
    setFormArtigo(ARTIGO_VAZIO);
    setIsCriandoArtigo(false);
    setModalCard(true);
  }

  function abrirCriarArtigo() {
    setIsCriandoArtigo(true);
    setModalArtigo(true);
  }


  function abrirEditarCard(id) {
    const m = materias.find((x) => x.id === id);
    if (!m) return;
    setModoEdicao(true); setEditandoId(id);
    setForm({ titulo: m.titulo, categoria: m.categoria, data: m.data, descricao: m.descricao, img: m.img, page: m.page });
    setModalCard(true);
  }

  async function salvarCard() {
    if (!form.titulo.trim()) {
      showToast("Informe o título da matéria.", "erro");
      return;
    }

    if (modoEdicao) {
      const { error } = await supabase
        .from("materias")
        .update({
          titulo: form.titulo,
          descricao: form.descricao,
          categoria: form.categoria,
          imagem_url: form.img,
          conteudo: form.descricao,
          artigo: formArtigo, 
        })
        .eq("id", editandoId);

      // ...
      await carregarMaterias(); 
    } else {
      const artigoFinal = formArtigo && formArtigo.paragrafos?.length
        ? formArtigo  
        : {
          imgHero: form.img,
          creditoFoto: "",
          paragrafos: [""],
          destaque: "",
          fonte: "",
        };

      const { data, error } = await supabase
        .from("materias")
        .insert({
          titulo: form.titulo,
          descricao: form.descricao,
          categoria: form.categoria,
          imagem_url: form.img,
          conteudo: form.descricao,
          artigo: artigoFinal, 
        })
        .select()
        .single();

      // ...
      await carregarMaterias(); 
    }
    setModalCard(false);
    setIsCriandoArtigo(false);
  }

  // ── Artigo ──
  function abrirEditarArtigo(id) {
    const m = materias.find((x) => x.id === id);
    if (!m) return;
    setArtigoEditandoId(id);
    setFormArtigo({ ...m.artigo, paragrafos: [...m.artigo.paragrafos] });
    setModalArtigo(true);
  }


  async function salvarArtigo() {
    if (isCriandoArtigo && !editandoId) {
      setModalArtigo(false);
      showToast("Artigo salvo! Finalize a criação da matéria clicando em Salvar.");
      return;
    }

    const { data, error } = await supabase
      .from("materias")
      .update({ artigo: formArtigo })
      .eq("id", artigoEditandoId)
      .select();

    if (error) {
      console.error("Erro ao salvar artigo:", error);
      showToast("Erro ao salvar artigo", "erro");
      return;
    }

    await carregarMaterias();
    setModalArtigo(false);
    showToast("Artigo salvo com sucesso!");
  }

  // ── Delete ──
  function pedirRemocao(id) { setDeleteTarget(id); setConfirmAberto(true); }
  async function confirmarRemocao() {
    const { error } = await supabase
      .from("materias")
      .delete()
      .eq("id", deleteTarget);

    if (error) {
      console.error(error);
      showToast("Erro ao remover matéria", "erro");
      return;
    }

    setMaterias((ms) => ms.filter((m) => m.id !== deleteTarget));
    setConfirmAberto(false);
    setDeleteTarget(null);
    showToast("Matéria removida.");
  }

  const tituloDelete = materias.find((m) => m.id === deleteTarget)?.titulo || "";

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", background: "#FFFEF7", minHeight: "100vh", width: "100%", overflowX: "hidden", color: "#1a1a1a", display: "flex", flexDirection: "column" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { width: 100%; overflow-x: hidden; }

        .nav-link { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; }
        .nav-link:hover { color: #fff; opacity: 0.8; }
        .nav-active { background: #fff; color: #B61956; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; cursor: pointer; }

        .adm-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          background: #fff;
          border-radius: 14px;
          overflow: visible;
          border: 1.5px solid ${MID_PINK};
        }
        .adm-table thead tr { background: ${GRAD}; }
        .adm-table thead th { color: #fff; font-size: 11px; font-weight: 700; padding: 12px 14px; text-align: left; letter-spacing: 0.5px; text-transform: uppercase; }
        .adm-table tbody tr { border-bottom: 1px solid ${LIGHT_PINK}; transition: background 0.15s; }
        .adm-table tbody tr:last-child { border-bottom: none; }
        .adm-table tbody tr:hover { background: #FFFBFC; }
        .adm-table td { padding: 13px 14px; font-size: 13px; color: #333; vertical-align: middle; }

        .btn-menu { background: ${LIGHT_PINK}; color: ${PRIMARY}; border: 1.5px solid ${MID_PINK}; border-radius: 8px; width: 32px; height: 32px; font-size: 18px; font-weight: 700; cursor: pointer; font-family: Poppins; display: inline-flex; align-items: center; justify-content: center; transition: background 0.17s; line-height: 1; }
        .btn-menu:hover { background: ${MID_PINK}; }
        .dropdown-wrap { position: relative; display: inline-block; }
        .dropdown-list { position: absolute; right: 0; top: 38px; background: #fff; border: 1.5px solid ${MID_PINK}; border-radius: 12px; box-shadow: 0 8px 24px rgba(182,25,86,0.13); min-width: 160px; z-index: 2000; overflow: hidden; }
        .dropdown-item { display: flex; align-items: center; gap: 9px; padding: 10px 14px; font-size: 13px; font-weight: 600; cursor: pointer; transition: background 0.15s; border: none; background: none; width: 100%; font-family: Poppins; text-align: left; }
        .dropdown-item:hover { background: ${LIGHT_PINK}; }
        .dropdown-item.danger { color: #B61956; }
        .dropdown-item.danger:hover { background: #fce4ec; }
        .dropdown-divider { height: 1px; background: ${LIGHT_PINK}; margin: 2px 0; }

        .btn-add { background: ${GRAD}; color: #fff; border: none; border-radius: 10px; padding: 9px 18px; font-size: 13px; font-weight: 600; font-family: Poppins; cursor: pointer; transition: opacity 0.18s; }
        .btn-add:hover { opacity: 0.88; }

        .stat-pill { background: ${LIGHT_PINK}; border-radius: 10px; padding: 7px 16px; font-size: 12px; font-weight: 600; color: ${PRIMARY}; display: flex; align-items: center; gap: 6px; }
        .stat-pill span { font-size: 18px; font-weight: 700; color: #B61956; }

        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .social-btn:hover { background: rgba(255,255,255,0.28) !important; }

        @media (max-width: 768px) {
          .nav-links-desktop { display: none !important; }
          .footer-grid { grid-template-columns: 1fr !important; gap: 24px; }
          .adm-toolbar { padding: 16px !important; }
          .adm-table-wrap { padding: 16px !important; }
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
                  className="nav-active"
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

      {/* ── CONTEÚDO ── */}
      <section style={{ padding: "40px 64px 72px", maxWidth: 1100, margin: "0 auto", width: "100%" }}>
        <h1 style={{ fontSize: "clamp(22px, 3vw, 32px)", color: PRIMARY, marginBottom: 6, fontWeight: 700 }}>Gerenciar Matérias</h1>
        <p style={{ fontSize: 14, color: "#7B2D73", marginBottom: 28 }}>Adicione, edite ou remova as matérias exibidas na plataforma.</p>

        {/* Toolbar */}
        <div className="adm-toolbar" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 10 }}>
            <div className="stat-pill"><span>{materias.length}</span> matérias</div>
          </div>
          <button className="btn-add" onClick={abrirAdicionar}>+ Nova matéria</button>
        </div>

        {/* Tabela */}
        <div className="adm-table-wrap" style={{ overflow: "visible", position: "relative", zIndex: 20 }}>
          <table className="adm-table">
            <thead>
              <tr>
                <th style={{ width: 52 }}>Capa</th>
                <th>Título</th>
                <th style={{ width: 100 }}>Categoria</th>
                <th style={{ width: 90 }}>Data</th>
                <th style={{ width: 60 }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {materias.map((m) => {
                const cor = categoriaCores[m.categoria] || { bg: LIGHT_PINK, color: PRIMARY };
                return (
                  <tr key={m.id}>
                    <td>
                      <div style={{ width: 60, height: 42, borderRadius: 10, overflow: "hidden", border: `1.5px solid ${MID_PINK}`, background: LIGHT_PINK, boxShadow: "0 2px 8px rgba(182,25,86,0.08)" }}>
                        <img src={m.img} alt={m.titulo} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 12, color: "#2c2c2c", lineHeight: 1.4, maxWidth: 340 }}>{m.titulo}</div>
                      <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>/{m.page} · {m.artigo?.paragrafos?.filter(p => p !== "__DESTAQUE__").length || 0} parágrafos</div>
                    </td>
                    <td>
                      <span style={{ display: "inline-block", fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 10, background: cor.bg, color: cor.color }}>{m.categoria}</span>
                    </td>
                    <td style={{ fontSize: 12, color: "#888" }}>{m.data}</td>
                    <td>
                      <div className="dropdown-wrap">
                        <button className="btn-menu" onClick={() => toggleMenu(m.id)}>⋮</button>
                        {openMenu === m.id && (
                          <>
                            <div onClick={() => setOpenMenu(null)} style={{ position: "fixed", inset: 0, zIndex: 199 }} />
                            <div className="dropdown-list">
                              <button className="dropdown-item" onClick={() => { abrirEditarCard(m.id); setOpenMenu(null); }}>
                                <img src="/editarrosa.png" alt="" style={{ width: 14, height: 24 }} />
                                Editar card
                              </button>
                              <button className="dropdown-item" onClick={() => { abrirEditarArtigo(m.id); setOpenMenu(null); }}>
                                <img src="/editarrosa.png" alt="" style={{ width: 14, height: 24 }} />
                                Editar artigo
                              </button>
                              <div className="dropdown-divider" />
                              <button className="dropdown-item danger" onClick={() => { pedirRemocao(m.id); setOpenMenu(null); }}>
                                <img src="/lixeirarosa.png" alt="" style={{ width: 14, height: 20 }} />
                                Remover
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {materias.length === 0 && (
            <div style={{ textAlign: "center", padding: "48px 0", color: "#bbb" }}>
              <img src="/semmateria.png" alt="Nenhuma matéria" style={{ width: 282, height: 282, marginBottom: 10, opacity: 0.9 }} />
              <p style={{ fontSize: 15, fontWeight: 600 }}>Nenhuma matéria cadastrada ainda.</p>
            </div>
          )}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <div style={{ position: "relative", marginTop: "auto" }}>
        <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", width: "100%", marginBottom: -2 }} preserveAspectRatio="none">
          <defs><linearGradient id="fg" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#B61956" /><stop offset="100%" stopColor="#7B2D73" /></linearGradient></defs>
          <path d="M0,0 Q360,80 720,80 Q1080,80 1440,0 L1440,80 L0,80 Z" fill="url(#fg)" />
        </svg>
        <footer style={{ background: GRAD, padding: "30px 40px 32px", width: "100%" }}>
          <div className="footer-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 40, maxWidth: 1100, margin: "0 auto", paddingBottom: 32, borderBottom: "0.5px solid rgba(255,255,255,0.2)" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                <img src="/aegislogo.png" alt="AEGIS logo" style={{ width: 200, height: 90 }} />
              </div>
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

      {/* ── MODAIS ── */}
      <ModalCard
        aberto={modalCard}
        titulo={modoEdicao ? "Editar matéria" : "+ Nova matéria"}
        form={form}
        onChange={(campo, valor) => setForm((f) => ({ ...f, [campo]: valor }))}
        onSave={salvarCard}
        onClose={() => setModalCard(false)}
        onCriarArtigo={abrirCriarArtigo}
      />
      <ModalArtigo
        aberto={modalArtigo}
        tituloMateria={materias.find((m) => m.id === artigoEditandoId)?.titulo || ""}
        artigo={formArtigo}
        onChange={(campo, valor) => setFormArtigo((f) => ({ ...f, [campo]: valor }))}
        onSave={salvarArtigo}
        onClose={() => setModalArtigo(false)}
      />
      <ModalConfirm
        aberto={confirmAberto}
        tituloMateria={tituloDelete}
        onConfirm={confirmarRemocao}
        onClose={() => { setConfirmAberto(false); setDeleteTarget(null); }}
      />
      <Toast msg={toast.msg} tipo={toast.tipo} visivel={toast.visivel} />
    </div>
  );
}
