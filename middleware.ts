import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = new TextEncoder().encode(process.env.USER_TOKEN_SECRET || "your_jwt_secret_key_here_12345");

async function getUserFromToken(token: string) {
  try {
    const { payload }: any = await jwtVerify(token, secret);
    return payload.user;
  } catch (error) {
    console.error("Invalid token:", error);
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("userToken")?.value;

  const isAuthPage = pathname.startsWith("/auth");
  const isProtectedPath = ["/user"].some((path) =>
    pathname.startsWith(path)
  );
  const isAdminPath = pathname.startsWith("/admin");

  console.log("Middleware triggered for path:", pathname);

  if (!token && (isProtectedPath || isAdminPath)) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  if (token) {
    try {
      const user = await getUserFromToken(token);

      if (!user) {
        const response = NextResponse.redirect(
          new URL("/auth/login", request.url)
        );
        response.cookies.set("userToken", "", {
          expires: new Date(0),
          path: "/",
          sameSite: "strict",
        });
        return response;
      }

      if (isAdminPath && user.role !== "admin") {
        return NextResponse.redirect(new URL("/403", request.url));
      }

      if (isAuthPage) {
        // Redirect all authenticated users to user dashboard
        return NextResponse.redirect(new URL("/user/dashboard", request.url));
      }
    } catch (error) {
      console.error("Token verification error:", error);
      // If token verification fails, clear the cookie and redirect to login
      const response = NextResponse.redirect(
        new URL("/auth/login", request.url)
      );
      response.cookies.set("userToken", "", {
        expires: new Date(0),
        path: "/",
        sameSite: "strict",
      });
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
