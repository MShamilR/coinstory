export type TOrderProductItem = {
  id: number;
  name: string;
  internalCode?: string;
  quantity: number;
  unitPriceAtPurchase?: number;
  unitPriceAtSale?: number;
  unitProfit: number;
};

export const ORDER_STATUSES = {
  UNCONFIRMED: "UNCONFIRMED",
  CONFIRMED: "CONFIRMED",
  SHIPPED: "SHIPPED",
  RETURNED: "RETURNED",
  FAKE_ORDER: "FAKE_ORDER",
} as const;

export type TOrderStatus = keyof typeof ORDER_STATUSES;

export const ORDER_PLATFORMS = {
  FACEBOOK: "FACEBOOK",
  FACEBOOK_MARKETPLACE: "FACEBOOK_MARKETPLACE",
  INSTAGRAM: "INSTAGRAM",
  TIKTOK: "TIKTOK",
  SEO: "SEO",
  REFERRAL: "REFERRAL",
  OTHER: "OTHER",
} as const;

export type TOrderPlatform = keyof typeof ORDER_PLATFORMS;

export const ORDER_DELIVERY_PARTNERS = {
  CITYPAK: "citypak",
  PICKME: "pickme",
  PICKUP: "pickup",
  OTHER: "other",
} as const;

export type TDeliveryPartner = keyof typeof ORDER_DELIVERY_PARTNERS;

export const COD_PAYMENT_STATUSES = {
  PENDING: "PENDING",
  PAID: "PAID",
} as const;

export type TCODPaymentStatus = keyof typeof COD_PAYMENT_STATUSES;

export type TOrder = {
  id: number;
  orderNumber: string;
  confirmedAt?: string;
  status: TOrderStatus;
  platform: TOrderPlatform;
  products?: TOrderProductItem[];
  collectionAmount?: number;
  deliveryCharge?: number;
  orderTotal?: number;
  profitTotal?: number;
  billImageUrl?: string;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerCity?: string;
  customerState?: string;
  customerZip?: string;
  customerCountry?: string;
  shippingLabelDetails?: string;
  customerProfileUrl?: string;
  dispatchWeight?: number;
  isCOD: boolean;
  codPaymentStatus?: TCODPaymentStatus;
  deliveryPartner?: TDeliveryPartner;
  trackingNumber?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
};
