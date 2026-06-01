import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabase";
import { useNavigate } from "react-router-dom";

// ─── PALETA ───────────────────────────────────────────────────────────────────
const LIGHT_PINK = "#FBEAF0";
const MID_PINK = "#F4C0D1";
const PRIMARY = "#8B1A4A";
const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";

// ─── FALLBACK (caso o banco esteja vazio) ────────────────────────────────────
const fallbackCarousel = [
  { id: 1, title: "Mapa interativo", img: "/mapacrrssl.jpg", rotaUsuario: "mapa", rotaAdmin: "mapaadm", ordem: 1 },
  { id: 2, title: "Matérias exclusivas", img: "/materiascrrssl.jpg", rotaUsuario: "exclusivas", rotaAdmin: "exclusivasadm", ordem: 2 },
  { id: 3, title: "Alerta de emergência", img: "/botaocrrssl.jpg", rotaUsuario: "alerta", rotaAdmin: "alertaadm", ordem: 3 },
  { id: 4, title: "Localização", img: "/localizacaocrrssl.jpg", rotaUsuario: "localizacao", rotaAdmin: "localizacaoadm", ordem: 4 },
  { id: 5, title: "Rede de apoio", img: "/apoiocrrssl.jpg", rotaUsuario: "apoio", rotaAdmin: "apoioadm", ordem: 5 },
];

const fallbackMascots = [
  { id: 1, name: "Sentinela", role: "Relato recente", img: "/sentinela.png", width: 130, height: 130, ordem: 1 },
  { id: 2, name: "Viora", role: "Área perigosa", img: "/viora.png", width: 130, height: 130, ordem: 2 },
  { id: 3, name: "Lumi", role: "Área segura", img: "/lumi.png", width: 125, height: 125, ordem: 3 },
  { id: 4, name: "Sombra", role: "Rua escura", img: "/sombra.png", width: 125, height: 125, ordem: 4 },
  { id: 5, name: "Nexa", role: "Ponto de apoio", img: "/nexa.png", width: 150, height: 150, ordem: 5 },
  { id: 6, name: "Atena", role: "Ponto de atenção", img: "/atena.png", width: 100, height: 100, ordem: 6 },
];

const fallbackHero = {
  title: "CONHEÇA A SEGURANÇA QUE CABE NA SUA MÃO.",
  subtitle: "Conheça o AEGIS, o aplicativo criado para proteger, apoiar e fortalecer mulheres em qualquer situação. Porque se sentir segura não é privilégio — é direito. Instale agora e tenha proteção sempre ao seu lado.",
  tagline1: "Um clique pode\nsalvar uma vida.",
  tagline2: "É mais fácil pelo app!",
};

const fallbackFooter = {
  description: "Tecnologia criada para proteger, apoiar e fortalecer mulheres em todas as situações do dia a dia.",
  phone: "(11) 0000-1100",
  email: "aegis@aegis.com.br",
};


function rowsToCarousel(rows) {
  return rows
    .filter(r => r.tipo === "carousel")
    .sort((a, b) => a.ordem - b.ordem)
    .map(r => ({
      id: r.id,
      title: r.titulo ?? "",
      img: r.imagem_url ?? "",
      rotaUsuario: r.rota_usuario ?? "",
      rotaAdmin: r.rota_admin ?? "",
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
      ordem: r.ordem ?? 0,
    }));
}


function rowsToHero(rows) {
  const heroRows = rows.filter(r => r.tipo === "hero");
  const get = (key) => heroRows.find(r => r.titulo === key)?.descricao ?? "";
  return {
    title: get("hero_title") || fallbackHero.title,
    subtitle: get("hero_subtitle") || fallbackHero.subtitle,
    tagline1: get("hero_tagline1") || fallbackHero.tagline1,
    tagline2: get("hero_tagline2") || fallbackHero.tagline2,
    // guarda os IDs para UPDATE posterior
    _ids: {
      title: heroRows.find(r => r.titulo === "hero_title")?.id,
      subtitle: heroRows.find(r => r.titulo === "hero_subtitle")?.id,
      tagline1: heroRows.find(r => r.titulo === "hero_tagline1")?.id,
      tagline2: heroRows.find(r => r.titulo === "hero_tagline2")?.id,
    },
  };
}

function rowsToFooter(rows) {
  const footerRows = rows.filter(r => r.tipo === "footer");
  const get = (key) => footerRows.find(r => r.titulo === key)?.descricao ?? "";
  return {
    description: get("footer_description") || fallbackFooter.description,
    phone: get("footer_phone") || fallbackFooter.phone,
    email: get("footer_email") || fallbackFooter.email,
    _ids: {
      description: footerRows.find(r => r.titulo === "footer_description")?.id,
      phone: footerRows.find(r => r.titulo === "footer_phone")?.id,
      email: footerRows.find(r => r.titulo === "footer_email")?.id,
    },
  };
}

// ══════════════════════════════════════════════════════════════════════════════
// COMPONENTES DO SITE
// ══════════════════════════════════════════════════════════════════════════════

