import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { BrandsRoutingModule } from './brands-routing-module';
import { BrandComponent } from './component/brand/brand';
import { Pagination } from '../../shared/pagination/pagination';


@NgModule({
  declarations: [
    BrandComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    BrandsRoutingModule,
    Pagination
  ]
})
export class BrandsModule { }
