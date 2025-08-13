// // src/api/orderHooks.ts
// import { useMutation, useQueryClient } from "@tanstack/react-query";
// import axios from "axios";

// type OrderCreatePayload = {
//   orderNumber: string;
//   orderDate?: string;
//   status: string;
//   platform: string;
//   billImageUrl?: string;
//   customerDetails: string;
//   customerUrl?: string;
//   customerLinkName?: string;
//   weight?: number;
//   isCOD: boolean;
//   deliveryPartner?: string;
//   trackingNumber?: string;
//   collectionAmount?: number;
//   deliveryCharge?: number;
//   productTotal?: number;
//   profit?: number;
//   codPaid?: boolean;
//   notes?: string;
//   createdByUserId?: string;
//   products?: {
//     productId: string;
//     quantity: number;
//     unitPriceAtPurchase: number;
//     note?: string;
//   }[];
// };

// export const useCreateOrder = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: async (payload: OrderCreatePayload) => {
//       const res = await axios.post("/api/orders", payload);
//       return res.data;
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ["orders"] });
//     },
//   });
// };
