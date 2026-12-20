import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Products } from './component/products/products';
import { ProductDetailPage } from './component/product-detail-page/product-detail-page';

const routes: Routes = [
  {
    path: '',
    component: Products
  },
  {
    path: ':id',
    component: ProductDetailPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProductsRoutingModule { }
