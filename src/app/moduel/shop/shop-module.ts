import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import { ShopRoutingModule } from './shop-routing-module';
import { Shop } from './component/shop/shop';


@NgModule({
  declarations: [
    Shop
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ShopRoutingModule
  ]
})
export class ShopModule { }
