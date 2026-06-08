"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Clock, Star, Shield, Users, ChevronRight, Heart, Stethoscope, HeartPulse, Brain, BrainCircuit, Baby, Bone, Eye, Ear, Droplets, Droplet, Microscope, Smile, Pill, FlaskConical, HeartHandshake, Zap, Wind, Scissors, Activity, ShieldCheck, CalendarCheck, ArrowRight, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSpecialties, useFeaturedDoctors, useMapDoctors, localizedSpecialtyName, localizedDoctorSpecialty, type Doctor } from "@/lib/queries";
import { DoctorMap } from "@/components/doctor-map";
import { useAuth } from "@/lib/auth-context";
import { useLang } from "@/lib/lang-context";
import Logo from "@/components/logo";

type SpecialtyConfig = { icon: LucideIcon; bg: string; color: string; accent: string };

const SPECIALTY_MAP: Record<string, SpecialtyConfig> = {
  "Cardiology":       { icon: HeartPulse,     bg: "bg-rose-50",    color: "text-rose-500",    accent: "group-hover:bg-rose-100" },
  "Dermatology":      { icon: Droplets,       bg: "bg-amber-50",   color: "text-amber-500",   accent: "group-hover:bg-amber-100" },
  "Neurology":        { icon: Brain,          bg: "bg-purple-50",  color: "text-purple-500",  accent: "group-hover:bg-purple-100" },
  "Pediatrics":       { icon: Baby,           bg: "bg-pink-50",    color: "text-pink-500",    accent: "group-hover:bg-pink-100" },
  "Orthopedics":      { icon: Bone,           bg: "bg-slate-50",   color: "text-slate-500",   accent: "group-hover:bg-slate-100" },
  "Ophthalmology":    { icon: Eye,            bg: "bg-sky-50",     color: "text-sky-500",     accent: "group-hover:bg-sky-100" },
  "Gynecology":       { icon: HeartHandshake, bg: "bg-fuchsia-50", color: "text-fuchsia-500", accent: "group-hover:bg-fuchsia-100" },
  "Psychiatry":       { icon: BrainCircuit,   bg: "bg-indigo-50",  color: "text-indigo-500",  accent: "group-hover:bg-indigo-100" },
  "General Medicine": { icon: Stethoscope,    bg: "bg-teal-50",    color: "text-teal-500",    accent: "group-hover:bg-teal-100" },
  "Dentistry":        { icon: Smile,          bg: "bg-blue-50",    color: "text-blue-500",    accent: "group-hover:bg-blue-100" },
  "ENT":              { icon: Ear,            bg: "bg-orange-50",  color: "text-orange-500",  accent: "group-hover:bg-orange-100" },
  "Radiology":        { icon: Microscope,     bg: "bg-green-50",   color: "text-green-500",   accent: "group-hover:bg-green-100" },
  "Oncology":         { icon: FlaskConical,   bg: "bg-red-50",     color: "text-red-500",     accent: "group-hover:bg-red-100" },
  "Endocrinology":    { icon: Pill,           bg: "bg-lime-50",    color: "text-lime-600",    accent: "group-hover:bg-lime-100" },
  "Urology":          { icon: Droplet,        bg: "bg-cyan-50",    color: "text-cyan-500",    accent: "group-hover:bg-cyan-100" },
  "Gastroenterology": { icon: Activity,       bg: "bg-emerald-50", color: "text-emerald-600", accent: "group-hover:bg-emerald-100" },
  "Neurosurgery":     { icon: Scissors,       bg: "bg-violet-50",  color: "text-violet-500",  accent: "group-hover:bg-violet-100" },
  "Pulmonology":      { icon: Wind,           bg: "bg-sky-50",     color: "text-sky-600",     accent: "group-hover:bg-sky-100" },
  "Nephrology":       { icon: Zap,            bg: "bg-yellow-50",  color: "text-yellow-600",  accent: "group-hover:bg-yellow-100" },
};

const DEFAULT_SPEC: SpecialtyConfig = { icon: Heart, bg: "bg-gray-50", color: "text-gray-400", accent: "group-hover:bg-gray-100" };

function SpecialtyIcon({ name }: { name: string }) {
  const cfg = SPECIALTY_MAP[name] ?? DEFAULT_SPEC;
  const Icon = cfg.icon;
  return (
    <div className={`w-11 h-11 rounded-2xl ${cfg.bg} ${cfg.accent} flex items-center justify-center transition-colors`}>
      <Icon className={`w-5 h-5 ${cfg.color}`} strokeWidth={1.75} />
    </div>
  );
}

