"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Search, ChevronRight, ChevronDown, ArrowLeft, User, Phone, Calendar, FileText, CheckCircle, XCircle, Clock, AlertCircle, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDoctorPatients, usePatientHistory, type PatientRecord, type PatientHistory, type PatientHistoryPrescription } from "@/lib/queries";
import { useLang } from "@/lib/lang-context";

type DateMode = "all" | "day" | "month" | "year";

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const MONTHS_FR = [
  "Janvier","Février","Mars","Avril","Mai","Juin",
  "Juillet","Août","Septembre","Octobre","Novembre","Décembre",
];
const MONTHS_AR = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر",
];

function getMonthNames(lang: string) {
  if (lang === "ar") return MONTHS_AR;
  if (lang === "fr") return MONTHS_FR;
  return MONTHS;
}

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 10 }, (_, i) => CURRENT_YEAR - i);

function formatDate(d: string, lang: string) {
  try {
    const months = getMonthNames(lang);
    const [y, m, day] = d.split("-");
    return `${parseInt(day)} ${months[parseInt(m) - 1]} ${y}`;
  } catch { return d; }
}

function statusColor(status: string) {
  switch (status) {
    case "completed": return "bg-green-100 text-green-700";
    case "cancelled": return "bg-red-100 text-red-700";
    case "missed": return "bg-orange-100 text-orange-700";
    case "in_progress": return "bg-teal-100 text-teal-700";
    case "confirmed": return "bg-blue-100 text-blue-700";
    default: return "bg-gray-100 text-gray-600";
  }
}

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "completed": return <CheckCircle className="w-3.5 h-3.5" />;
    case "cancelled": return <XCircle className="w-3.5 h-3.5" />;
    case "missed": return <AlertCircle className="w-3.5 h-3.5" />;
    case "in_progress": return <Stethoscope className="w-3.5 h-3.5" />;
    default: return <Clock className="w-3.5 h-3.5" />;
  }
}

function statusLabel(status: string, t: any): string {
  const map: Record<string, string> = {
    completed: t("completedStat"),
    cancelled: t("cancel"),
    missed: "Missed",
    in_progress: "In Progress",
    confirmed: "Confirmed",
    pending: "Pending",
  };
  return map[status] ?? status;
}

// ── Patient Card in list ──────────────────────────────────────────────────────
function PatientCard({ patient, onSelect, t, lang }: {
  patient: PatientRecord;
  onSelect: () => void;
  t: any;
  lang: string;
}) {
  const initials = patient.patientName
    .split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();

  return (
    <Card
      className="cursor-pointer hover:shadow-md hover:border-teal-300 transition-all duration-150"
      onClick={onSelect}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white font-semibold text-sm shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-gray-900 truncate">{patient.patientName}</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
              <span className="text-xs text-gray-500">
                {t("lastVisit")}: <span className="font-medium text-gray-700">{formatDate(patient.lastVisit, lang)}</span>
              </span>
              <span className="text-xs text-gray-400">•</span>
              <span className="text-xs text-gray-500">
                {patient.visitCount} {t("visits")}
              </span>
            </div>
            {patient.patientPhone && (
              <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1">
                <Phone className="w-3 h-3" /> {patient.patientPhone}
              </p>
            )}
          </div>
          <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
        </div>
      </CardContent>
    </Card>
  );
}

// ── Prescription Card (expanded detail with collapse) ────────────────────────
const COLLAPSE_THRESHOLD = 2;

function genderLabel(g: string | null, lang: string): string | null {
  if (!g) return null;
  if (g === "male")   return lang === "ar" ? "ذكر"  : lang === "fr" ? "Homme" : "Male";
  if (g === "female") return lang === "ar" ? "أنثى" : lang === "fr" ? "Femme" : "Female";
  return g;
}

