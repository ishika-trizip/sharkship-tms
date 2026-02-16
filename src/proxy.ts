import { auth } from "../auth"
import { apiAuthPrefix, authRoutes, DEFAULT_LOGIN_REDIRECT, opsRoutes, publicRoutes } from "../routes";

const DEPARTMENT_ROUTES = [
  "/sales",
  "/traffic",
  "/operations",
  "/finance",
  "/masters",
  "/support",
]

const ROUTE_PERMISSION_MAP: Record<string, { department: string; page: string }> = {
  "/sales/enquiry": { department: "SALES", page: "ENQUIRY" },
  "/sales/rate-confirmation": { department: "SALES", page: "RATE_CONFIRMATION" },
  "/sales/customer-kyc": { department: "SALES", page: "CUSTOMER_KYC" },

  "/traffic/vehicle-sourcing": { department: "TRAFFIC", page: "VEHICLE_RATE_SOURCING" },
  "/traffic/vehicle-assignment": { department: "TRAFFIC", page: "VEHICLE_ASSIGNMENT" },
  "/traffic/loading-memo": { department: "TRAFFIC", page: "LOADING_MEMO" },

  "/operations/delivery-epod": { department: "OPERATIONS", page: "DELIVERY_EPOD_VEHICLE_TRACKING" },
  "/operations/lorry-receipt": { department: "OPERATIONS", page: "GENERATE_LR" },
  "/operations/original-pod": { department: "OPERATIONS", page: "ORIGINAL_POD" },

  "/finance/vendor-advance": { department: "FINANCE", page: "VENDOR_ADVANCE" },
  "/finance/vendor-balance": { department: "FINANCE", page: "VENDOR_BALANCE" },
  "/finance/vendor-ledger": { department: "FINANCE", page: "VENDOR_LEDGER" },
  "/finance/customer-ledger": { department: "FINANCE", page: "CUSTOMER_LEDGER" },
  "/finance/customer-billing": { department: "FINANCE", page: "CUSTOMER_BILLING" },

  "/masters/vendor": { department: "MASTER", page: "VENDOR_MASTER" },
  "/masters/client": { department: "MASTER", page: "CLIENT_MASTER" },
  "/masters/client-origin": { department: "MASTER", page: "CLIENT_ORIGIN_MASTER" },
  "/masters/vehicle-type": { department: "MASTER", page: "VEHICLE_MASTER" },
  "/masters/rate": { department: "MASTER", page: "RATE_MASTER" },
  "/masters/product": { department: "MASTER", page: "LOAD_UNLOAD_MASTER" },

  "/support/tickets": { department: "SUPPORT", page: "TICKETS" },
  "/support/complaints": { department: "SUPPORT", page: "COMPLAINTS" },
}

function hasRouteAccess(
  pathname: string,
  accessControlMap: Record<string, Record<string, string[]>> | undefined,
  isAdmin: boolean = false
): boolean {
  if (isAdmin) return true
  if (!accessControlMap) return false

  const isDepartmentRoute = DEPARTMENT_ROUTES.some((route) => pathname === route)
  if (isDepartmentRoute) {
    return true
  }

  const permissionMapping = ROUTE_PERMISSION_MAP[pathname]
  if (!permissionMapping) return true

  const { department, page } = permissionMapping
  const departmentAccess = accessControlMap[department]
  if (!departmentAccess) return false

  const pageAccess = departmentAccess[page]
  return !!(pageAccess && pageAccess.length > 0)
}

export default auth((req) => {
  // Treat invalid/expired token as not logged in to avoid redirect loop: sign-in → dashboard → sign-in
  const session = req.auth as { error?: string } | null
  const isLoggedIn = !!req.auth && session?.error !== "RefreshAccessTokenError";
  const { nextUrl } = req
  const pathname = nextUrl.pathname

  const currentRole = req.auth?.user?.role;
  const accessControlMap = req.auth?.user?.accessControlMap;
  const isAdmin = req.auth?.user?.isAdmin || false;

  const isApiAuthRoute = pathname.startsWith(apiAuthPrefix);
  const isPublicRoute = publicRoutes.includes(pathname);
  const isAuthRoute = authRoutes.includes(pathname);
  const isOperationsRoute = opsRoutes.some(route =>
    pathname.startsWith(route.replace('*', ''))
  );

  const routesToRedirect = () => {
      return DEFAULT_LOGIN_REDIRECT;
    }

  if (isApiAuthRoute) {
    return null;
  }

  if (isAuthRoute) {
    if (isLoggedIn) {
      return Response.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl));
    }
    return null;
  }

  if (!isLoggedIn && !isPublicRoute) {
  
    return Response.redirect(new URL(`/sign-in`, nextUrl));
  }

  if (isLoggedIn && !isPublicRoute && !isAuthRoute) {
    if (!hasRouteAccess(pathname, accessControlMap, isAdmin)) {
      return Response.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl));
    }
  }

  if (currentRole && pathname === "/") {
    return Response.redirect(new URL(routesToRedirect(), nextUrl));
  }

  return null;
});

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)']
};
