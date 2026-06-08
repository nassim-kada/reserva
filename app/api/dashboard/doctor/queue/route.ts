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

    const rows = await Appointment.find({
      doctorId: doctor._id,
      scheduledDate: { $gte: startOfToday, $lt: endOfToday }
    }).populate('patientId', 'name phone').sort({ queueNumber: 1 });

    return NextResponse.json(rows.map((r: any) => ({
      id: r._id, queueNumber: r.queueNumber, patientName: r.patientId?.name,
      patientPhone: r.patientId?.phone, status: r.status,
      scheduledTime: r.scheduledTime, notes: r.notes,
      waitingSince: r.createdAt, appointmentId: r._id,
    })));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
