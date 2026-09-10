import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const isProd = process.env.NODE_ENV === "production";

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");
    const frontendUrl = process.env.FRONTEND_URL || process.env.NEXT_PUBLIC_FRONTEND_URL || "http://localhost:3000";

    if (!token) {
      return NextResponse.redirect(`${frontendUrl}/auth/login`);
    }

    const response = NextResponse.redirect(
      `${frontendUrl}/user/dashboard`
    );

    cookieStore.set({
      name: "userToken",
      value: token!,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      path: "/",
      maxAge: 2 * 60 * 60,
      ...(isProd && { domain: ".sportfanszone.com" }),
    });

    return response;
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { status: "error", message: "Invalid request" },
      { status: 400 }
    );
  }
}
