import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { Specialty } from "@workspace/db";

export async function GET() {
  try {
    await dbConnect();
    const specialties = await Specialty.find({}).sort({ name: 1 });
    
    return NextResponse.json(specialties.map(s => ({
      id: s._id,
      name: s.name,
      nameAr: s.nameAr,
      nameFr: s.nameFr,
      icon: s.icon,
      doctorCount: s.doctorCount
    })));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
