import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { Doctor, Appointment, WorkingHours, Favorite } from "@workspace/db";
import { getUserFromRequest } from "@/../lib/auth";
import { computeIsOpen, getAlgeriaTime } from "@/../lib/open-hours";

function formatDoctor(row: any, isOpenOverride?: boolean) {
  return {
    id: row._id, userId: row.userId?._id, specialtyId: row.specialtyId?._id,
    name: row.userId?.name, specialty: row.specialtyId?.name,
    specialtyAr: row.specialtyId?.nameAr ?? null, specialtyFr: row.specialtyId?.nameFr ?? null,
    clinicName: row.clinicName ?? null, city: row.city, address: row.address ?? null,
    phone: row.phone ?? null, avatarUrl: row.avatarUrl ?? null,
    rating: row.rating ?? 0, reviewCount: row.reviewCount,
    consultationFee: row.consultationFee ?? null,
    isOpen: isOpenOverride ?? row.isOpen,
    currentQueueSize: row.currentQueueSize,
    estimatedWaitMinutes: row.estimatedWaitMinutes,
    verificationStatus: row.verificationStatus, bio: row.bio ?? null,
    latitude: row.latitude ?? null, longitude: row.longitude ?? null,
    dailyPatientLimit: row.dailyPatientLimit ?? null,
  };
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const resolvedParams = await params;
    const doctorId = resolvedParams.id;
    const row = await Doctor.findById(doctorId)
      .populate('userId', 'name phone')
      .populate('specialtyId');

    if (!row) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const [workingHours, todayCount] = await Promise.all([
      WorkingHours.find({ doctorId }),
      Appointment.countDocuments({
        doctorId,
        scheduledDate: { $gte: startOfDay, $lt: endOfDay },
        status: { $nin: ["cancelled", "missed"] }
      }),
    ]);

    const { dayOfWeek } = getAlgeriaTime();
    const todayWh = workingHours.find(wh => wh.dayOfWeek === dayOfWeek);
    const isOpenNow = computeIsOpen(todayWh ?? null);
    const isDailyLimitReached = row.dailyPatientLimit != null && todayCount >= row.dailyPatientLimit;

    let isFavorited = false;
    let isOwnerDoctor = false;
    const payload = getUserFromRequest(req);
    
    if (payload) {
      isOwnerDoctor = payload.role === "doctor" && payload.id === row.userId._id.toString();
      const fav = await Favorite.findOne({ userId: payload.id, doctorId });
      isFavorited = !!fav;
    }

    return NextResponse.json({
      ...formatDoctor(row, isOpenNow),
      isDailyLimitReached,
      workingHours: workingHours.map(wh => ({
        dayOfWeek: wh.dayOfWeek, openTime: wh.openTime, closeTime: wh.closeTime, isOff: wh.isOff,
      })),
      recentReviews: [],
      isFavorited,
      isOwnerDoctor
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
