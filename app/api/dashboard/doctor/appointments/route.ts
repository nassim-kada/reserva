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

    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const status = searchParams.get("status");
    
    let startOfDay = new Date();
    if (date) startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setDate(endOfDay.getDate() + 1);

    const query: any = { doctorId: doctor._id, scheduledDate: { $gte: startOfDay, $lt: endOfDay } };
    if (status) query.status = status;

    const rows = await Appointment.find(query)
      .populate('patientId', 'name')
      .populate({ path: 'doctorId', populate: { path: 'userId specialtyId', select: 'name' } })
      .sort({ queueNumber: 1 });

    return NextResponse.json(rows.map((r: any) => ({
      id: r._id, patientId: r.patientId?._id,
      doctorId: r.doctorId?._id, scheduledDate: r.scheduledDate?.toISOString().split('T')[0],
      scheduledTime: r.scheduledTime, queueNumber: r.queueNumber,
      status: r.status, type: r.type,
      notes: r.notes, consultationFee: r.consultationFee,
      createdAt: r.createdAt, doctorName: r.doctorId?.userId?.name,
      clinicName: r.doctorId?.clinicName, specialty: r.doctorId?.specialtyId?.name,
    })));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
