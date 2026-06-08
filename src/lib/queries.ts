"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./api";
import type { Lang } from "./lang-context";

export function localizedSpecialtyName(s: Specialty, lang: Lang): string {
  if (lang === "ar") return s.nameAr ?? s.name;
  if (lang === "fr") return s.nameFr ?? s.name;
  return s.name;
}
export function localizedDoctorSpecialty(d: Doctor, lang: Lang): string {
  if (lang === "ar") return d.specialtyAr ?? d.specialty;
  if (lang === "fr") return d.specialtyFr ?? d.specialty;
  return d.specialty;
}

// ── Types ──────────────────────────────────────────────────────────────────
export interface Doctor {
  id: number; userId: number; specialtyId: number; name: string; specialty: string;
  specialtyAr?: string | null; specialtyFr?: string | null;
  clinicName?: string | null; city: string; address?: string | null; phone?: string | null;
  avatarUrl?: string | null; rating: number; reviewCount: number;
  consultationFee?: number | null; isOpen: boolean; currentQueueSize: number;
  estimatedWaitMinutes: number; verificationStatus: string; bio?: string | null;
  latitude?: number | null; longitude?: number | null;
  dailyPatientLimit?: number | null; isDailyLimitReached?: boolean;
  workingHours?: WorkingHour[]; recentReviews?: Review[]; isFavorited?: boolean;
}
export interface WorkingHour { dayOfWeek: number; openTime: string; closeTime: string; isOff: boolean; }
export interface Specialty { id: number; name: string; nameAr?: string | null; nameFr?: string | null; icon?: string | null; doctorCount: number; }
export interface DoctorSettings {
  consultationFee: number | null; consultationDurationMinutes: number;
  isAcceptingPatients: boolean; bio: string | null; workingHours: WorkingHour[];
  specialtyId: number | null; specialty: string | null;
  clinicName: string | null; city: string | null; address: string | null;
  phone: string | null;
  latitude: number | null; longitude: number | null;
  dailyPatientLimit: number | null;
}
export interface Appointment {
  id: number; patientId: number; doctorId: number; scheduledDate: string;
  scheduledTime?: string | null; queueNumber?: number | null; status: string; type: string;
  notes?: string | null; consultationFee?: number | null; createdAt: string;
  doctorName: string; clinicName?: string | null; specialty: string;
  confirmationStatus?: string | null; confirmationSentAt?: string | null;
}
export interface Review {
  id: number; patientId: number; doctorId: number; rating: number;
  comment?: string | null; createdAt: string; patientName: string;
}
export interface QueueItem {
  id: number; queueNumber: number; patientName: string; patientPhone?: string | null;
  status: string; scheduledTime?: string | null; notes?: string | null;
  waitingSince: string; appointmentId: number;
}
export interface DoctorOverview {
  todayTotal: number; todayCompleted: number; todayWaiting: number; todayMissed: number;
  todayRevenue: number; avgConsultationMinutes: number;
  currentPatient: QueueItem | null; nextPatient: QueueItem | null;
  isAcceptingPatients: boolean;
}

// ── Specialties ────────────────────────────────────────────────────────────
export const useSpecialties = () =>
  useQuery({ queryKey: ["specialties"], queryFn: () => apiFetch<Specialty[]>("/specialties") });

// ── Doctors ────────────────────────────────────────────────────────────────
export const useDoctors = (params?: Record<string, string>) =>
  useQuery({
    queryKey: ["doctors", params],
    queryFn: () => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return apiFetch<{ doctors: Doctor[]; total: number; page: number; totalPages: number }>(`/doctors${qs}`);
    },
  });

export const useFeaturedDoctors = () =>
  useQuery({ queryKey: ["doctors", "featured"], queryFn: () => apiFetch<Doctor[]>("/doctors/featured") });

export const useMapDoctors = () =>
  useQuery({
    queryKey: ["doctors", "map"],
    queryFn: () => apiFetch<{ doctors: Doctor[]; total: number; page: number; totalPages: number }>("/doctors?limit=50"),
    select: (data) => data.doctors.filter(d => d.latitude != null && d.longitude != null),
  });

export const useDoctor = (id: number | null) =>
  useQuery({
    queryKey: ["doctor", id],
    queryFn: () => apiFetch<Doctor>(`/doctors/${id}`),
    enabled: id != null,
  });

