import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("access_token")?.value;
  const { pathname } = request.nextUrl;

  // 1. Chặn các trang yêu cầu đăng nhập (/checkout, /profile)
  const isProtectedPath = pathname.startsWith("/checkout") || pathname.startsWith("/profile");
  if (isProtectedPath && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Chặn route /admin (yêu cầu token và role ADMIN)
  if (pathname.startsWith("/admin")) {
    const role = request.cookies.get("user_role")?.value;
    if (!token || role !== "ADMIN") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/checkout/:path*", "/profile/:path*", "/admin/:path*"],
};

