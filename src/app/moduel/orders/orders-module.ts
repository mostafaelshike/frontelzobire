import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrdersRoutingModule } from './orders-routing-module';
import { Orders } from './component/orders/orders';
import { Pagination } from '../../shared/pagination/pagination';

@NgModule({
  declarations: [Orders],
  imports: [
    CommonModule,
    RouterModule,
    OrdersRoutingModule,
    Pagination
  ]
})
export class OrdersModule { }
