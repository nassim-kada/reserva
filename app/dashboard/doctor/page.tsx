"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Users, User, CheckCircle, Clock, DollarSign, Bell, Play, SkipForward, BarChart3, Settings, List, MessageCircleQuestion, MessageCircle, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useDoctorOverview, useDoctorQueue, useDoctorAnalytics, useDoctorSettings, useCallNext, useUpdateDoctorSettings, useRequestConfirmation, type QueueItem, type DoctorSettings } from "@/lib/queries";
import { PatientRecordsTab } from "@/components/patient-records";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/lib/lang-context";
import { DAY_NAMES } from "@/lib/i18n";
import { LocationPickerMap } from "@/components/location-picker-map";
import { MessageThread } from "@/components/message-thread";

type WHEntry = { dayOfWeek: number; openTime: string; closeTime: string; isOff: boolean };

function WorkingHoursEditor({ initial, onSave }: { initial?: WHEntry[]; onSave: (wh: WHEntry[]) => void }) {
  const { lang, t } = useLang();
  const days = DAY_NAMES[lang];
  const makeDefault = (src?: WHEntry[]) =>
    days.map((_, i) => {
      const existing = src?.find(w => w.dayOfWeek === i);
      return { dayOfWeek: i, openTime: existing?.openTime ?? "09:00", closeTime: existing?.closeTime ?? "17:00", isOff: existing?.isOff ?? false };
    });

  const [hours, setHours] = useState<WHEntry[]>(makeDefault(initial));

  useEffect(() => {
    if (initial) setHours(makeDefault(initial));
  }, [JSON.stringify(initial)]);

  function saveDay(updated: WHEntry[]) {
    onSave(updated);
  }

  function toggleDay(i: number, on: boolean) {
    const updated = hours.map(h => h.dayOfWeek === i ? { ...h, isOff: !on } : h);
    setHours(updated);
    saveDay(updated);
  }

  function updateTime(i: number, field: "openTime" | "closeTime", value: string) {
    const updated = hours.map(h => h.dayOfWeek === i ? { ...h, [field]: value } : h);
    setHours(updated);
    saveDay(updated);
  }

  return (
    <div className="space-y-2">
      {days.map((day, i) => {
        const h = hours[i];
        return (
          <div key={day} className="flex items-center gap-3 py-1">
            <span className="text-sm w-10 text-gray-500 font-medium">{day}</span>
            <Switch checked={!h.isOff} onCheckedChange={on => toggleDay(i, on)} />
            {!h.isOff ? (
              <>
                <input
                  type="time"
                  value={h.openTime}
                  onChange={e => setHours(hours.map(x => x.dayOfWeek === i ? { ...x, openTime: e.target.value } : x))}
                  onBlur={e => updateTime(i, "openTime", e.target.value)}
                  className="text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-teal-400"
                />
                <span className="text-xs text-gray-400">–</span>
                <input
                  type="time"
                  value={h.closeTime}
                  onChange={e => setHours(hours.map(x => x.dayOfWeek === i ? { ...x, closeTime: e.target.value } : x))}
                  onBlur={e => updateTime(i, "closeTime", e.target.value)}
                  className="text-xs border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-teal-400"
                />
              </>
            ) : (
              <span className="text-xs text-gray-400 italic">{t("dayOff")}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

const STATUS_COLORS: Record<string, string> = {
  confirmed: "bg-blue-100 text-blue-700",
  in_progress: "bg-teal-100 text-teal-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-gray-100 text-gray-500",
  missed: "bg-red-100 text-red-600",
};

function StatCard({ title, value, sub, icon: Icon, color }: { title: string; value: string | number; sub?: string; icon: React.ElementType; color: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className={`text-2xl font-bold mt-0.5 ${color}`}>{value}</p>
            {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
          </div>
          <Icon className={`w-8 h-8 ${color} opacity-70`} />
        </div>
      </CardContent>
    </Card>
  );
}

function QueueCard({ item, onNext, onSkip, onAskConfirmation, askConfirmPending, onMessage }: {
  item: QueueItem;
  onNext?: () => void;
  onSkip?: () => void;
  onAskConfirmation?: () => void;
  askConfirmPending?: boolean;
  onMessage?: () => void;
}) {
  const isActive = item.status === "in_progress";
  const canAsk = ["pending", "confirmed"].includes(item.status);
  return (
    <div className={`rounded-xl border p-4 ${isActive ? "border-teal-300 bg-teal-50" : "border-gray-100 bg-white"}`}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${isActive ? "bg-teal-500 text-white" : "bg-gray-100 text-gray-600"}`}>
            {item.queueNumber}
          </div>
          <div>
            <p className="font-medium text-gray-900">{item.patientName}</p>
            {item.patientPhone && <p className="text-xs text-gray-500">{item.patientPhone}</p>}
            {item.notes && <p className="text-xs text-gray-400 mt-0.5">{item.notes}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className={STATUS_COLORS[item.status] + " border-0 capitalize text-xs"}>
            {item.status.replace("_", " ")}
          </Badge>
          {onMessage && (
            <Button
              size="sm"
              variant="outline"
              className="text-xs border-teal-300 text-teal-700 hover:bg-teal-50"
              onClick={onMessage}
            >
              <MessageCircle className="w-3 h-3 mr-1" /> Message
            </Button>
          )}
          {canAsk && onAskConfirmation && (
            <Button
              size="sm"
              variant="outline"
              disabled={askConfirmPending}
              className="text-xs border-amber-300 text-amber-700 hover:bg-amber-50"
              onClick={onAskConfirmation}
            >
              <MessageCircleQuestion className="w-3 h-3 mr-1" /> Ask
            </Button>
          )}
          {isActive && onNext && (
            <Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-xs" onClick={onNext}>
              <Play className="w-3 h-3 mr-1" /> Next
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DoctorDashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const navigate = router.push;
  const { toast } = useToast();
  const { t } = useLang();
  const [tab, setTab] = useState("overview");
  const [period, setPeriod] = useState("today");
  const [msgItem, setMsgItem] = useState<QueueItem | null>(null);
  const [currentFee, setCurrentFee] = useState("");

  const { data: overview, isLoading: overviewLoading } = useDoctorOverview();
  const { data: queue } = useDoctorQueue();
  const { data: analytics } = useDoctorAnalytics(period);
  const { data: settings } = useDoctorSettings();

  const callNext = useCallNext();
  const updateSettings = useUpdateDoctorSettings();
  const requestConfirmation = useRequestConfirmation();

  if (!user || user.role !== "doctor") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <p className="text-gray-500">Access denied. Doctor account required.</p>
        <Button onClick={() => navigate("/")} className="mt-4">Go Home</Button>
      </div>
    );
  }

  async function handleCallNext(feeOverride?: number) {
    const fee = feeOverride ?? (currentFee !== "" ? parseFloat(currentFee) : undefined);
    try {
      await callNext.mutateAsync(fee && !isNaN(fee) ? fee : undefined);
      setCurrentFee("");
      toast({ title: "Calling next patient!" });
    } catch (e) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
    }
  }

  async function handleAskConfirmation(appointmentId: number) {
    try {
      await requestConfirmation.mutateAsync(appointmentId);
      toast({ title: "Confirmation request sent!", description: "The patient will be notified to confirm their appointment." });
    } catch (e) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
    }
  }

  async function handleToggleAccepting(val: boolean) {
    try {
      await updateSettings.mutateAsync({ isAcceptingPatients: val });
      toast({ title: val ? "Now accepting patients" : "Paused new patients" });
    } catch (e) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
    }
  }

  const analyticsData = analytics as {
    dailyPatients?: { date: string; count: number; revenue: number }[];
    peakHours?: { hour: number; count: number }[];
    statusBreakdown?: { completed: number; cancelled: number; missed: number };
    totalPatients?: number; totalRevenue?: number; avgRating?: number;
  } | undefined;

  const settingsData = settings as DoctorSettings | undefined;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{t("doctorDashboard")}</h1>
          <p className="text-sm text-gray-500">{t("welcomeBack")}, {user.name}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Switch
              checked={settingsData?.isAcceptingPatients ?? true}
              onCheckedChange={handleToggleAccepting}
            />
            <span>{settingsData?.isAcceptingPatients ? t("accepting") : t("paused")}</span>
          </div>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mb-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview"><List className="w-4 h-4 mr-1 hidden sm:inline" />{t("overviewTab")}</TabsTrigger>
          <TabsTrigger value="queue"><Users className="w-4 h-4 mr-1 hidden sm:inline" />{t("queueTab")}</TabsTrigger>
          <TabsTrigger value="patients"><User className="w-4 h-4 mr-1 hidden sm:inline" />{t("patientsTab")}</TabsTrigger>
          <TabsTrigger value="analytics"><BarChart3 className="w-4 h-4 mr-1 hidden sm:inline" />{t("analyticsTab")}</TabsTrigger>
          <TabsTrigger value="settings"><Settings className="w-4 h-4 mr-1 hidden sm:inline" />{t("settingsTab")}</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-4">
          {overviewLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[1,2,3,4].map(i => <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              <StatCard title={t("totalToday")} value={overview?.todayTotal ?? 0} icon={Users} color="text-blue-600" />
              <StatCard title={t("completedStat")} value={overview?.todayCompleted ?? 0} icon={CheckCircle} color="text-green-600" />
              <StatCard title={t("revenue")} value={`${(overview?.todayRevenue ?? 0).toFixed(0)} DZD`} icon={DollarSign} color="text-teal-600" />
            </div>
          )}

          {/* Prescriptions quick-access */}
          <Card className="border-blue-100 bg-blue-50/50 cursor-pointer hover:bg-blue-50 transition-colors" onClick={() => navigate("/prescriptions")}>
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-blue-500" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-gray-900 text-sm">{t("ePrescriptions")}</p>
                <p className="text-xs text-gray-500 mt-0.5">{t("ePrescriptionsDesc")}</p>
              </div>
              <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2.5 py-1 rounded-full">{t("openLink")}</span>
            </CardContent>
          </Card>

          {overview?.currentPatient ? (
            <Card className="border-teal-200 bg-teal-50">
              <CardHeader className="pb-2">
                <CardTitle className="text-base text-teal-800">{t("currentPatient")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-900">{overview.currentPatient.patientName}</p>
                      <Button
                        size="sm"
                        className="h-7 px-2.5 text-xs bg-blue-600 hover:bg-blue-700 text-white"
                        onClick={() => {
                          sessionStorage.setItem("rx-prefill", JSON.stringify({ patientName: overview.currentPatient!.patientName }));
                          navigate("/prescriptions");
                        }}
                      >
                        <FileText className="w-3 h-3 mr-1" /> {t("newPrescription")}
                      </Button>
                    </div>
                    <p className="text-sm text-gray-500">Queue #{overview.currentPatient.queueNumber}</p>
                    {overview.currentPatient.notes && <p className="text-xs text-gray-400 mt-1">{overview.currentPatient.notes}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 bg-white border border-teal-200 rounded-lg px-2.5 py-1.5">
                      <span className="text-xs text-gray-500 whitespace-nowrap">{t("feeDZD")}</span>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={currentFee}
                        onChange={e => setCurrentFee(e.target.value)}
                        placeholder={String(settings?.consultationFee ?? "")}
                        className="w-20 text-sm font-semibold text-gray-800 bg-transparent border-none outline-none placeholder:text-gray-300"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-teal-400 text-teal-700 hover:bg-teal-100"
                      onClick={() => setMsgItem(overview.currentPatient!)}
                    >
                      <MessageCircle className="w-4 h-4 mr-1" /> {t("messagePatient")}
                    </Button>
                    <Button onClick={() => handleCallNext()} disabled={callNext.isPending} className="bg-teal-600 hover:bg-teal-700">
                      <SkipForward className="w-4 h-4 mr-2" /> {t("callNext")}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-6 text-center">
                <Bell className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">{t("noActivePatient")}</p>
                {overview?.nextPatient && (
                  <Button onClick={() => handleCallNext()} disabled={callNext.isPending} className="mt-3 bg-teal-600 hover:bg-teal-700">
                    <Play className="w-4 h-4 mr-2" /> {t("callFirstPatient")}
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {overview?.nextPatient && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-500">{t("upNext")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{overview.nextPatient.patientName}</p>
                    <p className="text-sm text-gray-500">Queue #{overview.nextPatient.queueNumber}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-teal-300 text-teal-700 hover:bg-teal-50"
                    onClick={() => setMsgItem(overview.nextPatient!)}
                  >
                    <MessageCircle className="w-3 h-3 mr-1" /> {t("messageSm")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* QUEUE */}
      {tab === "queue" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">{queue?.length ?? 0} {t("patientsInQueue")}</p>
            <Button onClick={() => handleCallNext()} disabled={callNext.isPending} size="sm" className="bg-teal-600 hover:bg-teal-700">
              <Play className="w-4 h-4 mr-1" /> {t("callNext")}
            </Button>
          </div>
          {(queue ?? []).length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p>{t("queueEmpty")}</p>
            </div>
          ) : (
            (queue ?? []).map(item => (
              <QueueCard
                key={item.id}
                item={item}
                onNext={item.status === "in_progress" ? handleCallNext : undefined}
                onAskConfirmation={() => handleAskConfirmation(item.appointmentId)}
                askConfirmPending={requestConfirmation.isPending}
                onMessage={() => setMsgItem(item)}
              />
            ))
          )}
        </div>
      )}

      {/* PATIENTS */}
      {tab === "patients" && <PatientRecordsTab />}

      {/* ANALYTICS */}
      {tab === "analytics" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">{t("analyticsTitle")}</h2>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">{t("periodToday")}</SelectItem>
                <SelectItem value="week">{t("periodWeek")}</SelectItem>
                <SelectItem value="month">{t("periodMonth")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-xs text-gray-500">{t("totalPatients")}</p>
                <p className="text-2xl font-bold text-blue-600">{analyticsData?.totalPatients ?? 0}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-xs text-gray-500">{t("revenue")}</p>
                <p className="text-2xl font-bold text-teal-600">{(analyticsData?.totalRevenue ?? 0).toFixed(0)}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-xs text-gray-500">{t("avgRating")}</p>
                <p className="text-2xl font-bold text-yellow-500">{(analyticsData?.avgRating ?? 0).toFixed(1)}</p>
              </CardContent>
            </Card>
          </div>

          {analyticsData?.dailyPatients && analyticsData.dailyPatients.length > 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">{t("dailyPatients")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={analyticsData.dailyPatients}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {analyticsData?.statusBreakdown && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">{t("appointmentStatus")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {Object.entries(analyticsData.statusBreakdown).map(([k, v]) => (
                    <div key={k}>
                      <p className="text-lg font-bold text-gray-800">{v as number}</p>
                      <p className="text-xs text-gray-500 capitalize">{k}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* SETTINGS */}
      {tab === "settings" && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("doctorSettings")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Consultation Fee (DZD)</label>
                <input
                  type="number"
                  defaultValue={settingsData?.consultationFee ?? ""}
                  onBlur={e => updateSettings.mutate({ consultationFee: parseFloat(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-gray-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Consultation Duration (minutes)</label>
                <Select
                  defaultValue={String(settingsData?.consultationDurationMinutes ?? 15)}
                  onValueChange={v => updateSettings.mutate({ consultationDurationMinutes: parseInt(v) })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[10, 15, 20, 30, 45, 60].map(d => <SelectItem key={d} value={String(d)}>{d} minutes</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Max Patients Per Day</label>
                <p className="text-xs text-gray-400 mb-1">Booking automatically closes when the limit is reached. Leave blank for unlimited.</p>
                <input
                  type="number"
                  min={1}
                  defaultValue={settingsData?.dailyPatientLimit ?? ""}
                  placeholder="Unlimited"
                  onBlur={e => {
                    const val = e.target.value.trim();
                    updateSettings.mutate({ dailyPatientLimit: val === "" ? null : parseInt(val) });
                  }}
                  className="mt-1 w-full rounded-lg border border-gray-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">About / Bio</label>
                <textarea
                  defaultValue={settingsData?.bio ?? ""}
                  onBlur={e => updateSettings.mutate({ bio: e.target.value })}
                  rows={4}
                  className="mt-1 w-full rounded-lg border border-gray-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-3">Working Hours</label>
                <WorkingHoursEditor
                  initial={settingsData?.workingHours}
                  onSave={wh => updateSettings.mutate({ workingHours: wh })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Clinic Location */}
          <Card>
            <CardHeader>
              <CardTitle>{t("clinicLocation")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">{t("clinicName")}</label>
                  <input
                    type="text"
                    defaultValue={settingsData?.clinicName ?? ""}
                    onBlur={e => updateSettings.mutate({ clinicName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-gray-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">{t("clinicCity")}</label>
                  <input
                    type="text"
                    defaultValue={settingsData?.city ?? ""}
                    onBlur={e => updateSettings.mutate({ city: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-gray-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">{t("clinicAddress")}</label>
                <input
                  type="text"
                  defaultValue={settingsData?.address ?? ""}
                  onBlur={e => updateSettings.mutate({ address: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-gray-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">{t("locationHint")}</label>
                {settingsData?.latitude && settingsData?.longitude && (
                  <p className="text-xs text-teal-600 mb-2">📍 {settingsData.latitude.toFixed(4)}, {settingsData.longitude.toFixed(4)}</p>
                )}
                <LocationPickerMap
                  value={settingsData?.latitude && settingsData?.longitude ? [settingsData.latitude, settingsData.longitude] : null}
                  onChange={([lat, lng]) => updateSettings.mutate({ latitude: lat, longitude: lng })}
                  height="280px"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Message dialog */}
      <Dialog open={!!msgItem} onOpenChange={() => setMsgItem(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-teal-600" />
              Message — {msgItem?.patientName}
            </DialogTitle>
          </DialogHeader>
          {msgItem && <MessageThread appointmentId={msgItem.appointmentId} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
