import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { Favorite } from "@workspace/db";
import { getUserFromRequest } from "@/../lib/auth";

export async function DELETE(req: Request, { params }: { params: Promise<{ doctorId: string }> }) {
  try {
    await dbConnect();
    const userPayload = getUserFromRequest(req);
    if (!userPayload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const resolvedParams = await params;
    const doctorId = resolvedParams.doctorId;
    await Favorite.deleteOne({ userId: userPayload.id, doctorId });
    return NextResponse.json({ message: "Removed from favorites" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
