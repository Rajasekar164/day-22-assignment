
import { NextResponse } from "next/server";
import {
  COOKIE_NAME,
  createAdminToken,
  SESSION_DURATION,
} from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const accessKey = body.accessKey;

    const expectedKey = process.env.ADMIN_ACCESS_KEY;

    if (!expectedKey) {
      return NextResponse.json(
        { success: false, message: "Admin login is not configured" },
        { status: 500 }
      );
    }

    if (
      typeof accessKey !== "string" ||
      accessKey.length !== expectedKey.length ||
      accessKey !== expectedKey
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid admin credentials" },
        { status: 401 }
      );
    }

    const token = createAdminToken();

    const response = NextResponse.json({
      success: true,
      message: "Admin login successful",
    });

    response.cookies.set({
      name: COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DURATION / 1000,
    });

    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to process login" },
      { status: 400 }
    );
  }
}
