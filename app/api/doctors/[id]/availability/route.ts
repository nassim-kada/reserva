import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { WorkingHours } from "@workspace/db";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const resolvedParams = await params;
    const doctorId = resolvedParams.id;
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date") ?? new Date().toISOString().split("T")[0];
    const dayOfWeek = new Date(date + "T12:00:00").getDay();

    const wh = await WorkingHours.findOne({ doctorId, dayOfWeek });

    if (!wh || wh.isOff) {
      return NextResponse.json([]);
    }

    const slots: { time: string; available: boolean }[] = [];
    const [openH, openM] = wh.openTime.split(":").map(Number);
    const [closeH, closeM] = wh.closeTime.split(":").map(Number);
    let cur = openH * 60 + openM;
    const end = closeH * 60 + closeM;
    
    while (cur + 30 <= end) {
      const h = Math.floor(cur / 60).toString().padStart(2, "0");
      const m = (cur % 60).toString().padStart(2, "0");
      slots.push({ time: `${h}:${m}`, available: true });
      cur += 30;
    }
    
    return NextResponse.json(slots);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