function CarouselCard({ s, navigate }) {
  return (
    <div
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-8px) scale(1.02)"; e.currentTarget.style.boxShadow = "0 12px 30px rgba(95,10,44,0.35)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0px) scale(1)"; e.currentTarget.style.boxShadow = "none"; }}
      style={{ flex: "0 0 calc((100% - 32px) / 2.5)", minWidth: 0, height: 330, borderRadius: 16, overflow: "hidden", position: "relative", cursor: "pointer", transition: "transform 0.25s ease, box-shadow 0.25s ease" }}
    >
      <div style={{ position: "absolute", inset: 0, backgroundImage: `url('${s.img}')`, backgroundSize: "cover", backgroundPosition: "center" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(100,10,45,0.65) 60%, rgba(70,5,30,0.88) 100%)" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "20px 22px", display: "flex", flexDirection: "column", gap: 10 }}>
        <p style={{ fontFamily: "'Poppins', sans-serif", fontSize: 16, fontWeight: 700, color: "#fff", lineHeight: 1.25, margin: 0 }}>{s.title}</p>
        <button
          onClick={() => navigate(`/${s.rotaAdmin}`)}
          style={{
            display: "inline-flex",
            alignItems: "center",
            background: GRAD,
            border: "none",
            color: "#fff",
            fontSize: 12,
            fontWeight: 600,
            fontFamily: "'Poppins', sans-serif",
            padding: "7px 16px",
            borderRadius: 30,
            cursor: "pointer",
            width: "fit-content"
          }}
        >
          Ver mais
        </button>
      </div>
    </div>
  );
}

