import { boolean, string, z } from 'zod';

export interface OTPInputProps {
  length: number;
  onChangeOTP: (otp: string) => any;
  autoFocus?: boolean;
  isNumberInput?: boolean;
  disabled?: boolean;
  style?: CSSProperties;
  className?: string;
  inputStyle?: CSSProperties;
  inputClassName?: string;
}

export type InitializePaymentType = {
  amount: number;
  paymentGateway: 'PAYTM' | 'RAZORPAY' | 'CASHFREE' | 'PHONEPE';
  coupon_code?: string;
};

export type PaymentType = {
  url: string;
};

export type OutputType = {
  [key: string]: string | number | null;
};

export const statusEnum = z.enum([
  'TO_BE_PROCESSED',
  'PROCESSING',
  'PROCESSED',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
  'REETURNED',
  'OUT_FOR_DELIVERY'
]);

export const paymentModeEnum = z.enum(['COD', 'PREPAID']);

const ordersInterface = z.object({
  id: z.number(),
  external_id: z.number.nullable(),
  channel_order_id: z.string(),
  channel_store: z.string().nullable(),
  created_at: z.string(),
  client_orderId: z.string(),
  cod_amount: z.number(),
  carrier: z.string().nullable(),
  product_weight_in_kg: z.string(),
  product_name: z.string(),
  product_price: z.number(),
  product_quantity: z.number(),
  product_sku_no: z.string().nullable(),
  shipping_charge: z.number().nullable(),
  shipment_length_in_cms: z.number(),
  shipment_width_in_cms: z.number(),
  shipment_height_in_cms: z.number(),
  status: statusEnum,
  tracking_id: z.string().nullable(),
  courier_type: z.string().nullable(),
  transaction_id: z.string(),
  payment_mode: paymentModeEnum,
  channel: z.string(),
  last_event_at: z.string().nullable(),
  delivery_date: z.string().nullable(),
  awb_generate_at: z.string().nullable(),
  isLabelDownloaded: z.boolean(),
  delivery_address: z.object({
    address_lane1: z.string(),
    address_lane2: z.string().nullable(),
    landmark: z.string().nullable(),
    city: z.string(),
    state: z.string(),
    Pin: z.number(),
    phone_no: z.string().nullable(),
    name: z.string().nullable()
  }),
  lineItems: z.array(
    z.object({
      id: z.number(),
      grams: z.number(),
      name: z.string(),
      price: z.number(),
      quantity: z.number(),
      sku: z.string().nullable(),
      product_category: z.string(),
      product_length: z.number(),
      product_width: z.number(),
      product_height: z.number()
    })
  ),
  pickup_address: z.object({
    address_lane1: z.string(),
    address_lane2: z.string().nullable(),
    landmark: z.string().nullable(),
    city: z.string(),
    state: z.string(),
    Pin: z.number(),
    phone_no: z.string(),
    name: z.string()
  }),
  customer: z.object({
    id: z.number(),
    mobile_no: z.string(),
    name: z.string()
  }),
  business_name: z.string(),
  pickup_date: z.string().nullable(),
  ofd: z.string().nullable(),
  expected_delivery_date_min: z.string().nullable(),
  expected_delivery_date_max: z.string().nullable(),
  ivr_remark: z.string().nullable(),
  whatsapp_remark: z.string().nullable(),
  remark: z.string().nullable(),
  expected_delivery_date_max: z.string().nullable(),
  ndrCount: z.number(),
  ndrReasons: z.array(z.string().nullable())
});

export type OrdersType = z.infer<typeof ordersInterface>;

const transactionDetailsParamsInterface = z.object({
  searchParams: z.object({
    from: z.string(),
    to: z.string(),
    page: z.number(),
    total: z.number(),
    transactionType: z.string(),
    affectedBalance: z.string(),
    transactionCategory: z.string(),
    payment_gateway: z.string(),
    type: z.string(),
    journey_type: z.string(),
    orderId: z.string(),
    tracking_id: z.string(),
    payment_gateway_id: z.string()
  }),
  user: z.string().optional()
});

export type TransactionDetailsParamsType = z.infer<
  typeof transactionDetailsParamsInterface
>;