function PrescriptionCard({ rx, t, lang, navigate }: {
  rx: PatientHistoryPrescription;
  t: any;
  lang: string;
  navigate: (path: string) => void;
}) {
  const shouldCollapse = rx.medications.length > COLLAPSE_THRESHOLD;
  const [expanded, setExpanded] = useState(!shouldCollapse);
  const visibleMeds = expanded ? rx.medications : rx.medications.slice(0, COLLAPSE_THRESHOLD);
  const hiddenCount = rx.medications.length - COLLAPSE_THRESHOLD;

  const ageUnit = lang === "ar" ? "سنة" : lang === "fr" ? "ans" : "y/o";
  const demographics = [
    rx.patientAge != null ? `${rx.patientAge} ${ageUnit}` : null,
    genderLabel(rx.patientGender, lang),
    rx.patientWeight ? `${rx.patientWeight} kg` : null,
  ].filter(Boolean);

  return (
    <Card className="border-blue-100">
      <CardContent className="p-3 space-y-2">
        {/* Header: date, demographics, view button */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold text-gray-900">
                📋 {formatDate(rx.prescriptionDate, lang)}
              </span>
              {demographics.length > 0 && (
                <span className="text-xs text-gray-400 bg-gray-50 border border-gray-100 rounded-full px-2 py-0.5">
                  {demographics.join(" · ")}
                </span>
              )}
            </div>
            {rx.diagnosis && (
              <p className="text-xs font-medium text-blue-700 mt-1">🔍 {rx.diagnosis}</p>
            )}
          </div>
          <Button
            size="sm"
            variant="outline"
            className="border-blue-200 text-blue-700 hover:bg-blue-50 shrink-0 text-xs h-7"
            onClick={() => {
              sessionStorage.setItem("rx-view", String(rx.id));
              navigate("/prescriptions");
            }}
          >
            <FileText className="w-3 h-3 mr-1" /> {t("viewPrescription")}
          </Button>
        </div>

        {/* Medications */}
        {rx.medications.length > 0 && (
          <div className="space-y-1 pl-1">
            {visibleMeds.map((med, idx) => (
              <div key={idx} className="flex items-start gap-2 px-2 py-1 bg-blue-50/70 rounded-lg">
                <span className="text-blue-400 text-xs mt-0.5 shrink-0">💊</span>
                <div className="flex-1 min-w-0 text-xs">
                  <span className="font-semibold text-gray-900">{med.name}</span>
                  {med.dosage   && <span className="text-gray-600"> · {med.dosage}</span>}
                  {med.duration && <span className="text-gray-400"> · {med.duration}</span>}
                </div>
              </div>
            ))}
            {shouldCollapse && (
              <button
                onClick={() => setExpanded(e => !e)}
                className="mt-0.5 flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
              >
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-150 ${expanded ? "rotate-180" : ""}`} />
                {expanded ? t("showLess") : `+${hiddenCount} ${t("moreMedications")}`}
              </button>
            )}
          </div>
        )}

        {/* Notes */}
        {rx.notes && (
          <p className="text-xs text-gray-500 italic border-t border-blue-50 pt-2 mt-1">
            📝 {rx.notes}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// ── Patient History Detail ───────────────────────────────────────────────────
function PatientHistoryPanel({ history, onBack, t, lang, navigate }: {
  history: PatientHistory;
  onBack: () => void;
  t: any;
  lang: string;
  navigate: (path: string) => void;
}) {
  const { patient, appointments, prescriptions } = history;

  function handleNewPrescription() {
    sessionStorage.setItem("rx-prefill", JSON.stringify({ patientName: patient.name }));
    navigate("/prescriptions");
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Button variant="ghost" size="sm" onClick={onBack} className="shrink-0 -ml-1">
          <ArrowLeft className="w-4 h-4 mr-1" /> {t("backToList")}
        </Button>
      </div>

      <Card className="border-teal-200 bg-teal-50/50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white font-bold text-base shrink-0">
                {(patient.name ?? "?").split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase()}
              </div>
              <div>
                {/* i will be the best hhacke in the world i will be th ebst hacker in the wolr d */}
                <p className="font-bold text-gray-900 text-lg">{patient.name}</p>
                {patient.phone && (
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3.5 h-3.5" /> {patient.phone}
                  </p>
                )}
                {/* nothing is gonna stop me because  i will be the best hacker  in the worl d */}
                <p className="text-xs text-gray-400 mt-0.5">
                  {t("patientSince")}: {appointments.length > 0 ? formatDate(appointments[appointments.length - 1].scheduledDate, lang) : "—"}
                  {" • "}{appointments.length} {t("visits")}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleNewPrescription}
            >
              <FileText className="w-4 h-4 mr-1.5" />
              {t("writeNewPrescription")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Appointments */}
      <div>
        <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-teal-600" />
          {t("appointmentHistory")} ({appointments.length})
        </h3>
        {appointments.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            <Calendar className="w-8 h-8 mx-auto mb-2 opacity-30" />
            {t("noAppointmentsHistory")}
          </div>
        ) : (
          <div className="space-y-2">
            {appointments.map(appt => (
              <Card key={appt.id}>
                <CardContent className="p-3">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-medium text-sm text-gray-900">
                          {formatDate(appt.scheduledDate, lang)}
                        </span>
                        {appt.scheduledTime && (
                          <span className="text-xs text-gray-500">{appt.scheduledTime}</span>
                        )}
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusColor(appt.status)}`}>
                          <StatusIcon status={appt.status} />
                          {statusLabel(appt.status, t)}
                        </span>
                        <span className="text-xs text-gray-400 capitalize">
                          {appt.type === "walk_in" ? t("walkIn") : t("scheduled")}
                        </span>
                      </div>
                      {appt.notes && (
                        <p className="text-xs text-gray-500 mt-1">📝 {appt.notes}</p>
                      )}
                    </div>
                    {appt.consultationFee != null && (
                      <span className="text-sm font-semibold text-teal-700 shrink-0">
                        {appt.consultationFee.toFixed(0)} DZD
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Prescriptions */}
      <div>
        <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-600" />
          {t("prescriptionHistory")} ({prescriptions.length})
        </h3>
        {prescriptions.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
            {t("noPrescriptionsHistory")}
          </div>
        ) : (
          <div className="space-y-2">
            {prescriptions.map(rx => (
              <PrescriptionCard key={rx.id} rx={rx} t={t} lang={lang} navigate={navigate} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main Patient Records Tab ─────────────────────────────────────────────────
export function PatientRecordsTab() {
  const { t, lang } = useLang();
  const router = useRouter();
  const navigate = router.push;
  const [search, setSearch] = useState("");
  const [dateMode, setDateMode] = useState<DateMode>("all");
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [selectedMonth, setSelectedMonth] = useState(() => new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(() => new Date().getFullYear());
  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Build query params based on date mode
  const queryParams = (() => {
    const base: { q?: string; date?: string; month?: number; year?: number } = {};
    if (search.trim()) base.q = search.trim();
    if (dateMode === "day") base.date = selectedDate;
    else if (dateMode === "month") { base.month = selectedMonth; base.year = selectedYear; }
    else if (dateMode === "year") base.year = selectedYear;
    return base;
  })();

  const { data: patients = [], isLoading: listLoading } = useDoctorPatients(queryParams);
  const { data: history, isLoading: historyLoading } = usePatientHistory(selectedPatientId);

  const monthNames = getMonthNames(lang);

  if (selectedPatientId && history) {
    return (
      <PatientHistoryPanel
        history={history}
        onBack={() => setSelectedPatientId(null)}
        t={t}
        lang={lang}
        navigate={navigate}
      />
    );
  }

  if (selectedPatientId && historyLoading) {
    return (
      <div className="space-y-3">
        <Button variant="ghost" size="sm" onClick={() => setSelectedPatientId(null)}>
          <ArrowLeft className="w-4 h-4 mr-1" /> {t("backToList")}
        </Button>
        {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
        <input
          ref={searchRef}
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t("searchPatients")}
          className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
        />
      </div>

      {/* Date Filter */}
      <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 space-y-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          {(["all", "day", "month", "year"] as DateMode[]).map(mode => (
            <button
              key={mode}
              onClick={() => setDateMode(mode)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                dateMode === mode
                  ? "bg-teal-600 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {mode === "all" ? t("allTime") : mode === "day" ? t("filterDay") : mode === "month" ? t("filterMonth") : t("filterYear")}
            </button>
          ))}
        </div>

        {dateMode === "day" && (
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-teal-400"
          />
        )}

        {dateMode === "month" && (
          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={selectedMonth}
              onChange={e => setSelectedMonth(parseInt(e.target.value))}
              className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-teal-400"
            >
              {monthNames.map((m, i) => (
                <option key={i + 1} value={i + 1}>{m}</option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={e => setSelectedYear(parseInt(e.target.value))}
              className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-teal-400"
            >
              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
        )}

        {dateMode === "year" && (
          <select
            value={selectedYear}
            onChange={e => setSelectedYear(parseInt(e.target.value))}
            className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-teal-400"
          >
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        )}
      </div>

      {/* Patient count */}
      {!listLoading && (
        <p className="text-xs text-gray-500 px-0.5">
          {patients.length > 0
            ? `${patients.length} ${t("allPatients").toLowerCase()}`
            : dateMode !== "all" ? t("noPatientsForDate") : t("noPatients")}
        </p>
      )}

      {/* Patient List */}
      {listLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map(i => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : patients.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <User className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p className="text-sm font-medium">
            {dateMode !== "all" ? t("noPatientsForDate") : t("noPatients")}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {patients.map(p => (
            <PatientCard
              key={p.patientId}
              patient={p}
              onSelect={() => setSelectedPatientId(p.patientId)}
              t={t}
              lang={lang}
            />
          ))}
        </div>
      )}
    </div>
  );
}
