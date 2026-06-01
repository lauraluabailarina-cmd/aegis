import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import { useNavigate } from "react-router-dom";

// ─── PALETA ───────────────────────────────────────────────────────────────────
const LIGHT_PINK = "#FBEAF0";
const MID_PINK = "#F4C0D1";
const PRIMARY = "#8B1A4A";
const GRAD = "linear-gradient(90deg, #B61956 0%, #7B2D73 100%)";

const PAGE_KEY = "alertaadmin";

// ─── DADOS EDITÁVEIS (estado inicial) ────────────────────────────────────────
const initialContent = {
  titulo: "Sobre a localização AEGIS",
  paragrafo1: "Compartilhe sua localização em tempo real com pessoas de confiança e acompanhe outras mulheres de forma segura e prática. O recurso foi criado para aumentar a sensação de proteção durante trajetos, saídas e situações do dia a dia.",
  paragrafo2: "Assim, você pode se sentir mais tranquila sabendo que alguém poderá acompanhar seu percurso sempre que necessário.",
  feature1: "Compartilhe sua localização ao vivo com pessoas de confiança.",
  feature2: "Monitore trajetos compartilhados em tempo real e ofereça uma rede de apoio mais segura para outras mulheres.",
  feature3: "Tenha mais segurança durante caminhadas, corridas, viagens e deslocamentos noturnos.",
  banner_image: "/locbanner.jpg",
  feature1_icon: "/loc1.png",
  feature2_icon: "/loc2.png",
  feature3_icon: "/loc3.png",
};

// ══════════════════════════════════════════════════════════════════════════════
// COMPONENTES DO PAINEL ADMIN
// ══════════════════════════════════════════════════════════════════════════════

function Input({ label, value, onChange, placeholder, multiline, rows = 3 }) {
  const base = {
    width: "100%",
    padding: "9px 13px",
    borderRadius: 10,
    border: "1.5px solid #E8D0DB",
    fontSize: 13,
    fontFamily: "'Poppins', sans-serif",
    color: "#1a1a1a",
    background: "#fff",
    outline: "none",
    transition: "border-color 0.2s",
    resize: multiline ? "vertical" : undefined,
  };
  return (
    <div style={{ marginBottom: 13 }}>
      {label && (
        <label
          style={{
            display: "block",
            fontSize: 11,
            fontWeight: 700,
            color: "#777",
            marginBottom: 4,
            fontFamily: "'Poppins', sans-serif",
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          {label}
        </label>
      )}
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          style={base}
          onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
          onBlur={(e) => (e.target.style.borderColor = "#E8D0DB")}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={base}
          onFocus={(e) => (e.target.style.borderColor = PRIMARY)}
          onBlur={(e) => (e.target.style.borderColor = "#E8D0DB")}
        />
      )}
    </div>
  );
}

function GradBtn({ children, onClick, variant = "solid", size = "md", danger }) {
  const pad = size === "sm" ? "6px 14px" : "10px 22px";
  const fs = size === "sm" ? 12 : 13;
  if (danger)
    return (
      <button
        onClick={onClick}
        style={{
          background: "#fff0f3",
          color: "#C0392B",
          border: "1.5px solid #f5c6cb",
          padding: pad,
          borderRadius: 20,
          fontSize: fs,
          fontWeight: 700,
          cursor: "pointer",
          fontFamily: "'Poppins', sans-serif",
        }}
      >
        {children}
      </button>
    );
  if (variant === "outline")
    return (
      <button
        onClick={onClick}
        style={{
          background: "transparent",
          color: PRIMARY,
          border: `1.5px solid ${PRIMARY}`,
          padding: pad,
          borderRadius: 20,
          fontSize: fs,
          fontWeight: 700,
          cursor: "pointer",
          fontFamily: "'Poppins', sans-serif",
        }}
      >
        {children}
      </button>
    );
  return (
    <button
      onClick={onClick}
      style={{
        background: GRAD,
        color: "#fff",
        border: "none",
        padding: pad,
        borderRadius: 20,
        fontSize: fs,
        fontWeight: 700,
        cursor: "pointer",
        fontFamily: "'Poppins', sans-serif",
        boxShadow: "0 3px 12px rgba(139,26,74,0.25)",
      }}
    >
      {children}
    </button>
  );
}