export const transactionInterface = z.object({
  orderId: z.number(),
  tracking_id: z.string(),
  affected: z.string(),
  id: z.string(),
  description: z.string(),
  amount: z.string(),
  affected: z.string(),
  created_at: z.string(),
  journey_type: z.string(),
  is_updated: z.boolean(),
  coupon_cashback: z.string(),
  orderId: z.string(),
  remarks: z.string(),
  type: z.string(),
  status: z.string(),
  paymentMode: z.string(),
  paymentGateway: z.string(),
  coupon_code: z.string(),
  txn_id: z.string(),
  journey_type: z.string(),
  shipping_charge: z.string().nullable()
});

export type TransactionType = z.infer<typeof transactionInterface>;

const StatusCodesParamsInterface = z.object({
  searchParams: z.object({
    page: z.number(),
    total: z.number(),
    carrier: z.string(),
    status_code: z.string(),
    sharkship_status: z.string()
  }),
  user: z.string().optional()
});

export type StatusCodesParamsType = z.infer<typeof StatusCodesParamsInterface>;

const carrierStatusCodesInterface = z.object({
  id: z.number(),
  carrier: z.string(),
  status_code: z.string(),
  sharkship_status: z.string()
});

export type CarrierStatusCodesType = z.infer<
  typeof carrierStatusCodesInterface
>;

const SupportDetailsParamsInterface = z.object({
  searchParams: z.object({
    from: z.string().optional(),
    to: z.string().optional(),
    page: z.number(),
    total: z.number(),
    status: z.string(),
    category: z.string()
  }),
  user: z.string().optional()
});

export type SupportDetailsParamsType = z.infer<
  typeof SupportDetailsParamsInterface
>;

export const supportTicketsInterface = z.object({
  id: z.number(),
  query_date: z.string(),
  resolved_date: z.string().nullable(),
  category: z.string(),
  status: z.string(),
  user_note: z.string(),
  admin_note: z.string().nullable()
});

export type SupportTicketsType = z.infer<typeof supportTicketsInterface>;

const weightDiscrepancyInterface = z.object({
  id: z.number(),
  created_at: z.string(),
  carrier: z.string().nullable(),
  product_weight_in_kg: z.string(),
  product_name: z.string(),
  product_price: z.number(),
  product_quantity: z.number(),
  product_sku_no: z.string().nullable(),
  shipping_charge: z.string().nullable(),
  shipment_length_in_cms: z.number(),
  shipment_width_in_cms: z.number(),
  shipment_height_in_cms: z.number(),
  status: z.string(),
  tracking_id: z.string().nullable(),
  courier_type: z.string().nullable(),
  transaction_id: z.string(),
  payment_mode: z.string(),
  channel: z.string(),
  delivery_date: z.string().nullable(),
  delivery_address: z.object({
    address_lane1: z.string(),
    address_lane2: z.string().nullable(),
    landmark: z.string().nullable(),
    city: z.string(),
    state: z.string(),
    Pin: z.number(),
    phone_no: z.string().nullable(),
    name: z.string().nullable()
  }),
  pickup_address: z.object({
    address_lane1: z.string(),
    address_lane2: z.string().nullable(),
    landmark: z.string().nullable(),
    city: z.string(),
    state: z.string(),
    Pin: z.number(),
    phone_no: z.string(),
    name: z.string()
  }),
  userId: z.string(),
  business_name: z.string(),
  weight_dispute: z.object({
    change_weight: z.string(),
    weight_amount: z.string(),
    forward_dispute_amount: z.string(),
    reverse_dispute_amount: z.string(),
    status: z.string(),
    id: z.number(),
    url: z.array(z.string()),
    sorterImages: z.array(z.string()),
    uploaded_at: z.string()
  }),
  customer: z.object({
    id: z.number(),
    mobile_no: z.string(),
    name: z.string()
  }),
  channel_order_id: z.string().nullable(),
  channel_store: z.string().nullable(),
  client_orderId: z.string()
});

export type WeightDiscrepancyType = z.infer<typeof weightDiscrepancyInterface>;

