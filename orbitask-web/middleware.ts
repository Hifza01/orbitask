import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_ONLY_ROUTES = ["/report-archive", "/request-task", "/user-list"];
const USER_ONLY_ROUTES = ["/my-task"];

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;

  const isAuthPage = pathname === "/";

  if (!token && !isAuthPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (token && isAuthPage) {
    return NextResponse.redirect(new URL("/home", request.url));
  }

  const isAccessingAdminRoute = ADMIN_ONLY_ROUTES.some((route) =>
    pathname.startsWith(route),
  );
  const isAccessingUserRoute = USER_ONLY_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  if (token && (isAccessingAdminRoute || isAccessingUserRoute)) {
    try {
      const payloadBase64Url = token.split(".")[1];
      const base64 = payloadBase64Url.replace(/-/g, "+").replace(/_/g, "/");

      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join(""),
      );

      const decodedUser = JSON.parse(jsonPayload);
      const role = decodedUser.role;

      const isAdmin =
        role === 1 ||
        role === "1" ||
        decodedUser.role_name?.toLowerCase() === "admin";

      const isUser =
        role === 0 ||
        role === "0" ||
        decodedUser.role_name?.toLowerCase() === "user";

      if (isAccessingAdminRoute && !isAdmin) {
        return NextResponse.redirect(new URL("/home", request.url));
      }

      if (isAccessingUserRoute && !isUser) {
        return NextResponse.redirect(new URL("/home", request.url));
      }
    } catch (error) {
      console.error("Gagal men-decode token di middleware", error);
      const response = NextResponse.redirect(new URL("/", request.url));
      response.cookies.delete("token");
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|images).*)"],
};
