import { Component, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';

import { Vendor } from '@app/vendor/vendor';
import { VendorDropdown } from '@app/vendor/vendor-dropdown/vendor-dropdown';

import { Product } from '@app/product/product';
import { ProductService } from '@app/product/product.service';

import { PurchaseOrder } from '../purchase-order';
import { PurchaseOrderLineItem } from '../purchase-order-line-item';
import { PurchaseOrderDropdown } from '../purchase-order-dropdown/purchase-order-dropdown';
import { PurchaseOrderTable } from '../purchase-order-table/purchase-order-table';

import { PURCHASE_ORDER_DEFAULT } from '@app/constants';

@Component({
  selector: 'app-purchase-order-viewer',
  imports: [
    MatCardModule,
    VendorDropdown,
    PurchaseOrderDropdown,
    PurchaseOrderTable,
    MatButtonModule,
  ],
  templateUrl: './purchase-order-viewer.html',
  styleUrl: './purchase-order-viewer.scss',
})
export class PurchaseOrderViewer {
  constructor(protected productService: ProductService) {}

  vendorId = signal<number>(0);
  purchaseOrder = signal<PurchaseOrder>(PURCHASE_ORDER_DEFAULT);
  vendorProducts = signal<Product[]>([]);
  purchaseOrderLineItems = signal<PurchaseOrderLineItem[]>([]);

  vendorSelected(vendor: Vendor) {
    this.vendorId.set(vendor.ID);
    this.purchaseOrder.set(PURCHASE_ORDER_DEFAULT);
    this.purchaseOrderLineItems.set([]);
    this.vendorProducts.set([]);

    // Load only the Products for this Vendor
    this.productService.getAllById(this.vendorId()).subscribe({
      next: (payload: Product[]) => this.vendorProducts.set(payload),
      error: (e) => console.log(e),
    });
  }

  purchaseOrderSelected(purchaseOrder: PurchaseOrder) {
    console.log(purchaseOrder);
    this.purchaseOrder.set(purchaseOrder);

    // Get the PurchaseOrderLineItems for this PurchaseOrder
    this.purchaseOrderLineItems.set(purchaseOrder.items);
  }

  viewPDF() {
    window.open(`${this.productService.apiURL()}/po/pdf/${this.purchaseOrder().ID}`);
  }
}