const searchOrdersInterface = z.object({
  message: z.string(),
  totalCount: z.number(),
  data: z.object({
    id: z.number(),
    external_id: z.number.nullable(),
    channel_order_id: z.string(),
    channel_store: z.string().nullable(),
    created_at: z.string(),
    client_orderId: z.string(),
    carrier: z.string().nullable(),
    product_weight_in_kg: z.string(),
    product_name: z.string(),
    product_price: z.number(),
    product_quantity: z.number(),
    product_sku_no: z.string().nullable(),
    shipping_charge: z.number().nullable(),
    shipment_length_in_cms: z.number(),
    shipment_width_in_cms: z.number(),
    shipment_height_in_cms: z.number(),
    status: statusEnum,
    tracking_id: z.string().nullable(),
    courier_type: z.string().nullable(),
    transaction_id: z.string(),
    payment_mode: paymentModeEnum,
    channel: z.string(),
    last_event_at: z.string().nullable(),
    delivery_date: z.string().nullable(),
    awb_generate_at: z.string().nullable(),
    isLabelDownloaded: z.boolean(),
    delivery_address: z.object({
      address_lane1: z.string(),
      address_lane2: z.string().nullable(),
      landmark: z.string().nullable(),
      city: z.string(),
      state: z.string(),
      Pin: z.number(),
      phone_no: z.string().nullable(),
      name: z.string().nullable()
    }),
    pickup_address: z.object({
      address_lane1: z.string(),
      address_lane2: z.string().nullable(),
      landmark: z.string().nullable(),
      city: z.string(),
      state: z.string(),
      Pin: z.number(),
      phone_no: z.string(),
      name: z.string()
    }),
    customer: z.object({
      id: z.number(),
      mobile_no: z.string(),
      name: z.string()
    }),
    business_name: z.string()
  })
});

export type SearchOrdersType = z.infer<typeof searchOrdersInterface>;

export type SearchOrderParams = {
  searchParams: {
    type: string;
    value: string;
    carrier: string;
    channel: string;
    page: number;
    total: number;
    status: string;
  };
  user?: string;
};

type ColumnProps = {
  title: string;
  headingColor: string;
  cards: CardType[];
  column: ColumnType;
  setCards: Dispatch<SetStateAction<CardType[]>>;
};

type CardProps = CardType & {
  handleDragStart: Function;
};

type AddCardProps = {
  column: ColumnType;
  setCards: Dispatch<SetStateAction<CardType[]>>;
};

type ColumnType = 'carrier_list' | 'priority_list';

type CardType = {
  title: string;
  id: string;
  column: string;
  logo: string | undefined;
};

type DropIndicatorProps = {
  beforeId: string | null;
  column: string;
};

const dashboardInterface = z.object({
  startDate: z.string(),
  endDate: z.string(),
  user: z.string().optional(),
  currentRole: z.string().optional()
});

export type DashboardType = z.infer<typeof dashboardInterface>;

const userDeatilsInterface = z.object({
  created_at: z.string(),
  created_by: z.string(),
  updated_at: z.string(),
  updated_by: z.string(),
  id: z.string(),
  first_name: z.string(),
  // middle_name: z.string(),
  // last_name: z.string(),
  phone_no: z.string(),
  email: z.string(),
  status: z.string(),
  // verification_status: z.string(),
  // type: z.string(),
  last_login: z.string(),
  role: z.string(),
  departments: z.array(z.string()),
  // business_name: z.string(),
  // profile_image_url: z.string(),
  // type_of_business: z.string(),
  // entity_type: z.string(),
  // gstin: z.string(),
  // pan: z.string(),
  // approx_orders_quantity: z.number(),
  // profile_completion_status: z.number(),
  // isLostShow: z.boolean(),
  // isDeleteOrder: z.boolean(),
  // isKycVerified: z.boolean(),
  // isChannelOrderConfirm: z.boolean(),
  // isWhatsappSms: z.boolean(),
  // isRecentDispute: z.boolean(),
  // isPostpaid: z.boolean(),
  // kam: z.object({
  //   name: z.string(),
  //   email: z.string(),
  //   phone: z.string()
  // }),
  // kycStep: z.ZodEnum<['pan', 'gst', 'aadhaarDetails', 'aadharOtp', 'bank']>
});

export type UserDetailsType = z.infer<typeof userDeatilsInterface>;

const userBalanceInterface = z.object({
  active_wallet: z.string(),
  balance: z.string()
});

export type UserBalanceType = z.infer<typeof userBalanceInterface>;

