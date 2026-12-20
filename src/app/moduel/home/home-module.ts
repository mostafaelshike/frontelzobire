import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { HomeRoutingModule } from './home-routing-module';
import { Home } from './component/home/home';
import { ProductCardComponent } from '../../shared/product-card/product-card';
import { ProductDetail } from '../products/component/product-detail/product-detail';

@NgModule({
  declarations: [Home],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    HomeRoutingModule,
    ProductCardComponent,
    ProductDetail
  ]
})
export class HomeModule { }
