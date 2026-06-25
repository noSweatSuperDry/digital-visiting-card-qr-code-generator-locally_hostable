import { withAuth } from "next-auth/middleware";

const ACTIVE_STATUS = "ACTIVE";
const ADMIN_ROLE = "ADMIN";

export default withAuth({
  pages: {
    signIn: "/login"
  },
  callbacks: {
    authorized({ req, token }) {
      if (!token || token.status !== ACTIVE_STATUS) {
        return false;
      }

      if (req.nextUrl.pathname.startsWith("/admin")) {
        return token.role === ADMIN_ROLE;
      }

      return true;
    }
  }
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"]
};