const manageOrderDataInterface = z.object({
  searchParams: z.object({
    from: z.string(),
    to: z.string(),
    status: z.string().optional(),
    page: z.number(),
    total: z.number(),
    channel: z.string().optional(),
    carrier: z.string().optional(),
    paymentType: z.string().optional(),
    isLabelDownloaded: z.string().optional(),
    isFailed: z.string().optional(),
    channel_store: z.string().optional(),
    weight: z.number().optional(),
    product_name: z.string().optional(),
    service_type: z.string().optional(),
    remark: z.string().optional(),
    pickup_address_id: z.number().optional(),
    shopify_order_id_filter: z.string().optional(),
    whatsapp_remark: z.string().optional()
  }),
  user: z.string().optional()
});

export type ManageOrderDataParamsType = z.infer<
  typeof manageOrderDataInterface
>;

const carrierListInterface = z.array(
  z.object({
    carrierId: z.number(),
    carrier: z.string(),
    courier_type: z.string(),
    logo_url: z.string(),
    base_weight: z.string(),
    additional_weight: z.string(),
    service_type: z.string()
  })
);

export type CarrierListType = z.infer<typeof carrierListInterface>;

const pickupAddressInterface = z.object({
  id: z.number().optional(),
  address_lane1: z.string(),
  address_lane2: z.string().optional(),
  landmark: z.string().optional(),
  Pin: z.string(),
  default: z.string().optional(),
  city: z.string(),
  state: z.string(),
  name: z.string(),
  phone_no: z.string(),
  delhivery_address_id: z.string().nullable(),
  blueDart_surface_address_id: z.string().nullable(),
  blueDart_express_address_id: z.string().nullable(),
  shadowfax_surface_address_id: z.string().nullable(),
  dtdc_surface_address_id: z.string().nullable(),
  dtdc_express_address_id: z.string().nullable(),
  expressfly_address_id: z.string().nullable(),
  shiprocket_address_id: z.string().nullable()
});

export type PickupAddressType = z.infer<typeof pickupAddressInterface>;

const pincodeDetailsInterface = z.object({
  city: z.string(),
  state: z.string(),
  location: z.object({
    lat: z.number(),
    lng: z.number()
  })
});

export type PincodeDetailsType = z.infer<typeof pincodeDetailsInterface>;

const productCategoryListInterface = z.array(
  z.object({
    id: z.number(),
    category: z.string()
  })
);

export type ProductCategoryListType = z.infer<
  typeof productCategoryListInterface
>;

const shippingRateCalculatorInterface = z.object({
  source: z.number(),
  destination: z.number(),
  length: z.number(),
  width: z.number(),
  height: z.number(),
  weight: z.string(),
  productValue: z.number(),
  payment_type: z.enum(['COD', 'PREPAID']),
  service_type: z.enum(['PAN_INDIA', 'SDD', 'NDD'])
});

export type ShippingRateCalculatorType = z.infer<
  typeof shippingRateCalculatorInterface
>;

export type ShippingRatesResponseType = {
  rates: [
    {
      carrierId: number;
      carrier: string;
      logo: string;
      courier_type: string;
      base_weight: number;
      additional_weight: number;
      rate: number;
      cod: number;
    }
  ];
};

const shippingChargeInterface = z.array(
  z.object({
    base_weight: z.string(),
    additional_weight: z.string(),
    base_zone1: z.string(),
    base_zone2: z.string(),
    base_zone3: z.string(),
    base_zone4: z.string(),
    base_zone5: z.string(),
    additional_zone1: z.string(),
    additional_zone2: z.string(),
    additional_zone3: z.string(),
    additional_zone4: z.string(),
    additional_zone5: z.string(),
    RATE_base_weight: z.string(),
    RATE_additional_weight: z.string(),
    RATE_additional_sdd: z.string(),
    RATE_additional_ndd: z.string(),
    additional_sdd: z.string(),
    additional_ndd: z.string(),
    sdd: z.string(),
    ndd: z.string(),
    sdd: z.string(),
    ndd: z.string(),
    carrier: z.string(),
    carrier_name: z.string(),
    cod: z.string(),
    cod_percentage: z.string(),
    category: z.string(),
    logo_url: z.string(),
    carrier_type: z.string(),
    journey_type: z.string()
  })
);

