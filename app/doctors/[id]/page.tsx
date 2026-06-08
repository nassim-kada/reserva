"use client";
import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { MapPin, Star, Clock, Phone, Heart, ChevronLeft, Calendar, Users, CheckCircle, Stethoscope } from "lucide-react";
import { DoctorMap } from "@/components/doctor-map";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useDoctor, useAvailability, useQueueStatus, useBookAppointment, useJoinQueue, useAddFavorite, useRemoveFavorite, useReviews, useAddReview } from "@/lib/queries";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/lib/lang-context";
import { DAY_NAMES } from "@/lib/i18n";
import { useQueueSSE } from "@/hooks/use-queue-sse";
import { localizedDoctorSpecialty } from "@/lib/queries";

function StarRating({ rating, count, reviewLabel }: { rating: number; count: number; reviewLabel: string }) {
  return (
    <div className="flex items-center gap-1.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={`w-4 h-4 ${i <= Math.round(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`} />
      ))}
      <span className="text-sm font-semibold text-gray-800">{Number(rating).toFixed(1)}</span>
      <span className="text-sm text-gray-400">({count} {reviewLabel})</span>
    </div>
  );
}

export default function DoctorProfilePage() {
  const params = useParams<{ id: string }>();
  const doctorId = parseInt(params.id ?? "0", 10);
  const router = useRouter();
  const navigate = router.push;
  const { user } = useAuth();
  const { toast } = useToast();
  const { t, lang } = useLang();

  const [showBooking, setShowBooking] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedTime, setSelectedTime] = useState("");
  const [notes, setNotes] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewComment, setReviewComment] = useState("");

  const { data: doctor, isLoading } = useDoctor(doctorId);
  const { data: availability } = useAvailability(doctorId, selectedDate);
  const { data: queueStatus } = useQueueStatus(doctorId);
  const { data: allReviews } = useReviews(doctorId);
  const addReview = useAddReview();

  useQueueSSE(doctorId || null);

  const bookAppt = useBookAppointment();
  const joinQueue = useJoinQueue();
  const addFav = useAddFavorite();
  const removeFav = useRemoveFavorite();

  async function handleBook() {
    if (!user) { navigate("/login"); return; }
    try {
      await bookAppt.mutateAsync({ doctorId, scheduledDate: selectedDate, scheduledTime: selectedTime || undefined, notes: notes || undefined });
      toast({ title: t("appointmentBooked"), description: t("appointmentBookedDesc") });
      setShowBooking(false);
      navigate("/appointments");
    } catch (e) {
      toast({ title: t("error"), description: e instanceof Error ? e.message : "Failed to book", variant: "destructive" });
    }
  }

  async function handleJoinQueue() {
    if (!user) { navigate("/login"); return; }
    try {
      await joinQueue.mutateAsync({ doctorId, notes: notes || undefined });
      toast({ title: t("joinQueue"), description: t("joinQueueDesc") });
      navigate("/appointments");
    } catch (e) {
      toast({ title: t("error"), description: e instanceof Error ? e.message : "Failed to join queue", variant: "destructive" });
    }
  }

  async function handleToggleFavorite() {
    if (!user) { navigate("/login"); return; }
    try {
      if (doctor?.isFavorited) {
        await removeFav.mutateAsync(doctorId);
        toast({ title: t("removedFavorite") });
      } else {
        await addFav.mutateAsync(doctorId);
        toast({ title: t("addedFavorite") });
      }
    } catch (e) {
      toast({ title: t("error"), description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
    }
  }

  if (isLoading) return (
    <div className="max-w-3xl mx-auto px-4 py-8 animate-pulse">
      <div className="h-48 bg-gray-100 rounded-2xl mb-4" />
      <div className="h-8 bg-gray-100 rounded mb-2 w-1/2" />
      <div className="h-4 bg-gray-100 rounded w-1/3" />
    </div>
  );
  if (!doctor) return <div className="text-center py-16 text-gray-400">Doctor not found</div>;

  const todayDow = new Date().getDay();

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(-1 as never)} className="mb-4 text-gray-500">
        <ChevronLeft className="w-4 h-4 mr-1" /> {t("back")}
      </Button>

      {/* Header card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4">
        <div className="h-32 bg-gradient-to-br from-navy-700 via-teal-600 to-mint-500" />
        <div className="px-6 pb-6">
          <div className="flex items-end justify-between -mt-12 mb-4">
            <div className="w-20 h-20 rounded-xl bg-white shadow-md border-2 border-white flex items-center justify-center text-3xl font-bold text-teal-600">
              {doctor.avatarUrl ? <img src={doctor.avatarUrl} alt={doctor.name} className="w-full h-full object-cover rounded-xl" /> : doctor.name.charAt(0)}
            </div>
            <button onClick={handleToggleFavorite} className={`p-2 rounded-full transition-colors ${doctor.isFavorited ? "text-red-500" : "text-gray-300 hover:text-red-400"}`}>
              <Heart className="w-6 h-6" fill={doctor.isFavorited ? "currentColor" : "none"} />
            </button>
          </div>
          <h1 className="text-xl font-bold text-gray-900">{doctor.name}</h1>
          <p className="text-teal-600 font-medium">{localizedDoctorSpecialty(doctor, lang)}</p>
          {doctor.clinicName && <p className="text-sm text-gray-500 mt-1">{doctor.clinicName}</p>}
          <div className="flex flex-wrap items-center gap-3 mt-3">
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <MapPin className="w-4 h-4" /> {doctor.city}
              {doctor.address && `, ${doctor.address}`}
            </div>
            {doctor.phone && (
              <div className="flex items-center gap-1 text-sm text-gray-500">
                <Phone className="w-4 h-4" /> {doctor.phone}
              </div>
            )}
          </div>
          <div className="mt-3">
            <StarRating rating={doctor.rating} count={doctor.reviewCount} reviewLabel={t("reviews")} />
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            <Badge variant={doctor.isOpen ? "default" : "secondary"} className={doctor.isOpen ? "bg-green-100 text-green-700 hover:bg-green-100" : ""}>
              {doctor.isOpen ? t("openNow") : t("closed")}
            </Badge>
            {doctor.isDailyLimitReached && (
              <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
                {t("fullyBooked")} Today
              </Badge>
            )}
            {doctor.verificationStatus === "verified" && (
              <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
                <CheckCircle className="w-3 h-3 mr-1" /> {t("verified")}
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Queue status (live via SSE) */}
      {doctor.isOpen && (
        <div className="bg-gradient-to-r from-teal-50 to-mint-50 border border-teal-200 rounded-2xl p-4 mb-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-teal-800 flex items-center gap-2">
                <Users className="w-4 h-4" /> {t("liveQueueStatus")}
              </h3>
              <p className="text-sm text-teal-600 mt-1">
                ~{queueStatus?.estimatedWaitMinutes ?? doctor.estimatedWaitMinutes} {t("minWait")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 mb-6">
        <Button
          onClick={() => { if (!user) { navigate("/login"); return; } setShowBooking(true); }}
          disabled={!!doctor.isDailyLimitReached}
          className="flex-1 bg-teal-600 hover:bg-teal-700 h-11 disabled:opacity-50"
        >
          <Calendar className="w-4 h-4 mr-2" /> {t("bookAppointment")}
        </Button>
        {doctor.isOpen && !doctor.isDailyLimitReached && (
          <Button
            variant="outline"
            onClick={handleJoinQueue}
            disabled={joinQueue.isPending}
            className="flex-1 h-11 border-teal-300 text-teal-700 hover:bg-teal-50"
          >
            <Clock className="w-4 h-4 mr-2" /> {t("joinWalkInQueue")}
          </Button>
        )}
      </div>

      {/* Bio */}
      {doctor.bio && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2"><Stethoscope className="w-4 h-4 text-teal-500" /> {t("about")}</h3>
          <p className="text-sm text-gray-600 leading-relaxed">{doctor.bio}</p>
        </div>
      )}

      {/* Working Hours */}
      {doctor.workingHours && doctor.workingHours.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Clock className="w-4 h-4 text-teal-500" /> {t("workingHours")}</h3>
          <div className="space-y-2">
            {doctor.workingHours.map(wh => (
              <div key={wh.dayOfWeek} className={`flex justify-between items-center text-sm ${wh.dayOfWeek === todayDow ? "font-semibold text-teal-700" : "text-gray-600"}`}>
                <span className={`w-10 ${wh.dayOfWeek === todayDow ? "text-teal-700" : "text-gray-500"}`}>{DAY_NAMES[lang][wh.dayOfWeek]}</span>
                {wh.isOff ? <span className="text-gray-400">{t("closed")}</span> : <span>{wh.openTime} – {wh.closeTime}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Location Map */}
      {doctor.latitude && doctor.longitude && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-teal-500" /> {t("clinicLocation")}
          </h3>
          {doctor.city && (
            <p className="text-sm text-gray-500 mb-3">
              {doctor.clinicName ? `${doctor.clinicName}, ` : ""}{doctor.city}
              {doctor.address ? `, ${doctor.address}` : ""}
            </p>
          )}
          <DoctorMap
            doctors={[{ id: doctor.id, name: doctor.name, specialty: doctor.specialty, city: doctor.city, clinicName: doctor.clinicName, isOpen: doctor.isOpen, latitude: doctor.latitude, longitude: doctor.longitude }]}
            center={[doctor.latitude, doctor.longitude]}
            zoom={15}
            height="260px"
          />
        </div>
      )}

      {/* Recent Reviews — only visible to the doctor who owns the profile */}
      {doctor.recentReviews && doctor.recentReviews.length > 0 && user?.id === doctor.userId && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2"><Star className="w-4 h-4 text-teal-500" /> {t("patientReviews")}</h3>
          <div className="space-y-4">
            {doctor.recentReviews.map(r => (
              <div key={r.id} className="border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-800">{r.patientName ?? "Anonymous"}</span>
                  <div className="flex">
                    {[1,2,3,4,5].map(i => <Star key={i} className={`w-3 h-3 ${i <= r.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`} />)}
                  </div>
                </div>
                {r.comment && <p className="text-sm text-gray-500">{r.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Leave a Review */}
      {(() => {
        if (!user || user.role !== "patient") return null;
        const alreadyReviewed = allReviews?.some(r => r.patientId === user.id);
        if (alreadyReviewed) return (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
            <h3 className="font-semibold text-gray-800 mb-1 flex items-center gap-2">
              <Star className="w-4 h-4 text-teal-500" /> {t("leaveReview")}
            </h3>
            <p className="text-sm text-gray-400">{t("alreadyReviewed")}</p>
          </div>
        );
        return (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Star className="w-4 h-4 text-teal-500" /> {t("leaveReview")}
            </h3>
            <div className="flex items-center gap-1 mb-4">
              {[1,2,3,4,5].map(i => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setReviewRating(i)}
                  onMouseEnter={() => setReviewHover(i)}
                  onMouseLeave={() => setReviewHover(0)}
                  className="p-0.5 transition-transform hover:scale-110 focus:outline-none"
                >
                  <Star className={`w-8 h-8 transition-colors ${i <= (reviewHover || reviewRating) ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`} />
                </button>
              ))}
              {reviewRating > 0 && (
                <span className="ml-2 text-sm font-medium text-gray-600">
                  {["", t("terrible"), t("poor"), t("average"), t("good"), t("excellent")][reviewRating]}
                </span>
              )}
            </div>
            <Textarea
              value={reviewComment}
              onChange={e => setReviewComment(e.target.value)}
              placeholder={t("reviewPlaceholder")}
              className="text-sm mb-3"
              rows={3}
            />
            <Button
              className="w-full bg-teal-600 hover:bg-teal-700"
              disabled={reviewRating === 0 || addReview.isPending}
              onClick={async () => {
                try {
                  await addReview.mutateAsync({ doctorId, rating: reviewRating, comment: reviewComment || undefined });
                  toast({ title: t("reviewSubmitted") });
                  setReviewRating(0);
                  setReviewComment("");
                } catch (e) {
                  toast({ title: t("error"), description: e instanceof Error ? e.message : "Failed", variant: "destructive" });
                }
              }}
            >
              {addReview.isPending ? "..." : t("submitReview")}
            </Button>
          </div>
        );
      })()}

      {/* Booking Dialog */}
      <Dialog open={showBooking} onOpenChange={setShowBooking}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("bookWith")} {doctor.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">{t("date")}</label>
              <input
                type="date"
                value={selectedDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={e => { setSelectedDate(e.target.value); setSelectedTime(""); }}
                className="mt-1 w-full rounded-lg border border-gray-200 p-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            {availability && availability.length > 0 && (
              <div>
                <label className="text-sm font-medium text-gray-700">{t("time")}</label>
                <div className="mt-1 grid grid-cols-4 gap-2">
                  {availability.map(slot => (
                    <button
                      key={slot.time}
                      onClick={() => setSelectedTime(slot.time)}
                      disabled={!slot.available}
                      className={`py-1.5 px-2 text-xs rounded-lg border transition-colors ${selectedTime === slot.time ? "bg-teal-600 text-white border-teal-600" : slot.available ? "border-gray-200 hover:border-teal-300 text-gray-700" : "opacity-40 cursor-not-allowed text-gray-400"}`}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <label className="text-sm font-medium text-gray-700">{t("notes")}</label>
              <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder={t("notesPlaceholder")} className="mt-1 text-sm" rows={3} />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowBooking(false)}>{t("cancel")}</Button>
              <Button
                className="flex-1 bg-teal-600 hover:bg-teal-700"
                onClick={handleBook}
                disabled={bookAppt.isPending}
              >
                {bookAppt.isPending ? t("booking") : t("confirmBooking")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
