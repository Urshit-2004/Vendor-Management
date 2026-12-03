import { Component, OnInit, WritableSignal, signal } from '@angular/core';

import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Product } from '@app/product/product';
import { ProductService } from '@app/product/product.service';
import { ProductDetails } from '@app/product/product-details/product-details';
import { PRODUCT_DEFAULT } from '@app/constants';

import { Vendor } from '@app/vendor/vendor';
import { VendorService } from '@app/vendor/vendor.service';

@Component({
  selector: 'app-product-home',
  imports: [MatCardModule, MatListModule, ProductDetails, MatIconModule, MatTooltipModule],
  templateUrl: './product-home.html',
  styleUrl: './product-home.scss',
})
export class ProductHome implements OnInit {
  products: WritableSignal<Product[]> = signal<Product[]>([]);
  productInDetail: WritableSignal<Product> = signal<Product>(PRODUCT_DEFAULT);
  newProduct = signal<boolean>(false);

  vendors: WritableSignal<Vendor[]> = signal<Vendor[]>([]);

  sortDirection: 'asc' | 'desc' = 'desc';

  constructor(
    public productService: ProductService,
    private vendorService: VendorService,
  ) {}

  ngOnInit(): void {
    this.refresh();

    this.vendorService.getAll().subscribe({
      next: (payload: Vendor[]) => {
        this.vendors.set(payload);
      },
      error: (e: Error) => console.error(e),
    });
  }

  refresh(): void {
    this.productService.getAll().subscribe({
      next: (payload: Product[]) => {
        console.log(payload);
        this.products.set(payload);
      },
      error: (e: Error) => console.error(e),
      complete: () => this.selectProduct(PRODUCT_DEFAULT),
    });
  }

  selectProduct(product: Product): void {
    this.productInDetail.set(product);
    this.newProduct.set(false);
  }

  hasProductSelected(): boolean {
    return this.productInDetail().ID !== '' || this.newProduct();
  }

  addNewProduct(): void {
    this.productInDetail.set(PRODUCT_DEFAULT);
    this.newProduct.set(true);
  }

  createProduct(product: Product): void {
    this.productService.create(product).subscribe({
      next: (payload: Product) => {
        console.log(payload);
      },
      error: (e: Error) => console.error(e),
      complete: () => this.refresh(),
    });
  }

  updateProduct(product: Product): void {
    this.productService.update(product).subscribe({
      next: (payload: Product) => {
        console.log(payload);
        this.productInDetail.set(payload);
      },
      error: (e: Error) => console.error(e),
      complete: () => this.refresh(),
    });
  }

  deleteProduct(id: string): void {
    this.productService.delete(id).subscribe({
      next: (payload: number) => {
        console.log(`${payload} deleted`);
      },
      error: (e: Error) => console.error(e),
      complete: () => this.refresh(),
    });
  }

  saveProduct(product: Product): void {
    this.newProduct() ? this.createProduct(product) : this.updateProduct(product);
  }

  getVendorName(vendorId: number): string {
    return this.vendors().find((vendor) => vendor.ID === vendorId)?.name ?? '';
  }

  productIds(): string[] {
    return this.products().map((product) => product.ID);
  }

  sortProducts(): void {
    const sorted = [...this.products()].sort((a, b) => {
      const result = a.ID.localeCompare(b.ID);

      return this.sortDirection === 'asc' ? result : -result;
    });

    this.products.set(sorted);

    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  }
}