export type ShippingChargeType = z.infer<typeof shippingChargeInterface>;

export const trackingInfoInterface = z.object({
  tracking_id: z.string(),
  sharkship_order_id: z.number(),
  sharkship_status: z.string(),
  courier_status: z.string(),
  last_event_at: z.string(),
  raw_status: z.string(),
  pickup_date: z.string(),
  latest_event: z.string(),
  tracking_info: z.array(
    z.object({
      location: z.string(),
      date_time: z.string(),
      status_code: z.string(),
      remark: z.string()
    })
  )
});

export type TrackingInfoType = z.infer<typeof trackingInfoInterface>;

const apiIntegrationInterface = z.object({
  api_secret: z.string(),
  api_key: z.string(),
  status: z.string()
});

export type ApiIntegrationType = z.infer<typeof apiIntegrationInterface>;

const channelIntegrationInterface = z.array(
  z.object({
    id: z.number(),
    provider: z.string(),
    entity_name: z.string(),
    access_token: z.string(),
    api_key: z.string(),
    created_at: z.string(),
    updated_at: z.string(),
    status: z.string()
  })
);

export type ChannelIntegrationType = z.infer<
  typeof channelIntegrationInterface
>;

const Remittance = z.object({
  total_remittance_paid: z.number(),
  total_cod_collected: z.number(),
  upcoming_remittance: z.number(),
  due_remittance: z.number(),
  show_details: z.boolean(),
  holding_period: z.number(),
  holding_percentage: z.number(),
  last_remittance_paid: z.number()
});

export type RemittanceType = z.infer<typeof Remittance>;

const RemittanceCycleInterface = z.object({
  payable_amount: z.number(),
  id: z.string(),
  start_delivery_date: z.string(),
  end_delivery_date: z.string(),
  remittanceDate: z.string(),
  status: z.string(),
  cod_collected: z.number(),
  shipping_deduction: z.number(),
  rto_deduction: z.number(),
  weight_dispute_deduction: z.number(),
  gross_remittance_amount: z.number(),
  net_remittance_amount: z.number(),
  carryforward_amount: z.number(),
  early_remittance_fee: z.number(),
  fulfillment_reference: z.string(),
  fulfillment_date: z.string(),
  cycle_name: z.string(),
  start_shipping_date: z.string(),
  end_shipping_date: z.string(),
  isShippingActive: z.boolean(),
  isDeliveryActive: z.boolean()
});

export type RemittanceCycleType = z.infer<typeof RemittanceCycleInterface>;

const RemittanceTransactionInterface = z.object({
  amount: z.number(),
  date: z.string(),
  remarks: z.string(),
  order: z.string(),
  remittanceCycle: z.string()
});

export type RemittanceTransactionType = z.infer<
  typeof RemittanceTransactionInterface
>;

export const shippingLabelCustomizationInterface = z.object({
  rto_visibility: z.boolean(),
  sharkship_visibility: z.boolean(),
  logo_visibility: z.boolean(),
  gst_visibility: z.boolean(),
  client_visibility: z.boolean(),
  sku_visibility: z.boolean(),
  phone_visibility: z.boolean(),
  alter_name: z.boolean(),
  newName: z.string(),
  rto_phone_visibility: z.boolean(),
  isAmountVisible: z.boolean(),
  table_visibility: z.boolean(),
  labelSize: z.enum(['STANDARD', 'THERMAL', '4x4'])
});

export type ShippingLabelCustomizationType = z.infer<
  typeof shippingLabelCustomizationInterface
>;

const CouponCode = z.object({
  id: z.number(),
  coupon_code: z.string(),
  min_amount: z.number(),
  max_cashback_amount: z.number(),
  status: z.string(),
  isUsed: z.boolean(),
  coupon_description: z.string(),
  discount_percentage: z.number(),
  created_at: z.string()
});

export type CouponCodeType = z.infer<typeof CouponCode>;

const billingParamsInterface = z.object({
  searchParams: z.object({
    from: z.string(),
    to: z.string(),
    page: z.number(),
    total: z.number(),
    status: z.string(),
    dateQuery: z.string()
  }),
  user: z.string().optional()
});

export type BillingParamsType = z.infer<typeof billingParamsInterface>;

