export const publicRoutes = [] as string[];

export const authRoutes = ['/sign-in', '/sign-up'];

export const apiAuthPrefix = '/api/auth';

export const DEFAULT_LOGIN_REDIRECT = '/dashboard';

export const DEFAULT_SIGNUP_REDIRECT = '/onboarding';

export const CHANNEL_INTEGRATION_PAGE_PATH = '/channel-integration';

export const opsRoutes = [
  // Dashboard routes
  '/dashboard',
  // Sales routes
  '/sales/enquiry',
  '/sales/rate-confirmation',
  '/sales/customer-kyc',

  // Traffic routes
  '/traffic/vehicle-sourcing',
  '/traffic/vehicle-assignment',
  '/traffic/loading-memo',

  // Operations routes
  '/operations/delivery-epod',
  '/operations/lorry-receipt',
  '/operations/original-pod',

  // Finance routes
  '/finance/vendor-advance',
  '/finance/vendor-balance',
  '/finance/vendor-ledger',
  '/finance/customer-ledger',
  '/finance/customer-billing',

  // Masters routes
  '/masters/vendor',
  '/masters/client',
  '/masters/client-group',
  '/masters/vehicle-type',
  '/masters/rate',
  '/masters/product',

  // Support routes
  '/support/tickets',
  '/support/complaints',

];

export const supportRoutes = ['/support', '/profile'];

export const adminRoutes = [
  '/dashboard',
  '/profile',
  '/orders/manage-order',
  '/orders/create-order',
  '/orders/edit-order*',
  '/tracking',
  '/ndr',
  '/weight-discrepancy',
  '/finances/transaction-summary',
  '/finances/shipping-charges',
  '/finances/seller-charges',
  '/finances/shipping-rate-calculator',
  '/finances/manage-remittance',
  '/finances/billing-summary',
  '/finances/invoice',
  '/buyer/communication',
  '/tools/courier-partner-priority',
  '/tools/manage-address',
  '/tools/shipping-label-customization',
  '/tools/api-integration',
  '/tools/reports',
  '/kyc',
  '/support',
  '/search'
];

export const ADMIN_LOGIN_REDIRECT = '/dashboard';

export const SUPPORT_LOGIN_REDIRECT = '/support';

export const OPERATIONS_LOGIN_REDIRECT = '/dashboard';
