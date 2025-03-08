import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  // Ya no se verifica la sesión ni se redirige al login
  return NextResponse.next()
}

// Configuración para que el middleware se ejecute en todas las rutas
export const config = {
  matcher: [
    /*
     * Asegúrate de que el middleware se ejecute en todas las rutas.
     * Esto incluye API, rutas de Next.js, archivos estáticos, etc.
     */
    "/((?!_next|static|favicon.ico|robots.txt).*)",
  ],
}

// import { NextResponse } from "next/server"
// import type { NextRequest } from "next/server"

// export function middleware(request: NextRequest) {
//   const { pathname } = request.nextUrl

//   // Get the session token from the cookies
//   const sessionToken =
//     request.cookies.get("next-auth.session-token")?.value ||
//     request.cookies.get("__Secure-next-auth.session-token")?.value

//   // Allow access to login page and API routes
//   if (pathname.startsWith("/login") || pathname.startsWith("/api/auth")) {
//     return NextResponse.next()
//   }

//   // Redirect to login if not authenticated and trying to access protected routes
//   if (!sessionToken && pathname !== "/login") {
//     const url = new URL("/login", request.url)
//     return NextResponse.redirect(url)
//   }

//   return NextResponse.next()
// }

// // Configure which paths middleware will run on
// export const config = {
//   matcher: [
//     /*
//      * Match all paths except for:
//      * 1. /api/auth routes (NextAuth.js)
//      * 2. /_next (Next.js internals)
//      * 3. /static (static files)
//      * 4. /favicon.ico, /robots.txt (static files)
//      */
//     "/((?!api/auth|_next|static|favicon.ico|robots.txt).*)",
//   ],
// }

