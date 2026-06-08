import { NextResponse } from "next/server";
import dbConnect from "@/../lib/dbConnect";
import { User } from "@workspace/db";
import { getUserFromRequest, signToken } from "@/../lib/auth";

export async function GET(req: Request) {
  try {
    await dbConnect();
    const payload = getUserFromRequest(req);
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await User.findById(payload.id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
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
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