function DoctorCard({ doctor, onClick }: { doctor: Doctor; onClick: () => void }) {
  const { t, lang } = useLang();
  const initial = doctor.name.charAt(0).toUpperCase();
  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl border border-gray-100 hover:border-teal-200 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer overflow-hidden group"
    >
      <div className="relative">
        <div className="h-28 bg-gradient-to-br from-navy-700 to-teal-600 flex items-center justify-center">
          {doctor.avatarUrl ? (
            <img src={doctor.avatarUrl} alt={doctor.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center text-white text-xl font-bold">
              {initial}
            </div>
          )}
        </div>
        <span className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-xs font-semibold ${doctor.isDailyLimitReached ? "bg-red-100 text-red-600" : doctor.isOpen ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
          {doctor.isDailyLimitReached ? t("fullyBooked") : doctor.isOpen ? t("open") : t("closed")}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 group-hover:text-teal-600 transition-colors text-sm leading-snug">{doctor.name}</h3>
        <p className="text-xs font-medium text-teal-600 mt-0.5">{localizedDoctorSpecialty(doctor, lang)}</p>
        <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
          <MapPin className="w-3 h-3 shrink-0" />{doctor.city}
        </p>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-semibold text-gray-800">{Number(doctor.rating).toFixed(1)}</span>
            <span className="text-xs text-gray-400">({doctor.reviewCount})</span>
          </div>
          {doctor.isOpen && doctor.estimatedWaitMinutes !== null && (
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Clock className="w-3 h-3" />
              ~{doctor.estimatedWaitMinutes}min
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
function StatCard({ value, label, icon: Icon }: { value: string; label: string; icon: LucideIcon }) {
  return (
    <div className="text-center">
      <div className="w-10 h-10 rounded-2xl bg-teal-50 flex items-center justify-center mx-auto mb-3">
        <Icon className="w-5 h-5 text-teal-600" />
      </div>
      <div className="text-3xl font-bold text-gray-900 leading-none">{value}</div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
    </div>
  );
}

export default function HomePage() {
  const [search, setSearch] = useState("");
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationDenied, setLocationDenied] = useState(false);
  const router = useRouter();
  const navigate = router.push;
  const { user } = useAuth();
  const { t, lang } = useLang();
  const { data: specialties } = useSpecialties();
  const { data: featuredDoctors } = useFeaturedDoctors();
  const { data: mapDoctors } = useMapDoctors();

  useEffect(() => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      pos => { setUserLocation([pos.coords.latitude, pos.coords.longitude]); setLocating(false); },
      () => { setLocationDenied(true); setLocating(false); },
      { timeout: 6000 }
    );
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    navigate(`/doctors?search=${encodeURIComponent(search)}`);
  }

  const quickSpecialties = (specialties ?? []).slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-navy-700">
        {/* Subtle mesh background */}
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #2B7FE8 0%, transparent 50%), radial-gradient(circle at 80% 20%, #1CC9A4 0%, transparent 45%)" }}
        />
        {/* Decorative dot grid */}
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1px)", backgroundSize: "32px 32px" }}
        />

        <div className="relative max-w-6xl mx-auto px-4 lg:px-6 py-20 md:py-28">
          <div className="grid md:grid-cols-2 gap-12 items-center">

            {/* Left: Content */}
            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm text-white/90 mb-7">
                <Shield className="w-3.5 h-3.5 text-mint-400" /> {t("trustedBy")}
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-white leading-[1.15] mb-5">
                {t("heroTitle")}<br />
                <span className="text-mint-400">{t("heroSubtitle")}</span>
              </h1>
              <p className="text-white/70 text-lg leading-relaxed mb-8 max-w-md">
                {t("heroDesc")}
              </p>

              <form onSubmit={handleSearch} className="flex gap-2 max-w-md mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder={t("searchPlaceholder")}
                    className="pl-10 h-12 rounded-xl border-0 bg-white shadow-md text-gray-900 placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-mint-400"
                  />
                </div>
                <Button type="submit" className="h-12 px-5 rounded-xl bg-mint-500 hover:bg-mint-600 text-white font-semibold shadow-md transition-colors">
                  {t("search")}
                </Button>
              </form>

              {/* Quick specialty pills */}
              {quickSpecialties.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {quickSpecialties.map(s => (
                    <button
                      key={s.id}
                      onClick={() => navigate(`/doctors?specialty=${encodeURIComponent(s.name)}`)}
                      className="px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-white/80 hover:text-white text-xs font-medium rounded-full transition-all"
                    >
                      {localizedSpecialtyName(s, lang)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Stats card */}
            <div className="hidden md:block">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 shadow-2xl">
                <p className="text-white/60 text-xs font-semibold uppercase tracking-widest mb-6">Platform at a Glance</p>
                <div className="space-y-6">
                  {[
                    { Icon: Stethoscope, value: "500+", label: t("doctors"), color: "text-mint-400" },
                    { Icon: Users,       value: "10K+", label: t("patientsServed"), color: "text-teal-300" },
                    { Icon: MapPin,      value: "48",   label: t("cities"), color: "text-sky-300" },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                        <item.Icon className={`w-5 h-5 ${item.color}`} />
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-white leading-none">{item.value}</div>
                        <div className="text-sm text-white/60 mt-0.5">{item.label}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-6 border-t border-white/15">
                  <Button
                    onClick={() => navigate("/doctors")}
                    className="w-full bg-white text-navy-700 hover:bg-gray-50 font-semibold rounded-xl h-10"
                  >
                    Browse All Doctors <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats strip (mobile only) ── */}
      <section className="md:hidden bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-3 divide-x divide-gray-100">
          <StatCard value="500+" label={t("doctors")} icon={Stethoscope} />
          <StatCard value="10K+" label={t("patientsServed")} icon={Users} />
          <StatCard value="48" label={t("cities")} icon={MapPin} />
        </div>
      </section>

      {/* ── Specialties ── */}
      <section className="max-w-6xl mx-auto px-4 lg:px-6 py-14">
        <div className="flex items-center justify-between mb-7">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{t("browseSpecialties")}</h2>
            <p className="text-sm text-gray-500 mt-0.5">Find the right specialist for your needs</p>
          </div>
          <button
            onClick={() => navigate("/doctors")}
            className="flex items-center gap-1 text-sm font-medium text-teal-600 hover:text-teal-700 transition-colors"
          >
            {t("viewAll")} <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-4 md:grid-cols-7 gap-3">
          {(specialties ?? []).slice(0, 14).map(spec => (
            <button
              key={spec.id}
              onClick={() => navigate(`/doctors?specialty=${encodeURIComponent(spec.name)}`)}
              className="group flex flex-col items-center gap-2.5 p-3.5 bg-white rounded-2xl border border-gray-100 hover:border-teal-200 hover:shadow-md transition-all text-center"
            >
              <SpecialtyIcon name={spec.name} />
              <span className="text-xs text-gray-600 group-hover:text-teal-700 font-medium leading-tight transition-colors">
                {localizedSpecialtyName(spec, lang)}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* ── Ad Banner ── */}
      <section className="max-w-6xl mx-auto px-4 lg:px-6 py-4">
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-teal-600 to-blue-600 flex flex-col sm:flex-row items-center justify-between gap-4 px-7 py-5 shadow-sm">
          <span className="absolute top-2 right-3 text-[10px] font-medium text-white/50 uppercase tracking-wider">Sponsored</span>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            </div>
            <div>
              <p className="text-white font-bold text-base">CAAT Assurance — Votre santé, notre priorité</p>
              <p className="text-white/70 text-sm mt-0.5">Couverture médicale complète pour toute la famille · Devis gratuit en 2 minutes</p>
            </div>
          </div>
          <a href="#" className="shrink-0 bg-white text-teal-700 text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-teal-50 transition-colors whitespace-nowrap">
            En savoir plus
          </a>
        </div>
      </section>

      {/* ── Featured Doctors ── */}
      <section className="bg-white border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-4 lg:px-6 py-14">
          <div className="flex items-center justify-between mb-7">
            <div>
              <h2 className="text-xl font-bold text-gray-900">{t("featuredDoctors")}</h2>
              <p className="text-sm text-gray-500 mt-0.5">Top-rated doctors available near you</p>
            </div>
            <button
              onClick={() => navigate("/doctors")}
              className="flex items-center gap-1 text-sm font-medium text-teal-600 hover:text-teal-700 transition-colors"
            >
              {t("viewAll")} <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(featuredDoctors ?? []).slice(0, 8).map(doc => (
              <DoctorCard key={doc.id} doctor={doc} onClick={() => navigate(`/doctors/${doc.id}`)} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Map ── */}
      <section className="max-w-6xl mx-auto px-4 lg:px-6 py-14">
        <div className="flex items-center justify-between mb-7">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{t("nearestDoctors")}</h2>
            {!locationDenied && (
              <p className="text-sm text-gray-500 mt-0.5">{t("nearestDoctorsDesc")}</p>
            )}
          </div>
          <button
            onClick={() => navigate("/doctors")}
            className="flex items-center gap-1 text-sm font-medium text-teal-600 hover:text-teal-700 transition-colors"
          >
            {t("viewAll")} <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        {locating ? (
          <div className="rounded-2xl border border-gray-100 bg-gray-50 flex items-center justify-center gap-3 text-gray-400" style={{ height: "340px" }}>
            <div className="w-5 h-5 border-2 border-teal-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">{t("locating")}</span>
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
            <DoctorMap
              doctors={(mapDoctors ?? []).map(d => ({ id: d.id, name: d.name, specialty: d.specialty, city: d.city, clinicName: d.clinicName, isOpen: d.isOpen, latitude: d.latitude!, longitude: d.longitude! }))}
              center={userLocation ?? [36.7538, 3.0588]}
              zoom={userLocation ? 10 : 6}
              height="340px"
              onDoctorClick={id => navigate(`/doctors/${id}`)}
              userLocation={userLocation ?? undefined}
            />
          </div>
        )}
      </section>

      {/* ── Pharmacy Ad ── */}
      <section className="max-w-6xl mx-auto px-4 lg:px-6 pb-6">
        <div className="relative rounded-2xl border border-gray-100 bg-white flex flex-col sm:flex-row gap-5 p-5 shadow-sm overflow-hidden">
          <span className="absolute top-2 right-3 text-[10px] font-medium text-gray-300 uppercase tracking-wider">Sponsored</span>
          <div className="w-full sm:w-40 h-24 sm:h-auto rounded-xl bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center shrink-0">
            <svg className="w-10 h-10 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
          </div>
          <div className="flex-1 flex flex-col justify-center">
            <p className="text-xs font-semibold text-teal-600 uppercase tracking-wider mb-1">Pharmacie Nouvelle</p>
            <p className="text-gray-900 font-bold text-base leading-snug">Livraison de médicaments à domicile · 24h/7j</p>
            <p className="text-gray-500 text-sm mt-1">Ordonnances, parapharmacie et compléments — livrés en moins d'1 heure à Alger, Oran et Constantine.</p>
            <a href="#" className="mt-3 self-start text-sm font-semibold text-teal-600 hover:text-teal-700 underline underline-offset-2 transition-colors">Commander maintenant</a>
          </div>
        </div>
      </section>

      {/* ── Why Reserva ── */}
      {!user && (
        <section className="bg-navy-700 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: "radial-gradient(circle at 10% 90%, #1CC9A4 0%, transparent 40%), radial-gradient(circle at 90% 10%, #2B7FE8 0%, transparent 40%)" }}
          />
          <div className="relative max-w-6xl mx-auto px-4 lg:px-6 py-16">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl font-bold text-white">{t("whyReserva")}</h2>
              <p className="text-white/60 mt-2 text-sm">Everything you need, in one place</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6 mb-12">
              {[
                { titleKey: "realtimeQueue" as const, descKey: "realtimeQueueDesc" as const, Icon: Zap, color: "text-amber-400", bg: "bg-amber-400/10" },
                { titleKey: "verifiedDoctors" as const, descKey: "verifiedDoctorsDesc" as const, Icon: ShieldCheck, color: "text-mint-400", bg: "bg-mint-400/10" },
                { titleKey: "easyBooking" as const, descKey: "easyBookingDesc" as const, Icon: CalendarCheck, color: "text-sky-400", bg: "bg-sky-400/10" },
              ].map(item => (
                <div key={item.titleKey} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-colors">
                  <div className={`w-10 h-10 ${item.bg} rounded-xl flex items-center justify-center mb-4`}>
                    <item.Icon className={`w-5 h-5 ${item.color}`} strokeWidth={1.75} />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{t(item.titleKey)}</h3>
                  <p className="text-sm text-white/60 leading-relaxed">{t(item.descKey)}</p>
                </div>
              ))}
            </div>
            <div className="text-center">
              <Button
                onClick={() => navigate("/register")}
                className="bg-mint-500 hover:bg-mint-600 text-white font-semibold px-8 h-11 rounded-xl shadow-lg"
              >
                {t("getStarted")} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* ── Footer strip ── */}
      <footer className="bg-white border-t border-gray-100">
        <div className="max-w-6xl mx-auto px-4 lg:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
            <Logo className="text-base opacity-70" />
            <span className="hidden sm:inline text-gray-200">|</span>
            <span>© {new Date().getFullYear()} Reserva. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-4">
            <button className="hover:text-gray-600 transition-colors">Privacy</button>
            <button className="hover:text-gray-600 transition-colors">Terms</button>
            <button className="hover:text-gray-600 transition-colors">Contact</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
