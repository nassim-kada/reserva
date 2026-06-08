import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { Doctor } from "@workspace/db";
import { fetchTodayHours, computeIsOpen } from "@/../lib/open-hours";

export async function GET() {
  try {
    await dbConnect();
    const rows = await Doctor.find({ verificationStatus: "verified" })
      .populate('userId', 'name')
      .populate('specialtyId')
      .sort({ rating: -1 })
      .limit(8);

    const docIds = rows.map(r => r._id.toString());
    const hoursMap = await fetchTodayHours(docIds);

    const doctors = rows.map(r => {
      const isOpen = computeIsOpen(hoursMap.get(r._id.toString()));
      return {
        id: r._id, userId: r.userId?._id, specialtyId: r.specialtyId?._id,
        name: r.userId?.name, specialty: r.specialtyId?.name,
        specialtyAr: r.specialtyId?.nameAr ?? null, specialtyFr: r.specialtyId?.nameFr ?? null,
        clinicName: r.clinicName ?? null, city: r.city, address: r.address ?? null,
        phone: r.phone ?? null, avatarUrl: r.avatarUrl ?? null,
        rating: r.rating ?? 0, reviewCount: r.reviewCount,
        consultationFee: r.consultationFee ?? null,
        isOpen,
        currentQueueSize: r.currentQueueSize,
        estimatedWaitMinutes: r.estimatedWaitMinutes,
        verificationStatus: r.verificationStatus, bio: r.bio ?? null,
        latitude: r.latitude ?? null, longitude: r.longitude ?? null,
        dailyPatientLimit: r.dailyPatientLimit ?? null,
        isDailyLimitReached: false, // simplified for featured
      };
    });

    return NextResponse.json(doctors);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
