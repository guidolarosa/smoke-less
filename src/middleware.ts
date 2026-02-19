import { withAuth } from "next-auth/middleware";

export default withAuth({ pages: { signIn: "/login" } });

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/log/:path*",
    "/insights/:path*",
    "/prepare/:path*",
    "/quit/:path*",
    "/settings/:path*",
    "/onboarding/:path*",
  ],
};
