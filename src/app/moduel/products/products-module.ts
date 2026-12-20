import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { ProductsRoutingModule } from './products-routing-module';
import { Products } from './component/products/products';
import { ProductDetailPage } from './component/product-detail-page/product-detail-page';
import { ProductDetail } from './component/product-detail/product-detail';
import { ProductCardComponent } from '../../shared/product-card/product-card';
import { Pagination } from '../../shared/pagination/pagination';

@NgModule({
  declarations: [
    Products,
    ProductDetailPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ProductsRoutingModule,
    ProductDetail,
    ProductCardComponent,
    Pagination
  ]
})
export class ProductsModule { }
