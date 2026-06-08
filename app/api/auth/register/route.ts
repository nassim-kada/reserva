import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { User, Doctor, Specialty } from "@workspace/db";
import { hashPassword, signToken } from "@/../lib/auth";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const { 
      name, email, password, phone, role, 
      birthdate, sex, bloodType, wilaya, commune, 
      allergies, chronicConditions, 
      specialtyId, clinicName, clinicAddress, clinicPhone 
    } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const userRole = (role === "doctor" || role === "patient" || role === "admin") ? role : "patient";
    
    const user = new User({
      name,
      email,
      passwordHash,
      phone: phone ?? null,
      role: userRole,
      birthdate: birthdate ?? null,
      sex: sex ?? null,
      bloodType: bloodType ?? null,
      wilaya: wilaya ?? null,
      commune: commune ?? null,
      allergies: allergies ?? null,
      chronicConditions: chronicConditions ?? null,
    });
    
    await user.save();

    if (user.role === "doctor") {
      let resolvedSpecialtyId = specialtyId ?? null;
      if (!resolvedSpecialtyId) {
        const firstSpecialty = await Specialty.findOne({});
        resolvedSpecialtyId = firstSpecialty?._id ?? null;
      }

      if (resolvedSpecialtyId) {
        const doctor = new Doctor({
          userId: user._id,
          specialtyId: resolvedSpecialtyId,
          city: commune ?? wilaya ?? "",
          clinicName: clinicName ?? null,
          address: clinicAddress ?? null,
          phone: clinicPhone ?? phone ?? null,
          verificationStatus: "verified",
        });
        await doctor.save();
      }
    }

    const token = signToken({ id: user._id.toString(), role: user.role });
    return NextResponse.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
      token,
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
