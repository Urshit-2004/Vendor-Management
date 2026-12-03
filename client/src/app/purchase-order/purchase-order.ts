import { PurchaseOrderLineItem } from './purchase-order-line-item';
export interface PurchaseOrder {
  ID: number;
  vendorId: number;
  items: PurchaseOrderLineItem[];
  date: string;
}
