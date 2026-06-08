"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, X, Star, ChevronRight, Stethoscope, Bell, CheckCircle, XCircle, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAppointments, useCancelAppointment, useAddReview, useRespondConfirmation, type Appointment } from "@/lib/queries";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/lib/lang-context";
import { MessageThread } from "@/components/message-thread";

const STATUS_COLORS: Record<string, string> = {
  confirmed: "bg-blue-100 text-blue-700",
  pending: "bg-yellow-100 text-yellow-700",
  in_progress: "bg-teal-100 text-teal-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-gray-100 text-gray-500",
  missed: "bg-red-100 text-red-600",
};

function ConfirmationBanner({ appt, onRespond, isPending }: { appt: Appointment; onRespond: (confirmed: boolean) => void; isPending: boolean }) {
  return (
    <div className="mb-3 rounded-xl bg-amber-50 border border-amber-200 p-3">
      <div className="flex items-start gap-2">
        <Bell className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-semibold text-amber-800">Appointment confirmation request</p>
          <p className="text-xs text-amber-700 mt-0.5">
            Your doctor is asking whether you will still attend your appointment on {appt.scheduledDate}{appt.scheduledTime ? ` at ${appt.scheduledTime}` : ""}.
          </p>
          <div className="flex gap-2 mt-2">
            <Button
              size="sm"
              disabled={isPending}
              className="h-8 bg-green-600 hover:bg-green-700 text-white text-xs"
              onClick={() => onRespond(true)}
            >
              <CheckCircle className="w-3 h-3 mr-1" /> Yes, I'll attend
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={isPending}
              className="h-8 border-red-300 text-red-600 hover:bg-red-50 text-xs"
              onClick={() => onRespond(false)}
            >
              <XCircle className="w-3 h-3 mr-1" /> No, cancel it
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AppointmentCard({ appt, onCancel, onReview, onRespond, respondPending, onMessage }: {
  appt: Appointment;
  onCancel: () => void;
  onReview: () => void;
  onRespond: (confirmed: boolean) => void;
  respondPending: boolean;
  onMessage: () => void;
}) {
  const { t } = useLang();
  const canCancel = ["pending", "confirmed"].includes(appt.status);
  const canReview = appt.status === "completed";
  const needsConfirmation = appt.confirmationStatus === "pending" && canCancel;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{appt.doctorName}</h3>
          <p className="text-sm text-teal-600">{appt.specialty}</p>
          {appt.clinicName && <p className="text-xs text-gray-500">{appt.clinicName}</p>}
        </div>
        <Badge className={STATUS_COLORS[appt.status] + " border-0 capitalize"}>
          {appt.status.replace("_", " ")}
        </Badge>
      </div>

      {needsConfirmation && (
        <ConfirmationBanner appt={appt} onRespond={onRespond} isPending={respondPending} />
      )}

      <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{appt.scheduledDate}</span>
        {appt.scheduledTime && <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{appt.scheduledTime}</span>}
        {appt.queueNumber && <span className="flex items-center gap-1"># Queue {appt.queueNumber}</span>}
        {appt.type === "walk_in" && <Badge variant="outline" className="text-xs">Walk-in</Badge>}
      </div>
      {appt.notes && <p className="text-xs text-gray-400 bg-gray-50 rounded-lg p-2 mb-3">{appt.notes}</p>}
      {appt.consultationFee && <p className="text-sm text-gray-600 mb-3">{t("fee")}: <span className="font-medium">{appt.consultationFee} DZD</span></p>}

      {appt.confirmationStatus === "confirmed" && canCancel && (
        <p className="text-xs text-green-600 flex items-center gap-1 mb-2">
          <CheckCircle className="w-3 h-3" /> You confirmed attendance
        </p>
      )}

      <div className="flex gap-2 flex-wrap">
        <Button
          variant="outline"
          size="sm"
          onClick={onMessage}
          className="text-teal-600 border-teal-200 hover:bg-teal-50"
        >
          <MessageCircle className="w-3 h-3 mr-1" /> Messages
        </Button>
        {canCancel && (
          <Button variant="outline" size="sm" onClick={onCancel} className="text-red-500 border-red-200 hover:bg-red-50">
            <X className="w-3 h-3 mr-1" /> {t("cancelAppointment")}
          </Button>
        )}
        {canReview && (
          <Button variant="outline" size="sm" onClick={onReview} className="text-teal-600 border-teal-200 hover:bg-teal-50">
            <Star className="w-3 h-3 mr-1" /> {t("leaveReview")}
          </Button>
        )}
      </div>
    </div>
  );
}

export default function AppointmentsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const navigate = router.push;
  const { toast } = useToast();
  const { t } = useLang();
  const [tab, setTab] = useState("upcoming");
  const [reviewAppt, setReviewAppt] = useState<Appointment | null>(null);
  const [msgAppt, setMsgAppt] = useState<Appointment | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const { data: appointments, isLoading } = useAppointments();
  const cancelAppt = useCancelAppointment();
  const addReview = useAddReview();
  const respondConfirmation = useRespondConfirmation();

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <Stethoscope className="w-12 h-12 mx-auto text-gray-300 mb-4" />
        <h2 className="text-xl font-bold text-gray-800 mb-2">{t("signIn")}</h2>
        <Button onClick={() => navigate("/login")} className="bg-teal-600 hover:bg-teal-700 mt-4">{t("signIn")}</Button>
      </div>
    );
  }

  const upcoming = (appointments ?? []).filter(a => ["pending", "confirmed", "in_progress"].includes(a.status));
  const past = (appointments ?? []).filter(a => ["completed", "cancelled", "missed"].includes(a.status));
  const shown = tab === "upcoming" ? upcoming : past;

  const pendingConfirmations = upcoming.filter(a => a.confirmationStatus === "pending");

  async function handleCancel(id: number) {
    try {
      await cancelAppt.mutateAsync(id);
      toast({ title: t("cancelAppointment") });
    } catch (e) {
      toast({ title: t("error"), description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
    }
  }

  async function handleRespond(id: number, confirmed: boolean) {
    try {
      await respondConfirmation.mutateAsync({ id, confirmed });
      toast({
        title: confirmed ? "Attendance confirmed!" : "Appointment cancelled",
        description: confirmed ? "Your doctor has been notified." : "Your appointment has been cancelled.",
      });
    } catch (e) {
      toast({ title: t("error"), description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
    }
  }

  async function handleReview() {
    if (!reviewAppt) return;
    try {
      await addReview.mutateAsync({ doctorId: reviewAppt.doctorId, appointmentId: reviewAppt.id, rating, comment });
      toast({ title: t("leaveReview") });
      setReviewAppt(null);
      setComment("");
      setRating(5);
    } catch (e) {
      toast({ title: t("error"), description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">{t("myAppointments")}</h1>
        <Button onClick={() => navigate("/doctors")} size="sm" className="bg-teal-600 hover:bg-teal-700">
          {t("bookAppointment")} <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>

      {pendingConfirmations.length > 0 && (
        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <p className="text-sm text-amber-800 font-medium">
            You have {pendingConfirmations.length} confirmation request{pendingConfirmations.length > 1 ? "s" : ""} to respond to.
          </p>
        </div>
      )}

      <Tabs value={tab} onValueChange={setTab} className="mb-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="upcoming">{t("upcoming")} ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">{t("past")} ({past.length})</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-36 bg-gray-100 rounded-2xl animate-pulse" />)}</div>
      ) : shown.length === 0 ? (
        <div className="text-center py-16">
          <Calendar className="w-12 h-12 mx-auto text-gray-200 mb-3" />
          <p className="font-medium text-gray-500">{tab === "upcoming" ? t("noUpcoming") : t("noPast")}</p>
          {tab === "upcoming" && (
            <Button onClick={() => navigate("/doctors")} size="sm" className="mt-4 bg-teal-600 hover:bg-teal-700">{t("findDoctors")}</Button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map(appt => (
            <AppointmentCard
              key={appt.id}
              appt={appt}
              onCancel={() => handleCancel(appt.id)}
              onReview={() => setReviewAppt(appt)}
              onRespond={(confirmed) => handleRespond(appt.id, confirmed)}
              respondPending={respondConfirmation.isPending}
              onMessage={() => setMsgAppt(appt)}
            />
          ))}
        </div>
      )}

      {/* Messages dialog */}
      <Dialog open={!!msgAppt} onOpenChange={() => setMsgAppt(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-teal-600" />
              Messages — {msgAppt?.doctorName}
            </DialogTitle>
          </DialogHeader>
          {msgAppt && <MessageThread appointmentId={msgAppt.id} />}
        </DialogContent>
      </Dialog>

      {/* Review dialog */}
      <Dialog open={!!reviewAppt} onOpenChange={() => setReviewAppt(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("leaveReview")} — {reviewAppt?.doctorName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Rating</label>
              <div className="flex gap-2 mt-2">
                {[1,2,3,4,5].map(i => (
                  <button key={i} onClick={() => setRating(i)}>
                    <Star className={`w-7 h-7 transition-colors ${i <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200 hover:text-yellow-300"}`} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">{t("notes")}</label>
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Share your experience..."
                rows={3}
                className="mt-1 w-full rounded-lg border border-gray-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setReviewAppt(null)}>{t("cancel")}</Button>
              <Button className="flex-1 bg-teal-600 hover:bg-teal-700" onClick={handleReview} disabled={addReview.isPending}>
                {addReview.isPending ? "..." : "Submit"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