const billingInterface = z.object({
  billingCycle_id: z.string(),
  billinngCycle_billing_start_date: z.string(),
  billingCycle_billing_end_date: z.string(),
  billingCycle_credit_start_date: z.string(),
  billingCycle_credit_end_date: z.string(),
  billingCycle_amount: z.number(),
  billingCycle_status: z.string()
});

export type BillingType = z.infer<typeof billingInterface>;

export interface WhatsAppConfigForm {
  shipped: boolean;
  ndr: boolean;
  out_for_delivery: boolean;
  returned: boolean;
  delivered: boolean;
  processed: boolean;
  channel: boolean;
  manual: boolean;
}

export const SmsTransactionsInterface = z.object({
  transaction_id: z.number(),
  transaction_processed_count: z.number(),
  transaction_processed_total_amount: z.string(),
  transaction_shipped_count: z.number(),
  transaction_shipped_total_amount: z.string(),
  transaction_ndr_count: z.number(),
  transaction_ndr_total_amount: z.string(),
  transaction_out_for_delivery_count: z.number(),
  transaction_out_for_delivery_total_amount: z.string(),
  transaction_returned_count: z.number(),
  transaction_returned_total_amount: z.string(),
  transaction_delivered_count: z.number(),
  transaction_delivered_total_amount: z.string(),
  transaction_manual_count: z.number(),
  transaction_manual_total_amount: z.string(),
  transaction_channel_count: z.number(),
  transaction_channel_total_amount: z.string(),
  transaction_created_at: z.string(),
  transaction_updated_at: z.string(),
  transaction_orderId: z.string()
});

export type SmsTransactionType = z.infer<typeof SmsTransactionsInterface>;

export const OtpVerifyFormSchema = z.object({
  user_id: z.string(),
  phone_no: z.string(),
  verify_id: z.string(),
  otp: z.string()
});

export const orderShippingRatesInterface = z.object({
  orderId: z.string(),
  zone: z.string(),
  rates: z.array(
    z.object({
      id: z.string(),
      carrier: z.string(),
      carrierId: z.number(),
      courier_type: z.string(),
      base_weight: z.number(),
      service_type: z.string(),
      additional_weight: z.number(),
      rate: z.number(),
      cod: z.number(),
      logo: z.string(),
      key: z.string()
    })
  )
});

export type OrderShippingRatesType = z.infer<
  typeof orderShippingRatesInterface
>;

export const taxInvoiceInterface = z.object({
  id: z.string(),
  created_at: z.string(),
  month: z.string(),
  year: z.number(),
  pdf_url: z.string(),
  excel_url: z.string(),
  is_excel_downloaded: z.boolean(),
  is_pdf_downloaded: z.boolean(),
  is_admin: z.boolean(),
  total_amount: z.number(),
  invoice_no: z.string()
});

export type taxInvoiceType = z.infer<typeof taxInvoiceInterface>;

export const cnInvoiceInterface = z.object({
  id: z.string(),
  created_at: z.string(),
  cn_start_date: z.string(),
  cn_end_date: z.string(),
  cn_date: z.string(),
  excel_url: z.string(),
  pdf_url: z.string(),
  is_excel_downloaded: z.boolean(),
  is_pdf_downloaded: z.boolean(),
  total_amount: z.number(),
  invoice_no: z.string(),
  state: z.string()
});

export type CNInvoiceType = z.infer<typeof cnInvoiceInterface>;

export const usersList = z.object({
  leader_id: z.string(),
  sub_users: z.object({
    id: z.string(),
    first_name: z.string(),
    last_name: z.string(),
    email: z.string(),
    role: z.enum(['ADMIN', 'OPERATION_USER', 'SUPPORT_USER'])
  })
});
export type UsersListType = z.infer<typeof usersList>;

export const subUser = z.object({
  id: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  email: z.string(),
  password: z.string(),
  role: z.enum(['ADMIN', 'OPERATION_USER', 'SUPPORT_USER']),
  owner_user: z.object({
    id: z.string(),
    email: z.string(),
    businessName: z.string(),
    type: z.enum(['CUSTOM_RATE', 'DELIVERY_RATE']),
    type_of_business: z.string(),
    profile_image: z.string()
  })
});

export type SubUserType = z.infer<typeof subUser>;