function SectionHeader({ title, subtitle, action }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        marginBottom: 20,
      }}
    >
      <div>
        <h2
          style={{
            fontSize: 17,
            fontWeight: 800,
            color: PRIMARY,
            fontFamily: "'Poppins', sans-serif",
            margin: 0,
          }}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            style={{
              margin: "3px 0 0",
              color: "#888",
              fontSize: 12,
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

// ─── Componente de imagem editável ────────────────────────────────────────────
function EditableImageCard({ label, value, onChange, onSave, saving, saved }) {
  const [tempValue, setTempValue] = useState(value);
  useEffect(() => {
    setTempValue(value);
  }, [value]);

  const handleFileUpload = async (file) => {
    if (!file) return;

    const fileExt = file.name.split(".").pop();
    const fileName = `${PAGE_KEY}_${Date.now()}.${fileExt}`;

    const { error } = await supabase.storage.from("aegis").upload(fileName, file);

    if (error) {
      console.error(error);
      alert("Erro no upload: " + error.message);
      return;
    }

    const { data } = supabase.storage.from("aegis").getPublicUrl(fileName);
    setTempValue(data.publicUrl);
    onChange(data.publicUrl);
  };

  return (
    <div
      style={{
        background: "#fff",
        border: `1.5px solid ${saved ? "#B61956" : saving ? MID_PINK : "#e8d0dc"}`,
        borderRadius: 12,
        marginBottom: 14,
        transition: "border-color 0.3s",
      }}
    >
      <div style={{ padding: "14px 16px 8px" }}>
        <label
          style={{
            display: "block",
            fontSize: 11,
            fontWeight: 700,
            color: "#777",
            marginBottom: 8,
            fontFamily: "'Poppins', sans-serif",
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          {label}
        </label>
      </div>

      <div style={{ padding: "0 16px" }}>
        <label
          style={{
            width: "100%",
            minHeight: 170,
            borderRadius: 18,
            border: "2px dashed #D98AA8",
            background: "linear-gradient(180deg, #FFF8FB 0%, #FFF 100%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "0.25s",
            overflow: "hidden",
            position: "relative",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 8px 24px rgba(182,25,85,0.12)";
            e.currentTarget.style.borderColor = "#B61956";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
            e.currentTarget.style.borderColor = "#D98AA8";
          }}
        >
          <input
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) await handleFileUpload(file);
            }}
          />

          {tempValue ? (
            <>
              <img
                src={tempValue}
                alt="preview"
                style={{
                  width: "100%",
                  height: 170,
                  objectFit: "cover",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 10,
                  right: 10,
                  background: GRAD,
                  color: "#fff",
                  padding: "6px 12px",
                  borderRadius: 20,
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                Alterar imagem
              </div>
            </>
          ) : (
            <>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: "50%",
                  background: "#b61956",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 14,
                  border: `2px solid ${MID_PINK}`,
                }}
              >
                <img
                  src="/uploadicon.png"
                  alt="Upload"
                  style={{
                    width: 30,
                    height: 30,
                    objectFit: "contain",
                    opacity: 0.8,
                  }}
                />
              </div>
              <p
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: PRIMARY,
                  marginBottom: 4,
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                Clique para enviar
              </p>
              <p
                style={{
                  fontSize: 12,
                  color: "#999",
                  fontFamily: "'Poppins', sans-serif",
                }}
              >
                PNG, JPG ou WEBP
              </p>
            </>
          )}
        </label>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 8,
          marginTop: 10,
          padding: "12px 16px 16px",
        }}
      >
        {saved && (
          <span
            style={{
              fontSize: 12,
              color: "#3c7a38",
              fontWeight: 600,
              alignSelf: "center",
            }}
          >
            ✓ Salvo
          </span>
        )}
        <button
          onClick={() => onSave()}
          disabled={saving}
          style={{
            background: saving ? MID_PINK : GRAD,
            color: "#fff",
            border: "none",
            borderRadius: 20,
            padding: "6px 18px",
            fontSize: 12,
            fontWeight: 700,
            cursor: saving ? "not-allowed" : "pointer",
            transition: "opacity 0.2s",
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          {saving ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </div>
  );
}

// ─── Componente de texto editável ─────────────────────────────────────────────
function EditableTextField({ label, value, onChange, onSave, saving, saved, multiline = false }) {
  const [tempValue, setTempValue] = useState(value);

  useEffect(() => {
    setTempValue(value);
  }, [value]);

  const handleChange = (newValue) => {
    setTempValue(newValue);
    onChange(newValue);
  };

  return (
    <div
      style={{
        background: "#fff",
        border: `1.5px solid ${saved ? "#B61956" : saving ? MID_PINK : "#e8d0dc"}`,
        borderRadius: 12,
        marginBottom: 14,
        transition: "border-color 0.3s",
        position: "relative",
      }}
    >
      <div style={{ padding: "14px 16px 8px" }}>
        <label
          style={{
            display: "block",
            fontSize: 11,
            fontWeight: 700,
            color: "#777",
            marginBottom: 8,
            fontFamily: "'Poppins', sans-serif",
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          {label}
        </label>

        {multiline ? (
          <textarea
            value={tempValue}
            onChange={(e) => handleChange(e.target.value)}
            rows={3}
            style={{
              width: "100%",
              border: "none",
              outline: "none",
              resize: "vertical",
              fontSize: 14,
              color: "#333",
              lineHeight: 1.65,
              fontFamily: "'Poppins', sans-serif",
              background: "transparent",
              padding: 0,
            }}
          />
        ) : (
          <input
            type="text"
            value={tempValue}
            onChange={(e) => handleChange(e.target.value)}
            style={{
              width: "100%",
              border: "none",
              outline: "none",
              fontSize: 15,
              fontWeight: 600,
              color: PRIMARY,
              fontFamily: "'Poppins', sans-serif",
              background: "transparent",
              padding: 0,
            }}
          />
        )}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: 8,
          padding: "12px 16px 16px",
          borderTop: `1px solid ${LIGHT_PINK}`,
        }}
      >
        {saved && (
          <span
            style={{
              fontSize: 12,
              color: "#3c7a38",
              fontWeight: 600,
              alignSelf: "center",
            }}
          >
            ✓ Salvo
          </span>
        )}
        <button
          onClick={onSave}
          disabled={saving}
          style={{
            background: saving ? MID_PINK : GRAD,
            color: "#fff",
            border: "none",
            borderRadius: 20,
            padding: "6px 18px",
            fontSize: 12,
            fontWeight: 700,
            cursor: saving ? "not-allowed" : "pointer",
            transition: "opacity 0.2s",
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          {saving ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </div>
  );
}

// ─── Seção de Conteúdo Textual ────────────────────────────────────────────────
function TextContentSection({ content, onChange, onSave, savingField, savedFields }) {
  const textFields = [
    { key: "titulo", label: "Título principal", multiline: false },
    { key: "paragrafo1", label: "Parágrafo 1", multiline: true },
    { key: "paragrafo2", label: "Parágrafo 2", multiline: true },
    { key: "feature1", label: "Feature 1 – texto", multiline: true },
    { key: "feature2", label: "Feature 2 – texto", multiline: true },
    { key: "feature3", label: "Feature 3 – texto", multiline: true },
  ];

  return (
    <div>
      <SectionHeader title="Conteúdo Textual" subtitle="Edite os textos da página" />
      <div style={{ marginTop: 16 }}>
        {textFields.map((field) => (
          <EditableTextField
            key={field.key}
            label={field.label}
            value={content[field.key] || ""}
            onChange={(val) => onChange(field.key, val)}
            onSave={() => onSave(field.key)}
            saving={savingField === field.key}
            saved={savedFields.includes(field.key)}
            multiline={field.multiline}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Seção de Imagens ─────────────────────────────────────────────────────────
function ImagesSection({ content, onChange, onSave, savingField, savedFields }) {
  const imageFields = [
    { key: "banner_image", label: "Imagem do Banner" },
    { key: "feature1_icon", label: "Ícone Feature 1" },
    { key: "feature2_icon", label: "Ícone Feature 2" },
    { key: "feature3_icon", label: "Ícone Feature 3" },
  ];

  return (
    <div>
      <SectionHeader title="Imagens" subtitle="Edite as imagens da página" />
      <div style={{ marginTop: 16 }}>
        {imageFields.map((field) => (
          <EditableImageCard
            key={field.key}
            label={field.label}
            value={content[field.key] || ""}
            onChange={(val) => onChange(field.key, val)}
            onSave={() => onSave(field.key)}
            saving={savingField === field.key}
            saved={savedFields.includes(field.key)}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Abas do Painel Admin ─────────────────────────────────────────────────────
const PANEL_TABS = [
  {
    id: "textos",
    label: "Textos",
    icon: "/editarrosaadm.png",
  },
  {
    id: "imagens",
    label: "Imagens",
    icon: "/fotoperfil.png",
  },
];

function AdminDrawer({
  open,
  onClose,
  content,
  onChange,
  onSave,
  savingField,
  savedFields,
}) {
  const [tab, setTab] = useState("textos");

  if (!open) return null;

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(22, 22, 22, 0.46)",
          zIndex: 1100,
          backdropFilter: "blur(2px)",
        }}
      />
      <div
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          zIndex: 1200,
          width: 480,
          background: "#FAF6F8",
          boxShadow: "-8px 0 40px rgba(90, 9, 43, 0.13)",
          display: "flex",
          flexDirection: "column",
          animation: "slideInRight 0.3s cubic-bezier(0.22,0.61,0.36,1)",
        }}
      >
        <div
          style={{
            background: GRAD,
            padding: "0 20px",
            height: 58,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img src="/aegis.png" alt="AEGIS logo" style={{ width: 48, height: "auto" }} />
            <span
              style={{
                color: "#fff",
                fontWeight: 800,
                fontSize: 15,
                fontFamily: "'Poppins',sans-serif",
              }}
            >
              Painel Admin - Localização
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.2)",
              border: "none",
              color: "#fff",
              width: 30,
              height: 30,
              borderRadius: "50%",
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            ✕
          </button>
        </div>

        <div
          style={{
            display: "flex",
            borderBottom: `1.5px solid ${LIGHT_PINK}`,
            background: "#fff",
            flexShrink: 0,
          }}
        >
          {PANEL_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1,
                border: "none",
                background: "transparent",
                padding: "11px 4px 9px",
                borderBottom:
                  tab === t.id ? `2.5px solid ${PRIMARY}` : "2.5px solid transparent",
                color: tab === t.id ? PRIMARY : "#999",
                fontFamily: "'Poppins',sans-serif",
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 3,
              }}
            >
              <img
                src={t.icon}
                alt={t.label}
                style={{
                  width: 22,
                  height: 22,
                  objectFit: "contain",
                }}
              />
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "22px 18px" }}>
          {tab === "textos" && (
            <TextContentSection
              content={content}
              onChange={onChange}
              onSave={onSave}
              savingField={savingField}
              savedFields={savedFields}
            />
          )}
          {tab === "imagens" && (
            <ImagesSection
              content={content}
              onChange={onChange}
              onSave={onSave}
              savingField={savingField}
              savedFields={savedFields}
            />
          )}
        </div>

        {/* Badge de aviso */}
        <div
          style={{
            margin: "0 16px 20px",
            background: "#f9e1ff",
            border: "1px solid #e7caff",
            borderRadius: 8,
            padding: "8px 12px",
            fontSize: 12,
            color: "#710e92",
            lineHeight: 1.5,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <img
            src="/erroicon.png"
            alt="Aviso"
            style={{
              width: 16,
              height: 16,
              objectFit: "contain",
              flexShrink: 0,
            }}
          />
          <span>
            Alterações são salvas <strong>individualmente</strong>. Clique em{" "}
            <em>Salvar</em> em cada campo.
          </span>
        </div>
      </div>
    </>
  );
}

// ─── Botão Flutuante Admin ────────────────────────────────────────────────────
function AdminFAB({ onClick, open }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "fixed",
        bottom: 28,
        right: 28,
        zIndex: 1050,
        background: open ? "#fff" : GRAD,
        color: open ? PRIMARY : "#fff",
        border: open ? `2px solid ${PRIMARY}` : "none",
        borderRadius: 50,
        height: 52,
        padding: "0 22px 0 18px",
        display: "flex",
        alignItems: "center",
        gap: 9,
        fontFamily: "'Poppins',sans-serif",
        fontSize: 13,
        fontWeight: 700,
        cursor: "pointer",
        boxShadow: "0 6px 24px rgba(139,26,74,0.3)",
        transition: "all 0.25s cubic-bezier(0.22,0.61,0.36,1)",
        transform: hovered ? "translateY(-3px) scale(1.04)" : "translateY(0) scale(1)",
      }}
    >
      {open ? (
        <span style={{ fontSize: 18 }}>✕</span>
      ) : (
        <img
          src="/editaradm.png"
          alt="Admin"
          style={{ width: 20, height: 20, objectFit: "contain" }}
        />
      )}
      {open ? "Fechar painel" : "Editar página"}
    </button>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, onClose }) {
  return (
    <div
      style={{
        position: "fixed",
        bottom: 32,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
        background: GRAD,
        color: "#fff",
        padding: "13px 24px",
        borderRadius: 14,
        fontFamily: "'Poppins',sans-serif",
        fontSize: 13,
        fontWeight: 600,
        boxShadow: "0 8px 30px rgba(139,26,74,0.35)",
        display: "flex",
        alignItems: "center",
        gap: 12,
        animation: "toastIn 0.3s ease",
      }}
    >
      <span>✓</span>
      {msg}
      <button
        onClick={onClose}
        style={{
          background: "rgba(255,255,255,0.2)",
          border: "none",
          color: "#fff",
          borderRadius: "50%",
          width: 20,
          height: 20,
          cursor: "pointer",
          fontSize: 11,
          fontWeight: 700,
        }}
      >
        ✕
      </button>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// UTILITÁRIOS SUPABASE
// ══════════════════════════════════════════════════════════════════════════════

async function loadPageContent(page) {
  const { data, error } = await supabase
    .from("page_content")
    .select("key, value")
    .eq("page", page);
  if (error) throw error;
  const map = {};
  (data || []).forEach(({ key, value }) => {
    map[key] = value;
  });
  return map;
}

async function upsertField(page, key, value) {
  const { error } = await supabase.from("page_content").upsert(
    { page, key, value, updated_at: new Date().toISOString() },
    { onConflict: "page,key" }
  );
  if (error) throw error;
}

// ══════════════════════════════════════════════════════════════════════════════
// PÁGINA PRINCIPAL
// ══════════════════════════════════════════════════════════════════════════════

export default function AlertaAdm({ setPage, user, setUser }) {
  const [dropOpen, setDropOpen] = useState(false);
  const navigate = useNavigate();
  const [content, setContent] = useState(initialContent);
  const [loadError, setLoadError] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [savingField, setSavingField] = useState(null);
  const [savedFields, setSavedFields] = useState([]);
  const [globalError, setGlobalError] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Carrega conteúdo do banco na montagem
  useEffect(() => {
    loadPageContent(PAGE_KEY)
      .then((data) => {
        setContent((prev) => ({ ...prev, ...data }));
      })
      .catch((err) => {
        console.error("Erro ao carregar page_content:", err);
        setLoadError("Não foi possível carregar os dados do banco. Exibindo valores padrão.");
      });
  }, []);

  // Atualiza um campo localmente
  const handleChange = (key, value) => {
    setContent((prev) => ({ ...prev, [key]: value }));
    setSavedFields((prev) => prev.filter((k) => k !== key));
  };

  // Salva um campo no Supabase
  const handleSave = async (key) => {
    setSavingField(key);
    setGlobalError(null);
    try {
      await upsertField(PAGE_KEY, key, content[key]);
      setSavedFields((prev) => [...new Set([...prev, key])]);
      showToast(`"${key}" salvo com sucesso!`);
    } catch (err) {
      console.error("Erro ao salvar:", err);
      setGlobalError(`Erro ao salvar "${key}": ${err.message}`);
      showToast(`Erro ao salvar "${key}"`);
    } finally {
      setSavingField(null);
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
      }}
    >
      <style>
        {`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { width: 100%; overflow-x: hidden; }
        strong { color: #8B1A4A; }
        .nav-link { color: rgba(255,255,255,0.85); text-decoration: none; font-size: 14px; font-weight: 500; cursor: pointer; transition: 0.2s; }
        .nav-link:hover { color: #fff; opacity: 0.8; }
        .nav-active { background: #fff; color: #B61956; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 700; cursor: pointer; }
        .footer-link { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; display: block; margin-bottom: 8px; transition: color 0.2s; }
        .footer-link:hover { color: #fff; }
        .social-btn:hover { background: rgba(255,255,255,0.28) !important; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes toastIn { from { opacity: 0; transform: translateX(-50%) translateY(12px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
        .fade-up { animation: fadeUp 0.6s ease forwards; }
        .fade-up-2 { animation: fadeUp 0.6s ease 0.12s both; }
        .fade-up-3 { animation: fadeUp 0.6s ease 0.24s both; }
        .feature-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 0;
  border-bottom: 1px solid #F4C0D1;
}

.feature-row:last-child {
  border-bottom: none;
}
        @media (max-width: 768px) {
          .content-grid { grid-template-columns: 1fr !important; }
          .nav-links-desktop { display: none !important; }
          .footer-grid { grid-template-columns: 1fr !important; gap: 24px; }
        }
      `}
      </style>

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

      {/* ── Erro de carregamento ── */}
      {loadError && (
        <div
          style={{
            background: "#FEF2F2",
            border: "1px solid #FCA5A5",
            color: "#991B1B",
            padding: "10px 24px",
            fontSize: 13,
            textAlign: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <img
            src="/erroicon.png"
            alt="Erro"
            style={{
              width: 18,
              height: 18,
              objectFit: "contain",
            }}
          />
          <span>{loadError}</span>
        </div>
      )}

      {/* ── Erro de salvamento ── */}
      {globalError && (
        <div
          style={{
            background: "#FEF2F2",
            border: "1px solid #FCA5A5",
            color: "#991B1B",
            padding: "10px 24px",
            fontSize: 13,
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <img
              src="/erroicon.png"
              alt="Erro"
              style={{
                width: 18,
                height: 18,
                objectFit: "contain",
              }}
            />

            <span>{globalError}</span>
          </div>
        </div>
      )}

      {/* ── BOTÃO VOLTAR ── */}
      <div
        style={{
          position: "sticky",
          top: 90,
          zIndex: 49,
          width: "100%",
          display: "flex",
          justifyContent: "flex-start",
          paddingLeft: 20,
        }}
      >
        <button
          onClick={() => navigate("/admin")}
          style={{
            width: 45,
            height: 45,
            borderRadius: "50%",
            background: GRAD,
            border: "none",
            cursor: "pointer",
            marginLeft: "20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 4px 12px rgba(182,25,86,0.25)",
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M15 18L9 12L15 6"
              stroke="#fff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      {/* ── CONTEÚDO (preview em tempo real) ── */}
      <section
        style={{
          padding: "60px 64px 72px",
          maxWidth: 1100,
          margin: "0 auto",
        }}
      >
        {/* TÍTULO */}
        <h1
          className="fade-up"
          style={{
            fontFamily: "'Poppins', serif",
            fontSize: "clamp(28px, 4vw, 42px)",
            color: PRIMARY,
            textAlign: "center",
            marginBottom: 33,
          }}
        >
          {content.titulo}
        </h1>

        {/* TEXTO */}
        <div
          className="fade-up-2"
          style={{
            fontSize: 15,
            lineHeight: 1.8,
            color: "#444",
            maxWidth: 700,
            marginBottom: 50,
            textAlign: "center",
            margin: "0 auto",
          }}
        >
          <p
            style={{ marginBottom: 12 }}
            dangerouslySetInnerHTML={{ __html: content.paragrafo1 }}
          />
          <p dangerouslySetInnerHTML={{ __html: content.paragrafo2 }} />
        </div>

        {/* GRID */}
        <div
          className="content-grid fade-up-3"
          style={{
            display: "grid",
            gridTemplateColumns: "1.1fr 1fr",
            gap: 48,
            alignItems: "center",
            marginTop: 60,
          }}
        >
          {/* Banner */}
          <div
            style={{
              borderRadius: 16,
              overflow: "hidden",
              border: "3px solid #b61956",
              boxShadow: "0 6px 28px rgba(109,20,54,0.34)",
              height: 545,
              width: 440,
              position: "relative",
              background: "#e8e0d5",
            }}
          >
            <img
              src={content.banner_image || "/alertabanner.jpeg"}
              alt="Localização"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </div>

          {/* ── FEATURES ── */}
          <div>
            <div className="feature-row">
              <div style={{ width: 88, height: 88, flexShrink: 0, borderRadius: "50%", background: LIGHT_PINK, border: `2px solid #b61956`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                <img src={content.feature1_icon} alt="feature1" style={{ width: 70, height: 70, objectFit: "contain" }} />
              </div>
              <p
                style={{ fontSize: 15, color: "#333", lineHeight: 1.65, fontWeight: 600 }}
                dangerouslySetInnerHTML={{ __html: content.feature1 }}
              />
            </div>

            <div className="feature-row">
              <div style={{ width: 88, height: 88, flexShrink: 0, borderRadius: "50%", background: LIGHT_PINK, border: `2px solid #b61956`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                <img src={content.feature2_icon} alt="feature2" style={{ width: 70, height: 70, objectFit: "contain" }} />
              </div>
              <p
                style={{ fontSize: 15, color: "#333", lineHeight: 1.65, fontWeight: 600 }}
                dangerouslySetInnerHTML={{ __html: content.feature2 }}
              />
            </div>

            <div className="feature-row">
              <div style={{ width: 88, height: 88, flexShrink: 0, borderRadius: "50%", background: LIGHT_PINK, border: `2px solid #b61956`, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
                <img src={content.feature3_icon} alt="feature3" style={{ width: 70, height: 70, objectFit: "contain" }} />
              </div>
              <p
                style={{ fontSize: 15, color: "#333", lineHeight: 1.65, fontWeight: 600 }}
                dangerouslySetInnerHTML={{ __html: content.feature3 }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <div style={{ position: "relative" }}>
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
              borderBottom: "0.5px solid rgba(255,255,255,0.2)",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                <img src="/aegislogo.png" alt="AEGIS logo" style={{ width: 200, height: 90 }} />
              </div>
              <p
                style={{
                  fontSize: 13,
                  color: "rgba(255,255,255,0.65)",
                  lineHeight: 1.7,
                  maxWidth: 280,
                }}
              >
                Tecnologia criada para proteger, apoiar e fortalecer mulheres em todas as
                situações do dia a dia.
              </p>
            </div>

            <div>
              <h4 style={{ color: "#fff", fontSize: 15, fontWeight: 700, marginBottom: 16 }}>
                Links
              </h4>
              <a href="#" className="footer-link">
                Instale o app
              </a>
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
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                <img src="/instagramicon.png" alt="instagram" style={{ width: 18, height: 18 }} />
                <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)" }}>
                  @_.aegiss
                </span>
              </div>
            </div>
          </div>

          <p
            style={{
              textAlign: "center",
              color: "rgba(255,255,255,0.4)",
              fontSize: 12,
              marginTop: 24,
            }}
          >
            2026 AEGIS – Todos os direitos reservados.
          </p>
        </footer>
      </div>

      {/* ── PAINEL ADMIN ── */}
      <AdminFAB onClick={() => setPanelOpen((p) => !p)} open={panelOpen} />
      <AdminDrawer
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        content={content}
        onChange={handleChange}
        onSave={handleSave}
        savingField={savingField}
        savedFields={savedFields}
      />
      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </div>
  );
}