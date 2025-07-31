export interface IOrderCreateRequest {
  orderNumber: string;
  orderDate?: string; // ISO format
  status: string;
  platform: string;
  billImageUrl?: string;

  customerDetails: string;
  customerUrl?: string;
  customerLinkName?: string;
  weight?: string;
  isCOD: boolean;
  deliveryPartner?: string;

  trackingNumber?: string;
  collectionAmount?: string;
  deliveryCharge?: string;
  productTotal?: string;
  profit?: string;
  codPaid?: boolean;

  notes?: string;
  createdByUserId?: number;

  products?: {
    productId: number;
    quantity: string;
    unitPriceAtPurchase: string;
    note?: string;
  }[];
}
