import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { User, Doctor, Specialty, Appointment } from "@workspace/db";
import { fetchTodayHours, computeIsOpen } from "@/../lib/open-hours";

async function fetchTodayBookingCounts(doctorIds: string[]): Promise<Map<string, number>> {
  if (doctorIds.length === 0) return new Map();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  const rows = await Appointment.aggregate([
    { 
      $match: { 
        doctorId: { $in: doctorIds.map(id => id) }, 
        scheduledDate: { $gte: startOfDay, $lt: endOfDay },
        status: { $nin: ["cancelled", "missed"] }
      } 
    },
    { $group: { _id: "$doctorId", count: { $sum: 1 } } }
  ]);
  
  const map = new Map();
  for (const r of rows) map.set(r._id.toString(), r.count);
  return map;
}

function formatDoctor(row: any, isOpenOverride?: boolean) {
  return {
    id: row._id, userId: row.userId?._id, specialtyId: row.specialtyId?._id,
    name: row.userId?.name, specialty: row.specialtyId?.name,
    specialtyAr: row.specialtyId?.nameAr ?? null, specialtyFr: row.specialtyId?.nameFr ?? null,
    clinicName: row.clinicName ?? null, city: row.city, address: row.address ?? null,
    phone: row.phone ?? null, avatarUrl: row.avatarUrl ?? null,
    rating: row.rating ?? 0, reviewCount: row.reviewCount,
    consultationFee: row.consultationFee ?? null,
    isOpen: isOpenOverride ?? row.isOpen,
    currentQueueSize: row.currentQueueSize,
    estimatedWaitMinutes: row.estimatedWaitMinutes,
    verificationStatus: row.verificationStatus, bio: row.bio ?? null,
    latitude: row.latitude ?? null, longitude: row.longitude ?? null,
    dailyPatientLimit: row.dailyPatientLimit ?? null,
  };
}

export async function GET(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const specialty = searchParams.get("specialty");
    const city = searchParams.get("city");
    const search = searchParams.get("search");
    const minRating = searchParams.get("minRating");
    const isOpen = searchParams.get("isOpen");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limitNum = Math.min(parseInt(searchParams.get("limit") || "12", 10), 50);
    const offset = (page - 1) * limitNum;

    const query: any = { verificationStatus: "verified" };
    
    if (city) query.city = city;
    if (minRating) query.rating = { $gte: parseFloat(minRating) };

    let specIds: any[] = [];
    if (specialty || search) {
      let specQuery: any = {};
      if (specialty) specQuery.name = specialty;
      if (search) specQuery.name = { $regex: search, $options: 'i' };
      const specs = await Specialty.find(specQuery);
      specIds = specs.map(s => s._id);
    }

    let userIds: any[] = [];
    if (search) {
      const users = await User.find({ name: { $regex: search, $options: 'i' }, role: 'doctor' });
      userIds = users.map(u => u._id);
    }

    if (search) {
      query.$or = [
        { userId: { $in: userIds } },
        { city: { $regex: search, $options: 'i' } },
        { specialtyId: { $in: specIds } }
      ];
    } else if (specialty) {
      query.specialtyId = { $in: specIds };
    }

    const rows = await Doctor.find(query)
      .populate('userId', 'name')
      .populate('specialtyId')
      .skip(offset)
      .limit(limitNum);

    const docIds = rows.map(r => r._id.toString());
    const [hoursMap, bookingCountsMap] = await Promise.all([
      fetchTodayHours(docIds.map(id => String(id))),
      fetchTodayBookingCounts(docIds),
    ]);

    let doctors = rows.map(r => {
      const d = formatDoctor(r, computeIsOpen(hoursMap.get(r._id.toString())));
      const count = bookingCountsMap.get(r._id.toString()) ?? 0;
      return { ...d, isDailyLimitReached: r.dailyPatientLimit != null && count >= r.dailyPatientLimit };
    });

    if (isOpen === "true")  doctors = doctors.filter(d => d.isOpen && !d.isDailyLimitReached);
    if (isOpen === "false") doctors = doctors.filter(d => !d.isOpen);

    const count = await Doctor.countDocuments(query);
    return NextResponse.json({ doctors, total: count, page, totalPages: Math.ceil(count / limitNum) });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
