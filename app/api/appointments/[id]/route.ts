import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { Appointment, Doctor } from "@workspace/db";
import { getUserFromRequest } from "@/../lib/auth";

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

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const user = getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;
    const row = await Appointment.findById(id)
      .populate({ path: 'doctorId', populate: { path: 'userId specialtyId', select: 'name' } });
      
    if (!row) return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    return NextResponse.json(formatAppt(row));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const user = getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;
    const body = await req.json();
    const { scheduledDate, scheduledTime, notes } = body;
    
    const updates: any = {};
    if (scheduledDate) updates.scheduledDate = new Date(scheduledDate);
    if (scheduledTime !== undefined) updates.scheduledTime = scheduledTime;
    if (notes !== undefined) updates.notes = notes;
    
    const row = await Appointment.findByIdAndUpdate(id, updates, { new: true })
      .populate({ path: 'doctorId', populate: { path: 'userId specialtyId', select: 'name' } });
      
    return NextResponse.json(formatAppt(row));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const user = getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;
    const body = await req.json();
    
    // Handle cancel
    if (body.action === "cancel") {
      const appt = await Appointment.findByIdAndUpdate(id, { status: "cancelled" }, { new: true })
        .populate({ path: 'doctorId', populate: { path: 'userId specialtyId', select: 'name' } });
        
      if (appt) {
        const doctor = await Doctor.findById(appt.doctorId);
        if (doctor) {
            doctor.currentQueueSize = Math.max(0, (doctor.currentQueueSize || 0) - 1);
            await doctor.save();
        }
      }
      return NextResponse.json(formatAppt(appt));
    }
    
    // Handle respond-confirmation
    if (body.action === "respond-confirmation") {
      const { confirmed } = body;
      const existing = await Appointment.findById(id);
      
      if (!existing) return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
      if (existing.patientId.toString() !== user.id) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

      if (confirmed) {
        existing.confirmationStatus = "confirmed";
        await existing.save();
      } else {
        existing.confirmationStatus = "declined";
        existing.status = "cancelled";
        await existing.save();
        
        const doctor = await Doctor.findById(existing.doctorId);
        if (doctor) {
            doctor.currentQueueSize = Math.max(0, (doctor.currentQueueSize || 0) - 1);
            await doctor.save();
        }
      }

      const row = await Appointment.findById(id)
        .populate({ path: 'doctorId', populate: { path: 'userId specialtyId', select: 'name' } });
        
      return NextResponse.json({ ...formatAppt(row), confirmationStatus: existing.confirmationStatus });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
