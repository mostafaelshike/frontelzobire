import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Products } from './component/products/products';

const routes: Routes = [
  {
    path: '',
    component: Products
  },
  {
    path: ':id',
    component: Products
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProductsRoutingModule { }
