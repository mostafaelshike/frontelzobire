import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { CatogeryRoutingModule } from './catogery-routing-module';
import { Catogery } from './component/catogery/catogery';
import { Pagination } from '../../shared/pagination/pagination';
import { ProductCardComponent } from '../../shared/product-card/product-card';
import { ProductDetail } from '../products/component/product-detail/product-detail';

@NgModule({
  declarations: [
    Catogery
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    CatogeryRoutingModule,
    Pagination,
    ProductCardComponent,
    ProductDetail
  ]
})
export class CatogeryModule { }
