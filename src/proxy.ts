import { withAuth } from "next-auth/middleware"
import { NextResponse } from "next/server"

export default withAuth(
  function middleware(req) {
    void req
    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl
        
        // Allow public routes and uploaded assets
        if (
          pathname === "/" ||
          pathname.startsWith("/api/auth") ||
          pathname === "/login" ||
          pathname.startsWith("/uploads/") ||
          pathname.startsWith("/api/uploads/") ||
          pathname === "/icon" ||
          pathname.startsWith("/icon")
        ) {
          return true
        }

        // Require auth for all other routes
        return !!token
      },
    },
    pages: {
      signIn: "/login",
    }
  }
)

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon|uploads/|api/uploads/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
}
