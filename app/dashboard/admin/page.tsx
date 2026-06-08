"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Users, Stethoscope, Calendar, AlertTriangle, CheckCircle, XCircle, BarChart3, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useAdminStats, useAdminDoctors, useVerifyDoctor, useAdminAnalytics, type Doctor } from "@/lib/queries";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";

function StatCard({ title, value, icon: Icon, color, sub }: { title: string; value: string | number; icon: React.ElementType; color: string; sub?: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500">{title}</p>
            <p className={`text-2xl font-bold mt-0.5 ${color}`}>{value}</p>
            {sub && <p className="text-xs text-gray-400">{sub}</p>}
          </div>
          <Icon className={`w-7 h-7 ${color} opacity-60`} />
        </div>
      </CardContent>
    </Card>
  );
}

function DoctorRow({ doctor, onVerify }: { doctor: Doctor; onVerify: (id: number, status: string) => void }) {
  return (
    <div className="flex items-center justify-between p-4 border-b border-gray-50 last:border-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-600 to-navy-700 flex items-center justify-center text-white font-bold text-sm">
          {doctor.name.charAt(0)}
        </div>
        <div>
          <p className="font-medium text-gray-900 text-sm">{doctor.name}</p>
          <p className="text-xs text-gray-500">{doctor.specialty} · {doctor.city}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge className={
          doctor.verificationStatus === "verified" ? "bg-green-100 text-green-700 border-0" :
          doctor.verificationStatus === "pending" ? "bg-yellow-100 text-yellow-700 border-0" :
          "bg-red-100 text-red-600 border-0"
        }>
          {doctor.verificationStatus}
        </Badge>
        {doctor.verificationStatus === "pending" && (
          <div className="flex gap-1">
            <Button size="sm" variant="outline" onClick={() => onVerify(doctor.id, "verified")} className="h-7 px-2 text-xs text-green-600 border-green-200 hover:bg-green-50">
              <CheckCircle className="w-3 h-3 mr-1" /> Approve
            </Button>
            <Button size="sm" variant="outline" onClick={() => onVerify(doctor.id, "suspended")} className="h-7 px-2 text-xs text-red-500 border-red-200 hover:bg-red-50">
              <XCircle className="w-3 h-3 mr-1" /> Reject
            </Button>
          </div>
        )}
        {doctor.verificationStatus === "verified" && (
          <Button size="sm" variant="outline" onClick={() => onVerify(doctor.id, "suspended")} className="h-7 px-2 text-xs text-red-500 border-red-200 hover:bg-red-50">
            Suspend
          </Button>
        )}
        {doctor.verificationStatus === "suspended" && (
          <Button size="sm" variant="outline" onClick={() => onVerify(doctor.id, "verified")} className="h-7 px-2 text-xs text-green-600 border-green-200 hover:bg-green-50">
            Reinstate
          </Button>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const navigate = router.push;
  const { toast } = useToast();
  const [tab, setTab] = useState("overview");
  const [period, setPeriod] = useState("month");
  const [doctorFilter, setDoctorFilter] = useState("pending");

  const { data: stats } = useAdminStats();
  const { data: doctors } = useAdminDoctors({ status: doctorFilter });
  const { data: analytics } = useAdminAnalytics(period);
  const verifyDoc = useVerifyDoctor();

  if (!user || user.role !== "admin") {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <AlertTriangle className="w-12 h-12 mx-auto text-yellow-400 mb-4" />
        <p className="text-gray-600">Admin access required.</p>
        <Button onClick={() => navigate("/")} className="mt-4">Go Home</Button>
      </div>
    );
  }

  async function handleVerify(doctorId: number, status: string) {
    try {
      await verifyDoc.mutateAsync({ doctorId, status });
      toast({ title: `Doctor ${status}` });
    } catch (e) {
      toast({ title: "Error", description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
    }
  }

  const analyticsData = analytics as {
    appointmentsByDay?: { date: string; count: number; revenue: number }[];
    topSpecialties?: { specialty: string; count: number }[];
    topCities?: { city: string; count: number }[];
  } | undefined;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-500">Reserva Platform Management</p>
        </div>
        {(stats?.pendingVerifications ?? 0) > 0 && (
          <Badge className="bg-yellow-100 text-yellow-700 border-0">
            <AlertTriangle className="w-3 h-3 mr-1" />
            {stats?.pendingVerifications} pending verifications
          </Badge>
        )}
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mb-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="doctors">Doctors</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <StatCard title="Total Doctors" value={stats?.totalDoctors ?? 0} icon={Stethoscope} color="text-teal-600" />
            <StatCard title="Total Patients" value={stats?.totalPatients ?? 0} icon={Users} color="text-blue-600" />
            <StatCard title="Today's Appointments" value={stats?.todayAppointments ?? 0} icon={Calendar} color="text-purple-600" />
            <StatCard title="Pending Verification" value={stats?.pendingVerifications ?? 0} icon={AlertTriangle} color="text-yellow-600" />
            <StatCard title="Total Appointments" value={stats?.totalAppointments ?? 0} icon={BarChart3} color="text-indigo-600" />
            <StatCard title="Monthly Revenue" value={`${((stats?.monthlyRevenue as number) ?? 0).toFixed(0)} DZD`} icon={TrendingUp} color="text-green-600" />
          </div>

          {(stats?.pendingVerifications ?? 0) > 0 && (
            <Card className="border-yellow-200">
              <CardHeader>
                <CardTitle className="text-sm text-yellow-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Pending Doctor Verifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-3">{stats?.pendingVerifications} doctors awaiting review</p>
                <Button size="sm" onClick={() => setTab("doctors")} className="bg-teal-600 hover:bg-teal-700">
                  Review Now
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* DOCTORS */}
      {tab === "doctors" && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-800">Manage Doctors</h2>
            <Select value={doctorFilter} onValueChange={setDoctorFilter}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="verified">Verified</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
                <SelectItem value="">All</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Card>
            {(doctors?.doctors ?? []).length === 0 ? (
              <CardContent className="p-8 text-center text-gray-400">
                <Stethoscope className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p>No {doctorFilter} doctors found</p>
              </CardContent>
            ) : (
              (doctors?.doctors ?? []).map(doc => (
                <DoctorRow key={doc.id} doctor={doc} onVerify={handleVerify} />
              ))
            )}
          </Card>
        </div>
      )}

      {/* ANALYTICS */}
      {tab === "analytics" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">Platform Analytics</h2>
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Week</SelectItem>
                <SelectItem value="month">Month</SelectItem>
                <SelectItem value="year">Year</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {analyticsData?.appointmentsByDay && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Appointments Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={analyticsData.appointmentsByDay}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={d => d.slice(5)} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="count" stroke="#14b8a6" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {analyticsData?.topSpecialties && (
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader><CardTitle className="text-sm">Top Specialties</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {analyticsData.topSpecialties.map(s => (
                    <div key={s.specialty} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">{s.specialty}</span>
                      <Badge variant="outline">{s.count}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-sm">Top Cities</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {(analyticsData?.topCities ?? []).map(c => (
                    <div key={c.city} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">{c.city}</span>
                      <Badge variant="outline">{c.count}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
