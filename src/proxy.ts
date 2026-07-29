import { type NextRequest, NextResponse } from "next/server";
import {
  DOCUMENT_LOCALE_HEADER,
  getDocumentLocaleFromPathname,
} from "@/i18n/documentLocale";

export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(
    DOCUMENT_LOCALE_HEADER,
    getDocumentLocaleFromPathname(request.nextUrl.pathname),
  );

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
