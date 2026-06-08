import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { Appointment } from "@workspace/db";
import { getUserFromRequest } from "@/../lib/auth";

export async function GET(req: Request) {
  try {
    await dbConnect();
    const userPayload = getUserFromRequest(req);
    if (!userPayload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const appts = await Appointment.find({ patientId: userPayload.id })
      .populate({ path: 'doctorId', populate: { path: 'userId specialtyId', select: 'name' } })
      .sort({ createdAt: 1 });
      
    return NextResponse.json(appts.map((a: any) => ({
        id: a._id, patientId: a.patientId, doctorId: a.doctorId?._id,
        scheduledDate: a.scheduledDate?.toISOString().split('T')[0],
        scheduledTime: a.scheduledTime, queueNumber: a.queueNumber,
        status: a.status, type: a.type, notes: a.notes,
        consultationFee: a.consultationFee, createdAt: a.createdAt,
        doctorName: a.doctorId?.userId?.name, clinicName: a.doctorId?.clinicName,
        specialty: a.doctorId?.specialtyId?.name
    })));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
