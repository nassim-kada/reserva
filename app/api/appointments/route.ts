import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { Appointment, Doctor } from "@workspace/db";
import { getUserFromRequest } from "@/../lib/auth";

async function getCountForToday(doctorId: string): Promise<number> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  const count = await Appointment.countDocuments({
    doctorId,
    scheduledDate: { $gte: startOfDay, $lt: endOfDay },
    status: "pending"
  });
  return count + 1;
}

async function countTodayBookings(doctorId: string): Promise<number> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  const count = await Appointment.countDocuments({
    doctorId,
    scheduledDate: { $gte: startOfDay, $lt: endOfDay },
    status: { $nin: ["cancelled", "missed"] }
  });
  return count;
}

function formatAppt(a: any) {
  return {
    id: a._id, patientId: a.patientId?._id,
    doctorId: a.doctorId?._id, scheduledDate: a.scheduledDate?.toISOString().split('T')[0],
    scheduledTime: a.scheduledTime, queueNumber: a.queueNumber,
    status: a.status, type: a.type, notes: a.notes,
    consultationFee: a.consultationFee,
    confirmationStatus: a.confirmationStatus,
    confirmationSentAt: a.confirmationSentAt,
    createdAt: a.createdAt, doctorName: a.doctorId?.userId?.name,
    clinicName: a.doctorId?.clinicName, specialty: a.doctorId?.specialtyId?.name,
  };
}

export async function GET(req: Request) {
  try {
    await dbConnect();
    const user = getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const query: any = { patientId: user.id };
    if (status) query.status = status;

    const rows = await Appointment.find(query)
      .populate({ path: 'doctorId', populate: { path: 'userId specialtyId', select: 'name' } })
      .sort({ createdAt: 1 });
      
    return NextResponse.json(rows.map(formatAppt));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const user = getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { doctorId, scheduledDate, scheduledTime, notes } = body;
    
    if (!doctorId || !scheduledDate) {
      return NextResponse.json({ error: "doctorId and scheduledDate required" }, { status: 400 });
    }

    const doctor: any = await Doctor.findById(doctorId);
    if (!doctor) return NextResponse.json({ error: "Doctor not found" }, { status: 404 });

    if (doctor.dailyPatientLimit != null) {
      const todayCount = await countTodayBookings(doctorId);
      if (todayCount >= doctor.dailyPatientLimit) {
        return NextResponse.json({ error: "daily_limit_reached", message: "This doctor has reached their daily patient limit" }, { status: 400 });
      }
    }

    const queueNum = await getCountForToday(doctorId);
    const appt = new Appointment({
      patientId: user.id, doctorId, scheduledDate: new Date(scheduledDate),
      scheduledTime: scheduledTime ?? null, queueNumber: queueNum,
      status: "confirmed", type: "scheduled",
      notes: notes ?? null,
      consultationFee: doctor.consultationFee,
    });
    await appt.save();

    doctor.currentQueueSize = (doctor.currentQueueSize || 0) + 1;
    await doctor.save();

    const populated = await Appointment.findById(appt._id)
      .populate({ path: 'doctorId', populate: { path: 'userId specialtyId', select: 'name' } });

    return NextResponse.json(formatAppt(populated), { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
