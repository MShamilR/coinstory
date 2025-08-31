export interface IOrderCreateRequest {
  orderNumber?: string;
  placedAt?: string; // ISO format
  status: string;
  platform: string;
  products?: {
    id: number;
    name: string;
    internalCode?: string;
    quantity: number;
    unitPriceAtPurchase: number;
    unitPriceAtSale: number;
    unitProfit: number;
  }[];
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
  deliveryPartner?: string;
  trackingNumber?: string;
  notes?: string;
}

export interface UpdateOrderRequest {
  status: string;
  platform: string;
  products?: {
    id?: number;
    name: string;
    internalCode?: string;
    quantity: number;
    unitPriceAtPurchase: number;
    unitPriceAtSale: number;
  }[];
  collectionAmount?: number;
  deliveryCharge?: number;
  orderTotal?: number;
  profitTotal?: number;
  customerProfileUrl?: string;
  shippingLabelDetails?: string;
  dispatchWeight?: number;
  isCOD: boolean;
  deliveryPartner?: string;
  trackingNumber?: string;
  notes?: string;
}