export const useAvailability = (doctorId: number | null, date: string) =>
  useQuery({
    queryKey: ["availability", doctorId, date],
    queryFn: () => apiFetch<{ time: string; available: boolean }[]>(`/doctors/${doctorId}/availability?date=${date}`),
    enabled: doctorId != null,
  });

export const useQueueStatus = (doctorId: number | null) =>
  useQuery({
    queryKey: ["queue-status", doctorId],
    queryFn: () => apiFetch<{ doctorId: number; isOpen: boolean; currentNumber: number; totalWaiting: number; estimatedWaitMinutes: number; lastUpdated: string }>(`/doctors/${doctorId}/queue-status`),
    enabled: doctorId != null,
    refetchInterval: 30000,
  });

// ── Appointments ────────────────────────────────────────────────────────────
export const useAppointments = (status?: string) =>
  useQuery({
    queryKey: ["appointments", status],
    queryFn: () => {
      const qs = status ? `?status=${status}` : "";
      return apiFetch<Appointment[]>(`/appointments${qs}`);
    },
  });

export const useBookAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { doctorId: number; scheduledDate: string; scheduledTime?: string; notes?: string }) =>
      apiFetch<Appointment>("/appointments", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  });
};

export const useCancelAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiFetch<Appointment>(`/appointments/${id}/cancel`, { method: "POST" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  });
};

export const useRespondConfirmation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, confirmed }: { id: number; confirmed: boolean }) =>
      apiFetch<Appointment>(`/appointments/${id}/respond-confirmation`, { method: "POST", body: JSON.stringify({ confirmed }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  });
};

export const useRequestConfirmation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (appointmentId: number) =>
      apiFetch<{ message: string; appointmentId: number }>(`/dashboard/doctor/appointments/${appointmentId}/request-confirmation`, { method: "POST" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dashboard"] }),
  });
};

export const useJoinQueue = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { doctorId: number; notes?: string }) =>
      apiFetch<Appointment>("/queue/join", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["appointments"] }); qc.invalidateQueries({ queryKey: ["queue-status"] }); },
  });
};

// ── Favorites ───────────────────────────────────────────────────────────────
export const useFavorites = () =>
  useQuery({ queryKey: ["favorites"], queryFn: () => apiFetch<Doctor[]>("/users/favorites") });

export const useAddFavorite = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (doctorId: number) => apiFetch("/users/favorites", { method: "POST", body: JSON.stringify({ doctorId }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["favorites"] }); qc.invalidateQueries({ queryKey: ["doctor"] }); },
  });
};