function AutoCarousel({ services, navigate }) {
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
    trackRef.current.style.transition = animated ? "transform 0.5s cubic-bezier(0.25,0.46,0.45,0.94)" : "none";
    trackRef.current.style.transform = `translateX(-${getOffset(idx)}px)`;
  };
  const advance = () => {
    if (isJumping.current) return;
    setIndex(prev => { const next = prev + 1; moveTo(next); return next; });
  };
  const handleTransitionEnd = () => {
    setIndex(prev => {
      const total = services.length;
      if (prev >= CLONE_COUNT + total) {
        const reset = CLONE_COUNT + (prev - (CLONE_COUNT + total));
        isJumping.current = true; moveTo(reset, false); setTimeout(() => { isJumping.current = false; }, 50); return reset;
      }
      if (prev < CLONE_COUNT) {
        const reset = CLONE_COUNT + total + prev - CLONE_COUNT;
        isJumping.current = true; moveTo(reset, false); setTimeout(() => { isJumping.current = false; }, 50); return reset;
      }
      return prev;
    });
  };
  const startAuto = () => { timerRef.current = setInterval(advance, 2000); };
  const stopAuto = () => { clearInterval(timerRef.current); };

  useEffect(() => { moveTo(CLONE_COUNT, false); startAuto(); return () => stopAuto(); }, [services.length]);

  const realIndex = ((index - CLONE_COUNT) % services.length + services.length) % services.length;
  const goToReal = (i) => { const newIdx = CLONE_COUNT + i; setIndex(newIdx); moveTo(newIdx); };

  return (
    <div style={{ overflow: "visible", padding: "15px 0" }} onMouseEnter={stopAuto} onMouseLeave={startAuto}>
      <div ref={trackRef} onTransitionEnd={handleTransitionEnd} style={{ display: "flex", gap: 16, willChange: "transform", padding: "10px 0" }}>
        {allItems.map((s, i) => (
          <CarouselCard key={i} s={s} navigate={navigate} />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 24 }}>
        {services.map((_, i) => (
          <button key={i} onClick={() => goToReal(i)} style={{ width: realIndex === i ? 24 : 8, height: 8, borderRadius: 4, background: realIndex === i ? "#B61956" : MID_PINK, border: "none", cursor: "pointer", transition: "all 0.3s", padding: 0 }} />
        ))}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// COMPONENTES DO PAINEL ADMIN
// ══════════════════════════════════════════════════════════════════════════════

function Input({ label, value, onChange, placeholder, multiline, rows = 3 }) {
  const base = { width: "100%", padding: "9px 13px", borderRadius: 10, border: "1.5px solid #E8D0DB", fontSize: 13, fontFamily: "'Poppins', sans-serif", color: "#1a1a1a", background: "#fff", outline: "none", transition: "border-color 0.2s", resize: multiline ? "vertical" : undefined };
  return (
    <div style={{ marginBottom: 13 }}>
      {label && <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#777", marginBottom: 4, fontFamily: "'Poppins', sans-serif", textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</label>}
      {multiline
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows} style={base} onFocus={e => e.target.style.borderColor = PRIMARY} onBlur={e => e.target.style.borderColor = "#E8D0DB"} />
        : <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={base} onFocus={e => e.target.style.borderColor = PRIMARY} onBlur={e => e.target.style.borderColor = "#E8D0DB"} />
      }
    </div>
  );
}

function GradBtn({ children, onClick, variant = "solid", size = "md", danger, disabled }) {
  const pad = size === "sm" ? "6px 14px" : "10px 22px";
  const fs = size === "sm" ? 12 : 13;
  const opacity = disabled ? 0.6 : 1;
  if (danger) return <button onClick={onClick} disabled={disabled} style={{ background: "#fff0f3", color: "#C0392B", border: "1.5px solid #f5c6cb", padding: pad, borderRadius: 20, fontSize: fs, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer", fontFamily: "'Poppins', sans-serif", opacity }}>{children}</button>;
  if (variant === "outline") return <button onClick={onClick} disabled={disabled} style={{ background: "transparent", color: PRIMARY, border: `1.5px solid ${PRIMARY}`, padding: pad, borderRadius: 20, fontSize: fs, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer", fontFamily: "'Poppins', sans-serif", opacity }}>{children}</button>;
  return <button onClick={onClick} disabled={disabled} style={{ background: GRAD, color: "#fff", border: "none", padding: pad, borderRadius: 20, fontSize: fs, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer", fontFamily: "'Poppins', sans-serif", boxShadow: "0 3px 12px rgba(139,26,74,0.25)", opacity }}>{children}</button>;
}

function SectionHeader({ title, subtitle, action }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
      <div>
        <h2 style={{ fontSize: 17, fontWeight: 800, color: PRIMARY, fontFamily: "'Poppins', sans-serif", margin: 0 }}>{title}</h2>
        {subtitle && <p style={{ margin: "3px 0 0", color: "#888", fontSize: 12, fontFamily: "'Poppins', sans-serif" }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function AdminModal({ title, children, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0, 0, 0, 0.5)", zIndex: 3000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: "#fff", borderRadius: 20, padding: 28, width: "100%", maxWidth: 440, boxShadow: "0 20px 60px rgba(139,26,74,0.2)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: PRIMARY, fontFamily: "'Poppins', sans-serif" }}>{title}</h3>
          <button onClick={onClose} style={{ background: LIGHT_PINK, border: "none", color: PRIMARY, width: 30, height: 30, borderRadius: "50%", cursor: "pointer", fontSize: 13, fontWeight: 700 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Upload helper ────────────────────────────────────────────────────────────
async function uploadImage(file) {
  const fileExt = file.name.split(".").pop();
  const fileName = `${Date.now()}.${fileExt}`;
  const { error } = await supabase.storage.from("aegis").upload(fileName, file);
  if (error) throw error;
  const { data } = supabase.storage.from("aegis").getPublicUrl(fileName);
  return data.publicUrl;
}

function ImageUploadField({ value, onChange }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: "#777", marginBottom: 6, fontFamily: "'Poppins', sans-serif", textTransform: "uppercase", letterSpacing: 0.5 }}>
        Upload da imagem
      </label>
      <label style={{ width: "100%", minHeight: 170, borderRadius: 18, border: "2px dashed #D98AA8", background: "linear-gradient(180deg, #FFF8FB 0%, #FFF 100%)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "0.25s", overflow: "hidden", position: "relative" }}
        onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(182,25,85,0.12)"; e.currentTarget.style.borderColor = "#B61956"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.borderColor = "#D98AA8"; }}>
        <input type="file" accept="image/*" style={{ display: "none" }} onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; try { const url = await uploadImage(file); onChange(url); } catch (err) { console.error("Erro no upload:", err); } }} />
        {value ? (
          <>
            <img src={value} alt="preview" style={{ width: "100%", height: 170, objectFit: "cover" }} />
            <div style={{ position: "absolute", bottom: 10, right: 10, background: GRAD, color: "#fff", padding: "6px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600, fontFamily: "'Poppins', sans-serif" }}>Alterar imagem</div>
          </>
        ) : (
          <>
            <div style={{ width: 68, height: 68, borderRadius: "50%", background: "#b61956", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14, border: `2px solid ${MID_PINK}` }}>
              <img src="/uploadicon.png" alt="Upload" style={{ width: 30, height: 30, objectFit: "contain", opacity: 0.8 }} />
            </div>
            <p style={{ fontSize: 14, fontWeight: 700, color: PRIMARY, marginBottom: 4, fontFamily: "'Poppins', sans-serif" }}>Clique para enviar</p>
            <p style={{ fontSize: 12, color: "#999", fontFamily: "'Poppins', sans-serif" }}>PNG, JPG ou WEBP</p>
          </>
        )}
      </label>
    </div>
  );
}

// ─── CAROUSEL SECTION ─────────────────────────────────────────────────────────
function CarouselSection({ items, setItems, showToast }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({
    title: "",
    img: "",
    rotaUsuario: "",
    rotaAdmin: ""
  });
  const [saving, setSaving] = useState(false);

  const openAdd = () => { setForm({ title: "", img: "", page: "" }); setModal("add"); };
  const openEdit = (item) => {
    setForm({
      title: item.title,
      img: item.img,
      rotaUsuario: item.rotaUsuario,
      rotaAdmin: item.rotaAdmin
    });
    setModal(item);
  };

  const save = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      if (modal === "add") {
        const maxOrdem = items.length > 0 ? Math.max(...items.map(i => i.ordem ?? 0)) : 0;
        const { data, error } = await supabase
          .from("home_content")
          .insert({
            tipo: "carousel",
            titulo: form.title,
            imagem_url: form.img,
            rota_usuario: form.rotaUsuario,
            rota_admin: form.rotaAdmin,
            ordem: maxOrdem + 1
          })
          .select()
          .single();
        if (error) throw error;
        setItems(prev => [...prev, { id: data.id, title: data.titulo, img: data.imagem_url, page: data.descricao, ordem: data.ordem }]);
        showToast("Card adicionado!");
      } else {
        const { error } = await supabase
          .from("home_content")
          .update({
            titulo: form.title,
            imagem_url: form.img,
            rota_usuario: form.rotaUsuario,
            rota_admin: form.rotaAdmin
          })
          .eq("id", modal.id);
        if (error) throw error;
        setItems(prev => prev.map(i => i.id === modal.id ? { ...i, title: form.title, img: form.img, page: form.page } : i));
        showToast("Card atualizado!");
      }
      setModal(null);
    } catch (err) {
      console.error(err);
      showToast("Erro ao salvar. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    try {
      const { error } = await supabase.from("home_content").delete().eq("id", id);
      if (error) throw error;
      setItems(prev => prev.filter(i => i.id !== id));
      showToast("Card removido.");
    } catch (err) {
      console.error(err);
      showToast("Erro ao remover.");
    }
  };

  const move = async (id, dir) => {
    const arr = [...items];
    const idx = arr.findIndex(i => i.id === id);
    const swap = idx + dir;
    if (swap < 0 || swap >= arr.length) return;
    [arr[idx], arr[swap]] = [arr[swap], arr[idx]];

    const updated = arr.map((item, i) => ({ ...item, ordem: i + 1 }));
    setItems(updated);

    try {
      await Promise.all(
        updated.map(item =>
          supabase.from("home_content").update({ ordem: item.ordem }).eq("id", item.id)
        )
      );
    } catch (err) {
      console.error("Erro ao reordenar:", err);
    }
  };

  return (
    <div>
      <SectionHeader title="Carrossel de Serviços" subtitle={`${items.length} cards`} action={<GradBtn onClick={openAdd} size="sm">+ Novo card</GradBtn>} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((item, idx) => (
          <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, background: "#fff", borderRadius: 12, padding: "11px 14px", border: `1.5px solid ${LIGHT_PINK}` }}>
            <div style={{ width: 60, height: 44, borderRadius: 8, overflow: "hidden", flexShrink: 0, background: LIGHT_PINK }}>
              <img src={item.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={e => e.target.style.display = "none"} />
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: "#1a1a1a", fontFamily: "'Poppins', sans-serif" }}>{item.title}</p>
              <p style={{ margin: "2px 0 0", fontSize: 11, color: "#999", fontFamily: "'Poppins', sans-serif" }}>→ <code style={{ background: "#f5f0f5", padding: "1px 5px", borderRadius: 4, color: PRIMARY, fontSize: 11 }}>{item.page}</code></p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <button onClick={() => move(item.id, -1)} disabled={idx === 0} style={{ background: idx === 0 ? "#f5f5f5" : LIGHT_PINK, border: "none", color: idx === 0 ? "#ccc" : PRIMARY, width: 22, height: 20, borderRadius: 5, cursor: idx === 0 ? "default" : "pointer", fontSize: 10, fontWeight: 700 }}>▲</button>
              <button onClick={() => move(item.id, 1)} disabled={idx === items.length - 1} style={{ background: idx === items.length - 1 ? "#f5f5f5" : LIGHT_PINK, border: "none", color: idx === items.length - 1 ? "#ccc" : PRIMARY, width: 22, height: 20, borderRadius: 5, cursor: idx === items.length - 1 ? "default" : "pointer", fontSize: 10, fontWeight: 700 }}>▼</button>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <GradBtn onClick={() => openEdit(item)} size="sm" variant="outline">Editar</GradBtn>
              <GradBtn onClick={() => remove(item.id)} size="sm" danger>✕</GradBtn>
            </div>
          </div>
        ))}
      </div>
      {modal && (
        <AdminModal title={modal === "add" ? "Novo Card" : "Editar Card"} onClose={() => setModal(null)}>
          <Input label="Título" value={form.title} onChange={v => setForm(f => ({ ...f, title: v }))} placeholder="Ex: Mapa interativo" />
          <ImageUploadField value={form.img} onChange={v => setForm(f => ({ ...f, img: v }))} />
          <Input
            label="Rota Usuário"
            value={form.rotaUsuario}
            onChange={v =>
              setForm(f => ({ ...f, rotaUsuario: v }))
            }
            placeholder="Ex: mapa"
          />

          <Input
            label="Rota Admin"
            value={form.rotaAdmin}
            onChange={v =>
              setForm(f => ({ ...f, rotaAdmin: v }))
            }
            placeholder="Ex: mapaadm"
          />
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
            <GradBtn onClick={() => setModal(null)} variant="outline" disabled={saving}>Cancelar</GradBtn>
            <GradBtn onClick={save} disabled={saving}>{saving ? "Salvando…" : "Salvar"}</GradBtn>
          </div>
        </AdminModal>
      )}
    </div>
  );
}

// ─── MASCOTS SECTION ──────────────────────────────────────────────────────────
function MascotsSection({ items, setItems, showToast }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", role: "", img: "" });
  const [saving, setSaving] = useState(false);

  const openAdd = () => {
    setForm({
      title: "",
      img: "",
      rotaUsuario: "",
      rotaAdmin: ""
    });
    setModal("add");
  };
  const openEdit = (item) => { setForm({ name: item.name, role: item.role, img: item.img }); setModal(item); };

  const save = async () => {
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      if (modal === "add") {
        const maxOrdem = items.length > 0 ? Math.max(...items.map(i => i.ordem ?? 0)) : 0;
        const { data, error } = await supabase
          .from("home_content")
          .insert({ tipo: "mascote", titulo: form.name, descricao: form.role, imagem_url: form.img, ordem: maxOrdem + 1 })
          .select()
          .single();
        if (error) throw error;
        setItems(prev => [
          ...prev,
          {
            id: data.id,
            title: data.titulo,
            img: data.imagem_url,
            rotaUsuario: data.rota_usuario,
            rotaAdmin: data.rota_admin,
            ordem: data.ordem
          }
        ]);
        showToast("Mascote adicionado!");
      } else {
        const { error } = await supabase
          .from("home_content")
          .update({ titulo: form.name, descricao: form.role, imagem_url: form.img })
          .eq("id", modal.id);
        if (error) throw error;
        setItems(prev =>
          prev.map(i =>
            i.id === modal.id
              ? {
                ...i,
                title: form.title,
                img: form.img,
                rotaUsuario: form.rotaUsuario,
                rotaAdmin: form.rotaAdmin
              }
              : i
          )
        );
        showToast("Mascote atualizado!");
      }
      setModal(null);
    } catch (err) {
      console.error(err);
      showToast("Erro ao salvar. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    try {
      const { error } = await supabase.from("home_content").delete().eq("id", id);
      if (error) throw error;
      setItems(prev => prev.filter(i => i.id !== id));
      showToast("Mascote removido.");
    } catch (err) {
      console.error(err);
      showToast("Erro ao remover.");
    }
  };

  return (
    <div>
      <SectionHeader title="Família AEGIS (Mascotes)" subtitle={`${items.length} mascotes`} action={<GradBtn onClick={openAdd} size="sm">+ Novo</GradBtn>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 10 }}>
        {items.map(item => (
          <div key={item.id} style={{ background: "#fff", borderRadius: 12, padding: "14px 12px 10px", border: `1.5px solid ${LIGHT_PINK}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 7 }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", border: `2px solid ${MID_PINK}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", background: LIGHT_PINK }}>
              <img src={item.img} alt="" style={{ width: 54, height: 54, objectFit: "contain" }} onError={e => e.target.style.display = "none"} />
            </div>
            <div style={{ textAlign: "center" }}>
              <p style={{ margin: 0, fontWeight: 700, fontSize: 13, color: PRIMARY, fontFamily: "'Poppins',sans-serif" }}>{item.name}</p>
              <p style={{ margin: "2px 0 0", fontSize: 11, color: "#888", fontFamily: "'Poppins',sans-serif" }}>{item.role}</p>
            </div>
            <div style={{ display: "flex", gap: 5 }}>
              <GradBtn onClick={() => openEdit(item)} size="sm" variant="outline">Editar</GradBtn>
              <GradBtn onClick={() => remove(item.id)} size="sm" danger>✕</GradBtn>
            </div>
          </div>
        ))}
      </div>
      {modal && (
        <AdminModal title={modal === "add" ? "Novo Mascote" : "Editar Mascote"} onClose={() => setModal(null)}>
          <Input label="Nome" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} placeholder="Ex: Sentinela" />
          <Input label="Função/Papel" value={form.role} onChange={v => setForm(f => ({ ...f, role: v }))} placeholder="Ex: Relato recente" />
          <ImageUploadField value={form.img} onChange={v => setForm(f => ({ ...f, img: v }))} />
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 8 }}>
            <GradBtn onClick={() => setModal(null)} variant="outline" disabled={saving}>Cancelar</GradBtn>
            <GradBtn onClick={save} disabled={saving}>{saving ? "Salvando…" : "Salvar"}</GradBtn>
          </div>
        </AdminModal>
      )}
    </div>
  );
}

// ─── HERO SECTION ─────────────────────────────────────────────────────────────
function HeroSection({ data, setData, showToast }) {
  const [draft, setDraft] = useState({ title: data.title, subtitle: data.subtitle, tagline1: data.tagline1, tagline2: data.tagline2 });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (k, v) => { setDraft(d => ({ ...d, [k]: v })); setDirty(true); };


  const save = async () => {
    setSaving(true);
    try {
      const fields = [
        { key: "title", dbKey: "hero_title", value: draft.title },
        { key: "subtitle", dbKey: "hero_subtitle", value: draft.subtitle },
        { key: "tagline1", dbKey: "hero_tagline1", value: draft.tagline1 },
        { key: "tagline2", dbKey: "hero_tagline2", value: draft.tagline2 },
      ];

      for (const f of fields) {
        const existingId = data._ids?.[f.key];
        if (existingId) {
          const { error } = await supabase
            .from("home_content")
            .update({ descricao: f.value })
            .eq("id", existingId);
          if (error) throw error;
        } else {
          const { data: inserted, error } = await supabase
            .from("home_content")
            .insert({ tipo: "hero", titulo: f.dbKey, descricao: f.value, ordem: 0 })
            .select()
            .single();
          if (error) throw error;
          setData(prev => ({ ...prev, _ids: { ...prev._ids, [f.key]: inserted.id } }));
        }
      }

      setData(prev => ({ ...prev, ...draft }));
      setDirty(false);
      showToast("Hero atualizado!");
    } catch (err) {
      console.error(err);
      showToast("Erro ao salvar hero.");
    } finally {
      setSaving(false);
    }
  };

  const discard = () => { setDraft({ title: data.title, subtitle: data.subtitle, tagline1: data.tagline1, tagline2: data.tagline2 }); setDirty(false); };

  return (
    <div>
      <SectionHeader title="Seção Hero" />
      <div style={{ background: "#fff", borderRadius: 14, padding: 20, border: `1.5px solid ${LIGHT_PINK}` }}>
        <Input label="Título" value={draft.title} onChange={v => update("title", v)} multiline rows={2} />
        <Input label="Subtítulo" value={draft.subtitle} onChange={v => update("subtitle", v)} multiline rows={3} />
        <Input label="Tagline 1" value={draft.tagline1} onChange={v => update("tagline1", v)} />
        <Input label="Tagline 2" value={draft.tagline2} onChange={v => update("tagline2", v)} />
        <div style={{ marginTop: 14, padding: "14px 16px", borderRadius: 10, background: LIGHT_PINK, border: `1px dashed ${MID_PINK}` }}>
          <p style={{ margin: "0 0 4px", fontSize: 10, fontWeight: 700, color: "#aaa", fontFamily: "'Poppins',sans-serif", textTransform: "uppercase", letterSpacing: 1 }}>Preview</p>
          <p style={{ margin: "0 0 4px", fontSize: 13, fontWeight: 800, color: "#B61956", fontFamily: "'Poppins',sans-serif", lineHeight: 1.3 }}>{draft.title}</p>
          <p style={{ margin: 0, fontSize: 11, color: "#555", fontFamily: "'Poppins',sans-serif", lineHeight: 1.6 }}>{draft.subtitle}</p>
        </div>
        {dirty && (
          <div style={{ display: "flex", gap: 8, marginTop: 14, justifyContent: "flex-end" }}>
            <GradBtn onClick={discard} variant="outline" disabled={saving}>Descartar</GradBtn>
            <GradBtn onClick={save} disabled={saving}>{saving ? "Salvando…" : "Salvar"}</GradBtn>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── FOOTER SECTION ───────────────────────────────────────────────────────────
function FooterSection({ data, setData, showToast }) {
  const [draft, setDraft] = useState({ description: data.description, phone: data.phone, email: data.email });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (k, v) => { setDraft(d => ({ ...d, [k]: v })); setDirty(true); };

  const save = async () => {
    setSaving(true);
    try {
      const fields = [
        { key: "description", dbKey: "footer_description", value: draft.description },
        { key: "phone", dbKey: "footer_phone", value: draft.phone },
        { key: "email", dbKey: "footer_email", value: draft.email },
      ];

      for (const f of fields) {
        const existingId = data._ids?.[f.key];
        if (existingId) {
          const { error } = await supabase
            .from("home_content")
            .update({ descricao: f.value })
            .eq("id", existingId);
          if (error) throw error;
        } else {
          const { data: inserted, error } = await supabase
            .from("home_content")
            .insert({ tipo: "footer", titulo: f.dbKey, descricao: f.value, ordem: 0 })
            .select()
            .single();
          if (error) throw error;
          setData(prev => ({ ...prev, _ids: { ...prev._ids, [f.key]: inserted.id } }));
        }
      }

      setData(prev => ({ ...prev, ...draft }));
      setDirty(false);
      showToast("Rodapé atualizado!");
    } catch (err) {
      console.error(err);
      showToast("Erro ao salvar rodapé.");
    } finally {
      setSaving(false);
    }
  };

  const discard = () => { setDraft({ description: data.description, phone: data.phone, email: data.email }); setDirty(false); };

  return (
    <div>
      <SectionHeader title="Rodapé" />
      <div style={{ background: "#fff", borderRadius: 14, padding: 20, border: `1.5px solid ${LIGHT_PINK}` }}>
        <Input label="Descrição" value={draft.description} onChange={v => update("description", v)} multiline rows={2} />
        <Input label="Telefone" value={draft.phone} onChange={v => update("phone", v)} />
        <Input label="E-mail" value={draft.email} onChange={v => update("email", v)} />
        {dirty && (
          <div style={{ display: "flex", gap: 8, marginTop: 14, justifyContent: "flex-end" }}>
            <GradBtn onClick={discard} variant="outline" disabled={saving}>Descartar</GradBtn>
            <GradBtn onClick={save} disabled={saving}>{saving ? "Salvando…" : "Salvar"}</GradBtn>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── DRAWER / FAB / TOAST ─────────────────────────────────────────────────────
const PANEL_TABS = [
  { id: "carousel", label: "Carrossel", icon: "/carrosselicon.png" },
  { id: "mascots", label: "Mascotes", icon: "/mascotesicon.png" },
  { id: "hero", label: "Hero", icon: "/heroicon.png" },
];

function AdminDrawer({ open, onClose, carousel, setCarousel, mascots, setMascots, hero, setHero, showToast }) {
  const [tab, setTab] = useState("carousel");
  if (!open) return null;
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(22, 22, 22, 0.46)", zIndex: 1100, backdropFilter: "blur(2px)" }} />
      <div style={{ position: "fixed", top: 0, right: 0, bottom: 0, zIndex: 1200, width: 480, background: "#FAF6F8", boxShadow: "-8px 0 40px rgba(90, 9, 43, 0.13)", display: "flex", flexDirection: "column", animation: "slideInRight 0.3s cubic-bezier(0.22,0.61,0.36,1)" }}>
        <div style={{ background: GRAD, padding: "0 20px", height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src="/aegis.png" alt="AEGIS logo" style={{ width: 48, height: "auto" }} />
            <span style={{ color: "#fff", fontWeight: 800, fontSize: 15, fontFamily: "'Poppins',sans-serif" }}>Painel Admin</span>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", width: 30, height: 30, borderRadius: "50%", cursor: "pointer", fontSize: 14, fontWeight: 700 }}>✕</button>
        </div>
        <div style={{ display: "flex", borderBottom: `1.5px solid ${LIGHT_PINK}`, background: "#fff", flexShrink: 0 }}>
          {PANEL_TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, border: "none", background: "transparent", padding: "11px 4px 9px", borderBottom: tab === t.id ? `2.5px solid ${PRIMARY}` : "2.5px solid transparent", color: tab === t.id ? PRIMARY : "#999", fontFamily: "'Poppins',sans-serif", fontSize: 11, fontWeight: 700, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
              <img
                src={t.icon}
                alt={t.label}
                style={{
                  width: 40,
                  height: 40,
                  objectFit: "contain"
                }}
              />{t.label}
            </button>
          ))}
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "22px 18px" }}>
          {tab === "carousel" && <CarouselSection items={carousel} setItems={setCarousel} showToast={showToast} />}
          {tab === "mascots" && <MascotsSection items={mascots} setItems={setMascots} showToast={showToast} />}
          {tab === "hero" && <HeroSection data={hero} setData={setHero} showToast={showToast} />}

        </div>
      </div>
    </>
  );
}

function AdminFAB({ onClick, open }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ position: "fixed", bottom: 28, right: 28, zIndex: 1050, background: open ? "#fff" : GRAD, color: open ? PRIMARY : "#fff", border: open ? `2px solid ${PRIMARY}` : "none", borderRadius: 50, height: 52, padding: "0 22px 0 18px", display: "flex", alignItems: "center", gap: 9, fontFamily: "'Poppins',sans-serif", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: "0 6px 24px rgba(139,26,74,0.3)", transition: "all 0.25s cubic-bezier(0.22,0.61,0.36,1)", transform: hovered ? "translateY(-3px) scale(1.04)" : "translateY(0) scale(1)" }}>
      {open ? <span style={{ fontSize: 18 }}>✕</span> : <img src="/editaradm.png" alt="Admin" style={{ width: 20, height: 20, objectFit: "contain" }} />}
      {open ? "Fechar painel" : "Editar página"}
    </button>
  );
}

function Toast({ msg, onClose }) {
  return (
    <div style={{ position: "fixed", bottom: 32, left: "50%", transform: "translateX(-50%)", zIndex: 9999, background: GRAD, color: "#fff", padding: "13px 24px", borderRadius: 14, fontFamily: "'Poppins',sans-serif", fontSize: 13, fontWeight: 600, boxShadow: "0 8px 30px rgba(139,26,74,0.35)", display: "flex", alignItems: "center", gap: 12, animation: "toastIn 0.3s ease" }}>
      <span>✓</span>{msg}
      <button onClick={onClose} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", borderRadius: "50%", width: 20, height: 20, cursor: "pointer", fontSize: 11, fontWeight: 700 }}>✕</button>
    </div>
  );
}

// ─── LOADING SKELETON ─────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#FFFEF7", gap: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: "50%", border: `4px solid ${LIGHT_PINK}`, borderTopColor: PRIMARY, animation: "spin 0.8s linear infinite" }} />
      <p style={{ fontFamily: "'Poppins',sans-serif", fontSize: 14, color: PRIMARY, fontWeight: 600 }}>Carregando conteúdo…</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// PÁGINA PRINCIPAL — EXPORTAÇÃO
// ══════════════════════════════════════════════════════════════════════════════
export default function AegisAdmin({ setPage, user, setUser }) {
  const [dropOpen, setDropOpen] = useState(false);
  const navigate = useNavigate();
  const [carousel, setCarousel] = useState([]);
  const [mascots, setMascots] = useState([]);
  const [hero, setHero] = useState(fallbackHero);
  const [footer, setFooter] = useState(fallbackFooter);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3500); };

  // ── Carrega tudo do banco na montagem ──────────────────────────────────────
  useEffect(() => {
    async function fetchContent() {
      try {
        const { data, error } = await supabase
          .from("home_content")
          .select("*")
          .order("ordem", { ascending: true });

        if (error) throw error;

        const rows = data ?? [];

        const carouselRows = rowsToCarousel(rows);
        const mascotRows = rowsToMascots(rows);
        const heroData = rowsToHero(rows);
        const footerData = rowsToFooter(rows);

        setCarousel(carouselRows.length > 0 ? carouselRows : fallbackCarousel);
        setMascots(mascotRows.length > 0 ? mascotRows : fallbackMascots);
        setHero(heroData.title ? heroData : { ...fallbackHero, _ids: {} });
        setFooter(footerData.description ? footerData : { ...fallbackFooter, _ids: {} });
      } catch (err) {
        console.error("Erro ao carregar home_content:", err);
        // Se falhar, usa os dados estáticos como fallback
        setCarousel(fallbackCarousel);
        setMascots(fallbackMascots);
        setHero(fallbackHero);
        setFooter(fallbackFooter);
      } finally {
        setLoading(false);
      }
    }

    fetchContent();
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <div style={{ fontFamily: "'Poppins',sans-serif", background: "#FFFEF7", minHeight: "100vh", width: "100%", overflowX: "hidden", color: "#1a1a1a" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        html,body { width:100%; overflow-x:hidden; }
        .nav-link { color:rgba(255,255,255,0.85); text-decoration:none; font-size:14px; font-weight:500; cursor:pointer; transition:0.2s; }
        .nav-link:hover { color:#fff; opacity:0.8; }
        .nav-active { background:#fff; color:#B61956; padding:6px 16px; border-radius:20px; font-size:14px; font-weight:700; cursor:pointer; }
        .mascot-card { text-align:center; }
        .mascot-blob { transition:transform 0.25s; cursor:default; }
        .mascot-blob:hover { transform:scale(1.1) rotate(-3deg); }
        .footer-link { color:rgba(255,255,255,0.75); text-decoration:none; font-size:13px; display:block; margin-bottom:8px; transition:color 0.2s; }
        .footer-link:hover { color:#fff; }
        .social-btn:hover { background:rgba(255,255,255,0.28) !important; }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)} }
        @keyframes shake { 0%,100%{transform:translateX(0)}20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)} }
        @keyframes slideInRight { from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1} }
        @keyframes toastIn { from{opacity:0;transform:translateX(-50%) translateY(12px)}to{opacity:1;transform:translateX(-50%) translateY(0)} }
        .fade-up { animation:fadeUp 0.6s ease forwards; }
        @media(max-width:768px){
          .hero-flex{flex-direction:column!important}
          .hero-right{text-align:left!important;margin-top:24px}
          .footer-grid{grid-template-columns:1fr!important;gap:24px}
          .nav-links-desktop{display:none!important}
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

      {/* ── HERO ── */}
      <section className="hero-flex" style={{ minHeight: 650, padding: "60px 90px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 40, position: "relative", overflow: "hidden", width: "100%" }}>
        <img src="/homefundo.jpg" alt="background" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.6 }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,rgba(255,248,168,0),rgba(251,255,191,0),rgba(255,255,196,0))" }} />
        <div style={{ maxWidth: 480, position: "relative", zIndex: 1 }} className="fade-up">
          <h1 style={{ fontSize: "clamp(32px,5vw,52px)", fontWeight: 700, color: "#B61956", lineHeight: 1.1, marginBottom: 20, textTransform: "uppercase", letterSpacing: 1, textShadow: "1.5px 1.5px 0px rgba(40,7,52,0.48)" }}>
            {hero.title}
          </h1>
          <p style={{ fontSize: 16, fontWeight: 500, color: "#000", lineHeight: 1.8, maxWidth: 460 }}>{hero.subtitle}</p>
        </div>
        <div className="hero-right" style={{ textAlign: "right", position: "relative", zIndex: 1, flexShrink: 0 }}>
          <p style={{ whiteSpace: "pre-line", color: "#7B2D73", fontWeight: 600, fontSize: 35, marginBottom: 6, lineHeight: 1.3, textShadow: "1.5px 1.5px 0px rgba(40,7,52,0.48)" }}>{hero.tagline1}</p>
          <p style={{ fontSize: 33, fontWeight: 600, marginBottom: 20, background: "linear-gradient(90deg,#B61956,#7B2D73)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{hero.tagline2}</p>
          <div style={{ background: "linear-gradient(90deg, #B61956, #7B2D73)", color: "#fff", border: "none", padding: "12px 24px", borderRadius: 30, fontSize: 15, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: 10, boxShadow: "0 3px 5px rgba(92,13,43,0.3)" }}>
            <span>Confira na</span>
            <a href="https://play.google.com/store" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", transition: "transform 0.2s ease, opacity 0.2s ease" }} onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px) scale(1.08)"; e.currentTarget.style.opacity = "0.85"; }} onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0px) scale(1)"; e.currentTarget.style.opacity = "1"; }}>
              <img src="/playstore.png" alt="Google Play" style={{ width: 22, cursor: "pointer" }} />
            </a>
            <span style={{ fontWeight: 600 }}>e</span>
            <a href="https://www.apple.com/br/app-store/" target="_blank" rel="noopener noreferrer" style={{ display: "flex", alignItems: "center", transition: "transform 0.2s ease, opacity 0.2s ease" }} onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px) scale(1.08)"; e.currentTarget.style.opacity = "0.85"; }} onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0px) scale(1)"; e.currentTarget.style.opacity = "1"; }}>
              <img src="/appstore.png" alt="App Store" style={{ width: 22, cursor: "pointer" }} />
            </a>
          </div>
        </div>
      </section>

      <div style={{ height: 5, background: GRAD, width: "100%" }} />

      {/* ── SERVIÇOS ── */}
      <section style={{ padding: "60px 40px", background: "#FFFEF7", width: "100%", overflow: "hidden" }}>
        <h2 style={{ textAlign: "center", fontFamily: "'Poppins',sans-serif", fontSize: 40, fontWeight: 700, color: "#B61956", marginBottom: 6 }}>Serviços</h2>
        <p style={{ textAlign: "center", fontFamily: "'Poppins',sans-serif", fontSize: 20, fontWeight: 500, color: "#7B2D73", marginBottom: 50 }}>Porque você deve nos escolher.</p>
        <AutoCarousel services={carousel} navigate={navigate} />
      </section>

      <div style={{ height: 5, background: GRAD, width: "100%" }} />

      {/* ── FAMÍLIA ── */}
      <section style={{ padding: "90px 40px", background: "#FFFEF7", width: "100%", position: "relative", overflow: "hidden" }}>
        <h2 style={{ textAlign: "center", fontFamily: "'Poppins',serif", fontSize: 49, color: PRIMARY, marginBottom: 10, position: "relative", zIndex: 2 }}>Conheça a família AEGIS</h2>
        <p style={{ textAlign: "center", color: "#7B2D73", fontSize: 18, marginBottom: 60, maxWidth: 700, marginInline: "auto", lineHeight: 1.7, position: "relative", zIndex: 2 }}>
          Cada mascote representa alertas, pontos de apoio e informações importantes para tornar seus trajetos mais seguros.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 32, maxWidth: 1050, margin: "0 auto", position: "relative", zIndex: 2 }}>
          {mascots.map((m, i) => (
            <div key={i} className="mascot-card"
              style={{ background: "#fff8fc", borderRadius: 26, padding: "28px 22px", border: "1.5px solid #e06487", boxShadow: "0 8px 24px rgba(182,25,85,0.23)", transition: "0.25s", textAlign: "center" }}
              onMouseOver={e => { e.currentTarget.style.transform = "translateY(-6px)"; e.currentTarget.style.boxShadow = "0 14px 32px rgba(182,25,86,0.14)"; }}
              onMouseOut={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(182,25,86,0.08)"; }}>
              <div className="mascot-blob" style={{ width: 150, height: 150, borderRadius: "50%", border: "3px solid #B61956", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 18px", background: "#FFF7FA" }}>
                <img src={m.img} alt={m.name} style={{ width: m.width, height: m.height, objectFit: "contain" }} />
              </div>
              <p style={{ fontWeight: 700, fontSize: 24, color: PRIMARY, marginBottom: 8 }}>{m.name}</p>
              <p style={{ fontSize: 15, color: "#444", lineHeight: 1.6 }}>{m.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <div style={{ position: "relative" }}>
        <svg viewBox="0 0 1440 80" xmlns="http://www.w3.org/2000/svg" style={{ display: "block", width: "100%", marginBottom: -2 }} preserveAspectRatio="none">
          <defs><linearGradient id="fg" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#B61956" /><stop offset="100%" stopColor="#7B2D73" /></linearGradient></defs>
          <path d="M0,0 Q360,80 720,80 Q1080,80 1440,0 L1440,80 L0,80 Z" fill="url(#fg)" />
        </svg>
        <footer style={{ background: GRAD, padding: "30px 40px 32px", width: "100%" }}>
          <div className="footer-grid" style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: 40, maxWidth: 1100, margin: "0 auto", paddingBottom: 32, borderBottom: "0.5px solid rgba(255,255,255,0.2)" }}>
            <div>
              <img src="/aegislogo.png" alt="AEGIS logo" style={{ width: 200, height: 90, marginBottom: 14 }} />
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", lineHeight: 1.7, maxWidth: 280 }}>{footer.description}</p>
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
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>{footer.phone}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                <img src="/emailicon.png" alt="email" style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>{footer.email}</span>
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

      {/* ── BOTÃO + DRAWER ── */}
      <AdminFAB onClick={() => setPanelOpen(p => !p)} open={panelOpen} />
      <AdminDrawer
        open={panelOpen} onClose={() => setPanelOpen(false)}
        carousel={carousel} setCarousel={setCarousel}
        mascots={mascots} setMascots={setMascots}
        hero={hero} setHero={setHero}
        showToast={showToast}
      />
      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
