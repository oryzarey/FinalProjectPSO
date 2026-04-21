import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/request';
import { APP_ROUTES, PUBLIC_PATHS } from './routes';

export function middleware(request: NextRequest) {
  // We check for 'user' or 'token' in the browser environment.
  // Note: Middleware in Next.js runs on the Edge runtime where localStorage is NOT available.
  // For standard protection with localStorage, we'll keep useAuth for hydration,
  // but centralization of paths still helps.
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
