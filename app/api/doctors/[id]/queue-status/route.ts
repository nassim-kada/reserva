import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { Doctor, Appointment, WorkingHours } from "@workspace/db";
import { computeIsOpen, getAlgeriaTime } from "@/../lib/open-hours";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const resolvedParams = await params;
    const doctorId = resolvedParams.id;
    const doctor = await Doctor.findById(doctorId);
    
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const { dayOfWeek } = getAlgeriaTime();
    const [todayCount, wh] = await Promise.all([
      Appointment.countDocuments({
        doctorId,
        scheduledDate: { $gte: startOfDay, $lt: endOfDay },
        status: { $nin: ["cancelled", "missed"] }
      }),
      WorkingHours.findOne({ doctorId, dayOfWeek })
    ]);

    const isOpenNow = computeIsOpen(wh ?? null);
    const isDailyLimitReached = doctor.dailyPatientLimit != null && todayCount >= doctor.dailyPatientLimit;

    return NextResponse.json({
      doctorId,
      isOpen: isOpenNow,
      currentNumber: Math.max(0, (doctor.currentQueueSize || 0) - 1),
      totalWaiting: doctor.currentQueueSize || 0,
      estimatedWaitMinutes: doctor.estimatedWaitMinutes || 0,
      isDailyLimitReached,
      lastUpdated: new Date().toISOString(),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
