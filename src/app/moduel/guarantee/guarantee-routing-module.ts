import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Guarantee } from './component/guarantee/guarantee';
const routes: Routes = [
  {
    path: '',
    component: Guarantee
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GuaranteeRoutingModule { }
