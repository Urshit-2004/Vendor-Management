import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { MatLabel, MatFormField } from '@angular/material/form-field';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';

import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';

import { Vendor } from '@app/vendor/vendor';
import { VendorService } from '@app/vendor/vendor.service';

import { Product } from '@app/product/product';
import { ProductService } from '@app/product/product.service';

import { PurchaseOrder } from '@app/purchase-order/purchase-order';
import { PurchaseOrderLineItem } from '@app/purchase-order/purchase-order-line-item';
import { PurchaseOrderService } from '@app/purchase-order/purchase-order-service';

@Component({
  selector: 'app-purchase-order-generator',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatLabel,
    MatFormField,
    MatSelectModule,
    MatOptionModule,
    MatTableModule,
    CommonModule,
  ],
  templateUrl: './purchase-order-generator.html',
  styleUrl: './purchase-order-generator.scss',
})
export class PurchaseOrderGenerator implements OnInit {
  constructor(
    protected vendorService: VendorService,
    protected productService: ProductService,
    protected purchaseOrderService: PurchaseOrderService,
  ) {}

  vendors = signal<Vendor[]>([]);
  vendorProducts = signal<Product[]>([]);
  poCreatedMessage = signal('');
  poCreatedId = signal<number>(0);

  tableColumns = ['productId', 'quantity', 'cost'];
  purchaseOrderTable = new MatTableDataSource<PurchaseOrderLineItem>();

  purchaseOrderForm: FormGroup = new FormGroup({
    vendorId: new FormControl(),
    productId: new FormControl(),
    quantity: new FormControl(0),
  });

  ngOnInit(): void {
    this.loadVendors();
  }

  loadVendors() {
    this.vendorService.getAll().subscribe({
      next: (payload: Vendor[]) => this.vendors.set(payload),
      error: (e) => console.log(e),
    });
  }

  onVendorSelectionChange(selection: MatSelectChange) {
    this.productService.getAllById(selection.value).subscribe({
      next: (payload: Product[]) => this.vendorProducts.set(payload),
      error: (e) => console.log(e),
    });
  }

  selectedVendorId() {
    return (this.purchaseOrderForm.get('vendorId')?.value ?? 0) as number;
  }

  selectedProductId() {
    return (this.purchaseOrderForm.get('productId')?.value ?? '') as string;
  }

  selectedQuantity() {
    return (this.purchaseOrderForm.get('quantity')?.value ?? 0) as number;
  }

  costOfProduct(productId: string) {
    let product = this.vendorProducts().find((product) => product.ID == productId);

    return product?.cost ?? 0;
  }

  updatePurchaseOrder() {
    let productId = this.selectedProductId();
    let quantity = this.selectedQuantity();

    let product = this.vendorProducts().find((product) => product.ID == productId);

    if (!product || quantity < 0 || !Number.isInteger(quantity)) return;

    let items = this.purchaseOrderTable.data;

    let existingItem = items.find((item) => item.productId == productId);

    if (quantity == 0) {
      items = items.filter((item) => item.productId != productId);
    } else if (existingItem) {
      existingItem.quantity = quantity;
    } else {
      items.push({
        ID: 0,
        poId: 0,
        productId: productId,
        quantity: quantity,
      });
    }

    this.purchaseOrderTable.data = [...items];
  }

  purchaseOrderSubtotal() {
    let total = 0;

    this.purchaseOrderTable.data.forEach((item) => {
      total += item.quantity * this.costOfProduct(item.productId);
    });

    return total;
  }

  purchaseOrderTax() {
    return this.purchaseOrderSubtotal() * 0.13;
  }

  purchaseOrderTotal() {
    return this.purchaseOrderSubtotal() + this.purchaseOrderTax();
  }

  completePurchaseOrder() {
    const vendorId = this.selectedVendorId();
    const tableItems = this.purchaseOrderTable.data;

    if (vendorId === 0 || tableItems.length === 0) {
      return;
    }

    const purchaseOrder: PurchaseOrder = {
      ID: 0,
      vendorId: vendorId,
      date: '',
      items: tableItems.map((item) => ({
        ID: 0,
        poId: 0,
        productId: item.productId,
        quantity: item.quantity,
      })),
    };

    this.purchaseOrderService.create(purchaseOrder).subscribe({
      next: (payload: PurchaseOrder) => {
        this.poCreatedMessage.set(`Purchase Order #${payload.ID} created on ${payload.date}`);

        // Clear the component data after successful creation
        this.purchaseOrderTable.data = [];
        this.vendorProducts.set([]);

        this.purchaseOrderForm.reset({
          vendorId: '',
          productId: '',
          quantity: 0,
        });
        this.poCreatedId.set(payload.ID);
      },
      error: (e) => {
        console.log(e);
        this.poCreatedMessage.set('Error creating Purchase Order.');
      },
    });
  }
  viewPDF() {
    window.open(`${this.purchaseOrderService.apiURL()}/po/pdf/${this.poCreatedId()}`);
  }
}
