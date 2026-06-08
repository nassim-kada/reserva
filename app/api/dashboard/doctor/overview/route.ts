import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { Doctor, Appointment } from "@workspace/db";
import { getUserFromRequest } from "@/../lib/auth";

export async function GET(req: Request) {
  try {
    await dbConnect();
    const userPayload = getUserFromRequest(req);
    if (!userPayload || userPayload.role !== "doctor") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const doctor = await Doctor.findOne({ userId: userPayload.id });
    if (!doctor) return NextResponse.json({ error: "Doctor profile not found" }, { status: 404 });

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    const todayAppts = await Appointment.find({
      doctorId: doctor._id,
      scheduledDate: { $gte: startOfToday, $lt: endOfToday }
    }).populate('patientId', 'name phone');

    const total = todayAppts.length;
    const completedAppts = todayAppts.filter(a => a.status === 'completed');
    const completed = completedAppts.length;
    const waiting = todayAppts.filter(a => a.status === 'confirmed' || a.status === 'pending').length;
    const missed = todayAppts.filter(a => a.status === 'missed').length;
    const revenue = completedAppts.reduce((acc, a) => acc + (a.consultationFee || 0), 0);

    const inProgressDoc = todayAppts.find(a => a.status === 'in_progress');
    const nextUpDoc = todayAppts.filter(a => a.status === 'confirmed').sort((a, b) => (a.queueNumber || 0) - (b.queueNumber || 0))[0];

    const avgMinutes = completed > 0 ? doctor.consultationDurationMinutes : 0;

    const mapAppt = (a: any, status: string) => ({
      id: a._id, queueNumber: a.queueNumber,
      patientName: a.patientId?.name, patientPhone: a.patientId?.phone,
      status, scheduledTime: a.scheduledTime,
      notes: a.notes, waitingSince: a.createdAt,
      appointmentId: a._id,
    });

    return NextResponse.json({
      todayTotal: total,
      todayCompleted: completed,
      todayWaiting: waiting,
      todayMissed: missed,
      todayRevenue: revenue,
      avgConsultationMinutes: avgMinutes,
      currentPatient: inProgressDoc ? mapAppt(inProgressDoc, "in_progress") : null,
      nextPatient: nextUpDoc ? mapAppt(nextUpDoc, "waiting") : null,
      isAcceptingPatients: doctor.isAcceptingPatients,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
