import { Component, InputSignal, OnInit, input, output, signal } from '@angular/core';

import {
  FormControl,
  ReactiveFormsModule,
  FormGroup,
  Validators,
  AbstractControl,
} from '@angular/forms';

import { MatLabel, MatFormField } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatExpansionModule } from '@angular/material/expansion';

import { Product } from '@app/product/product';
import { PRODUCT_DEFAULT } from '@app/constants';

import { Vendor } from '@app/vendor/vendor';
import { VendorService } from '@app/vendor/vendor.service';

@Component({
  selector: 'app-product-details',
  imports: [
    ReactiveFormsModule,
    MatLabel,
    MatFormField,
    MatInputModule,
    MatButtonModule,
    MatOptionModule,
    MatSelectModule,
    MatExpansionModule,
  ],
  templateUrl: './product-details.html',
  styleUrl: './product-details.scss',
})
export class ProductDetails implements OnInit {
  product: InputSignal<Product> = input<Product>(PRODUCT_DEFAULT);

  vendors = signal<Vendor[]>([]);
  existingIds = input<String[]>([]);

  saved = output<Product>();
  closed = output<void>();
  deleted = output<string>();

  productForm: FormGroup = new FormGroup({
    ID: new FormControl(
      '',
      Validators.compose([
        Validators.required,
        (control: AbstractControl): { invalidId: boolean } | null => {
          if (this.product().ID != '') return null; // Skip check if readonly
          let invalidId = this.existingIds().find((id) => id == control.value) != undefined;
          return invalidId ? { invalidId } : null;
        },
      ]),
    ),
    vendorId: new FormControl('', Validators.compose([Validators.min(1)])),
    name: new FormControl('', Validators.compose([Validators.required])),
    cost: new FormControl('', Validators.compose([Validators.min(1)])),
    msrp: new FormControl('', Validators.compose([Validators.min(1)])),
    rop: new FormControl('', Validators.compose([Validators.min(0)])),
    eoq: new FormControl('', Validators.compose([Validators.min(0)])),
    qoh: new FormControl('', Validators.compose([Validators.min(0)])),
    qoo: new FormControl('', Validators.compose([Validators.min(0)])),
  });

  constructor(private vendorService: VendorService) {
    this.vendorService.getAll().subscribe({
      next: (payload: Vendor[]) => {
        this.vendors.set(payload);
      },
      error: (e: Error) => console.error(e),
    });
  }

  ngOnInit(): void {
    this.productForm.setValue({
      ID: this.product().ID,
      vendorId: this.product().vendorId,
      name: this.product().name,
      cost: this.product().cost,
      msrp: this.product().msrp,
      rop: this.product().rop,
      eoq: this.product().eoq,
      qoh: this.product().qoh,
      qoo: this.product().qoo,
    });
  }
}
