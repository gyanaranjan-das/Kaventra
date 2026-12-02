import { NextRequest, NextResponse } from 'next/server';

const API_TARGET = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Rescue any stale browser-cached bundle that requests /${API_BASE_URL}/api/...
  const decoded = decodeURIComponent(pathname);
  if (decoded.startsWith('/${API_BASE_URL}/api/')) {
    const cleanApiPath = decoded.replace('/${API_BASE_URL}', '');
    const targetUrl = new URL(`${cleanApiPath}${search}`, API_TARGET);
    return NextResponse.rewrite(targetUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/(.*)'],
};
