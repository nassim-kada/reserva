import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { Favorite } from "@workspace/db";
import { getUserFromRequest } from "@/../lib/auth";

export async function GET(req: Request) {
  try {
    await dbConnect();
    const userPayload = getUserFromRequest(req);
    if (!userPayload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const favs = await Favorite.find({ userId: userPayload.id })
      .populate({ 
          path: 'doctorId', 
          populate: { path: 'userId specialtyId', select: 'name' } 
      });

    return NextResponse.json(favs.map((f: any) => {
      const d = f.doctorId;
      if (!d) return null;
      return {
        id: d._id,
        userId: d.userId?._id,
        specialtyId: d.specialtyId?._id,
        clinicName: d.clinicName,
        city: d.city,
        address: d.address,
        phone: d.phone,
        avatarUrl: d.avatarUrl,
        rating: d.rating || 0,
        reviewCount: d.reviewCount,
        consultationFee: d.consultationFee,
        isOpen: d.isOpen,
        currentQueueSize: d.currentQueueSize,
        estimatedWaitMinutes: d.estimatedWaitMinutes,
        verificationStatus: d.verificationStatus,
        bio: d.bio,
        name: d.userId?.name,
        specialtyName: d.specialtyId?.name,
        specialty: d.specialtyId?.name,
      };
    }).filter(Boolean));
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const userPayload = getUserFromRequest(req);
    if (!userPayload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { doctorId } = body;
    
    if (!doctorId) return NextResponse.json({ error: "doctorId required" }, { status: 400 });
    
    const existing = await Favorite.findOne({ userId: userPayload.id, doctorId });
    if (existing) return NextResponse.json({ message: "Already favorited" }, { status: 201 });
    
    const fav = new Favorite({ userId: userPayload.id, doctorId });
    await fav.save();
    return NextResponse.json({ message: "Added to favorites" }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
