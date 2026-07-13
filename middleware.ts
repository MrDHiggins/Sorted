import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    // Everything except static assets and public media kit pages
    "/((?!_next/static|_next/image|favicon.ico|kit/|terms|privacy|api/waitlist|api/paystack).*)",
  ],
};
