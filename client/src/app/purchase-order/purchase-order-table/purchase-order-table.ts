import { Component, input, OnChanges } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';

import { Product } from '@app/product/product';
import { PurchaseOrderLineItem } from '@app/purchase-order/purchase-order-line-item';

@Component({
  selector: 'app-purchase-order-table',
  imports: [MatCardModule, MatTableModule, CurrencyPipe],
  templateUrl: './purchase-order-table.html',
  styleUrl: './purchase-order-table.scss',
})
export class PurchaseOrderTable implements OnChanges {
  tableColumns = ['productId', 'quantity', 'cost'];
  purchaseOrderTable = new MatTableDataSource<PurchaseOrderLineItem>();

  purchaseOrderProducts = input<Product[]>([]);
  purchaseOrderLineItems = input<PurchaseOrderLineItem[]>([]);

  ngOnChanges(): void {
    this.purchaseOrderTable.data = this.purchaseOrderLineItems();
  }

  productCost(productId: string) {
    let product = this.purchaseOrderProducts().find((p) => p.ID == productId);
    return product?.cost ?? 0;
  }

  purchaseOrderSubtotal() {
    let total = 0;
    this.purchaseOrderTable.data.forEach(
      (item) => (total += item.quantity * this.productCost(item.productId)),
    );
    return total;
  }

  purchaseOrderTax() {
    return this.purchaseOrderSubtotal() * 0.13;
  }

  purchaseOrderTotal() {
    return this.purchaseOrderSubtotal() + this.purchaseOrderTax();
  }
}
