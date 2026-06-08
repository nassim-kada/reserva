"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Printer, Trash2, ChevronLeft, FilePlus, PenLine, X, BookTemplate, Save, ChevronDown, LayoutTemplate, Check, Users, Clock, Search, ChevronRight, ImagePlus, ImageOff, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { apiFetch } from "@/lib/api";

function MedicationAutocomplete({
  value, onChange, style,
}: {
  value: string;
  onChange: (v: string) => void;
  style?: React.CSSProperties;
}) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchSuggestions = useCallback((q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (q.trim().length < 1) { setSuggestions([]); setOpen(false); return; }
    debounceRef.current = setTimeout(async () => {
      try {
        const data = await apiFetch<string[]>(`/api/prescriptions/medications/suggest?q=${encodeURIComponent(q)}`);
        setSuggestions(data);
        setOpen(data.length > 0);
        setActiveIdx(-1);
      } catch { setSuggestions([]); setOpen(false); }
    }, 220);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const handleChange = (v: string) => { onChange(v); fetchSuggestions(v); };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, suggestions.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, -1)); }
    else if (e.key === "Enter" && activeIdx >= 0) { e.preventDefault(); onChange(suggestions[activeIdx]); setOpen(false); }
    else if (e.key === "Escape") setOpen(false);
  };

  const pick = (name: string) => { onChange(name); setOpen(false); setSuggestions([]); };

  return (
    <div ref={containerRef} style={{ position: "relative", ...style }}>
      <Input
        value={value}
        onChange={e => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => { if (suggestions.length > 0) setOpen(true); }}
        placeholder="Nom du médicament"
        className="border-gray-200 focus-visible:ring-teal-400"
        style={{ width: "100%", height: 36, fontSize: 13 }}
      />
      {open && suggestions.length > 0 && (
        <ul style={{
          position: "absolute", top: "calc(100% + 3px)", left: 0, right: 0,
          background: "#fff", border: "1px solid #e5e7eb", borderRadius: 8,
          boxShadow: "0 4px 16px rgba(0,0,0,0.10)", zIndex: 9999,
          margin: 0, padding: "4px 0", listStyle: "none", maxHeight: 220, overflowY: "auto",
        }}>
          {suggestions.map((s, i) => (
            <li
              key={s}
              onMouseDown={() => pick(s)}
              style={{
                padding: "7px 12px", fontSize: 13, cursor: "pointer",
                background: i === activeIdx ? "#f0fdfa" : "transparent",
                color: i === activeIdx ? "#0d9488" : "#111827",
              }}
              onMouseEnter={() => setActiveIdx(i)}
            >
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface Medication { name: string; dosage: string; duration: string; quantity: string; }

interface DoctorProfile {
  id: number; name: string; specialty: string;
  clinicName: string | null; address: string | null;
  city: string; phone: string | null;
}

interface Prescription {
  id: number; doctorId: number;
  patientName: string; patientAge: number | null; patientGender: string | null;
  patientWeight: string | null;
  diagnosis: string | null; medications: Medication[];
  prescriptionDate: string; notes: string | null;
  createdAt: string;
}

interface PrescriptionTemplate {
  id: number; doctorId: number; name: string;
  diagnosis: string | null; medications: Medication[];
  notes: string | null; createdAt: string; updatedAt: string;
}

interface PatientSummary {
  patientName: string;
  count: number;
  lastDate: string;
  lastGender: string | null;
  lastAge: number | null;
}

function parseDateDMY(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d} / ${m} / ${y}`;
}

function today() { return new Date().toISOString().split("T")[0]; }

const EMPTY_MED: Medication = { name: "", dosage: "", duration: "", quantity: "" };

// ── Authentic Algerian Ordonnance Print Layout ────────────────────────────────
function PrintLayout({ rx, doctor, logoUrl, ordreNumber }: { rx: Prescription; doctor: DoctorProfile; logoUrl?: string | null; ordreNumber?: string }) {
  const cell: React.CSSProperties = { padding: "0 16px", verticalAlign: "top" };
  const dotLine: React.CSSProperties = {
    borderBottom: "1px dotted #999", width: "100%", display: "block",
    marginBottom: "6px", height: "18px",
  };

  return (
    <div className="print-layout" style={{
      fontFamily: "'Times New Roman', 'Georgia', serif",
      color: "#1a2a6c",
      background: "#fff",
      maxWidth: "210mm",
      margin: "0 auto",
      fontSize: "13px",
    }}>

      {/* ── HEADER ─────────────────────────────── */}
      <table style={{ width: "100%", borderCollapse: "collapse", borderBottom: "2.5px solid #1a2a6c", paddingBottom: "10px" }}>
        <tbody>
          <tr>
            {/* Left: French info — full width */}
            <td style={{ ...cell, paddingLeft: 0 }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
                {logoUrl ? (
                  <img src={logoUrl} alt="Logo" style={{
                    width: "64px", height: "64px", objectFit: "contain",
                    flexShrink: 0, marginTop: "2px",
                  }} />
                ) : (
                  <div style={{
                    width: "54px", height: "54px", border: "2.5px solid #1a2a6c", borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                    fontSize: "26px", color: "#1a2a6c", marginTop: "2px",
                  }}>⚕</div>
                )}
                <div>
                  <div style={{ fontSize: "18px", fontWeight: 800, letterSpacing: "0.04em", lineHeight: 1.1, textTransform: "uppercase" }}>
                    Dr. {doctor.name}
                  </div>
                  <div style={{ fontSize: "11.5px", fontWeight: 600, marginTop: "3px", color: "#444", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                    Médecin Spécialiste
                  </div>
                  <div style={{ fontSize: "13px", fontWeight: 700, color: "#2B7FE8", marginTop: "2px" }}>
                    {doctor.specialty}
                  </div>
                  {doctor.clinicName && (
                    <div style={{ fontSize: "11px", marginTop: "5px", color: "#333" }}>
                      📍 {doctor.clinicName}
                    </div>
                  )}
                  {(doctor.address || doctor.city) && (
                    <div style={{ fontSize: "11px", color: "#333", marginLeft: "16px" }}>
                      {[doctor.address, doctor.city].filter(Boolean).join(", ")}{doctor.city ? ", Algérie" : ""}
                    </div>
                  )}
                  {doctor.phone && (
                    <div style={{ fontSize: "11px", color: "#333", marginTop: "3px" }}>📞 {doctor.phone}</div>
                  )}
                </div>
              </div>
            </td>

            {/* Right: N° Ordre only */}
            <td style={{ ...cell, paddingRight: 0, verticalAlign: "bottom", textAlign: "right", whiteSpace: "nowrap", width: "160px" }}>
              <div style={{ fontSize: "12px", color: "#333", paddingBottom: "4px" }}>
                <span style={{ fontWeight: 600 }}>N° Ordre :</span>&nbsp;
                <span style={{
                  display: "inline-block",
                  minWidth: "60px",
                  borderBottom: "1px solid #1a2a6c",
                  paddingBottom: "1px",
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                }}>
                  {ordreNumber ?? "\u00a0".repeat(8)}
                </span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* ── BODY (flex-grows to fill A4 height) ── */}
      <div className="print-layout-body">

        {/* ── DATE ───────────────────────────────── */}
        <div style={{ textAlign: "right", marginTop: "10px", marginBottom: "6px", fontSize: "13px" }}>
          Date :&nbsp;
          <span style={{
            fontStyle: "italic", fontWeight: 700,
            borderBottom: "1px solid #1a2a6c", paddingBottom: "1px", paddingRight: "4px",
            letterSpacing: "0.05em",
          }}>
            {parseDateDMY(rx.prescriptionDate)}
          </span>
        </div>

        {/* ── TITLE ──────────────────────────────── */}
        <div style={{ textAlign: "center", fontSize: "22px", fontWeight: 900, letterSpacing: "0.15em", margin: "10px 0 14px", textTransform: "uppercase" }}>
          Ordonnance
        </div>

        {/* ── PATIENT BOX ────────────────────────── */}
        <div style={{
          border: "1.5px dashed #1a2a6c", borderRadius: "4px",
          padding: "10px 16px 12px", marginBottom: "16px",
        }}>
          <div style={{ textAlign: "center", fontWeight: 700, fontSize: "13px", marginBottom: "8px", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            Patient(e)
          </div>
          <div style={{ marginBottom: "6px" }}>
            <span style={{ fontWeight: 600 }}>Nom &amp; Prénom :</span>&nbsp;
            <span style={{
              display: "inline-block",
              borderBottom: "1px dotted #555",
              minWidth: "220px",
              paddingBottom: "1px",
              fontStyle: rx.patientName ? "normal" : "italic",
              color: rx.patientName ? "#111" : "#aaa",
            }}>
              {rx.patientName || "\u00a0".repeat(30)}
            </span>
          </div>
          <div style={{ display: "flex", gap: "32px", alignItems: "center", flexWrap: "wrap" }}>
            <div>
              <span style={{ fontWeight: 600 }}>Âge :</span>&nbsp;
              <span style={{ display: "inline-block", borderBottom: "1px dotted #555", minWidth: "50px", paddingBottom: "1px" }}>
                {rx.patientAge != null ? `${rx.patientAge} ans` : "\u00a0".repeat(8)}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={{ fontWeight: 600 }}>Sexe :</span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                <span style={{
                  display: "inline-block", width: "13px", height: "13px",
                  border: "1.5px solid #1a2a6c", borderRadius: "2px",
                  background: rx.patientGender === "male" ? "#1a2a6c" : "transparent",
                  verticalAlign: "middle",
                }} />
                <span style={{ marginRight: "10px" }}>M</span>
                <span style={{
                  display: "inline-block", width: "13px", height: "13px",
                  border: "1.5px solid #1a2a6c", borderRadius: "2px",
                  background: rx.patientGender === "female" ? "#1a2a6c" : "transparent",
                  verticalAlign: "middle",
                }} />
                <span>F</span>
              </span>
            </div>
          </div>
        </div>

        {/* ── DIAGNOSTIC ─────────────────────────── */}
        <div style={{ marginBottom: "18px" }}>
          <div style={{ fontWeight: 700, marginBottom: "6px" }}>Diagnostic / Observations :</div>
          {rx.diagnosis ? (
            <div style={{ paddingLeft: "8px", fontSize: "13px", color: "#222", borderLeft: "2px solid #2B7FE8" }}>
              {rx.diagnosis}
            </div>
          ) : (
            <>
              <span style={dotLine} />
              <span style={dotLine} />
              <span style={dotLine} />
            </>
          )}
        </div>

        {/* ── Rx MEDICATIONS ─────────────────────── */}
        <div style={{ marginBottom: "18px" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
            <div style={{
              fontSize: "48px", fontWeight: 900, lineHeight: 1, color: "#1a2a6c",
              fontFamily: "'Times New Roman', serif", marginTop: "-4px", flexShrink: 0,
            }}>
              R<sub style={{ fontSize: "28px" }}>x</sub>
            </div>
            <div style={{ flex: 1, paddingTop: "8px" }}>
              {rx.medications.length === 0 ? (
                <>
                  <span style={dotLine} />
                  <span style={dotLine} />
                  <span style={dotLine} />
                </>
              ) : (
                rx.medications.map((med, i) => (
                  <div key={i} style={{ marginBottom: "14px" }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
                      <span style={{ fontWeight: 700, minWidth: "20px" }}>{i + 1}.</span>
                      <span style={{
                        fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em",
                        borderBottom: "1.5px solid #1a2a6c", flex: 1, paddingBottom: "2px",
                        fontSize: "13.5px",
                      }}>
                        {med.name}
                      </span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", paddingLeft: "26px", marginTop: "3px" }}>
                      <span style={{ fontStyle: "italic", color: "#333", fontSize: "12px" }}>{med.dosage}</span>
                      <span style={{ fontStyle: "italic", color: "#555", fontSize: "12px" }}>
                        {med.duration && med.quantity
                          ? `Pendant ${med.duration} — ${med.quantity}`
                          : med.duration
                          ? `Pendant ${med.duration}`
                          : med.quantity ?? ""}
                      </span>
                    </div>
                    {i < rx.medications.length - 1 && (
                      <div style={{ borderBottom: "1px dotted #bbb", marginTop: "8px" }} />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>{/* end print-layout-body */}

      {/* separator */}
      <div style={{ borderBottom: "1px dotted #aaa", margin: "10px 0 18px" }} />

      {/* ── FOOTER ─────────────────────────────── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ fontSize: "13px" }}>
          <span style={{ fontWeight: 600 }}>Fait à :</span>&nbsp;
          <span style={{ fontStyle: "italic", borderBottom: "1px solid #555", paddingBottom: "1px", minWidth: "80px", display: "inline-block" }}>
            {doctor.city || "\u00a0".repeat(12)}
          </span>
          &nbsp;&nbsp;
          <span style={{ fontWeight: 600 }}>Le :</span>&nbsp;
          <span style={{ fontStyle: "italic", fontWeight: 700, borderBottom: "1px solid #1a2a6c", paddingBottom: "1px" }}>
            {parseDateDMY(rx.prescriptionDate)}
          </span>
        </div>

        <div style={{ textAlign: "center" }}>
          <div style={{ fontWeight: 700, fontSize: "12.5px", marginBottom: "8px" }}>
            Signature &amp; Cachet du Médecin
          </div>
          <div style={{
            border: "1.5px dashed #bbb", borderRadius: "4px",
            width: "160px", height: "80px",
          }} />
        </div>
      </div>

      {/* ── NB ─────────────────────────────────── */}
      <div style={{ marginTop: "18px", textAlign: "center", fontSize: "11px", color: "#666", fontStyle: "italic", borderTop: "1px solid #eee", paddingTop: "10px" }}>
        NB : L'ordonnance n'est valable que pour une durée de trois (03) mois
      </div>

      {/* ── NOTES ──────────────────────────────── */}
      {rx.notes && (
        <div style={{ marginTop: "12px", fontSize: "11.5px", color: "#444", fontStyle: "italic", borderTop: "1px solid #eee", paddingTop: "8px" }}>
          <span style={{ fontWeight: 700, fontStyle: "normal" }}>Remarques :</span> {rx.notes}
        </div>
      )}
    </div>
  );
}

// ── Template Picker Dropdown ──────────────────────────────────────────────────
function TemplatePicker({
  templates,
  onLoad,
  onClose,
}: {
  templates: PrescriptionTemplate[];
  onLoad: (t: PrescriptionTemplate) => void;
  onClose: () => void;
}) {
  return (
    <div className="absolute top-full left-0 mt-1 z-50 w-72 bg-white rounded-xl border border-gray-200 shadow-xl overflow-hidden">
      <div className="px-3 py-2 border-b border-gray-100 flex items-center justify-between">
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Vos modèles</span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X className="w-3.5 h-3.5" /></button>
      </div>
      {templates.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6 px-3">Aucun modèle enregistré</p>
      ) : (
        <ul className="max-h-64 overflow-y-auto divide-y divide-gray-50">
          {templates.map(t => (
            <li key={t.id}>
              <button onClick={() => { onLoad(t); onClose(); }}
                className="w-full text-left px-4 py-3 hover:bg-teal-50 transition-colors group">
                <p className="font-semibold text-gray-800 text-sm group-hover:text-teal-700">{t.name}</p>
                <p className="text-xs text-gray-400 mt-0.5 truncate">
                  {t.medications.length} médicament{t.medications.length !== 1 ? "s" : ""}
                  {t.diagnosis ? ` · ${t.diagnosis.slice(0, 30)}${t.diagnosis.length > 30 ? "…" : ""}` : ""}
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ── Save As Template Form ─────────────────────────────────────────────────────
function SaveTemplateForm({ onSave, onClose, saving }: { onSave: (name: string) => void; onClose: () => void; saving: boolean }) {
  const [name, setName] = useState("");
  return (
    <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
      <Input autoFocus value={name} onChange={e => setName(e.target.value)}
        placeholder="Nom du modèle (ex: Hypertension)"
        className="h-8 text-sm border-amber-300 focus-visible:ring-amber-400 bg-white flex-1"
        onKeyDown={e => { if (e.key === "Enter" && name.trim()) onSave(name.trim()); if (e.key === "Escape") onClose(); }} />
      <button type="button" disabled={!name.trim() || saving} onClick={() => name.trim() && onSave(name.trim())}
        className="flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-100 hover:bg-amber-200 px-2.5 py-1.5 rounded-md transition-colors disabled:opacity-40">
        <Check className="w-3.5 h-3.5" /> {saving ? "…" : "Sauver"}
      </button>
      <button type="button" onClick={onClose} className="text-amber-400 hover:text-amber-600"><X className="w-4 h-4" /></button>
    </div>
  );
}

// ── Prescription Form ─────────────────────────────────────────────────────────
function PrescriptionForm({
  doctor, templates, initial, onSave, onCancel, saving, onSaveTemplate, savingTemplate,
  logoUrl, onLogoChange,
}: {
  doctor: DoctorProfile;
  templates: PrescriptionTemplate[];
  initial?: Prescription;
  onSave: (data: Omit<Prescription, "id" | "doctorId" | "createdAt">) => void;
  onCancel: () => void;
  saving: boolean;
  onSaveTemplate: (name: string, meds: Medication[], diagnosis: string, notes: string) => void;
  savingTemplate: boolean;
  logoUrl: string | null;
  onLogoChange: (url: string | null) => void;
}) {
  const ordreKey = `rx-ordre-${doctor.id}`;
  const nextOrdre = () => {
    const stored = parseInt(localStorage.getItem(ordreKey) ?? "0", 10);
    return String(stored + 1);
  };

  const [patientName, setPatientName] = useState(initial?.patientName ?? "");
  const [patientAge, setPatientAge] = useState(initial?.patientAge?.toString() ?? "");
  const [patientGender, setPatientGender] = useState(initial?.patientGender ?? "");
  const [patientWeight, setPatientWeight] = useState(initial?.patientWeight ?? "");
  const [diagnosis, setDiagnosis] = useState(initial?.diagnosis ?? "");
  const [medications, setMedications] = useState<Medication[]>(
    initial?.medications?.length ? initial.medications : [{ ...EMPTY_MED }]
  );
  const [prescriptionDate, setPrescriptionDate] = useState(initial?.prescriptionDate ?? today());
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [ordreNumber, setOrdreNumber] = useState<string>(() => nextOrdre());
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);
  const [showSaveTemplate, setShowSaveTemplate] = useState(false);
  const [templateLoaded, setTemplateLoaded] = useState<string | null>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);
  const [pageFormat, setPageFormat] = useState<"A4" | "A5">("A4");
  const [previewColW, setPreviewColW] = useState(472);

  useEffect(() => {
    const el = rightPanelRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      const w = entries[0].contentRect.width;
      if (w > 0) setPreviewColW(Math.max(Math.min(w - 48, 472), 200));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  function handlePrint() {
    const num = parseInt(ordreNumber, 10);
    if (!isNaN(num)) {
      localStorage.setItem(ordreKey, String(num));
      setOrdreNumber(String(num + 1));
    }
    window.print();
  }

  function updateMed(i: number, field: keyof Medication, val: string) {
    setMedications(prev => prev.map((m, idx) => idx === i ? { ...m, [field]: val } : m));
  }
  function addMed() { setMedications(prev => [...prev, { ...EMPTY_MED }]); }
  function removeMed(i: number) { setMedications(prev => prev.filter((_, idx) => idx !== i)); }

  function loadTemplate(t: PrescriptionTemplate) {
    setMedications(t.medications.length ? t.medications.map(m => ({ ...m })) : [{ ...EMPTY_MED }]);
    if (t.diagnosis) setDiagnosis(t.diagnosis);
    if (t.notes) setNotes(t.notes);
    setTemplateLoaded(t.name);
    setTimeout(() => setTemplateLoaded(null), 2500);
  }

  const rxPreview: Prescription = {
    id: 0, doctorId: doctor.id,
    patientName, patientAge: patientAge ? parseInt(patientAge) : null,
    patientGender: patientGender || null, patientWeight: patientWeight || null,
    diagnosis: diagnosis || null,
    medications: medications.filter(m => m.name.trim()),
    prescriptionDate, notes: notes || null, createdAt: new Date().toISOString(),
  };

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSave({
      patientName, patientAge: patientAge ? parseInt(patientAge) : null,
      patientGender: patientGender || null, patientWeight: patientWeight || null,
      diagnosis: diagnosis || null,
      medications: medications.filter(m => m.name.trim()),
      prescriptionDate, notes: notes || null,
    });
  }

  /* ── Dimensions ──────────────────────────────────────────────────────
     A4: 210 × 297 mm  →  794 × 1123 px at 96 dpi
     A5: 148 × 210 mm  →  A4 × (148/210)  ≈  559 × 791 px
     Strategy: PrintLayout is ALWAYS designed at A4 size.
       • For A5 print: CSS transform scale(148/210) shrinks everything proportionally.
       • For A5 preview: use the same BASE_SCALE as A4 → A5 paper appears physically
         smaller on screen (correct relative size vs A4).
  ─────────────────────────────────────────────────────────────────── */
  const A4_W     = 794;
  const A4_H     = 1123;
  const A5_RATIO = 148 / 210;           // ≈ 0.7048

  const BASE_SCALE   = previewColW / A4_W;

  const paperPreviewW = pageFormat === "A4"
    ? previewColW
    : Math.round(A4_W * A5_RATIO * BASE_SCALE);
  const paperPreviewH = Math.round(
    (pageFormat === "A4" ? A4_H : A4_H * A5_RATIO) * BASE_SCALE
  );
  const contentScale  = BASE_SCALE * (pageFormat === "A5" ? A5_RATIO : 1); // 0.594 | 0.419

  return (
    <>
      <style>{`
        @page { size: ${pageFormat} portrait; margin: 0; }
        @media print {
          /* Lock document to exactly one page — no second page can be generated */
          html {
            margin: 0; padding: 0;
            width: ${pageFormat === "A4" ? "210mm" : "148mm"};
            height: ${pageFormat === "A4" ? "297mm" : "210mm"};
            overflow: hidden;
          }
          body {
            margin: 0; padding: 0;
            width: ${pageFormat === "A4" ? "210mm" : "148mm"};
            height: ${pageFormat === "A4" ? "297mm" : "210mm"};
            overflow: hidden;
            visibility: hidden;
          }
          .print-root {
            /* position: absolute (NOT fixed) — fixed repeats on every page */
            visibility: visible;
            position: absolute;
            top: 0; left: 0;
            width: ${pageFormat === "A4" ? "210mm" : "148mm"};
            height: ${pageFormat === "A4" ? "297mm" : "210mm"};
            background: #fff;
            overflow: hidden;
          }
          .print-root * { visibility: visible; }
          .print-layout {
            /* Always A4 design. For A5: zoom shrinks layout footprint so
               the browser sees exactly A5 height — no second page. */
            width: 210mm;
            height: 297mm;
            padding: 18mm 20mm 20mm;
            box-sizing: border-box;
            font-size: 13px;
            display: flex; flex-direction: column;
            overflow: hidden;
            ${pageFormat === "A5" ? `zoom: ${(148 / 210).toFixed(6)};` : ""}
          }
          .print-layout-body { flex: 1; overflow: hidden; }
        }
        @media screen { .print-root { display: none; } }

        .rx-split-layout {
          position: fixed;
          inset: 0;
          z-index: 50;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          background: #f1f5f9;
        }
        .rx-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 20px;
          background: #fff;
          border-bottom: 1px solid #e5e7eb;
          flex-shrink: 0;
          gap: 12px;
          flex-wrap: wrap;
        }
        .rx-body {
          display: flex;
          flex: 1;
          overflow: hidden;
        }
        .rx-left {
          flex: 1;
          overflow-y: auto;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          min-width: 0;
        }
        .rx-right {
          width: 520px;
          flex-shrink: 0;
          overflow-y: auto;
          background: #1e293b;
          border-left: 1px solid #334155;
          padding: 20px 24px 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }
        .rx-card {
          background: #fff;
          border-radius: 14px;
          border: 1px solid #e9ecef;
          padding: 18px 20px;
        }
        .rx-label {
          display: block;
          font-size: 10px;
          font-weight: 700;
          color: #94a3b8;
          text-transform: uppercase;
          letter-spacing: 0.07em;
          margin-bottom: 10px;
        }
        .rx-field-label {
          display: block;
          font-size: 12px;
          color: #6b7280;
          margin-bottom: 4px;
        }
        .rx-action-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          font-weight: 600;
          border: none;
          border-radius: 8px;
          padding: 6px 12px;
          cursor: pointer;
          transition: opacity 0.15s;
          white-space: nowrap;
        }
        .rx-action-btn:hover { opacity: 0.85; }
        .rx-textarea {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 9px 12px;
          font-size: 13px;
          resize: none;
          outline: none;
          font-family: inherit;
          box-sizing: border-box;
          color: #111;
          transition: border-color 0.15s;
        }
        .rx-textarea:focus { border-color: #14b8a6; box-shadow: 0 0 0 2px rgba(20,184,166,0.15); }
        .rx-select {
          width: 100%;
          height: 38px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 0 10px;
          font-size: 13px;
          background: #fff;
          color: #111;
          outline: none;
          cursor: pointer;
        }
        .rx-select:focus { border-color: #14b8a6; box-shadow: 0 0 0 2px rgba(20,184,166,0.15); }
        .rx-med-row { display: flex; gap: 6px; align-items: center; }
        .rx-remove-btn {
          flex-shrink: 0;
          background: none;
          border: none;
          cursor: pointer;
          color: #d1d5db;
          padding: 4px;
          display: flex;
          align-items: center;
          border-radius: 6px;
          transition: color 0.15s;
        }
        .rx-remove-btn:hover { color: #ef4444; }

        @media (max-width: 900px) {
          .rx-split-layout { overflow-y: auto; overflow-x: hidden; }
          .rx-body { flex-direction: column; overflow-y: visible; overflow-x: hidden; flex-shrink: 0; }
          .rx-left { overflow-y: visible; flex-shrink: 0; padding: 12px; }
          .rx-right { width: 100%; flex-shrink: 0; border-left: none; border-top: 1px solid #334155; overflow-y: visible; padding: 16px; box-sizing: border-box; }
        }
        @media (max-width: 480px) {
          .rx-topbar { padding: 8px 12px; flex-wrap: nowrap; overflow-x: auto; }
          .rx-topbar-actions { flex-shrink: 0; flex-wrap: nowrap !important; }
          .rx-btn-label { display: none; }
          .rx-action-btn { padding: 7px; }
        }
      `}</style>

      <div className="print-root" style={{ position: "fixed", inset: 0, background: "#fff", zIndex: 9999 }}>
        <PrintLayout rx={rxPreview} doctor={doctor} logoUrl={logoUrl} ordreNumber={ordreNumber} />
      </div>

      <div className="rx-split-layout">

        {/* ── TOP BAR ─────────────────────────────────────────────────────── */}
        <div className="rx-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <button onClick={onCancel} style={{ padding: "6px", borderRadius: "8px", border: "none", background: "transparent", cursor: "pointer", display: "flex" }}>
              <ChevronLeft style={{ width: 20, height: 20, color: "#6b7280" }} />
            </button>
            <div>
              <div style={{ fontWeight: 700, fontSize: "15px", color: "#111" }}>
                {initial && initial.id !== 0 ? "Modifier l'ordonnance" : "Nouvelle ordonnance"}
              </div>
              <div style={{ fontSize: "12px", color: "#94a3b8" }}>Dr. {doctor.name} · {doctor.specialty}</div>
            </div>
          </div>

          <div className="rx-topbar-actions" style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            {/* Logo */}
            {logoUrl ? (
              <div style={{ display: "flex", alignItems: "center", gap: "6px", border: "1px solid #e5e7eb", borderRadius: "8px", padding: "4px 8px" }}>
                <img src={logoUrl} alt="" style={{ height: "22px", maxWidth: "60px", objectFit: "contain" }} />
                <button type="button" onClick={() => onLogoChange(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 0, display: "flex" }}>
                  <ImageOff style={{ width: 14, height: 14 }} />
                </button>
              </div>
            ) : (
              <label style={{ display: "flex", alignItems: "center", gap: "5px", cursor: "pointer", fontSize: "12px", fontWeight: 500, color: "#6b7280", border: "1px solid #e5e7eb", borderRadius: "8px", padding: "6px 10px" }}>
                <ImagePlus style={{ width: 14, height: 14 }} /> <span className="rx-btn-label">Logo</span>
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={e => {
                  const file = e.target.files?.[0]; if (!file) return;
                  const reader = new FileReader();
                  reader.onload = ev => onLogoChange(ev.target?.result as string);
                  reader.readAsDataURL(file);
                }} />
              </label>
            )}

            {/* Template picker */}
            <div style={{ position: "relative" }}>
              <button type="button" className="rx-action-btn"
                style={{ color: "#4f46e5", background: "#eef2ff" }}
                onClick={() => { setShowTemplatePicker(v => !v); setShowSaveTemplate(false); }}>
                <LayoutTemplate style={{ width: 14, height: 14 }} /> <span className="rx-btn-label">Modèle</span> <ChevronDown style={{ width: 12, height: 12 }} />
              </button>
              {showTemplatePicker && (
                <TemplatePicker templates={templates} onLoad={loadTemplate} onClose={() => setShowTemplatePicker(false)} />
              )}
            </div>

            <button type="button" className="rx-action-btn"
              style={{ color: "#92400e", background: "#fef3c7" }}
              onClick={() => { setShowSaveTemplate(v => !v); setShowTemplatePicker(false); }}>
              <Save style={{ width: 14, height: 14 }} /> <span className="rx-btn-label">Enr. modèle</span>
            </button>

            <button type="button" className="rx-action-btn" style={{ color: "#fff", background: "#0d9488" }} onClick={handlePrint}>
              <Printer style={{ width: 14, height: 14 }} /> <span className="rx-btn-label">Imprimer</span>
            </button>
          </div>
        </div>

        {/* Template-loaded toast */}
        {templateLoaded && (
          <div style={{ padding: "8px 20px", background: "#f0fdf4", borderBottom: "1px solid #bbf7d0", display: "flex", alignItems: "center", gap: "8px", fontSize: "13px", color: "#15803d", flexShrink: 0 }}>
            <Check style={{ width: 15, height: 15 }} /> Modèle «{templateLoaded}» chargé — modifiez au besoin
          </div>
        )}

        {/* Save-template inline panel */}
        {showSaveTemplate && (
          <div style={{ padding: "8px 20px", background: "#fffbeb", borderBottom: "1px solid #fde68a", flexShrink: 0 }}>
            <SaveTemplateForm saving={savingTemplate} onClose={() => setShowSaveTemplate(false)}
              onSave={name => { onSaveTemplate(name, medications.filter(m => m.name.trim()), diagnosis, notes); setShowSaveTemplate(false); }} />
          </div>
        )}

        {/* ── SPLIT BODY ──────────────────────────────────────────────────── */}
        <div className="rx-body">

          {/* LEFT — Editing panel */}
          <form onSubmit={handleSubmit} className="rx-left">

            {/* Date + N° Ordre */}
            <div className="rx-card" style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "flex-end" }}>
              <div>
                <label className="rx-label">Date de l'ordonnance</label>
                <Input type="date" value={prescriptionDate} onChange={e => setPrescriptionDate(e.target.value)}
                  className="border-gray-200 focus-visible:ring-teal-400" style={{ height: 38, width: 180 }} />
              </div>
              <div>
                <label className="rx-label">N° d'Ordre</label>
                <Input type="number" min={1} value={ordreNumber} onChange={e => setOrdreNumber(e.target.value)}
                  className="border-gray-200 focus-visible:ring-teal-400 font-mono" style={{ height: 38, width: 100 }} />
              </div>
            </div>

            {/* Patient */}
            <div className="rx-card">
              <label className="rx-label">Patient(e)</label>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-end", flexWrap: "wrap" }}>
                <div style={{ flex: "1 1 180px", minWidth: 0 }}>
                  <span className="rx-field-label">Nom &amp; Prénom *</span>
                  <Input value={patientName} onChange={e => setPatientName(e.target.value)} required
                    placeholder="Nom complet" className="border-gray-200 focus-visible:ring-teal-400" style={{ height: 38, width: "100%" }} />
                </div>
                <div style={{ width: 85, flexShrink: 0 }}>
                  <span className="rx-field-label">Âge</span>
                  <Input type="number" value={patientAge} onChange={e => setPatientAge(e.target.value)}
                    placeholder="Âge" min={0} max={150} className="border-gray-200 focus-visible:ring-teal-400" style={{ height: 38, width: "100%" }} />
                </div>
                <div style={{ width: 130, flexShrink: 0 }}>
                  <span className="rx-field-label">Sexe</span>
                  <select value={patientGender} onChange={e => setPatientGender(e.target.value)}
                    className="rx-select" style={{ width: "100%" }}>
                    <option value="">—</option>
                    <option value="male">M (Masculin)</option>
                    <option value="female">F (Féminin)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Diagnosis */}
            <div className="rx-card">
              <label className="rx-label">Diagnostic / Observations</label>
              <textarea value={diagnosis} onChange={e => setDiagnosis(e.target.value)} rows={3}
                placeholder="Ex : Hypertension artérielle, grippe saisonnière..."
                className="rx-textarea" />
            </div>

            {/* Medications */}
            <div className="rx-card">
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <label className="rx-label" style={{ marginBottom: 0 }}>
                  <span style={{ fontFamily: "'Times New Roman', serif", fontSize: 16, fontWeight: 900, marginRight: 4 }}>R<sub style={{ fontSize: 10 }}>x</sub></span>
                  Médicaments
                </label>
                <button type="button" className="rx-action-btn" style={{ color: "#0d9488", background: "#f0fdfa", border: "1px solid #99f6e4" }} onClick={addMed}>
                  <Plus style={{ width: 14, height: 14 }} /> Ajouter
                </button>
              </div>

              {medications.length > 0 && (
                <div style={{ display: "flex", gap: "6px", marginBottom: "6px", paddingLeft: 2 }}>
                  <span style={{ flex: "0 0 34%", fontSize: 11, color: "#94a3b8" }}>Médicament</span>
                  <span style={{ flex: "0 0 28%", fontSize: 11, color: "#94a3b8" }}>Posologie</span>
                  <span style={{ flex: "0 0 18%", fontSize: 11, color: "#94a3b8" }}>Durée</span>
                  <span style={{ flex: "0 0 12%", fontSize: 11, color: "#94a3b8" }}>Qté</span>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {medications.map((med, i) => (
                  <div key={i} className="rx-med-row">
                    <MedicationAutocomplete
                      value={med.name}
                      onChange={v => updateMed(i, "name", v)}
                      style={{ flex: "0 0 34%" }}
                    />
                    <Input value={med.dosage} onChange={e => updateMed(i, "dosage", e.target.value)}
                      placeholder="1 cp matin"
                      className="border-gray-200 focus-visible:ring-teal-400" style={{ flex: "0 0 28%", height: 36, fontSize: 13 }} />
                    <Input value={med.duration} onChange={e => updateMed(i, "duration", e.target.value)}
                      placeholder="30 jours"
                      className="border-gray-200 focus-visible:ring-teal-400" style={{ flex: "0 0 18%", height: 36, fontSize: 13 }} />
                    <Input value={med.quantity ?? ""} onChange={e => updateMed(i, "quantity", e.target.value)}
                      placeholder="2 boîtes"
                      className="border-gray-200 focus-visible:ring-teal-400" style={{ flex: "0 0 12%", height: 36, fontSize: 13 }} />
                    <button type="button" className="rx-remove-btn" onClick={() => removeMed(i)}>
                      <X style={{ width: 15, height: 15 }} />
                    </button>
                  </div>
                ))}
              </div>

              {medications.length === 0 && (
                <div style={{ textAlign: "center", padding: "20px 0", color: "#cbd5e1", fontSize: 13 }}>
                  Aucun médicament — cliquez «Ajouter»
                </div>
              )}
            </div>

            {/* Notes */}
            <div className="rx-card">
              <label className="rx-label">Remarques / Conseils</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
                placeholder="Conseils hygiéno-diététiques, suivi, précautions..."
                className="rx-textarea" />
            </div>

            {/* Actions */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingBottom: 24 }}>
              <Button type="button" variant="outline" onClick={onCancel}>Annuler</Button>
              <Button type="submit" disabled={saving} className="bg-teal-600 hover:bg-teal-700 text-white px-6">
                {saving ? "Enregistrement..." : (initial && initial.id !== 0) ? "Mettre à jour" : "Enregistrer"}
              </Button>
            </div>
          </form>

          {/* RIGHT — Live ordonnance preview */}
          <div className="rx-right" ref={rightPanelRef}>

            {/* Header: title + format toggle */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", marginBottom: 4 }}>
              <FileText style={{ width: 12, height: 12, color: "#475569", flexShrink: 0 }} />
              <span style={{ fontSize: 10, fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                Aperçu en temps réel
              </span>
              {/* A4 / A5 toggle */}
              <div style={{ marginLeft: "auto", display: "flex", gap: 2, background: "#0f172a", borderRadius: 6, padding: 2 }}>
                {(["A4", "A5"] as const).map(fmt => (
                  <button key={fmt} type="button" onClick={() => setPageFormat(fmt)}
                    style={{
                      fontSize: 11, fontWeight: 700, padding: "3px 11px", borderRadius: 4, border: "none", cursor: "pointer",
                      background: pageFormat === fmt ? "#fff" : "transparent",
                      color: pageFormat === fmt ? "#162B6E" : "#64748b",
                      transition: "all 0.15s",
                    }}>
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            {/* Print button */}
            <div style={{ marginBottom: 10 }}>
              <button type="button" className="rx-action-btn"
                style={{ color: "#fff", background: "#0d9488", fontSize: 11, padding: "5px 16px" }}
                onClick={handlePrint}>
                <Printer style={{ width: 13, height: 13 }} /> Imprimer
              </button>
            </div>

            {/* Paper sheet — A5 appears smaller than A4 (correct relative size) */}
            <div style={{
              position: "relative",
              width: paperPreviewW,
              height: paperPreviewH,
              flexShrink: 0,
              borderRadius: 4,
              overflow: "hidden",
              boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
            }}>
              <div ref={printRef} style={{
                position: "absolute", top: 0, left: 0,
                width: A4_W, height: A4_H,
                transform: `scale(${contentScale})`,
                transformOrigin: "top left",
                background: "#fff",
                padding: "68px 76px 76px",
                boxSizing: "border-box",
                overflow: "hidden",
              }}>
                <PrintLayout rx={rxPreview} doctor={doctor} logoUrl={logoUrl} ordreNumber={ordreNumber} />
              </div>
            </div>

            <div style={{ fontSize: 10, color: "#475569", textAlign: "center", marginTop: 8 }}>
              {pageFormat === "A4" ? "Format A4 · 210 × 297 mm" : "Format A5 · 148 × 210 mm"}
            </div>
          </div>

        </div>
      </div>
    </>
  );
}

// ── Patient Card (patients list) ──────────────────────────────────────────────
function PatientCard({ patient, onClick, onNew }: { patient: PatientSummary; onClick: () => void; onNew: (e: React.MouseEvent) => void }) {
  const initials = patient.patientName.split(" ").slice(0, 2).map(w => w[0]?.toUpperCase() ?? "").join("");
  const genderColor = patient.lastGender === "male" ? "bg-blue-100 text-blue-600" : patient.lastGender === "female" ? "bg-pink-100 text-pink-600" : "bg-gray-100 text-gray-500";
  return (
    <button onClick={onClick} className="w-full text-left bg-white rounded-2xl border border-gray-100 hover:border-teal-200 hover:shadow-md transition-all p-5 flex items-center gap-4 group">
      <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 font-bold text-sm ${genderColor}`}>
        {initials || "?"}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 truncate group-hover:text-teal-700 transition-colors">{patient.patientName}</p>
        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
          {patient.lastAge != null && (
            <span className="text-xs text-gray-400">{patient.lastAge} ans</span>
          )}
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Dernière visite {parseDateDMY(patient.lastDate)}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <span className="text-xs font-semibold bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full">
          {patient.count} ordonnance{patient.count > 1 ? "s" : ""}
        </span>
        <button
          onClick={onNew}
          className="flex items-center gap-1 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 px-3 py-1.5 rounded-lg transition-colors"
          title="Nouvelle ordonnance"
        >
          <Plus className="w-3.5 h-3.5" /> Ordonnance
        </button>
        <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-teal-400 transition-colors" />
      </div>
    </button>
  );
}

// ── Patient History Timeline ───────────────────────────────────────────────────
function PatientHistory({
  patientName,
  doctor,
  onBack,
  onNew,
  onEdit,
  onDelete,
}: {
  patientName: string;
  doctor: DoctorProfile;
  onBack: () => void;
  onNew: () => void;
  onEdit: (rx: Prescription) => void;
  onDelete: (id: number) => void;
}) {
  const { data: history = [], isLoading } = useQuery<Prescription[]>({
    queryKey: ["patient-history", patientName],
    queryFn: () => apiFetch<Prescription[]>(`/prescriptions/patient/${encodeURIComponent(patientName)}`),
  });

  const [printRx, setPrintRx] = useState<Prescription | null>(null);

  const allMeds = Array.from(
    new Set(history.flatMap(rx => rx.medications.map(m => m.name)))
  );
  const allDiagnoses = Array.from(
    new Set(history.map(rx => rx.diagnosis).filter(Boolean) as string[])
  );

  return (
    <>
      {/* Print layer */}
      {printRx && (
        <>
          <style>{`
            @page { size: A4 portrait; margin: 0; }
            @media print {
              body { visibility: hidden; margin: 0; padding: 0; }
              .print-root {
                visibility: visible;
                position: fixed; inset: 0;
                width: 210mm; height: 297mm;
                background: #fff;
              }
              .print-root * { visibility: visible; }
              .print-layout {
                width: 210mm;
                min-height: 297mm;
                padding: 18mm 20mm 20mm;
                box-sizing: border-box;
                font-size: 13px;
              }
            }
            @media screen { .print-root { display: none; } }
          `}</style>
          <div className="print-root" style={{ position: "fixed", inset: 0, background: "#fff", zIndex: 9999 }}>
            <PrintLayout rx={printRx} doctor={doctor} />
          </div>
        </>
      )}

      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
            <ChevronLeft className="w-5 h-5 text-gray-500" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-gray-900 truncate">{patientName}</h2>
            <p className="text-sm text-gray-500">{history.length} ordonnance{history.length !== 1 ? "s" : ""} · Historique complet</p>
          </div>
          <button
            onClick={onNew}
            className="flex items-center gap-1.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-700 px-4 py-2 rounded-xl transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" /> Nouvelle ordonnance
          </button>
        </div>

        {/* Summary chips */}
        {!isLoading && history.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-6 space-y-3">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Résumé du dossier</p>
            {allDiagnoses.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 mb-1.5">Diagnostics</p>
                <div className="flex flex-wrap gap-1.5">
                  {allDiagnoses.map((d, i) => (
                    <span key={i} className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-medium">{d}</span>
                  ))}
                </div>
              </div>
            )}
            {allMeds.length > 0 && (
              <div>
                <p className="text-xs text-gray-500 mb-1.5">Médicaments prescrits</p>
                <div className="flex flex-wrap gap-1.5">
                  {allMeds.map((m, i) => (
                    <span key={i} className="text-xs bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full font-medium">{m}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Timeline */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
                <div className="h-4 bg-gray-100 rounded w-1/4 mb-3" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : history.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 text-center py-16">
            <p className="text-gray-400">Aucune ordonnance trouvée pour ce patient.</p>
          </div>
        ) : (
          <div className="relative">
            {/* Vertical timeline line */}
            <div className="absolute left-[22px] top-6 bottom-6 w-0.5 bg-gray-200" />
            <div className="space-y-4">
              {history.map((rx, idx) => (
                <div key={rx.id} className="relative flex gap-4">
                  {/* Timeline dot */}
                  <div className={`w-11 h-11 rounded-full border-2 flex items-center justify-center shrink-0 z-10 font-bold text-xs ${idx === 0 ? "border-teal-400 bg-teal-50 text-teal-600" : "border-gray-200 bg-white text-gray-400"}`}>
                    {history.length - idx}
                  </div>

                  {/* Card */}
                  <div className="flex-1 bg-white rounded-2xl border border-gray-100 hover:border-teal-200 hover:shadow-sm transition-all overflow-hidden">
                    {/* Card header */}
                    <div className="flex items-center justify-between px-5 py-3 border-b border-gray-50">
                      <div className="flex items-center gap-2">
                        {idx === 0 && (
                          <span className="text-xs font-semibold bg-teal-500 text-white px-2 py-0.5 rounded-full">Dernière</span>
                        )}
                        <span className="text-sm font-semibold text-gray-800">{parseDateDMY(rx.prescriptionDate)}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button onClick={() => { setPrintRx(rx); setTimeout(() => { window.print(); setPrintRx(null); }, 200); }}
                          className="p-1.5 rounded-lg hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors" title="Imprimer">
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => onEdit(rx)}
                          className="p-1.5 rounded-lg hover:bg-teal-50 text-gray-400 hover:text-teal-600 transition-colors" title="Modifier">
                          <PenLine className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => { if (confirm("Supprimer cette ordonnance ?")) onDelete(rx.id); }}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors" title="Supprimer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="px-5 py-4 space-y-3">
                      {/* Patient meta */}
                      {(rx.patientAge || rx.patientGender || rx.patientWeight) && (
                        <div className="flex gap-3 flex-wrap">
                          {rx.patientAge != null && <span className="text-xs text-gray-500">{rx.patientAge} ans</span>}
                          {rx.patientGender && <span className="text-xs text-gray-500">{rx.patientGender === "male" ? "M" : "F"}</span>}
                          {rx.patientWeight && <span className="text-xs text-gray-500">{rx.patientWeight} kg</span>}
                        </div>
                      )}

                      {/* Diagnosis */}
                      {rx.diagnosis && (
                        <div className="flex items-start gap-2">
                          <span className="text-xs font-semibold text-gray-400 pt-0.5 whitespace-nowrap">Diagnostic</span>
                          <span className="text-sm text-gray-700">{rx.diagnosis}</span>
                        </div>
                      )}

                      {/* Medications */}
                      {rx.medications.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-gray-400 mb-2">℞ Médicaments</p>
                          <div className="space-y-1.5">
                            {rx.medications.map((med, i) => (
                              <div key={i} className="flex items-baseline gap-2 text-sm">
                                <span className="w-4 h-4 rounded-full bg-navy-50 text-center text-xs text-gray-400 shrink-0">{i + 1}.</span>
                                <span className="font-semibold text-gray-800">{med.name}</span>
                                {med.dosage && <span className="text-gray-500 text-xs">{med.dosage}</span>}
                                {(med.duration || med.quantity) && (
                                  <span className="text-gray-400 text-xs ml-auto whitespace-nowrap">
                                    {med.duration && med.quantity ? `${med.duration} — ${med.quantity}` : med.duration || med.quantity}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Notes */}
                      {rx.notes && (
                        <p className="text-xs text-gray-500 italic border-t border-gray-50 pt-2">{rx.notes}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

// ── Prescription Card ─────────────────────────────────────────────────────────
function PrescriptionCard({ rx, onOpen, onPrint, onDelete }: { rx: Prescription; onOpen: () => void; onPrint: () => void; onDelete: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 hover:border-teal-200 hover:shadow-md transition-all p-5 flex items-center gap-4 group">
      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
        <FilePlus className="w-5 h-5 text-blue-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 truncate">{rx.patientName}</p>
        <p className="text-sm text-gray-500 mt-0.5">
          {parseDateDMY(rx.prescriptionDate)}
          {rx.medications.length > 0 && <> · {rx.medications.length} médicament{rx.medications.length > 1 ? "s" : ""}</>}
          {rx.diagnosis && <> · {rx.diagnosis.slice(0, 40)}{rx.diagnosis.length > 40 ? "…" : ""}</>}
        </p>
      </div>
      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={onPrint} className="p-2 rounded-lg hover:bg-gray-50 text-gray-400 hover:text-gray-600 transition-colors" title="Imprimer"><Printer className="w-4 h-4" /></button>
        <button onClick={onOpen} className="p-2 rounded-lg hover:bg-teal-50 text-gray-400 hover:text-teal-600 transition-colors" title="Modifier"><PenLine className="w-4 h-4" /></button>
        <button onClick={onDelete} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors" title="Supprimer"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

// ── Template Card ─────────────────────────────────────────────────────────────
function TemplateCard({ template, onUse, onDelete }: { template: PrescriptionTemplate; onUse: () => void; onDelete: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-indigo-100 hover:border-indigo-300 hover:shadow-md transition-all p-4 flex items-start gap-3 group">
      <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0 mt-0.5">
        <BookTemplate className="w-4 h-4 text-indigo-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-gray-900 text-sm truncate">{template.name}</p>
        {template.diagnosis && <p className="text-xs text-gray-500 mt-0.5 truncate">{template.diagnosis}</p>}
        <div className="flex flex-wrap gap-1 mt-2">
          {template.medications.slice(0, 4).map((m, i) => (
            <span key={i} className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-medium truncate max-w-[120px]">{m.name}</span>
          ))}
          {template.medications.length > 4 && <span className="text-xs text-gray-400">+{template.medications.length - 4}</span>}
        </div>
      </div>
      <div className="flex flex-col gap-1 shrink-0">
        <button onClick={onUse} className="text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap">
          Utiliser
        </button>
        <button onClick={onDelete} className="text-xs text-gray-300 hover:text-red-400 text-center transition-colors py-1">
          Supprimer
        </button>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function PrescriptionsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const navigate = router.push;
  const qc = useQueryClient();

  const [view, setView] = useState<"list" | "new" | "edit">("list");
  const [editing, setEditing] = useState<Prescription | null>(null);
  const [listTab, setListTab] = useState<"prescriptions" | "patients" | "templates">("prescriptions");
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const [patientSearch, setPatientSearch] = useState("");
  const [listPrintRx, setListPrintRx] = useState<Prescription | null>(null);

  // Auto-open new prescription form when navigated from dashboard with a patient pre-fill
  useEffect(() => {
    const raw = sessionStorage.getItem("rx-prefill");
    if (!raw) return;
    sessionStorage.removeItem("rx-prefill");
    try {
      const prefill = JSON.parse(raw) as { patientName?: string };
      if (prefill.patientName) {
        const blank: Prescription = {
          id: 0, doctorId: 0, patientName: prefill.patientName, patientAge: null,
          patientGender: null, patientWeight: null, diagnosis: null,
          medications: [], notes: null,
          prescriptionDate: new Date().toISOString().slice(0, 10),
          createdAt: new Date().toISOString(),
        };
        setEditing(blank);
        setView("new");
      }
    } catch { /* ignore */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Logo stored in localStorage per user (available synchronously from auth)
  const logoKey = user ? `rx-logo-${user.id}` : null;
  const [logoUrl, setLogoUrl] = useState<string | null>(() => {
    if (!logoKey) return null;
    return localStorage.getItem(logoKey) ?? null;
  });
  function handleLogoChange(url: string | null) {
    if (!logoKey) return;
    if (url) {
      localStorage.setItem(logoKey, url);
    } else {
      localStorage.removeItem(logoKey);
    }
    setLogoUrl(url);
  }

  const { data: doctor, isLoading: doctorLoading } = useQuery<DoctorProfile>({
    queryKey: ["doctor-profile-rx"],
    queryFn: () => apiFetch<DoctorProfile>("/prescriptions/doctor-profile"),
    enabled: user?.role === "doctor",
  });

  const { data: prescriptions = [], isLoading } = useQuery<Prescription[]>({
    queryKey: ["prescriptions"],
    queryFn: () => apiFetch<Prescription[]>("/prescriptions"),
    enabled: user?.role === "doctor",
  });

  const { data: templates = [] } = useQuery<PrescriptionTemplate[]>({
    queryKey: ["prescription-templates"],
    queryFn: () => apiFetch<PrescriptionTemplate[]>("/prescription-templates"),
    enabled: user?.role === "doctor",
  });

  const { data: patients = [] } = useQuery<PatientSummary[]>({
    queryKey: ["prescription-patients"],
    queryFn: () => apiFetch<PatientSummary[]>("/prescriptions/patients"),
    enabled: user?.role === "doctor",
  });

  const createMutation = useMutation({
    mutationFn: (data: Omit<Prescription, "id" | "doctorId" | "createdAt">) =>
      apiFetch<Prescription>("/prescriptions", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["prescriptions"] }); setView("list"); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Omit<Prescription, "id" | "doctorId" | "createdAt"> }) =>
      apiFetch<Prescription>(`/prescriptions/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["prescriptions"] }); setView("list"); setEditing(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/prescriptions/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["prescriptions"] });
      qc.invalidateQueries({ queryKey: ["prescription-patients"] });
      qc.invalidateQueries({ queryKey: ["patient-history"] });
    },
  });

  const createTemplateMutation = useMutation({
    mutationFn: (data: { name: string; diagnosis: string; medications: Medication[]; notes: string }) =>
      apiFetch<PrescriptionTemplate>("/prescription-templates", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["prescription-templates"] }),
  });

  const deleteTemplateMutation = useMutation({
    mutationFn: (id: number) => apiFetch(`/prescription-templates/${id}`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["prescription-templates"] }),
  });

  function useTemplate(t: PrescriptionTemplate) {
    setEditing({
      id: 0, doctorId: 0, patientName: "", patientAge: null, patientGender: null, patientWeight: null,
      diagnosis: t.diagnosis ?? "", medications: t.medications.map(m => ({ ...m })),
      prescriptionDate: today(), notes: t.notes ?? "", createdAt: "",
    });
    setView("new");
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-3">Connectez-vous pour accéder aux ordonnances.</p>
          <Button onClick={() => navigate("/login")}>Se connecter</Button>
        </div>
      </div>
    );
  }

  if (user.role !== "doctor") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Cette page est réservée aux médecins.</p>
      </div>
    );
  }

  if (doctorLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Profil médecin introuvable.</p>
      </div>
    );
  }

  function handleListPrint(rx: Prescription) {
    setListPrintRx(rx);
    setTimeout(() => { window.print(); setListPrintRx(null); }, 200);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Print layer for list view */}
      {listPrintRx && (
        <>
          <style>{`
            @page { size: A4 portrait; margin: 0; }
            @media print {
              body { visibility: hidden; margin: 0; padding: 0; }
              .print-root {
                visibility: visible;
                position: fixed; inset: 0;
                width: 210mm; height: 297mm;
                background: #fff;
              }
              .print-root * { visibility: visible; }
              .print-layout {
                width: 210mm;
                height: 297mm;
                padding: 18mm 20mm 20mm;
                box-sizing: border-box;
                font-size: 13px;
                display: flex;
                flex-direction: column;
              }
              .print-layout-body { flex: 1; }
            }
            @media screen { .print-root { display: none; } }
          `}</style>
          <div className="print-root" style={{ position: "fixed", inset: 0, background: "#fff", zIndex: 9999 }}>
            <PrintLayout rx={listPrintRx} doctor={doctor} logoUrl={logoUrl} />
          </div>
        </>
      )}
      <div className="max-w-3xl mx-auto px-4 lg:px-6 py-10">
        {(view === "new" || view === "edit") ? (
          <PrescriptionForm
            doctor={doctor}
            templates={templates}
            initial={view === "edit" && editing && editing.id !== 0 ? editing : (view === "new" && editing ? editing : undefined)}
            saving={createMutation.isPending || updateMutation.isPending}
            savingTemplate={createTemplateMutation.isPending}
            onCancel={() => { setView("list"); setEditing(null); }}
            onSave={data => {
              if (view === "edit" && editing && editing.id !== 0) {
                updateMutation.mutate({ id: editing.id, data });
              } else {
                createMutation.mutate(data);
              }
            }}
            onSaveTemplate={(name, meds, diagnosis, notes) =>
              createTemplateMutation.mutate({ name, medications: meds, diagnosis, notes })
            }
            logoUrl={logoUrl}
            onLogoChange={handleLogoChange}
          />
        ) : selectedPatient ? (
          <PatientHistory
            patientName={selectedPatient}
            doctor={doctor}
            onBack={() => setSelectedPatient(null)}
            onNew={() => {
              const p = patients.find(x => x.patientName === selectedPatient);
              setEditing({
                id: 0, doctorId: 0,
                patientName: selectedPatient,
                patientAge: p?.lastAge ?? null,
                patientGender: p?.lastGender ?? null,
                patientWeight: null, diagnosis: null,
                medications: [], prescriptionDate: today(), notes: null,
                createdAt: "", updatedAt: "",
              } as unknown as Prescription);
              setView("new");
              setSelectedPatient(null);
            }}
            onEdit={rx => { setEditing(rx); setView("edit"); setSelectedPatient(null); }}
            onDelete={id => { deleteMutation.mutate(id); }}
          />
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-xl font-bold text-gray-900">Ordonnances</h1>
                <p className="text-sm text-gray-500 mt-0.5">Dr. {doctor.name} · {doctor.specialty}</p>
              </div>
              <Button onClick={() => { setEditing(null); setView("new"); }}
                className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white">
                <Plus className="w-4 h-4" /> Nouvelle ordonnance
              </Button>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 mb-5 bg-gray-100 rounded-xl p-1 w-fit">
              <button onClick={() => setListTab("prescriptions")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${listTab === "prescriptions" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
                <FilePlus className="w-4 h-4" /> Ordonnances
                {prescriptions.length > 0 && <span className="ml-1 text-xs bg-teal-100 text-teal-700 px-1.5 py-0.5 rounded-full font-semibold">{prescriptions.length}</span>}
              </button>
              <button onClick={() => setListTab("patients")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${listTab === "patients" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
                <Users className="w-4 h-4" /> Patients
                {patients.length > 0 && <span className="ml-1 text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full font-semibold">{patients.length}</span>}
              </button>
              <button onClick={() => setListTab("templates")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${listTab === "templates" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
                <LayoutTemplate className="w-4 h-4" /> Modèles
                {templates.length > 0 && <span className="ml-1 text-xs bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full font-semibold">{templates.length}</span>}
              </button>
            </div>

            {/* Prescriptions tab */}
            {listTab === "prescriptions" && (
              isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 flex gap-4 animate-pulse">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-100 rounded w-1/3" />
                        <div className="h-3 bg-gray-100 rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : prescriptions.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 text-center py-20">
                  <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <FilePlus className="w-7 h-7 text-blue-400" />
                  </div>
                  <p className="font-semibold text-gray-700">Aucune ordonnance</p>
                  <p className="text-sm text-gray-400 mt-1">Créez votre première ordonnance électronique.</p>
                  <Button onClick={() => { setEditing(null); setView("new"); }} className="mt-5 bg-teal-600 hover:bg-teal-700 text-white">
                    <Plus className="w-4 h-4 mr-1" /> Créer une ordonnance
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {prescriptions.map(rx => (
                    <PrescriptionCard key={rx.id} rx={rx}
                      onOpen={() => { setEditing(rx); setView("edit"); }}
                      onPrint={() => handleListPrint(rx)}
                      onDelete={() => { if (confirm("Supprimer cette ordonnance ?")) deleteMutation.mutate(rx.id); }} />
                  ))}
                </div>
              )
            )}

            {/* Patients tab */}
            {listTab === "patients" && (
              patients.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 text-center py-20">
                  <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Users className="w-7 h-7 text-blue-400" />
                  </div>
                  <p className="font-semibold text-gray-700">Aucun patient</p>
                  <p className="text-sm text-gray-400 mt-1">Les patients apparaissent dès que vous créez une ordonnance.</p>
                  <Button onClick={() => { setEditing(null); setView("new"); }} className="mt-5 bg-teal-600 hover:bg-teal-700 text-white">
                    <Plus className="w-4 h-4 mr-1" /> Créer une ordonnance
                  </Button>
                </div>
              ) : (
                <>
                  {/* Search */}
                  {patients.length > 5 && (
                    <div className="relative mb-4">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        value={patientSearch}
                        onChange={e => setPatientSearch(e.target.value)}
                        placeholder="Rechercher un patient..."
                        className="pl-9 h-10 border-gray-200 focus-visible:ring-teal-400"
                      />
                    </div>
                  )}
                  <div className="space-y-3">
                    {patients
                      .filter(p => !patientSearch || p.patientName.toLowerCase().includes(patientSearch.toLowerCase()))
                      .map(p => (
                        <PatientCard
                          key={p.patientName}
                          patient={p}
                          onClick={() => setSelectedPatient(p.patientName)}
                          onNew={e => {
                            e.stopPropagation();
                            setEditing({
                              id: 0, doctorId: 0,
                              patientName: p.patientName,
                              patientAge: p.lastAge ?? null,
                              patientGender: p.lastGender ?? null,
                              patientWeight: null, diagnosis: null,
                              medications: [], prescriptionDate: today(), notes: null,
                              createdAt: "", updatedAt: "",
                            } as unknown as Prescription);
                            setView("new");
                          }}
                        />
                      ))}
                    {patientSearch && patients.filter(p => p.patientName.toLowerCase().includes(patientSearch.toLowerCase())).length === 0 && (
                      <p className="text-center text-sm text-gray-400 py-8">Aucun patient correspondant à «{patientSearch}»</p>
                    )}
                  </div>
                </>
              )
            )}

            {/* Templates tab */}
            {listTab === "templates" && (
              templates.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 text-center py-20">
                  <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <LayoutTemplate className="w-7 h-7 text-indigo-400" />
                  </div>
                  <p className="font-semibold text-gray-700">Aucun modèle enregistré</p>
                  <p className="text-sm text-gray-400 mt-1 max-w-xs mx-auto">
                    Créez une ordonnance, remplissez les médicaments, puis cliquez sur «Enr. modèle» pour le sauvegarder.
                  </p>
                  <Button onClick={() => { setEditing(null); setView("new"); }} variant="outline" className="mt-5">
                    <Plus className="w-4 h-4 mr-1" /> Créer une ordonnance
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {templates.map(t => (
                    <TemplateCard key={t.id} template={t} onUse={() => useTemplate(t)}
                      onDelete={() => { if (confirm(`Supprimer le modèle «${t.name}» ?`)) deleteTemplateMutation.mutate(t.id); }} />
                  ))}
                </div>
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
