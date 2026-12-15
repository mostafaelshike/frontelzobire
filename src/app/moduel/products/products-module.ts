import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { ProductsRoutingModule } from './products-routing-module';
import { Products } from './component/products/products';
import { ProductDetail } from './component/product-detail/product-detail';
import { Pagination } from '../../shared/pagination/pagination';

@NgModule({
  declarations: [
    Products,
    ProductDetail
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ProductsRoutingModule,
    Pagination
  ]
})
export class ProductsModule { }