export const useRemoveFavorite = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (doctorId: number) => apiFetch(`/users/favorites/${doctorId}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["favorites"] }); qc.invalidateQueries({ queryKey: ["doctor"] }); },
  });
};

// ── Reviews ─────────────────────────────────────────────────────────────────
export const useReviews = (doctorId: number | null) =>
  useQuery({
    queryKey: ["reviews", doctorId],
    queryFn: () => apiFetch<Review[]>(`/reviews/doctor/${doctorId}`),
    enabled: doctorId != null,
  });

export const useAddReview = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { doctorId: number; appointmentId?: number; rating: number; comment?: string }) =>
      apiFetch<Review>("/reviews", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ["reviews", vars.doctorId] }),
  });
};

// ── Doctor Dashboard ────────────────────────────────────────────────────────
export const useDoctorOverview = () =>
  useQuery({ queryKey: ["dashboard", "overview"], queryFn: () => apiFetch<DoctorOverview>("/dashboard/doctor/overview"), refetchInterval: 15000 });

export const useDoctorQueue = () =>
  useQuery({ queryKey: ["dashboard", "queue"], queryFn: () => apiFetch<QueueItem[]>("/dashboard/doctor/queue"), refetchInterval: 15000 });

export const useDoctorAnalytics = (period: string) =>
  useQuery({ queryKey: ["dashboard", "analytics", period], queryFn: () => apiFetch<Record<string, unknown>>(`/dashboard/doctor/analytics?period=${period}`) });

export const useDoctorSettings = (enabled = true) =>
  useQuery({ queryKey: ["dashboard", "settings"], queryFn: () => apiFetch<DoctorSettings>("/dashboard/doctor/settings"), enabled });

export const useUpdateStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, notes }: { id: number; status: string; notes?: string }) =>
      apiFetch<Appointment>(`/dashboard/doctor/appointments/${id}/status`, { method: "PATCH", body: JSON.stringify({ status, notes }) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["dashboard"] }); },
  });
};

export const useCallNext = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (feeCharged?: number) => apiFetch<QueueItem>("/dashboard/doctor/call-next", {
      method: "POST",
      body: JSON.stringify({ feeCharged: feeCharged ?? null }),
    }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dashboard"] }),
  });
};

export const useUpdateDoctorSettings = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Record<string, unknown>) =>
      apiFetch<Record<string, unknown>>("/dashboard/doctor/settings", { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["dashboard", "settings"] }),
  });
};

// ── Messages ─────────────────────────────────────────────────────────────────
export interface AppointmentMessage {
  id: number;
  appointmentId: number;
  senderId: number;
  senderRole: "doctor" | "patient";
  senderName: string;
  body: string;
  createdAt: string;
}

export const useAppointmentMessages = (appointmentId: number | null) =>
  useQuery({
    queryKey: ["messages", appointmentId],
    queryFn: () => apiFetch<AppointmentMessage[]>(`/appointments/${appointmentId}/messages`),
    enabled: appointmentId != null,
    refetchInterval: 10000,
  });

export const useSendMessage = (appointmentId: number) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: string) =>
      apiFetch<AppointmentMessage>(`/appointments/${appointmentId}/messages`, {
        method: "POST",
        body: JSON.stringify({ body }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["messages", appointmentId] }),
  });
};

// ── Patient Records ─────────────────────────────────────────────────────────
export interface PatientRecord {
  patientId: number;
  patientName: string;
  patientPhone: string | null;
  visitCount: number;
  completedCount: number;
  lastVisit: string;
  firstVisit: string;
}

export interface PatientHistoryAppointment {
  id: number;
  scheduledDate: string;
  scheduledTime: string | null;
  queueNumber: number | null;
  status: string;
  type: string;
  notes: string | null;
  consultationFee: number | null;
  createdAt: string;
  patientName: string;
  patientPhone: string | null;
}

export interface PatientHistoryPrescription {
  id: number;
  doctorId: number;
  patientName: string;
  patientAge: number | null;
  patientGender: string | null;
  patientWeight: string | null;
  diagnosis: string | null;
  medications: { name: string; dosage: string; duration: string; quantity?: string }[];
  prescriptionDate: string;
  notes: string | null;
  createdAt: string;
}

export interface PatientHistory {
  patient: { id: number; name: string | null; phone: string | null };
  appointments: PatientHistoryAppointment[];
  prescriptions: PatientHistoryPrescription[];
}

export const useDoctorPatients = (params: { q?: string; date?: string; month?: number; year?: number }) =>
  useQuery({
    queryKey: ["dashboard", "patients", params],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (params.q) qs.set("q", params.q);
      if (params.date) qs.set("date", params.date);
      if (params.month != null) qs.set("month", String(params.month));
      if (params.year != null) qs.set("year", String(params.year));
      const str = qs.toString();
      return apiFetch<PatientRecord[]>(`/dashboard/doctor/patients${str ? "?" + str : ""}`);
    },
  });

export const usePatientHistory = (patientId: number | null) =>
  useQuery({
    queryKey: ["dashboard", "patient-history", patientId],
    queryFn: () => apiFetch<PatientHistory>(`/dashboard/doctor/patients/${patientId}/history`),
    enabled: patientId != null,
  });

// ── Admin ────────────────────────────────────────────────────────────────────
export const useAdminStats = () =>
  useQuery({ queryKey: ["admin", "stats"], queryFn: () => apiFetch<Record<string, number>>("/admin/stats") });

export const useAdminDoctors = (params?: Record<string, string>) =>
  useQuery({
    queryKey: ["admin", "doctors", params],
    queryFn: () => {
      const qs = params ? "?" + new URLSearchParams(params).toString() : "";
      return apiFetch<{ doctors: Doctor[]; total: number; page: number; totalPages: number }>(`/admin/doctors${qs}`);
    },
  });

export const useVerifyDoctor = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ doctorId, status }: { doctorId: number; status: string }) =>
      apiFetch<Doctor>(`/admin/doctors/${doctorId}/verify`, { method: "POST", body: JSON.stringify({ status }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "doctors"] }),
  });
};

export const useAdminAnalytics = (period: string) =>
  useQuery({ queryKey: ["admin", "analytics", period], queryFn: () => apiFetch<Record<string, unknown>>(`/admin/analytics?period=${period}`) });
