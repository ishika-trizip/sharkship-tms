export const NavItem = {
  SALES: 'SALES',
  TRAFFIC: 'TRAFFIC',
  OPERATIONS: 'OPERATIONS',
  FINANCE: 'FINANCE',
  MASTER: 'MASTER',
  SUPPORT: 'SUPPORT',
  DASHBOARD: 'DASHBOARD',
} as const;

export type NavItem = typeof NavItem[keyof typeof NavItem];


export const QueryStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  BLOCKED: 'BLOCKED',
} as const;

export type QueryStatus =
  typeof QueryStatus[keyof typeof QueryStatus];


export const ToggleStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const;

export type ToggleStatus =
  typeof ToggleStatus[keyof typeof ToggleStatus];



export const KycStatus = {
  PENDING: 'PENDING',
  PARTIAL: 'PARTIAL',
  SUBMITTED: 'SUBMITTED',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED',
} as const;

export type KycStatus =
  typeof KycStatus[keyof typeof KycStatus];


export const RateType = {
  FTL: 'FTL',
  PMT: 'PMT',
} as const;

export type RateType =
  typeof RateType[keyof typeof RateType];


export const BillingMethod = {
  FCM: 'FCM',
  RCM: 'RCM',
} as const;

export type BillingMethod =
  typeof BillingMethod[keyof typeof BillingMethod];

export const BillingType = {
  NEFT: 'NEFT',
  CHEQUE: 'CHEQUE',
  RTGS: 'RTGS',
} as const;

export type BillingType =
  typeof BillingType[keyof typeof BillingType];


export const BillingOn = {
  EPOD: 'EPOD',
  HPOD: 'HPOD',
} as const;

export type BillingOn =
  typeof BillingOn[keyof typeof BillingOn];

