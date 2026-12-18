import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  { 
    path: '', 
    loadChildren: () => import('./moduel/home/home-module').then(m => m.HomeModule),
  },
  { 
    path: 'brand', 
    loadChildren: () => import('./moduel/brands/brands-module').then(m => m.BrandsModule),
  },
  {
    path: 'category',
    loadChildren: () => import('./moduel/catogery/catogery-module').then(m => m.CatogeryModule),
  },
  {
    path: 'consulting',
    loadChildren: () => import('./moduel/consulting/consulting-module').then(m => m.ConsultingModule),
  },
  {
    path: 'shop',
    loadChildren: () => import('./moduel/shop/shop-module').then(m => m.ShopModule),
  },
  {
    path: 'product',
    loadChildren: () => import('./moduel/products/products-module').then(m => m.ProductsModule),
  },
  {
    path: 'sting',
    loadChildren: () => import('./moduel/sting/sting-module').then(m => m.StingModule),
  },
  {
    path: 'who-you',
    loadChildren: () => import('./moduel/who-you/who-you-module').then(m => m.WhoYouModule), 
  },
  {
    path: 'hostory',
    loadChildren: () => import('./moduel/hostory/hostory-module').then(m => m.HostoryModule),
  },
  {
    path: 'change',
    loadChildren: () => import('./moduel/change/change-module').then(m => m.ChangeModule),
  },
  {
    path: 'faq',
    loadChildren: () => import('./moduel/faq/faq-module').then(m => m.FaqModule),
  },
  {
    path: 'guarantee',
    loadChildren: () => import('./moduel/guarantee/guarantee-module').then(m => m.GuaranteeModule),
  },
  {
    path: 'login',
    loadChildren: () => import('./moduel/login/login-module').then(m => m.LoginModule),
  },
  { 
    path: 'register', 
    loadChildren: () => import('./moduel/register/register-module').then(m => m.RegisterModule),
  },
  {
    path: 'profile',
    loadChildren: () => import('./moduel/profile/profile-module').then(m => m.ProfileModule),
  },
  {
    path: 'orders',
    loadChildren: () => import('./moduel/orders/orders-module').then(m => m.OrdersModule),
  },
  {
    path: '**',
    redirectTo: ''
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    scrollPositionRestoration: 'top',
    anchorScrolling: 'enabled'
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
